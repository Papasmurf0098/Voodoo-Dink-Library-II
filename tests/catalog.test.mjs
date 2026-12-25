import {EXPECTED_PAIRING_COUNT} from './pairing-expectations.mjs';
import {EXPECTED_ACTIVE_DISH_COUNT,EXPECTED_FOOD_RECORD_COUNT,UNPAIRED_DISH_IDS} from './food-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { normalizeCatalog, normalizeText, enrichEntry, filterCatalog, sortCatalog, getRelated, relatedReasons, deriveFacets } from '../js/catalog.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const payload = JSON.parse(read('data/drinks.json'));
const food = JSON.parse(read('data/food.json'));
const reviewDates = new Map(JSON.parse(read('audits/recursive-review.json')).reviews.map(row=>[row.id,row.checkedAt]));
const entries = normalizeCatalog(payload);
const base = { query: '', family: 'All', category: 'All', confidence: 'All', scope: 'all', favorites: new Set(), recent: [], dish: '', flavor: '', menu: '' };
const find = (id) => entries.find((entry) => entry.id === id);

test('catalog copies match and duplicate keeps a legacy route', () => {
  assert.equal(read('data/drinks.json'), read('drinks.json'));
  assert.equal(payload.entries.length, 360);
  assert.equal(entries.length, 359);
  assert.equal(new Set(payload.entries.map((entry) => entry.id)).size, 360);
  const duplicate = payload.entries.find((entry) => entry.duplicateOf);
  assert.ok(find(duplicate.duplicateOf).legacyIds.includes(duplicate.id));
  assert.ok(!find(duplicate.id));
});

test('every record has scoped evidence, a review date and a strength qualification', () => {
  for (const entry of payload.entries) {
    assert.ok(reviewDates.has(entry.id) ? entry.research.reviewedAt === reviewDates.get(entry.id) : ['2026-09-06', '2026-09-07', '2026-09-18', '2026-10-03'].includes(entry.research.reviewedAt), entry.id);
    assert.ok(entry.research.tastingBasis, entry.id);
    assert.ok(entry.research.sources.length, entry.id);
    assert.ok(entry.strength.confirmation, entry.id);
    assert.ok(['listed', 'not-found'].includes(entry.menu.status), entry.id);
    for (const source of entry.research.sources) {
      assert.equal(new URL(source.url).protocol, 'https:', entry.id);
      for (const field of ['title', 'supports', 'type', 'accessed']) assert.ok(source[field], `${entry.id}: ${field}`);
    }
  }
});

test('pairings resolve to real menu records and uncertain identities stay unpaired', () => {
  const dishes = new Map(food.dishes.map((dish) => [dish.id, dish]));
  assert.equal(dishes.size, EXPECTED_FOOD_RECORD_COUNT);
  assert.equal(food.dishes.filter((dish) => dish.status === 'listed').length, EXPECTED_ACTIVE_DISH_COUNT);
  let count = 0;
  for (const entry of entries) {
    assert.ok(entry.pairingReview.basis.includes('not restaurant endorsements'), entry.id);
    const pairs = entry.pairings.restaurant;
    if (!pairs.length) assert.ok(entry.pairingReview.note, entry.id);
    for (const pair of pairs) {
      assert.equal(pair.name, dishes.get(pair.dishId)?.name, entry.id);
      assert.equal(dishes.get(pair.dishId)?.status, 'listed', entry.id);
      assert.ok(pair.reason.length > 20, entry.id);
      assert.equal(pair.sourceUrl, food.sourceUrl, entry.id);
      count++;
    }
  }
  assert.equal(count, EXPECTED_PAIRING_COUNT);
  assert.equal(entries.filter((entry) => !entry._hasPairings).length, 11);
});

test('flavor inference does not turn pineapple into pine or disclaimer text into smoke', () => {
  const tropical = enrichEntry({ tasting: { aroma: ['pineapple'], flavor: ['butterscotch'], finish: 'No smoke claim is made.' } });
  assert.ok(tropical._flavors.includes('Fruit'));
  assert.ok(!tropical._flavors.includes('Herbal'));
  assert.ok(!tropical._flavors.includes('Creamy'));
  assert.ok(!tropical._flavors.includes('Smoke'));
  assert.ok(!find('voodoo-child')._flavors.includes('Smoke'));
});

test('ingredient-led drinks and unspecified wine vintages do not invent numeric ABV', () => {
  for (const entry of entries.filter((item) => ['Cocktail', 'Wine'].includes(item.family))) {
    assert.equal(entry.strength.abv, undefined, entry.id);
    assert.equal(entry.strength.proof, undefined, entry.id);
  }
  assert.equal(find('heaven-hill-heritage-collection-20-year-bourbon').subtype, 'Kentucky straight corn whiskey');
  assert.equal(find('buffalo-trace-rye-expression').strength.confirmation, 'label-required');
});

test('accent and punctuation search, dish filters and combined flavor filters work', () => {
  assert.equal(normalizeText('Crème & Blanton’s'), 'creme and blantons');
  assert.ok(filterCatalog(entries, { ...base, query: 'creme de menthe' }).some((entry) => entry.id === 'grasshopper'));
  for (const dish of food.dishes.filter((dish) => dish.status === 'listed')) {
    const matches = filterCatalog(entries, { ...base, dish: dish.id });
    if(dish.id==='oysters-rockefeller')assert.equal(matches.length,2,'only two separately documented new suggestions');
    else if(UNPAIRED_DISH_IDS.includes(dish.id))assert.equal(matches.length,0,'explicit source-listed item with no reviewed pairings: '+dish.id);
    else assert.ok(matches.length, dish.id);
    assert.ok(matches.every((entry) => entry.pairings.restaurant.some((pair) => pair.dishId === dish.id)));
  }
  const citrus = filterCatalog(entries, { ...base, family: 'Cocktail', flavor: 'Citrus', menu: 'listed' });
  assert.ok(citrus.length > 0);
  assert.ok(citrus.every((entry) => entry.family === 'Cocktail' && entry._flavors.includes('Citrus') && entry.menu.status === 'listed'));
});

test('saved/recent scopes and sorting preserve the input catalog', () => {
  const id = entries[0].id;
  assert.equal(filterCatalog(entries, { ...base, scope: 'favorites', favorites: new Set([id]) })[0].id, id);
  assert.equal(filterCatalog(entries, { ...base, scope: 'recent', recent: [id] }).length, 1);
  const before = entries.map((entry) => entry.id);
  const sorted = sortCatalog(entries, 'name');
  assert.notEqual(sorted, entries);
  assert.deepEqual(entries.map((entry) => entry.id), before);
  assert.equal(deriveFacets(entries).familyCounts.All, 359);
  const related = getRelated(entries, entries[0]);
  assert.ok(related.length > 0 && related.length <= 6);
  assert.ok(related.every((entry) => entry.id !== id));
});

test('static app assets, accessible modal hooks and ingredient rendering are present', () => {
  for (const path of ['assets/whiskey-rocks.jpg', 'assets/citrus-cocktail.jpg', 'assets/wine-service.jpg', 'ASSET_CREDITS.md']) assert.ok(existsSync(new URL(path, root)), path);
  const app = read('js/app.js');
  assert.ok(app.includes("noteGroup(recipe ? 'Ingredients · menu / training reference' : 'Documented ingredients', entry.ingredients)"));
  assert.ok(app.includes('role="dialog" aria-modal="true"'));
  assert.ok(app.includes('elements.profileLayer.inert = false'));
  assert.ok(app.includes("event.key === 'Tab'"));
  assert.ok(!app.includes('<blockquote>'));
  assert.ok(!/ChatGPT|Nightcap/.test(read('index.html') + app));
  assert.ok(read('styles.css').includes('prefers-reduced-motion'));
});

test('refreshed recipes are distinct, searchable and paired with current dishes', () => {
  const tea = find('bourbon-peach-tea');
  assert.ok(tea.ingredients.includes('peach tea syrup'));
  assert.ok(!tea.ingredients.some((ingredient) => /pineapple|Horse Soldier/i.test(ingredient)));
  assert.equal(find('depeache-mode').menu.status, 'not-found');
  assert.equal(find('blanche-devereaux-vol-2').menu.status, 'not-found');
  assert.ok(find('blanche-devereaux-vol-3').ingredients.includes('Luxardo Amaretto'));
  assert.ok(!find('blanche-devereaux-vol-3').ingredients.includes('St-Germain'));
  for (const id of ['bourbon-peach-tea', 'verdita', 'gris-gris-rita', 'jameoretto-sour', 'blanche-devereaux-vol-3', 'espresso-old-fashioned']) {
    assert.equal(find(id).menu.status, 'listed');
    assert.equal(find(id).strength.abv, undefined);
  }
  assert.ok(filterCatalog(entries, { ...base, query: 'peach tea', menu: 'listed' }).some((entry) => entry.id === tea.id));
  assert.ok(filterCatalog(entries, { ...base, query: 'ceviche' }).some((entry) => entry.id === 'verdita'));
  for (const id of ['membership-flight', 'private-barrel-flight', 'pappy-flight']) {
    assert.equal(find(id).menu.status, 'listed');
    assert.equal(find(id)._hasPairings, false);
  }
  const privateBarrel = find('blantons-private-barrel-old-fashioned');
  assert.equal(privateBarrel.name, 'Voodoo Private Barrel Old Fashioned');
  assert.ok(privateBarrel.ingredients[0].includes(' or '));
  for (const dish of food.dishes.filter((dish) => dish.replacedBy)) assert.equal(food.dishes.find((next) => next.id === dish.replacedBy)?.status, 'listed');
  for (const entry of entries) for (const pair of entry.pairings.restaurant) if (pair.dishId === 'cornbread') assert.ok(!/molasses/i.test(pair.reason));
});

test('install manifest icons exist at the declared sizes and stay within the app scope', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.id, './');
  assert.equal(manifest.scope, './');
  for (const icon of manifest.icons) {
    const bytes = readFileSync(new URL(icon.src, root));
    const [width, height] = icon.sizes.split('x').map(Number);
    assert.equal(bytes.readUInt32BE(16), width);
    assert.equal(bytes.readUInt32BE(20), height);
  }
  assert.ok(read('index.html').includes('rel="apple-touch-icon"'));
});

test('ABV sorting is numeric, preserves zero, and puts unknown strengths last both ways', () => {
  const drinks = [
    { name: 'Whiskey', strength: { abv: 40 } },
    { name: 'Beer', strength: { abv: 9 } },
    { name: 'Zero', strength: { abv: 0 } },
    { name: 'Ale', strength: { abv: 9 } },
    { name: 'Unknown', strength: { abvDisplay: '12–15% ABV' } },
    ...[null, '', '40', NaN, Infinity, -1, 101, undefined].map((abv, i) => ({ name: `Missing ${i}`, strength: { abv } })),
  ];
  const original = [...drinks];
  for (const [sort, expected] of [['abv-asc', ['Zero', 'Ale', 'Beer', 'Whiskey']], ['abv-desc', ['Whiskey', 'Ale', 'Beer', 'Zero']]]) {
    const sorted = sortCatalog(drinks, sort);
    assert.deepEqual(sorted.slice(0, 4).map(({ name }) => name), expected);
    assert.deepEqual(sorted.slice(4).map(({ name }) => name), [...drinks.slice(4)].map(({ name }) => name).sort());
  }
  assert.deepEqual(drinks, original);
});

test('best match ranks exact names and aliases before incidental flavor or producer matches', () => {
  const base = { family: 'All', category: 'All', confidence: 'All', scope: 'all', favorites: new Set(), recent: [] };
  const matches = filterCatalog(entries, { ...base, query: 'old fashioned' });
  const best = sortCatalog(matches, 'relevance', 'old fashioned');
  assert.equal(best[0].id, 'house-old-fashioned');
  assert.notEqual(sortCatalog(matches, 'name')[0].id, best[0].id);
  assert.deepEqual(sortCatalog(matches, 'relevance', '').map(x=>x.id),sortCatalog(matches,'name').map(x=>x.id));
  const synthetic = [
    enrichEntry({id:'alpha',name:'Alpha',tasting:{flavor:['Café Noir']}}),
    enrichEntry({id:'alias',name:'Zeta',aliases:['Cafe Noir']}),
    enrichEntry({id:'exact',name:'Café Noir'}),
    enrichEntry({id:'prefix',name:'Cafe Noir Reserva'}),
  ];
  assert.deepEqual(sortCatalog(synthetic,'relevance','CAFE noir').map(x=>x.id),['exact','alias','prefix','alpha']);
  assert.deepEqual(synthetic.map(x=>x.id),['alpha','alias','exact','prefix']);
});

test('strength reference filters distinguish numeric bottle references, menu-designated non-alcoholic, and unresolved strengths', () => {
  const reference = filterCatalog(entries, {...base, strengthScope:'reference'});
  const menu = filterCatalog(entries, {...base, strengthScope:'menu-nonalcoholic'});
  const unresolved = filterCatalog(entries, {...base, strengthScope:'unconfirmed'});
  assert.equal(reference.length, 223);
  assert.equal(menu.length, 11);
  assert.equal(unresolved.length, 125);
  assert.equal(new Set([...reference,...menu,...unresolved].map(e=>e.id)).size, entries.length);
  assert.ok(reference.every(e=>Number.isFinite(e.strength.abv) && e.strength.abv > 0));
  assert.ok(menu.some(e=>e.strength.abv === 0));
  assert.ok(menu.some(e=>e.family === 'Mocktail' && e.strength.abv === undefined));
  assert.ok(unresolved.some(e=>e.id === 'the-grinch'));
  assert.ok(unresolved.some(e=>e.family === 'Wine'));
  assert.ok(unresolved.every(e=>e.strength.abv === undefined));
  assert.equal(filterCatalog(entries,{...base, family:'Wine',strengthScope:'reference'}).length,0);
});

test('training-only search covers exact supplied build text without mixing menu claims or tasting prose', () => {
  const training={...base,trainingOnly:true};
  assert.equal(filterCatalog(entries,training).length,25);
  const samples=[
    ['black tape',['espresso-old-fashioned']],
    ['candle reviver',['saint-vallencourt']],
    ['green tape',['verdita']],
    ['smoke skull',['voodoo-smoked-old-fashioned']],
    ['baby beignet',['turbo-lover-espresso-martini']],
    ['whipped cream',['the-big-lebowski','grasshopper','hooo-lawd']],
    ['coconut cream',[]],
  ];
  for(const [query,expected] of samples)
    assert.deepEqual(filterCatalog(entries,{...training,query}).map(e=>e.id).sort(),expected.sort(),query);
  assert.equal(filterCatalog(entries,{...training,query:'black tape',family:'Whiskey'}).length,0);
  assert.equal(filterCatalog(entries,{...training,scope:'favorites',favorites:new Set(['the-grinch','verdita']),query:''}).length,1);
  assert.equal(filterCatalog(entries,{...base,query:'black tape'}).length,0);
  assert.ok(filterCatalog(entries,{...base,query:'coconut cream'}).some(e=>e.id==='the-big-lebowski'));
});

test('dish facets count each reviewed drink once and search names, menu components and service without inventing matches', async () => {
  const { searchDishes }=await import('../js/catalog.js');
  const dishes=food.dishes.filter(dish=>dish.status!=='not-found');
  const {dishCounts}=deriveFacets(entries);
  assert.equal([...dishCounts.values()].reduce((a,b)=>a+b,0),EXPECTED_PAIRING_COUNT);
  assert.equal(dishCounts.get('oysters-rockefeller'),2);
  assert.equal(dishCounts.get('roast-chicken'),163);
  assert.equal(dishCounts.get('eggs'),19);
  assert.equal(dishCounts.get('gumbo'),3);
  assert.equal(searchDishes(dishes,'raw oysters')[0].id,'raw-oysters');
  assert.deepEqual(searchDishes(dishes,'brunch crab').map(d=>d.id),['crab-benedict']);
  assert.deepEqual(searchDishes(dishes,'caviar').map(d=>d.id),['eggs']);
  assert.deepEqual(searchDishes(dishes,'coffee ice cream').map(d=>d.id).sort(),['chocolate','holy-sunday']);
  assert.deepEqual(searchDishes(dishes,'imaginary menu ingredient'),[]);
});

test('best match puts direct beverage terms ahead of incidental pairings and caveats, without dropping matches', async () => {
  const { searchMatchContext } = await import('../js/catalog.js');
  const matching = query => filterCatalog(entries,{...base,query});
  const maple = matching('maple');
  assert.equal(maple.length,69);
  const waterMaple=maple.find(e=>e.id==='aqua-panna');
  assert.ok(waterMaple,'banana brunch pairing introduces one incidental maple match');
  assert.equal(searchMatchContext(waterMaple,'maple').direct,false);
  assert.ok(searchMatchContext(waterMaple,'maple').labels.includes('pairing text'));
  const ranked = sortCatalog(maple,'relevance','maple');
  assert.equal(ranked[0].id,'widow-jane-decadence');
  assert.ok(ranked.slice(0,5).every(e=>searchMatchContext(e,'maple').direct));
  assert.deepEqual(ranked.map(e=>e.id).sort(),maple.map(e=>e.id).sort());
  const coconut = sortCatalog(matching('coconut cream'),'relevance','coconut cream');
  assert.deepEqual(coconut.map(e=>e.id),['the-big-lebowski','appleton-estate-12-year-old-rare-casks']);
  assert.ok(searchMatchContext(coconut[0],'coconut cream').labels.includes('ingredients'));
  assert.equal(searchMatchContext(coconut[1],'coconut cream').direct,false);
  assert.ok(searchMatchContext(coconut[1],'coconut cream').labels.includes('pairing text'));
  assert.ok(!searchMatchContext(coconut[1],'coconut cream').labels.includes('ingredients'));
  const synthetic = enrichEntry({name:'Test',ingredients:['orange'],research:{caveats:['vanilla not confirmed']},pairings:{restaurant:[{name:'Cake',reason:'Chocolate topping'}]}});
  assert.equal(searchMatchContext(synthetic,'orange vanilla').direct,false);
  assert.deepEqual(searchMatchContext(synthetic,'orange vanilla').labels,['ingredients','research caveats']);
  assert.equal(searchMatchContext(synthetic,'chocolate').direct,false);
  assert.deepEqual(searchMatchContext(synthetic,'chocolate').labels,['pairing text']);
});

test('flavor matches exclude explicit absence while keeping positive exact notes and qualified texture',async()=>{
  const {flavorMatchNotes}=await import('../js/catalog.js');
  const disclaimer=enrichEntry({name:'Fixture',tasting:{aroma:['Subtle fragrance; specific fruits not identified','No smoke claim is documented'],flavor:['Citrus only if conventional recipe','Subtle spice; specific palate fruits are not separately listed'],body:'Expected hard-shaken coffee texture; foam not measured and no cream listed in liquid build.'}});
  assert.ok(!disclaimer._flavors.includes('Fruit'));
  assert.ok(!disclaimer._flavors.includes('Smoke'));
  assert.ok(!disclaimer._flavors.includes('Creamy'));
  assert.ok(disclaimer._flavors.includes('Spice'));
  assert.deepEqual(flavorMatchNotes(disclaimer,'Citrus'),[{field:'Palate',note:'Citrus only if conventional recipe'}]);
  const textured=enrichEntry({name:'Fixture',tasting:{aroma:['vanilla'],flavor:['roasted hazelnut'],body:'Silky and full, with freshness.'}});
  assert.ok(textured._flavors.includes('Roast'));
  assert.ok(textured._flavors.includes('Creamy'));
  assert.deepEqual(flavorMatchNotes(textured,'Creamy'),[{field:'Body',note:'Silky and full, with freshness.'}]);
  assert.ok(!find('thomas-schmitt')._flavors.includes('Fruit'));
  assert.ok(!find('cave-de-lugny-les-charmes')._flavors.includes('Fruit'));
  assert.ok(find('redbreast-12-year')._flavors.includes('Creamy'));
  assert.ok(!find('turbo-lover-espresso-martini')._flavors.includes('Creamy'));
});

test('every active flavor match points to exact existing sensory text',async()=>{
  const {flavorMatchNotes,FLAVOR_FILTERS}=await import('../js/catalog.js');
  const counts=Object.fromEntries(Object.keys(FLAVOR_FILTERS).map(flavor=>[flavor,0]));
  for(const entry of entries){
    for(const flavor of Object.keys(counts)){
      const matches=flavorMatchNotes(entry,flavor);
      assert.equal(entry._flavors.includes(flavor),matches.length>0,entry.id+' / '+flavor);
      if(matches.length) counts[flavor]++;
      for(const {field,note} of matches){
        const expected=field==='Body'?[entry.tasting?.body]:field==='Finish'?[entry.tasting?.finish]:field==='Aroma'?entry.tasting?.aroma:entry.tasting?.flavor;
        assert.ok(expected?.includes(note),entry.id+' / '+field);
      }
    }
  }
  // Cycle 78 removes four false memberships; cycle 79 adds six Fruit
  // and one Spice memberships using exact recorded flavor names.
  assert.deepEqual(counts,{Citrus:143,Fruit:227,Herbal:86,Smoke:26,Spice:196,Roast:105,Creamy:61,'Sweet notes':71,'Dry impressions':22});
});

test('explicit training field search matches only the selected original source tokens, never names or other fields',async()=>{
  const {trainingMatchLines}=await import('../js/catalog.js');
  const count=(query,trainingField)=>filterCatalog(entries,{...base,query,trainingOnly:true,trainingField});
  assert.equal(count('mint','').length,3);
  assert.equal(count('mint','ingredients').length,0);
  assert.equal(count('mint','presentation').length,3);
  assert.equal(count('ice','ingredients').length,0,'ice is not a word prefix of juice');
  assert.equal(count('ice','build').length,6);
  assert.equal(count('lemon','ingredients').length,7);
  assert.equal(count('lemon','presentation').length,5);
  const match=count('black tape','build');
  assert.deepEqual(match.map(e=>e.id),['espresso-old-fashioned']);
  assert.equal(count('black tape','ingredients').length,0);
  assert.deepEqual(trainingMatchLines(match[0],'black tape',3,'build').map(x=>x.field),['build']);
  assert.deepEqual(trainingMatchLines(match[0],'black tape',3,'ingredients'),[]);
  assert.equal(count('verdita','ice').length,0);
  assert.equal(count('candle honey','').length,1);
  assert.equal(count('candle honey','ingredients').length,0);
  assert.equal(count('candle honey','presentation').length,0);
  assert.equal(count('','presentation').length,25);
  assert.ok(trainingMatchLines(match[0],'',3,'presentation').every(row=>row.field==='presentation'));
});

test('navigation counts predict every family and category under the same remaining filters', () => {
  const scenarios = [
    {...base, family:'Whiskey',category:'Bourbon',query:'maple'},
    {...base, family:'Cocktail',category:'All',trainingOnly:true,trainingField:'presentation',query:'mint'},
    {...base, family:'Spirit',category:'Gin',scope:'favorites',favorites:new Set(entries.slice(0,80).map(e=>e.id)), members:new Set(entries.slice(0,20).map(e=>e.id))},
    {...base, family:'Wine',category:'Red Wine',dish:'chocolate',flavor:'Fruit'},
    {...base, family:'All',query:'nobody matches this'},
  ];
  for (const state of scenarios) {
    const counts = {families:new Map(),categories:new Map()};
    const options = {navigationCounts:counts,members:state.members};
    const filtered = filterCatalog(entries,state,options);
    const pool = state.members ? entries.filter(e=>state.members.has(e.id)) : entries;
    assert.deepEqual(filtered,filterCatalog(pool,state));
    for (const family of ['All',...new Set(entries.map(e=>e.family))]) {
      assert.equal(counts.families.get(family)||0,filterCatalog(pool,{...state,family,category:'All'}).length,JSON.stringify([state.query,family]));
    }
    for (const category of ['All',...new Set(entries.filter(e=>state.family==='All'||e.family===state.family).map(e=>e.category))]) {
      assert.equal(counts.categories.get(category)||0,filterCatalog(pool,{...state,category}).length,JSON.stringify([state.query,category]));
    }
  }
});

test('empty-state recovery counts predict the narrowest collection and corpus without query restrictions',()=>{
  const mixes=[
    {...base,trainingOnly:true,trainingField:'ingredients',query:'mint',family:'Wine'},
    {...base,trainingOnly:true,trainingField:'build',query:'impossible',scope:'favorites',favorites:new Set(['verdita','the-grinch']),members:new Set(['the-grinch'])},
    {...base,scope:'recent',recent:['verdita','the-grinch'],trainingOnly:true,query:'impossible'},
    {...base,scope:'favorites',favorites:new Set(['verdita']),members:new Set(['the-grinch'])},
  ];
  for(const state of mixes){
    const counts={families:new Map(),categories:new Map()};
    const result=filterCatalog(entries,state,{navigationCounts:counts,members:state.members});
    const relaxed={...base,scope:state.scope,favorites:state.favorites,recent:state.recent,trainingOnly:state.trainingOnly,trainingField:state.trainingField};
    assert.equal(counts.recovery.all,filterCatalog(entries,{...relaxed,scope:'all'}).length);
    assert.equal(counts.recovery.scope,filterCatalog(entries,relaxed).length);
    const subset=state.members?entries.filter(e=>state.members.has(e.id)):entries;
    assert.equal(counts.recovery.current,filterCatalog(subset,relaxed).length);
    assert.equal(counts.recovery.currentProfiles,filterCatalog(subset,{...relaxed,trainingOnly:false}).length);
    assert.deepEqual(result,filterCatalog(subset,state));
  }
});

test('comparison identity search retains every original name, alias and ID match and prioritizes exact names',async()=>{
  const {searchComparison}=await import('../js/catalog.js');
  const origin='makers-mark';
  const queries=[...new Set(entries.flatMap(e=>[e.name,e.id,...(e.aliases||[])])), 'bourbon','rye','single barrel','buffalo trace','red wine','suntory japanese'];
  for(const query of queries){
    const normalized=normalizeText(query);
    if(!normalized)continue;
    const terms=normalized.split(/\s+/);
    const prior=entries.filter(e=>e.id!==origin&&[e.name,e.id,...(e.aliases||[])].map(normalizeText).some(field=>terms.every(term=>field.includes(term))));
    const results=searchComparison(entries,origin,query);
    const ids=new Set(results.map(e=>e.id));
    assert.equal(ids.size,results.length);
    assert.ok(!ids.has(origin));
    for(const e of prior) assert.ok(ids.has(e.id),query+' lost '+e.id);
    const exact=prior.filter(e=>normalizeText(e.name)===normalized);
    if(exact.length)assert.ok(exact.includes(results[0]),query);
  }
  assert.equal(searchComparison(entries,origin,'buffalo trace').length,26);
  assert.equal(searchComparison(entries,origin,'suntory japanese').length,5);
  assert.equal(searchComparison(entries,origin,'red wine').length,16);
  assert.equal(searchComparison(entries,origin,'ripe cherry').length,0);
  assert.equal(searchComparison(entries,origin,'black tape').length,0);
});

test('default related references stay in the same beverage family and favor documented flavor overlap',()=>{
  for(const entry of entries) {
    const related=getRelated(entries,entry);
    assert.ok(related.every(other=>other.family===entry.family),entry.id);
  }
  assert.deepEqual(getRelated(entries,find('high-noon-black-cherry')),[]);
  const verdita=find('verdita');
  assert.ok(getRelated(entries,verdita).every(other=>verdita._flavors.filter(f=>other._flavors.includes(f)).length>=2));
  const grinch=getRelated(entries,find('the-grinch'));
  assert.ok(grinch.slice(0,2).some(other=>other.id==='grasshopper'));
  const makers=getRelated(entries,find('makers-mark'));
  assert.ok(makers.every(other=>other.category==='Bourbon'));
  assert.ok(makers.slice(0,2).some(e=>e.name==="Maker's Mark 46"&&relatedReasons(find('makers-mark'),e).includes('Same reference producer')));
  assert.deepEqual(getRelated(entries,find('plymouth-sloe-gin')).map(e=>e.name),['Plymouth Gin']);
});

test('related reasons do not count low-confidence sensory text, null identity or repeated generic tags',()=>{
  const make=(id,category,extra={})=>enrichEntry({id,name:id,family:'Spirit',category,producer:null,subtype:null,tags:['Spirit','Spirit','Fruit'],tasting:{flavor:['lemon','cherry']},research:{confidence:'Medium'},...extra});
  const origin=make('origin','A');
  const low=make('low','B',{research:{confidence:'Low'}});
  const oneTheme=make('one-theme','B',{tasting:{flavor:['cherry']}});
  const sameCategory=make('same-category','A',{research:{confidence:'Low'}});
  const shared=make('shared','B');
  assert.deepEqual(getRelated([origin,low,oneTheme,sameCategory,shared],origin).map(x=>x.id),['same-category','shared']);
  assert.deepEqual(relatedReasons(origin,sameCategory),['Same category: A']);
  assert.deepEqual(relatedReasons(origin,shared),['Same beverage family: Spirit','Shared profile themes: Citrus, Fruit']);
});

test('ingredient reference search checks only recorded ingredient words, never tasting or training text',()=>{
  const mode={...base,ingredientsOnly:true};
  assert.equal(filterCatalog(entries,mode).length,34);
  assert.deepEqual(filterCatalog(entries,{...mode,query:'mint'}).map(e=>e.id),['verdita']);
  assert.deepEqual(filterCatalog(entries,{...mode,query:'gin lime'}).map(e=>e.id),['verdita']);
  assert.equal(filterCatalog(entries,{...mode,query:'lime'}).length,5);
  assert.equal(filterCatalog(entries,{...mode,query:'ice'}).length,0);
  assert.equal(filterCatalog(entries,{...mode,query:'ginger'}).length,0);
  assert.equal(filterCatalog(entries,{...mode,query:'cream'}).length,3);
});

test('search evidence excerpts retain exact source fields and cover mixed direct/contextual query terms',async()=>{
  const {searchMatchExcerpts}=await import('../js/catalog.js');
  const big=find('the-big-lebowski');
  const exact=searchMatchExcerpts(big,'coconut cream');
  assert.equal(exact[0].field,'Ingredient reference');
  assert.equal(exact[0].line,'coconut cream (menu) OR whipped cream (training sheet)');
  const appleton=find('appleton-estate-12-year-old-rare-casks');
  const mixed=searchMatchExcerpts(appleton,'coconut cream');
  assert.equal(mixed.length,2);
  assert.ok(mixed.some(row=>row.group==='tasting notes'&&normalizeText(row.line).includes('coconut')));
  assert.ok(mixed.some(row=>row.group==='pairing text'&&appleton.pairings.restaurant.some(pair=>pair.reason===row.line)));
  const synthetic=enrichEntry({name:'Test',ingredients:['orange'],research:{caveats:['vanilla not confirmed']},pairings:{restaurant:[{name:'Cake',reason:'Chocolate topping'}]}});
  assert.deepEqual(searchMatchExcerpts(synthetic,'orange vanilla').map(({field,line})=>[field,line]),[['Ingredient reference','orange'],['Research caveat','vanilla not confirmed']]);
  assert.deepEqual(searchMatchExcerpts(synthetic,'chocolate').map(({field,line})=>[field,line]),[['Pairing reason','Chocolate topping']]);
  assert.deepEqual(searchMatchExcerpts(big,''),[]);
});

test('flavor-first previews use exact palate evidence and truthful reference/expectation stages',async()=>{
  const {tastingSummary}=await import('../js/catalog.js');
  const eligible=entries.filter(e=>e._previewLabel);
  assert.equal(eligible.length,entries.length);
  for(const e of entries){
    const summary=tastingSummary(e);
    if(summary.notes.length){
      const notes=summary.field==='Aroma'?e.tasting.aroma:e.tasting.flavor;
      assert.ok(summary.notes.every(note=>notes.includes(note)),e.id);
      assert.equal(e._preview,summary.notes.join(' · '));
    }
  }
  const t=find('colonel-eh-taylor-jr-small-batch');
  assert.ok(t);
  assert.equal(t._previewLabel,'Reference palate');
  assert.equal(t._preview,'caramel corn · butterscotch · licorice');
  const unresolved=find('membership-flight');
  assert.equal(tastingSummary(unresolved).notes.length,0);
  assert.equal(unresolved._previewLabel,'Reference needs confirmation');
  const conditional=find('chalk-hill');
  assert.equal(conditional._previewLabel,'Conditional reference palate');
  assert.match(conditional._previewScope,/2024 Sonoma Coast/);
  assert.match(conditional._preview,/Fuji apple/);
  const recipe=find('the-big-lebowski');
  assert.equal(recipe._previewLabel,'Expected palate');
  assert.match(recipe._preview,/Coconut conditional/);
  const fallback=tastingSummary({tasting:{flavor:['Not established'],aroma:['lemon']}});
  assert.deepEqual(fallback.notes,['lemon']);assert.equal(fallback.label,'Reference aroma');
});

test('unresolved bottle notes and negated palate claims never become positive flavor-filter evidence',async()=>{
  const {flavorMatchNotes,searchMatchExcerpts}=await import('../js/catalog.js');
  for(const id of ['four-roses-private-selection','the-macallan-12-year']){
    const entry=find(id);
    assert.deepEqual(entry._flavors,[],id);
    assert.deepEqual(flavorMatchNotes(entry,'Spice'),[],id);
    assert.ok(filterCatalog(entries,{...base,query:entry.name}).some(row=>row.id===id));
    assert.ok(!filterCatalog(entries,{...base,flavor:'Fruit'}).some(row=>row.id===id));
    const excerpts=searchMatchExcerpts(entry,'spice');
    assert.ok(excerpts.some(row=>row.field==='Unresolved palate text'&&row.contextual&&entry.tasting.flavor.includes(row.line)),id);
  }
  const champagne=find('perrier-jouet');
  assert.deepEqual(flavorMatchNotes(champagne,'Fruit'),[{field:'Aroma',note:'fresh fruit'}]);
  const fixture=enrichEntry({name:'Synthetic',tasting:{flavor:['Freshness; producer does not name separate palate fruits','Producer did not identify citrus character','Producer does not describe smoky notes']}});
  assert.deepEqual(fixture._flavors,[]);
  const conditional=find('chalk-hill');
  assert.ok(conditional._flavors.includes('Fruit'));
  assert.ok(searchMatchExcerpts(conditional,'Fuji apple').some(row=>row.field==='Conditional palate reference'&&row.line==='Fuji apple'));
});

test('menu lookup matches word starts and recorded aliases without incidental embedded ingredients', async () => {
  const { searchDishes }=await import('../js/catalog.js');
  const ids=query=>searchDishes(food.dishes,query).map(d=>d.id);
  assert.deepEqual(ids('ham'),['tasso-ham-mac-cheese'],'only actual ham name matches, not graham crumbs');
  assert.deepEqual(ids('fish'),['redfish'],'crawfish is not a fish lookup match');
  assert.deepEqual(ids('Frenchman Fried Oysters'),['frenchmen-fried-oysters']);
  assert.deepEqual(ids('SCorn Ribs'),['corn-ribs']);
  assert.equal(ids('crab cake')[0],'crab');
  assert.ok(ids('crab cake').includes('crab-benedict'));
  assert.ok(ids('bread').includes('cornbread'));
  assert.ok(ids('hush puppies').includes('cajun-crab-hushpuppies'));
  assert.ok(ids('jalapeno').includes('biscuits'));
  assert.ok(ids('brunch crab').includes('crab-benedict'));
  assert.equal(ids('').length,EXPECTED_ACTIVE_DISH_COUNT);
});

test('generic house cocktail related references use specific recorded terms instead of alphabetical filler',()=>{
  const lebowski=find('the-big-lebowski');
  const results=getRelated(entries,lebowski);
  const ids=results.map(x=>x.id);
  assert.ok(ids.slice(0,3).includes('hooo-lawd'));
  assert.ok(ids.slice(0,3).includes('turbo-lover-espresso-martini'));
  assert.ok(ids.includes('grasshopper'));
  for(const id of ['aperol-spritz','bellini','boujie-mimosa','breakfast-old-fashioned','endless-bloody-mary'])assert.ok(!ids.includes(id),id);
  assert.ok(relatedReasons(lebowski,find('turbo-lover-espresso-martini')).some(r=>/Shared ingredient-reference terms:.*espresso.*borghetti/i.test(r)));
  assert.ok(relatedReasons(lebowski,find('grasshopper')).some(r=>/Shared ingredient-reference terms:.*whipped cream/i.test(r)));
  assert.ok(!relatedReasons(lebowski,find('grasshopper')).includes('Same recorded subtype'));
  assert.deepEqual(getRelated(entries,find('happy-hour-margarita')),[]);
  assert.ok(getRelated(entries,find('breakfast-old-fashioned')).some(e=>e.id==='blantons-private-barrel-old-fashioned'));
  assert.ok(getRelated(entries,find('shakeys-cajun-bloody-mary')).some(e=>e.id==='endless-bloody-mary'));
});

test('specific cocktail references prioritize reciprocal recorded recipe terms and avoid category-only filler',()=>{
  const espresso=find('turbo-lover-espresso-martini');
  const ids=getRelated(entries,espresso).map(x=>x.id);
  assert.equal(ids[0],'the-big-lebowski');
  for(const id of ['hooo-lawd','espresso-old-fashioned','grasshopper'])assert.ok(ids.includes(id),id);
  for(const id of ['endless-bloody-mary','shakeys-cajun-bloody-mary','fortunate-son','blantons-private-barrel-old-fashioned'])assert.ok(!ids.includes(id),id);
  assert.ok(relatedReasons(espresso,find('the-big-lebowski')).some(reason=>/Shared ingredient-reference terms: espresso, borghetti/i.test(reason)));
  assert.ok(!relatedReasons(espresso,find('the-big-lebowski')).some(reason=>/Shared profile themes/.test(reason)),'Low sensory evidence is not promoted');
  for(const entry of entries.filter(e=>['Cocktail','Mocktail'].includes(e.family))){
    assert.ok(getRelated(entries,entry).every(other=>other.family===entry.family&&relatedReasons(entry,other).some(reason=>/Shared ingredient-reference terms|Shared profile themes|Same recorded subtype/.test(reason))),entry.id);
  }
  const historical=find('pimp-chalice');
  assert.ok(getRelated(entries,historical).some(e=>e.id==='voodoo-child'));
  assert.ok(relatedReasons(historical,find('voodoo-child')).some(r=>/yuzu.*egg white/i.test(r)));
  assert.ok(!relatedReasons(historical,find('voodoo-child')).some(r=>/Shared profile themes/.test(r)));
});

test('mint compounds never create pear or pepper matches, and exact fruit and spice inflections remain',async()=>{
  const {flavorMatchNotes}=await import('../js/catalog.js');
  const e=enrichEntry({name:'Synthetic mint',tasting:{flavor:['spearmint','peppermint'],aroma:['spearmint','peppermint']}});
  assert.deepEqual(e._flavors,['Herbal']);
  assert.deepEqual(flavorMatchNotes(e,'Fruit'),[]);
  assert.deepEqual(flavorMatchNotes(e,'Spice'),[]);
  const fruit=['pear','pears','pear-like','pear skin','blackberry','pineapple','fruitcake'];
  const spice=['pepper','peppers','peppery','peppercorn','peppercorns','pepperiness','allspice','gingerbread'];
  const positives=enrichEntry({name:'Synthetic actual fruit and spice',tasting:{flavor:[...fruit,...spice]}});
  assert.deepEqual(flavorMatchNotes(positives,'Fruit').map(row=>row.note),fruit);
  assert.deepEqual(flavorMatchNotes(positives,'Spice').map(row=>row.note),spice);
});

test('real flavor index retains only genuine fruit and spice evidence when mint is recorded',async()=>{
  const {flavorMatchNotes}=await import('../js/catalog.js');
  for(const entry of entries){
    assert.ok(flavorMatchNotes(entry,'Fruit').every(row=>!/^spearmint$/i.test(row.note)),entry.name);
    assert.ok(flavorMatchNotes(entry,'Spice').every(row=>!/^peppermint$/i.test(row.note)),entry.name);
  }
  for(const id of ['redemption-rye','suntory-toki','branca-menta','fernet-branca']){
    const entry=find(id);
    assert.ok(entry,id);assert.ok(entry._flavors.includes('Herbal'),id);
    assert.ok(!filterCatalog(entries,{...base,flavor:id==='redemption-rye'?'Fruit':'Spice'}).some(row=>row.id===id),id);
  }
  assert.ok(flavorMatchNotes(find('siete-leguas-blanco'),'Fruit').some(row=>row.note==='pear'));
});

test('explicit recorded fruit, citrus, herb and spice names count as matching profile evidence',async()=>{
  const {flavorMatchNotes}=await import('../js/catalog.js');
  const cases=[
    ['colonel-eh-taylor-jr-single-barrel','Fruit','Aroma','dried fig'],
    ['planteray-original-dark','Fruit','Aroma','dates'],
    ['casamigos-mezcal-joven','Fruit','Aroma','pomegranate'],
    ['barone-fini','Fruit','Palate','For Valdadige: honeydew'],
    ['opera-prima','Fruit','Palate','Lychee'],
    ['cointreau-lunique','Citrus','Aroma','mandarin'],
    ['redemption-rye','Herbal','Aroma','dill'],
    ['casamigos-mezcal-joven','Herbal','Aroma','oregano'],
    ['fernet-branca','Herbal','Palate','chamomile'],
    ['monkey-47-schwarzwald-dry-gin','Herbal','Aroma','lemon verbena'],
    ['woodford-reserve-rye','Spice','Aroma','cassia'],
    ['yellow-chartreuse','Spice','Palate','turmeric'],
    ['snake-oil-saloon','Spice','Aroma','jalapeño'],
    ['veuve-clicquot-rose','Spice','Aroma','saffron'],
    ['turbo-lover-espresso-martini','Roast','Aroma','cacao'],
  ];
  for(const [id,theme,field,note] of cases){
    const e=find(id);assert.ok(e,id);
    assert.ok(flavorMatchNotes(e,theme).some(r=>r.field===field&&r.note===note),id+' / '+theme+' / '+note);
    assert.ok(filterCatalog(entries,{...base,flavor:theme}).some(r=>r.id===id),id+' / '+theme);
  }
});

test('new literal terms preserve negation, avoid unrelated substrings and never turn ambiguous botanicals into herb claims',async()=>{
  const {flavorMatchNotes}=await import('../js/catalog.js');
  const mixed=enrichEntry({name:'Synthetic',tasting:{
    flavor:['figs','prunes','nectarines','black currant','tamarind','quince','lychees','candied dates','honeydew','mandarin oranges',
      'dill','oregano','chamomile','eucalyptus','lemon verbena','cassia','turmeric','jalapeño','saffron','cacao'],
    aroma:['figment','updated','mandarin-like','dillicious','botanical liqueur','coriander','No pomegranate claim','No jalapeño is established','No cacao identified']}});
  assert.deepEqual(flavorMatchNotes(mixed,'Fruit').map(r=>r.note),['figs','prunes','nectarines','black currant','tamarind','quince','lychees','candied dates','honeydew']);
  assert.deepEqual(flavorMatchNotes(mixed,'Citrus').map(r=>r.note),['mandarin oranges','lemon verbena','mandarin-like']);
  assert.deepEqual(flavorMatchNotes(mixed,'Herbal').map(r=>r.note),['dill','oregano','chamomile','eucalyptus','lemon verbena']);
  assert.deepEqual(flavorMatchNotes(mixed,'Spice').map(r=>r.note),['cassia','turmeric','jalapeño','saffron']);
  assert.deepEqual(flavorMatchNotes(mixed,'Roast').map(r=>r.note),['cacao']);
});

test('Best match puts complete word beginnings ahead of embedded text but retains the broad corpus',()=>{
  const pear=filterCatalog(entries,{...base,query:'pear'});
  const ranked=sortCatalog(pear,'relevance','pear');
  const pos=id=>ranked.findIndex(e=>e.id===id);
  assert.ok(pos('four-roses-bourbon-formerly-yellow-label')>=0);
  assert.ok(pos('four-roses-bourbon-formerly-yellow-label')<pos('spearfish-amber'));
  assert.ok(pos('four-roses-single-barrel')<pos('branca-menta'));
  assert.deepEqual(ranked.map(e=>e.id).sort(),pear.map(e=>e.id).sort());
  const exact=sortCatalog(filterCatalog(entries,{...base,query:'Spearfish Amber'}),'relevance','Spearfish Amber');
  assert.equal(exact[0].id,'spearfish-amber');
  const ice=sortCatalog(filterCatalog(entries,{...base,query:'ice'}),'relevance','ice');
  assert.equal(ice[0].id,'iced-tea');
});

test('search excerpts prioritize word beginnings and explicitly distinguish partial-only text',async()=>{
  const {searchMatchContext,searchMatchExcerpts}=await import('../js/catalog.js');
  const mixed=enrichEntry({name:'Synthetic',tasting:{flavor:['spearmint'],aroma:['pear']}});
  assert.equal(searchMatchExcerpts(mixed,'pear')[0].line,'pear');
  assert.equal(searchMatchContext(mixed,'pear').partialWord,false);
  const embedded=enrichEntry({name:'Spearfish Amber',tasting:{flavor:['spearmint']}});
  assert.equal(searchMatchContext(embedded,'pear').partialWord,true);
  assert.equal(searchMatchContext(embedded,'spearf').partialWord,false);
  assert.equal(searchMatchExcerpts(embedded,'pear')[0].line,'spearmint');
  const contextual=enrichEntry({name:'Synthetic',tasting:{flavor:['spearmint']},pairings:{restaurant:[{name:'Pear salad',reason:'Pairs with salad'}]}});
  assert.equal(searchMatchExcerpts(contextual,'pear')[0].line,'Pear salad');
});

test('prospective dish counts predict each selection under all other drink restrictions',()=>{
  const scenarios=[
    {...base,family:'Wine',flavor:'Citrus',dish:'crab-benedict'},
    {...base,family:'Whiskey',category:'Bourbon',query:'vanilla',dish:'redfish',menu:'listed'},
    {...base,trainingOnly:true,trainingField:'ingredients',query:'lime',dish:'redfish'},
    {...base,ingredientsOnly:true,query:'lime',dish:'gumbo'},
    {...base,tastingOnly:true,query:'pear',dish:'gumbo'},
    {...base,scope:'favorites',favorites:new Set(entries.slice(0,80).map(e=>e.id)),members:new Set(entries.slice(0,20).map(e=>e.id)),dish:'gumbo'},
    {...base,scope:'recent',recent:['verdita','the-grinch','1792-small-batch'],dish:'roast-chicken'},
    {...base,query:'no such drink',dish:'gumbo'}
  ];
  for(const state of scenarios){
    const counts={families:new Map(),categories:new Map(),dishes:new Map()};
    const pool=state.members?entries.filter(e=>state.members.has(e.id)):entries;
    const result=filterCatalog(entries,state,{navigationCounts:counts,members:state.members});
    assert.deepEqual(result,filterCatalog(pool,state));
    assert.equal(counts.dishes.get('')||0,filterCatalog(pool,{...state,dish:''}).length,'Any dish must predict removal of only the dish filter');
    for(const dish of food.dishes.filter(d=>d.status==='listed')){
      assert.equal(counts.dishes.get(dish.id)||0,filterCatalog(pool,{...state,dish:dish.id}).length,JSON.stringify([state.family,state.query,state.scope,dish.id]));
    }
  }
});

test('tasting-only search excludes incidental names, food text, unresolved identities and negated clauses while retaining exact stages',async()=>{
  const {tastingMatchLines}=await import('../js/catalog.js');
  const mode={...base,tastingOnly:true};
  const ids=q=>filterCatalog(entries,{...mode,query:q}).map(e=>e.id);
  assert.ok(!ids('pear').includes('spearfish-amber'));
  assert.ok(ids('pear').includes('four-roses-bourbon-formerly-yellow-label'));
  assert.ok(!ids('spearmint').includes('four-roses-private-selection'));
  assert.ok(!ids('crawfish').includes('redemption-rye'));
  assert.ok(ids('honey').length<filterCatalog(entries,{...base,query:'honey'}).length);
  const fixture=enrichEntry({id:'fixture',name:'Synthetic Pear',family:'Wine',tasting:{
    flavor:['pear','vanilla; no documented smoke','producer does not isolate a dry finish'],
    aroma:['spearmint','without chocolate','no peach','source cannot confirm vanilla extract'],body:'Silky',finish:'Long, warm finish; spice not established; coffee detail unavailable'
  },pairings:{restaurant:[{name:'Coffee ice cream',reason:'coffee pairs with dessert'}]}});
  const matches=q=>filterCatalog([fixture],{...mode,query:q}).length;
  for(const q of ['pear','vanilla','silky','warm','pear silky','spearmint','van'])assert.equal(matches(q),1,q);
  for(const q of ['smoke','dry','chocolate','spice','coffee','peach','extract','synthetic','mint'])assert.equal(matches(q),0,q);
  assert.deepEqual(tastingMatchLines(fixture,'vanilla'),[{field:'Palate',line:'vanilla; no documented smoke'}]);
  assert.deepEqual(tastingMatchLines(fixture,'silky'),[{field:'Body',line:'Silky'}]);
  assert.ok(ids('pear').every(id=>tastingMatchLines(find(id),'pear').length));
  const unresolved=enrichEntry({...fixture,id:'unresolved',research:{flavorCheck:{status:'identity-unresolved'}},tasting:{flavor:['pear']}});
  assert.equal(filterCatalog([unresolved],{...mode,query:'pear'}).length,0);
});

test('tasting Best match prioritizes exact palate words without changing explicit sorts',()=>{
  const pool=[
    enrichEntry({id:'a-prefix',name:'A prefix',family:'Wine',tasting:{flavor:['honeydew']}}),
    enrichEntry({id:'b-aroma',name:'B aroma',family:'Wine',tasting:{aroma:['honey']}}),
    enrichEntry({id:'z-palate',name:'Z palate',family:'Wine',tasting:{flavor:['honey']}}),
  ];
  assert.deepEqual(sortCatalog(pool,'relevance','honey',{tastingOnly:true}).map(e=>e.id),['z-palate','b-aroma','a-prefix']);
  assert.deepEqual(sortCatalog(pool,'name','honey',{tastingOnly:true}).map(e=>e.id),['a-prefix','b-aroma','z-palate']);
});

test('tasting stage restricts all words to the requested stage and predicts alternatives under the current filters',async()=>{
  const {tastingMatchLines}=await import('../js/catalog.js');
  const mode={...base,tastingOnly:true,query:'smoke'};
  const stageCounts={Palate:9,Aroma:16,Body:0,Finish:7};
  for(const [stage,expected] of Object.entries(stageCounts)){
    const matches=filterCatalog(entries,{...mode,tastingStage:stage});
    assert.equal(matches.length,expected,stage);
    assert.ok(matches.every(e=>tastingMatchLines(e,'smoke',stage).every(r=>r.field===stage)));
  }
  const dry={...mode,query:'dry'};
  assert.equal(filterCatalog(entries,{...dry,tastingStage:'Palate'}).length,7);
  assert.equal(filterCatalog(entries,{...dry,tastingStage:'Finish'}).length,34);
  const example=enrichEntry({id:'synthetic',name:'Synthetic',family:'Wine',tasting:{flavor:['pear'],aroma:['vanilla'],finish:'pear vanilla'}});
  assert.equal(filterCatalog([example],{...mode,query:'pear vanilla',tastingStage:'Palate'}).length,0);
  assert.deepEqual(filterCatalog([example],{...mode,query:'pear vanilla',tastingStage:'Finish'}).map(e=>e.id),['synthetic']);
  assert.deepEqual(tastingMatchLines(example,'pear','Finish'),[{field:'Finish',line:'pear vanilla'}]);
  const scenarios=[
    {...mode,tastingStage:'Body'},
    {...dry,tastingStage:'Palate',family:'Wine',dish:'redfish',flavor:'Citrus'},
    {...mode,query:'honey',tastingStage:'Aroma',scope:'favorites',favorites:new Set(entries.slice(0,80).map(e=>e.id)),members:new Set(entries.slice(0,25).map(e=>e.id))},
    {...mode,query:'',tastingStage:'Body',scope:'recent',recent:['verdita','1792-small-batch','the-grinch']}
  ];
  for(const state of scenarios){
    const counts={families:new Map(),categories:new Map(),dishes:new Map(),tastingStages:new Map()};
    const result=filterCatalog(entries,state,{navigationCounts:counts,members:state.members});
    const pool=state.members?entries.filter(e=>state.members.has(e.id)):entries;
    assert.deepEqual(result,filterCatalog(pool,state));
    for(const stage of ['',...Object.keys(stageCounts)]){
      assert.equal(counts.tastingStages.get(stage)||0,filterCatalog(pool,{...state,tastingStage:stage}).length,JSON.stringify([state.query,state.family,state.scope,stage]));
    }
    for(const dish of food.dishes.filter(d=>d.status==='listed'))assert.equal(counts.dishes.get(dish.id)||0,filterCatalog(pool,{...state,dish:dish.id}).length,dish.id);
  }
});

test('ingredient reference links preserve original lines, unique exact products and narrowly scoped recorded-name mappings',async()=>{
  const {buildIngredientReferences}=await import('../js/catalog.js');
  const {forward,reverse}=buildIngredientReferences(entries);
  const rows=[...forward.values()].flat();
  assert.equal(rows.length,17);
  assert.equal(rows.filter(r=>r.kind==='exact').length,7);
  assert.equal(rows.filter(r=>r.kind==='name').length,10);
  for(const row of rows){
    assert.ok(find(row.recipeId).ingredients.includes(row.line));
    assert.ok(['Cocktail','Mocktail'].includes(find(row.recipeId).family));
    assert.ok(!['Cocktail','Mocktail'].includes(find(row.productId).family));
    assert.ok(reverse.get(row.productId).includes(row));
  }
  assert.deepEqual(forward.get('espresso-old-fashioned').map(r=>[r.line,r.productId,r.kind]),[
    ['Old Forester Rye','old-forester-rye','exact'],
    ['Licor 43','licor-43-original','name']
  ]);
  assert.deepEqual(reverse.get('grey-goose-vodka').map(r=>r.recipeId).sort(),['pimp-chalice','shakeys-cajun-bloody-mary']);
  assert.ok(!forward.get('jameoretto-sour').some(r=>r.line==='Jameson'));
  assert.ok(!forward.get('pimp-chalice').some(r=>r.line.includes('Chartreuse')));
  assert.ok(!forward.has('blantons-private-barrel-old-fashioned'));
  assert.ok(!forward.has('snake-oil-saloon'));
});
test('ingredient reference resolution rejects duplicate matches, missing/renamed mapped targets and unresolved identities',async()=>{
  const {buildIngredientReferences}=await import('../js/catalog.js');
  const recipe=enrichEntry({id:'recipe',name:'Recipe',family:'Cocktail',ingredients:['Grey Goose Vodka','Grey Goose Vodka','grey goose vodka','Licor 43','white chocolate','Old Forester Rye OR bourbon']});
  const vodka=find('grey-goose-vodka'),licor=find('licor-43-original'),rye=find('old-forester-rye');
  const unique=buildIngredientReferences([recipe,vodka,licor,rye]);
  assert.deepEqual(unique.forward.get('recipe').map(r=>r.productId),[vodka.id,licor.id]);
  assert.equal(unique.reverse.get(vodka.id).length,1);
  assert.ok(!buildIngredientReferences([recipe,vodka,{...vodka,id:'other'},rye]).forward.has('recipe'));
  assert.ok(!buildIngredientReferences([recipe,{...vodka,_previewLabel:'Reference needs confirmation'}, {...licor,name:'Different expression'},rye]).forward.has('recipe'));
});

test('training ingredient navigation retains exact original source page and line without merging the menu reference',async()=>{
  const {buildIngredientReferences}=await import('../js/catalog.js');
  const {getBuildSheet}=await import('../js/build-sheets.js');
  const {forward,trainingForward,trainingReverse}=buildIngredientReferences(entries);
  const rows=[...trainingForward.values()].flat();
  assert.equal(rows.length,17);
  for(const row of rows){
    const sheet=getBuildSheet(find(row.recipeId));
    assert.equal(sheet.page,row.page);
    assert.ok(sheet.text.ingredients.includes(row.line),row.line);
    assert.ok(trainingReverse.get(row.productId).includes(row));
  }
  assert.equal(forward.has('snake-oil-saloon'),false);
  assert.deepEqual(trainingForward.get('snake-oil-saloon'),[{recipeId:'snake-oil-saloon',productId:'corazon-tequila-blanco',page:11,line:'1.0 oz Corazon Blanco',kind:'name'}]);
  assert.equal(trainingForward.get('pimp-chalice').some(row=>row.line.includes('Chartreuse')),false);
  assert.equal(trainingForward.has('voodoo-smoked-old-fashioned'),false);
  const missing=buildIngredientReferences([find('snake-oil-saloon'),{...find('corazon-tequila-blanco'),name:'Other expression'}]);
  assert.equal(missing.trainingForward.size,0);
});

test('numeric product reference ABV ranges exclude menu-designated and unconfirmed strengths with exact boundaries',async()=>{
  const {matchesStrengthScope,STRENGTH_SCOPES}=await import('../js/catalog.js');
  const valid=abv=>({abv,confirmation:'reference-bottling'});
  for(const [abv,band] of [[0,'reference-up-to-15'],[15,'reference-up-to-15'],[15.01,'reference-15-to-40'],[40,'reference-15-to-40'],[40.01,'reference-over-40'],[100,'reference-over-40']]){
    assert.ok(matchesStrengthScope(valid(abv),band));
    assert.equal(['reference-up-to-15','reference-15-to-40','reference-over-40'].filter(key=>matchesStrengthScope(valid(abv),key)).length,1);
  }
  for(const strength of [{abv:0,confirmation:'menu-designation'},{abv:12,confirmation:'label-required'},{abv:12,confirmation:'vintage-dependent'},{abv:40,confirmation:'recipe-dependent'},valid(-1),valid(101),valid(NaN)]){
    assert.ok(['reference-up-to-15','reference-15-to-40','reference-over-40'].every(key=>!matchesStrengthScope(strength,key)));
  }
  assert.equal(filterCatalog(entries,{...base,strengthScope:'reference-up-to-15'}).length,15);
  assert.equal(filterCatalog(entries,{...base,strengthScope:'reference-15-to-40'}).length,78);
  assert.equal(filterCatalog(entries,{...base,strengthScope:'reference-over-40'}).length,130);
  assert.equal(filterCatalog(entries,{...base,strengthScope:'menu-nonalcoholic'}).length,11);
  assert.equal(filterCatalog(entries,{...base,strengthScope:'reference'}).length,223);
  const scenarios=[
    {...base,strengthScope:'reference-up-to-15',dish:'roast-chicken',flavor:'Fruit'},
    {...base,strengthScope:'menu-nonalcoholic',scope:'favorites',favorites:new Set(entries.slice(0,80).map(e=>e.id)),members:new Set(entries.slice(0,40).map(e=>e.id))},
    {...base,strengthScope:'reference-over-40',tastingOnly:true,tastingStage:'Palate',query:'smoke',dish:'roast-chicken'},
    {...base,strengthScope:'reference-up-to-15',family:'Wine',query:'citrus'}
  ];
  for(const state of scenarios){
    const counts={families:new Map(),categories:new Map(),dishes:new Map(),tastingStages:new Map(),strengths:new Map()};
    const result=filterCatalog(entries,state,{navigationCounts:counts,members:state.members});
    const pool=state.members?entries.filter(e=>state.members.has(e.id)):entries;
    assert.deepEqual(result,filterCatalog(pool,state));
    for(const key of ['',...Object.keys(STRENGTH_SCOPES)])assert.equal(counts.strengths.get(key)||0,filterCatalog(pool,{...state,strengthScope:key}).length,JSON.stringify([state.scope,state.query,key]));
    for(const dish of food.dishes.filter(d=>d.status==='listed'))assert.equal(counts.dishes.get(dish.id)||0,filterCatalog(pool,{...state,dish:dish.id}).length,dish.id);
    if(state.tastingOnly)for(const stage of ['','Palate','Aroma','Body','Finish'])assert.equal(counts.tastingStages.get(stage)||0,filterCatalog(pool,{...state,tastingStage:stage}).length,stage);
  }
});

test('supplemental name matching is separate, accent-insensitive, and does not infer generic ingredients',async()=>{
  const {findSupplementalProductMatches}=await import('../js/catalog.js');
  const {buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  const index=buildSupplementalRecipeReferences(entries);
  const match=q=>findSupplementalProductMatches(index,q);
  assert.deepEqual([...new Set([...match('Caffe Borghetti').values()].flat().map(r=>r.product.id))],['caffe-borghetti']);
  assert.equal(match('Caffe Borghetti').size,3);
  assert.equal(match('Tempus Fugit Crème de Cacao').size,2);
  assert.equal(match('Cocchi Americano white').size,1);
  assert.deepEqual([...match('Angostura Aromatic Bitters').keys()].sort(),['blantons-private-barrel-old-fashioned','breakfast-old-fashioned','fortunate-son']);
  assert.deepEqual([...findSupplementalProductMatches(index,'Angostura',{trainingOnly:true,trainingField:'presentation'}).keys()],['fortunate-son']);
  assert.deepEqual([...findSupplementalProductMatches(index,'Angostura',{trainingOnly:true,trainingField:'ingredients'}).keys()],['breakfast-old-fashioned']);
  assert.equal(findSupplementalProductMatches(index,'Angostura',{trainingOnly:true,trainingField:'ice'}).size,0);
  const chinola=match('Chinola');
  assert.deepEqual([...chinola.keys()],['the-mixtress']);
  assert.equal(chinola.get('the-mixtress')[0].product.referenceOnly,true);
  for(const query of ['rum','gin','liqueur','white','bitters','aromatic','creme de cacao','Chinola mango','Chinola guava','Benchmark Full Proof','Chartreuse','orange bitters','coffee','ca',''])assert.equal(match(query).size,0,query);
  const counts={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),supplementalCandidates:match('Caffe Borghetti'),supplementalEligible:new Set()};
  const selection={...base,query:'Caffe Borghetti'};
  assert.equal(filterCatalog(entries,selection,{navigationCounts:counts}).length,0);
  assert.deepEqual([...counts.supplementalEligible].sort(),['hooo-lawd','the-big-lebowski','turbo-lover-espresso-martini']);
  counts.supplementalEligible.clear();
  assert.equal(filterCatalog(entries,{...selection,family:'Wine'},{navigationCounts:counts}).length,0);
  assert.equal(counts.supplementalEligible.size,0);
  counts.supplementalEligible.clear();
  filterCatalog(entries,{...selection,scope:'favorites',favorites:new Set(['hooo-lawd','the-big-lebowski'])},{navigationCounts:counts,members:new Set(['hooo-lawd'])});
  assert.deepEqual([...counts.supplementalEligible],['hooo-lawd']);
  counts.supplementalEligible.clear();
  filterCatalog(entries,{...selection,trainingOnly:true,trainingField:'ice'},{navigationCounts:counts});
  assert.equal(counts.supplementalEligible.size,0);
  counts.supplementalEligible.clear();
  filterCatalog(entries,{...selection,tastingOnly:true},{navigationCounts:counts});
  assert.equal(counts.supplementalEligible.size,0);
});

test('product note lookup covers all exact names and counts only recipes satisfying every non-query filter',async()=>{
  const {findSupplementalProductMatches}=await import('../js/catalog.js');
  const {buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  const index=buildSupplementalRecipeReferences(entries);
  for(const [product,rows] of index){
    const match=findSupplementalProductMatches(index,rows[0].product.name);
    assert.deepEqual([...match.values()].flat().filter(row=>row.product.id===product).map(row=>row.recipeId).sort(),rows.map(row=>row.recipeId).sort(),product);
  }
  const query='Borghetti';
  const candidates=findSupplementalProductMatches(index,query);
  const dish=entries.find(e=>e.id==='hooo-lawd').pairings.restaurant[0].dishId;
  for(const extra of [{dish},{dish:'unavailable'},{flavor:'Roast'},{flavor:'Smoke'},{menu:'listed'},{menu:'not-found'},{strengthScope:'reference'},{strengthScope:'unconfirmed'},{scope:'recent',recent:['hooo-lawd']},{confidence:'Low'},{pairingsOnly:true},{caveatsOnly:true},{category:'Wine'},{pendingDish:'unknown'}]){
    const selection={...base,...extra,query};
    const counts={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),supplementalCandidates:candidates,supplementalEligible:new Set()};
    filterCatalog(entries,selection,{navigationCounts:counts});
    const expected=selection.pendingDish?[]:filterCatalog(entries,{...selection,query:''}).filter(e=>candidates.has(e.id)).map(e=>e.id).sort();
    assert.deepEqual([...counts.supplementalEligible].sort(),expected,JSON.stringify(extra));
  }
});

test('Brancamenta and menu Fernet-Menta resolve the existing Branca Menta profile and exact separate recipe lines',async()=>{
  const {buildIngredientReferences,findSupplementalProductMatches}=await import('../js/catalog.js');
  const {buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  for(const query of ['Brancamenta','Fernet-Menta']){
    const result=sortCatalog(filterCatalog(entries,{...base,query}), 'relevance',query);
    assert.equal(result[0].id,'branca-menta');
  }
  const {forward,trainingForward,reverse}=buildIngredientReferences(entries);
  assert.ok(forward.get('hooo-lawd').some(row=>row.productId==='branca-menta'&&row.line==='Brancamenta'));
  assert.ok(trainingForward.get('hooo-lawd').some(row=>row.productId==='branca-menta'&&row.page===24&&row.line==='1 oz Fernet Menta'));
  assert.equal(reverse.get('branca-menta').length,1);
  assert.equal(findSupplementalProductMatches(buildSupplementalRecipeReferences(entries),'Brancamenta').size,0);
  assert.equal(entries.length,359);
});

test('the Corazon Reposado note is discoverable by distinct producer name, not generic style words',async()=>{
  const {findSupplementalProductMatches}=await import('../js/catalog.js');
  const {buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  const index=buildSupplementalRecipeReferences(entries);
  for(const query of ['Corazon Reposado','Corazón Reposado Tequila']){
    assert.deepEqual([...findSupplementalProductMatches(index,query).keys()].sort(),['blanche-devereaux-vol-2','blanche-devereaux-vol-3']);
  }
  for(const query of ['Reposado','Tequila','Reposado Tequila','Corazon Blanco'])assert.equal(findSupplementalProductMatches(index,query).size,0,query);
});

test('source-scoped cocktail menu sections preserve overlap and exclude historical or inferred items',async()=>{
  const {getCocktailMenuSections,COCKTAIL_MENU_SECTIONS,COCKTAIL_MENU_SECTIONS_CHECKED_AT}=await import('../js/catalog.js');
  assert.equal(COCKTAIL_MENU_SECTIONS_CHECKED_AT,'2026-12-24');
  assert.deepEqual(Object.keys(COCKTAIL_MENU_SECTIONS),['cocktails','spirit-forward','frozen','brunch','after-dinner','happy-hour']);
  const sections=Object.keys(COCKTAIL_MENU_SECTIONS);
  assert.deepEqual(sections.map(key=>entries.filter(entry=>getCocktailMenuSections(entry).includes(key)).length),[12,4,2,7,5,8]);
  assert.equal(entries.filter(e=>getCocktailMenuSections(e).length).length,30);
  const get=id=>entries.find(e=>e.id===id);
  assert.deepEqual(getCocktailMenuSections(get('frozen-bourbon-milk-punch')),['frozen','after-dinner','happy-hour']);
  assert.deepEqual(getCocktailMenuSections(get('turbo-lover-espresso-martini')),['cocktails','after-dinner']);
  assert.deepEqual(getCocktailMenuSections(get('blanche-devereaux-vol-2')),[]);
  assert.deepEqual(getCocktailMenuSections(get('blanche-devereaux-vol-3')),['cocktails']);
  assert.deepEqual(getCocktailMenuSections(get('high-noon-black-cherry')),[]);
  assert.deepEqual(getCocktailMenuSections({...get('fortunate-son'),id:'invented',family:'Cocktail'}),[]);
  assert.deepEqual(getCocktailMenuSections({...get('blanche-devereaux-vol-3'),menu:{status:'not-found'}}),[]);
});

test('menu section filter intersects all other collection filters without adding historical or noncocktail records',async()=>{
  const {getCocktailMenuSections,findSupplementalProductMatches}=await import('../js/catalog.js');
  const {buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  for(const menuSection of ['frozen','brunch','after-dinner','happy-hour']){
    for(const extra of [{},{family:'Wine'},{menu:'not-found'},{query:'bourbon'},{trainingOnly:true},{scope:'favorites',favorites:new Set(['frozen-bourbon-milk-punch','frozen-hurricane'])}]){
      const state={...base,...extra};
      const expected=filterCatalog(entries,state).filter(e=>getCocktailMenuSections(e).includes(menuSection)).map(e=>e.id);
      assert.deepEqual(filterCatalog(entries,{...state,menuSection}).map(e=>e.id),expected,JSON.stringify(extra));
    }
  }
  const candidates=findSupplementalProductMatches(buildSupplementalRecipeReferences(entries),'Corazon Reposado');
  const counts={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),supplementalCandidates:candidates,supplementalEligible:new Set()};
  filterCatalog(entries,{...base,query:'Corazon Reposado',menuSection:'cocktails'},{navigationCounts:counts});
  assert.deepEqual([...counts.supplementalEligible],['blanche-devereaux-vol-3']);
});

test('prospective menu-section counts ignore only their own selection and other counts retain the section',async()=>{
  const {COCKTAIL_MENU_SECTIONS}=await import('../js/catalog.js');
  const dish=entries.find(e=>e.id==='frozen-bourbon-milk-punch').pairings.restaurant[0]?.dishId;
  for(const extra of [{},{family:'Cocktail'},{family:'Wine'},{query:'bourbon'},{dish},{flavor:'Fruit'},{strengthScope:'unconfirmed'},{menu:'not-found'},{trainingOnly:true,trainingField:'ingredients',query:'cream'},{tastingOnly:true,tastingStage:'Palate',query:'vanilla'},{scope:'favorites',favorites:new Set(['frozen-bourbon-milk-punch','hooo-lawd','frozen-hurricane'])}]){
    const state={...base,...extra,menuSection:'after-dinner'};
    const counts={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),tastingStages:new Map(),menuSections:new Map()};
    filterCatalog(entries,state,{navigationCounts:counts});
    for(const menuSection of ['',...Object.keys(COCKTAIL_MENU_SECTIONS)]){
      assert.equal(counts.menuSections.get(menuSection)||0,filterCatalog(entries,{...state,menuSection}).length,JSON.stringify({extra,menuSection}));
    }
    for(const family of ['All','Cocktail','Wine'])assert.equal(counts.families.get(family)||0,filterCatalog(entries,{...state,family,category:'All'}).length);
    for(const strengthScope of ['','reference','unconfirmed'])assert.equal(counts.strengths.get(strengthScope)||0,filterCatalog(entries,{...state,strengthScope}).length);
  }
});

test('menu-only product lookups are excluded from original training scope and generic ingredient style queries',async()=>{
  const {findSupplementalProductMatches}=await import('../js/catalog.js');
  const {buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  const index=buildSupplementalRecipeReferences(entries);
  for(const [query,expected] of [['Charleston Fresh Veggie','shakeys-cajun-bloody-mary'],['Irvine Vodka','endless-bloody-mary'],['Zing Zang Bloody Mary Mix','endless-bloody-mary']]){
    assert.deepEqual([...findSupplementalProductMatches(index,query).keys()],[expected]);
    assert.equal(findSupplementalProductMatches(index,query,{trainingOnly:true}).size,0);
  }
  for(const query of ['Bloody Mary Mix','vodka','Fresh Veggie','Mary'])assert.equal(findSupplementalProductMatches(index,query).size,0,query);
  assert.equal(findSupplementalProductMatches(index,'Caffè Borghetti',{trainingOnly:true}).size,3);
});

test('reviewed exact menu and original-training spellings rank the canonical profile without merging identities',async()=>{
  const {searchComparison}=await import('../js/catalog.js');
  const aliases=[
    ['Grey Whale Gin','gray-whale-gin'],['Liquor 43','licor-43-original'],
    ['Fortunare Son','fortunate-son'],['Acqua Pana','aqua-panna'],
    ['San Pelligrino','san-pellegrino'],['St George Terrior','st-george-terroir-gin'],
    ['Forteleza Reposado','fortaleza-reposado'],['Forteleza Añejo','fortaleza-anejo'],
    ['Herrandura Blanco','herradura-blanco'],['Herrandura Reposado','herradura-reposado'],
    ['Herrandura Añejo','herradura-anejo'],['Fernet Mentha','branca-menta'],
    ['Svedke Vodko','svedka-vodka'],
  ];
  for(const [query,id] of aliases){
    const results=sortCatalog(filterCatalog(entries,{...base,query}),'relevance',query);
    assert.equal(results[0]?.id,id,query);
    assert.equal(searchComparison(entries,'not-a-profile',query)[0]?.id,id,query);
    assert.ok(find(id).aliases.includes(query),query);
  }
  const grey=sortCatalog(filterCatalog(entries,{...base,query:'Grey Whale Gin'}),'relevance','Grey Whale Gin');
  assert.ok(grey.some(row=>row.id==='pimp-chalice'));
  assert.equal(entries.length,359);
  assert.equal(normalizeCatalog({entries:[{...payload.entries.find(e=>e.id==='gray-whale-gin'),name:'Unrelated Gin'}]})[0].aliases.includes('Grey Whale Gin'),false);
  assert.equal(filterCatalog(entries,{...base,query:'Epsolon'}).some(e=>e.id==='espolon-blanco'),false,'ambiguous menu brand does not establish an expression');
});

test('source spelling aliases do not broaden exact training fields into product or tasting search',()=>{
  for(const [query,id] of [['Grey Whale Gin','pimp-chalice'],['Liquor 43','frozen-bourbon-milk-punch']]){
    const result=filterCatalog(entries,{...base,query,trainingOnly:true,trainingField:'ingredients'});
    assert.deepEqual(result.map(e=>e.id),[id],query);
    assert.equal(filterCatalog(entries,{...base,query,trainingOnly:true,trainingField:'ice'}).length,0);
    assert.equal(filterCatalog(entries,{...base,query,tastingOnly:true}).length,0);
  }
});

test('exact reviewed spelling matches explain which original source supplied the navigation alias',async()=>{
  const {searchMatchExcerpts}=await import('../js/catalog.js');
  for(const [id,query,field] of [
    ['gray-whale-gin','Grey Whale Gin','Original training spelling · p27'],
    ['licor-43-original','Liquor 43','Menu / original training spelling · p16'],
    ['fortunate-son','Fortunare Son','Menu spelling'],
    ['fortaleza-reposado','Forteleza Reposado','Menu spelling'],
    ['branca-menta','Fernet Mentha','Menu spelling'],
  ]){
    const rows=searchMatchExcerpts(find(id),query);
    assert.deepEqual(rows[0],{group:'name / identity',field,line:query,contextual:false},query);
  }
  assert.ok(searchMatchExcerpts(find('gray-whale-gin'),'Gray Whale Gin').some(row=>row.field==='Name or alias'&&row.line==='Gray Whale Gin'));
});

test('explicit menu Silver names locate the reviewed blanco references without a generic or variant-wide mapping',async()=>{
  const {searchMatchExcerpts,searchComparison}=await import('../js/catalog.js');
  const pairs=[
    ['Casamigos Silver','casamigos-blanco'],['Corazon Silver','corazon-tequila-blanco'],
    ['Forteleza Silver','fortaleza-blanco'],['Siete Leguas Silver','siete-leguas-blanco'],
    ['Stoli Elite','elit-vodka-by-stoli'],['Aqua Panna','aqua-panna'],
  ];
  for(const [query,id] of pairs){
    const result=sortCatalog(filterCatalog(entries,{...base,query}),'relevance',query);
    assert.equal(result[0]?.id,id,query);
    assert.equal(searchComparison(entries,'no-profile',query)[0]?.id,id,query);
    assert.equal(searchMatchExcerpts(find(id),query)[0].field,query==='Aqua Panna'?'Historical catalog spelling':'Menu spelling',query);
  }
  const original=payload.entries.find(e=>e.id==='fortaleza-blanco');
  assert.deepEqual(find('fortaleza-blanco').strength,original.strength);
  assert.deepEqual(find('fortaleza-blanco').research,original.research);
  assert.equal(filterCatalog(entries,{...base,query:'Forteleza Still Strength'}).length,0);
});

test('documented independent-review alternate product names stay distinct from menu and training spellings',async()=>{
  const {searchMatchExcerpts,searchComparison}=await import('../js/catalog.js');
  for(const [query,id] of [
    ['Cuarenta Y Tres','licor-43-original'],['Cuarenta Y Tres liqueur','licor-43-original'],
    ['Saint Germain','stgermain-elderflower-liqueur'],
  ]){
    const result=sortCatalog(filterCatalog(entries,{...base,query}),'relevance',query);
    assert.equal(result[0]?.id,id,query);
    assert.equal(searchComparison(entries,'',query)[0]?.id,id,query);
    assert.equal(searchMatchExcerpts(find(id),query)[0].field,'Alternate name · independent review');
    assert.equal(filterCatalog(entries,{...base,query,trainingOnly:true,trainingField:'ingredients'}).length,0,query);
  }
  assert.equal(searchMatchExcerpts(find('licor-43-original'),'Liquor 43')[0].field,'Menu / original training spelling · p16');
});

test('case-only American whiskey category labels share one eight-profile navigation facet without changing source data',async()=>{
  const {getCategories}=await import('../js/catalog.js');
  const original=payload.entries.filter(e=>e.family==='Whiskey'&&/^american whiskey$/i.test(e.category));
  assert.equal(original.length,8);
  assert.deepEqual(getCategories(entries,'Whiskey').filter(c=>/^american whiskey$/i.test(c.name)),[{name:'American whiskey',count:8}]);
  assert.equal(deriveFacets(entries).categoryCounts.get('Whiskey::American whiskey'),8);
  assert.equal(deriveFacets(entries).categoryCounts.has('Whiskey::American Whiskey'),false);
  for(const category of ['American whiskey','American Whiskey']){
    const state={...base,family:'Whiskey',category};
    assert.deepEqual(filterCatalog(entries,state).map(e=>e.id).sort(),original.map(e=>e.id).sort());
    const counts={families:new Map(),categories:new Map()};
    assert.equal(filterCatalog(entries,state,{navigationCounts:counts}).length,8);
    assert.equal(counts.categories.get('American whiskey'),8);
    assert.equal(counts.categories.has('American Whiskey'),false);
  }
  assert.equal(original.filter(e=>e.category==='American Whiskey').length,2);
  const legacy=original.find(e=>e.category==='American Whiskey');
  assert.equal(find(legacy.id).recordedCategory,'American Whiskey');
  assert.deepEqual(find(legacy.id).sourceRecord,legacy.sourceRecord);
  assert.deepEqual(normalizeCatalog({entries:[{id:'unrelated',family:'Spirit',category:'American Whiskey',name:'Synthetic'}]})[0].category,'American Whiskey');
});

test('standard Santa Teresa 1796 full independent-review name resolves without mapping the coffee-cask variant',async()=>{
  const {searchMatchExcerpts,searchComparison}=await import('../js/catalog.js');
  const query='Santa Teresa 1796 Triple-Aged Solera Rum';
  assert.equal(sortCatalog(filterCatalog(entries,{...base,query}),'relevance',query)[0]?.id,'santa-teresa-1796');
  assert.equal(searchComparison(entries,'',query)[0]?.id,'santa-teresa-1796');
  assert.equal(searchMatchExcerpts(find('santa-teresa-1796'),query)[0].field,'Alternate name · independent review');
  assert.equal(searchComparison(entries,'',query+' Arabica Coffee Cask Finish').some(e=>e.id==='santa-teresa-1796'),false);
});

test('unresolved identities without usable tasting notes do not get unrelated category-only suggestions',()=>{
  const bardstown=find('bardstown-bourbon-company-cabernet-finished-bourbon');
  assert.deepEqual(getRelated(entries,bardstown),[]);
  const fourRoses=find('four-roses-private-selection');
  const related=getRelated(entries,fourRoses);
  assert.equal(related.length,3);
  assert.ok(related.every(other=>relatedReasons(fourRoses,other).includes('Same reference producer')));
  // Unknown flight contents cannot be inferred from another venue-defined flight.
  assert.deepEqual(getRelated(entries,find('membership-flight')),[]);
});
