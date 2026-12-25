import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { COCKTAIL_BUILD_SHEETS, getBuildSheet } from '../js/build-sheets.js';
const root = new URL('../', import.meta.url);
const entries = JSON.parse(readFileSync(new URL('data/drinks.json', root), 'utf8')).entries;

test('25 cocktail profiles map to distinct original PDF pages; other families are untouched', () => {
  assert.equal(Object.keys(COCKTAIL_BUILD_SHEETS).length, 25);
  assert.equal(new Set(Object.values(COCKTAIL_BUILD_SHEETS).map((sheet) => sheet.page)).size, 25);
  assert.equal(readdirSync(new URL('assets/build-sheets/', root)).filter((name) => name.endsWith('.pdf')).length, 25);
  for (const [id, sheet] of Object.entries(COCKTAIL_BUILD_SHEETS)) {
    assert.equal(entries.find((entry) => entry.id === id)?.family, 'Cocktail', id);
    assert.match(sheet.href, /^\.\/assets\/build-sheets\/[a-z0-9-]+\.pdf$/);
    assert.equal(readFileSync(new URL(sheet.href, root)).subarray(0, 5).toString(), '%PDF-');
  }
  for (const entry of entries.filter((entry) => entry.family !== 'Cocktail')) assert.equal(getBuildSheet(entry), null);
});

test('missing builds and recipe versions are not replaced by similar cocktails', () => {
  const missing = entries.filter((entry) => entry.family === 'Cocktail' && !getBuildSheet(entry)).map((entry) => entry.id).sort();
  assert.deepEqual(missing, ['aperol-spritz', 'bellini', 'blantons-private-barrel-old-fashioned', 'bottomless-mimosa', 'boujie-mimosa', 'endless-bloody-mary', 'happy-hour-margarita', 'house-old-fashioned', 'the-grinch'].sort());
  assert.equal(COCKTAIL_BUILD_SHEETS['blanche-devereaux-vol-2'].page, 29);
  assert.equal(COCKTAIL_BUILD_SHEETS['blanche-devereaux-vol-3'].page, 4);
  assert.equal(COCKTAIL_BUILD_SHEETS['gris-gris-rita'].page, 6);
  assert.equal(COCKTAIL_BUILD_SHEETS['the-mixtress'].page, 10);
  assert.match(COCKTAIL_BUILD_SHEETS['the-big-lebowski'].note, /coconut cream/);
});

test('each original PDF has an independent text reference with separate ingredients, ice, presentation and build', () => {
  for (const [id,sheet] of Object.entries(COCKTAIL_BUILD_SHEETS)) {
    assert.ok(sheet.text, id);
    for (const key of ['ingredients','ice','presentation','build']) {
      assert.ok(Array.isArray(sheet.text[key]) && sheet.text[key].length, id+' '+key);
      assert.ok(sheet.text[key].every(line=>typeof line==='string' && line.trim()),id);
    }
  }
  const get=id=>COCKTAIL_BUILD_SHEETS[id].text;
  assert.deepEqual(get('saint-vallencourt').build,['4.25 oz Saint Vallencourt Batch','Whip Shake, Dirty Dump, Top with Pellet Ice']);
  assert.ok(get('breakfast-old-fashioned').ingredients.includes('1 Brown Sugar Cube'));
  assert.ok(get('the-big-lebowski').ingredients.includes('1 oz Whipped Cream'));
  assert.ok(get('turbo-lover-espresso-martini').ingredients.includes('0.5 Borghetti'));
  assert.ok(get('voodoo-child').ingredients.includes('0.25 Macallan 12'));
  assert.ok(get('verdita').ingredients.includes('.25 voz Cocchi Americano'));
  assert.deepEqual(get('frozen-hurricane').ingredients,['Papa’s Pilar Blonde','Hurricane Mix']);
  assert.deepEqual(get('frozen-hurricane').build,['Pour from Machine & Garnish']);
  assert.ok(get('blanche-devereaux-vol-2').build.some(x=>x.includes('2.75 oz BD')));
  assert.ok(get('blanche-devereaux-vol-3').build.some(x=>x.includes('1.75 oz Blanche Vol. 3')));
  assert.ok(!get('blanche-devereaux-vol-3').ingredients.some(x=>x.includes('St Germain')));
});

test('six reviewed recipe contrasts use exact original training lines and separate current menu reference scope',async()=>{
  const {getRecipeContrast}=await import('../js/build-sheets.js');
  assert.equal(typeof getRecipeContrast,'function');
  const expected={
    'the-big-lebowski':['difference',23],
    'breakfast-old-fashioned':['difference',22],
    'saint-vallencourt':['specificity',9],
    'snake-oil-saloon':['specificity',11],
    'gris-gris-rita':['specificity',6],
    'blanche-devereaux-vol-3':['menu-warning',4],
  };
  for(const e of entries){
    const contrast=getRecipeContrast(e);
    if(!expected[e.id]){assert.equal(contrast,null,e.id);continue;}
    assert.equal(contrast.kind,expected[e.id][0]);
    assert.equal(contrast.page,expected[e.id][1]);
    const sheet=getBuildSheet(e);
    assert.equal(contrast.href,sheet.href);
    assert.equal(contrast.menuUrl,'https://voodoobayou.com/menu/');
    assert.equal(contrast.checkedAt,'2026-12-23');
    for(const row of contrast.training) assert.ok(sheet.text[row.field].includes(row.line),e.id);
    assert.ok(contrast.training.length>=1);
    assert.ok(contrast.confirm);
  }
  assert.deepEqual(getRecipeContrast(entries.find(e=>e.id==='the-big-lebowski')).training.map(x=>x.line),['1 oz Whipped Cream','Powdered Nutmeg']);
  assert.equal(getRecipeContrast({family:'Whiskey',id:'the-big-lebowski',menu:{status:'listed'}}),null);
  assert.equal(getRecipeContrast({family:'Cocktail',id:'the-big-lebowski',menu:{status:'not-found'}}),null);
});

test('supplemental ingredient notes are exact source-scoped references, not catalog profiles or inferred brands',async()=>{
  const {getSupplementalIngredientNotes}=await import('../js/build-sheets.js');
  const {readFileSync}=await import('node:fs');
  const entries=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
  const get=id=>entries.find(e=>e.id===id);
  const all=entries.flatMap(e=>getSupplementalIngredientNotes(e));
  assert.equal(new Set(all.map(n=>n.product.id)).size,22);
  assert.equal(new Set(all.map(n=>n.recipeId)).size,21);
  assert.equal(all.length,30);
  assert.equal(all.filter(n=>n.catalogLine).length,21);
  assert.equal(all.filter(n=>n.trainingLine).length,26);
  for(const row of all){
    assert.match(row.product.sourceUrl,/^https:\/\//);
    assert.ok(row.product.notes.length);
    assert.equal(row.product.checkedAt,row.product.referenceOnly?'2026-12-25':'2026-12-24');
    assert.ok(!entries.some(e=>e.id===row.product.id));
    const sheet=getBuildSheet(get(row.recipeId));
    if(row.trainingLine){assert.equal(sheet.page,row.page);assert.ok(['ingredients','build','ice','presentation'].includes(row.trainingField));assert.ok(sheet.text[row.trainingField].includes(row.trainingLine));}
    else {assert.equal(row.page,null);assert.equal(row.trainingField,null);assert.equal(row.href,null);assert.ok(row.catalogLine&&row.product.menuContext);}
    if(row.catalogLine)assert.ok(get(row.recipeId).ingredients.includes(row.catalogLine));
  }
  const snake=getSupplementalIngredientNotes(get('snake-oil-saloon'));
  assert.equal(snake[0].product.name,'Ancho Reyes Verde');
  assert.equal(snake[0].catalogLine,null);
  const grass=getSupplementalIngredientNotes(get('grasshopper'));
  assert.equal(grass.length,2);
  assert.ok(grass.every(n=>n.catalogLine===null));
  const bully=getSupplementalIngredientNotes({...get('voodoo-child'),ingredients:['Bulleit Rye']});
  assert.equal(bully[0].catalogLine,null);
  assert.equal(getSupplementalIngredientNotes({...get('the-mixtress'),family:'Spirit'}).length,0);
  assert.equal(getSupplementalIngredientNotes(get('the-grinch')).length,0);
});

test('additional ingredient notes distinguish named products from generic brand and style mentions',async()=>{
  const {getSupplementalIngredientNotes}=await import('../js/build-sheets.js');
  const get=id=>entries.find(e=>e.id===id);
  const rows=id=>getSupplementalIngredientNotes(get(id));
  assert.equal(rows('verdita').length,4);
  const americano=rows('verdita').find(n=>n.product.id==='cocchi-americano');
  assert.match(americano.product.notes,/white wine/i);
  assert.equal(americano.trainingLine,'.25 voz Cocchi Americano');
  assert.equal(americano.catalogLine,'Cocchi Americano');
  const munyon=rows('gris-gris-rita').find(n=>n.product.id==='munyons-paw-paw');
  assert.equal(munyon.trainingLine,'.5 oz Munyons Paw Paw');
  assert.equal(rows('jameoretto-sour').find(n=>n.product.id==='munyons-paw-paw').catalogLine,'Munyon’s Paw-Paw');
  assert.match(munyon.product.sourceLabel,/May 2025/);
  assert.match(munyon.product.additionalSource,/munyonspawpaw.com/);
  const {getConsolidatedProductNote}=await import('../js/build-sheets.js');
  assert.equal(rows('hooo-lawd').some(n=>n.product.id==='brancamenta'),false);
  const menta=getConsolidatedProductNote(get('branca-menta'));
  assert.match(menta.menuContext,/Fernet-Menta/);
  assert.match(menta.sourceUrl,/brancamenta-en/);
  assert.equal(getConsolidatedProductNote(get('fernet-branca')),null);
  const regans=rows('espresso-old-fashioned').find(n=>n.product.id==='regans-orange-bitters');
  assert.equal(regans.catalogLine,null);
  assert.equal(regans.trainingLine,'3 Drops Regans Orange Bitters');
  const chinola=rows('the-mixtress').find(n=>n.product.id==='chinola-reference');
  assert.equal(chinola.product.referenceOnly,true);assert.match(chinola.product.menuContext,/without a fruit variant/i);
  assert.equal(rows('pimp-chalice').length,0);
  assert.deepEqual(rows('breakfast-old-fashioned').map(row=>row.product.id),['angostura-aromatic-bitters']);
});

test('shared supplemental ingredient references index only exact present recipe/product associations',async()=>{
  const {buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  const groups=buildSupplementalRecipeReferences(entries);
  assert.equal(groups.size,22);
  assert.equal([...groups.values()].reduce((n,rows)=>n+rows.length*(rows.length-1),0),20);
  const shared=[...groups].filter(([,rows])=>rows.length>1).map(([id,rows])=>[id,rows.length]);
  assert.deepEqual(shared.sort(),[['angostura-aromatic-bitters',3],['benchmark-bourbon-reference',2],['caffe-borghetti',3],['corazon-reposado',2],['munyons-paw-paw',2],['tempus-fugit-cacao',2]]);
  const subset=buildSupplementalRecipeReferences(entries.filter(e=>e.id!=='hooo-lawd'));
  assert.equal(subset.get('caffe-borghetti').length,2);
  assert.equal(subset.has('brancamenta'),false);
});

test('ingredient meaning notes are scoped to actual ingredient lines with no invented house formula',async()=>{
  const {getIngredientTermNotes}=await import('../js/build-sheets.js');
  const get=id=>entries.find(e=>e.id===id);
  const all=entries.flatMap(e=>getIngredientTermNotes(e));
  assert.equal(new Set(all.map(row=>row.id)).size,5);
  assert.equal(new Set(all.map(row=>row.recipeId)).size,9);
  assert.equal(all.length,10);
  assert.equal(all.reduce((n,r)=>n+r.catalogLines.length,0),7);
  assert.equal(all.reduce((n,r)=>n+r.trainingLines.length,0),10);
  for(const term of all){
    assert.match(term.sourceUrl,/^https:\/\//);
    assert.ok(term.definition&&term.scope);
    assert.ok(term.trainingLines.every(line=>getBuildSheet(get(term.recipeId)).text.ingredients.includes(line)));
    assert.ok(term.catalogLines.every(line=>get(term.recipeId).ingredients.includes(line)));
  }
  const orgeat=getIngredientTermNotes(get('fortunate-son'))[0];
  assert.equal(orgeat.id,'orgeat');
  assert.match(orgeat.scope,/allerg/i);
  assert.deepEqual(orgeat.trainingLines,['0.75 oz Almond Orgeat']);
  const li=getIngredientTermNotes(get('the-mixtress'))[0];
  assert.deepEqual(li.catalogLines,['li hing mui']);
  assert.deepEqual(li.trainingLines,['0.25 oz Li Hing Mua']);
  assert.match(li.scope,/preparation/i);
  const oleo=getIngredientTermNotes(get('gris-gris-rita'))[0];
  assert.match(oleo.scope,/not.*house/i);
  assert.deepEqual(oleo.catalogLines,[]);
  assert.deepEqual(oleo.trainingLines,['.5 oz Roasted Bell Pepper Oleo']);
  assert.equal(getIngredientTermNotes(get('blantons-private-barrel-old-fashioned')).length,0);
});

test('training vocabulary is matched only to exact original build, ice and presentation terms',async()=>{
  const {getTrainingTechniqueNotes}=await import('../js/build-sheets.js');
  const get=id=>entries.find(e=>e.id===id);
  const all=entries.flatMap(getTrainingTechniqueNotes);
  const legacy=all.filter(row=>!['strain','stir','muddle','build-in-glass'].includes(row.id));
  assert.equal(new Set(legacy.map(row=>row.id)).size,7);
  assert.equal(new Set(legacy.map(row=>row.recipeId)).size,17);
  assert.equal(legacy.length,26);
  assert.equal(legacy.reduce((n,r)=>n+r.lines.length,0),27);
  assert.equal(new Set(all.map(row=>row.id)).size,11);
  assert.equal(new Set(all.map(row=>row.recipeId)).size,22);
  assert.equal(all.length,44);
  assert.equal(all.reduce((n,r)=>n+r.lines.length,0),45);
  for(const row of all){
    assert.match(row.sourceUrl,/^https:\/\//);
    assert.ok(row.definition);
    for(const ref of row.lines)assert.ok(getBuildSheet(get(row.recipeId)).text[ref.field].includes(ref.line));
  }
  assert.deepEqual(getTrainingTechniqueNotes(get('pimp-chalice')).map(t=>t.id),['dry-shake','wet-shake','strain']);
  const mode=getTrainingTechniqueNotes(get('depeache-mode')).find(t=>t.id==='dirty-dump');
  assert.deepEqual(mode.lines,[{field:'build',line:'Wet Shake (1”x1”), Dirty Dump'},{field:'ice',line:'Dirty Dump'}]);
  const jameo=getTrainingTechniqueNotes(get('jameoretto-sour'));
  assert.ok(jameo.some(t=>t.id==='citrus-swathe'));
  assert.ok(!jameo.some(t=>t.id==='expressed-peel'));
  assert.equal(getTrainingTechniqueNotes(get('frozen-hurricane')).length,0);
  assert.equal(getTrainingTechniqueNotes(get('bulleit-95-rye')).length,0);
});

test('vocabulary recall cards deduplicate exact sourced terms and keep selected profile examples',async()=>{
  const {getTermStudyCards}=await import('../js/build-sheets.js');
  const all=getTermStudyCards(entries);
  assert.equal(all.length,16);
  assert.equal(new Set(all.map(c=>c.id)).size,16);
  assert.equal(all.filter(c=>!["technique:strain","technique:stir","technique:muddle","technique:build-in-glass"].includes(c.id)).length,12);
  const dry=all.find(c=>c.id==='technique:dry-shake');
  assert.match(dry.answer,/without ice/i);
  assert.deepEqual(dry.examples.map(e=>e.recipeId).sort(),['pimp-chalice','voodoo-child']);
  assert.ok(dry.examples.every(e=>e.lines.some(line=>line.line==='Dry Shake, Wet Shake, Strain')));
  const one=getTermStudyCards(entries.filter(e=>e.id==='fortunate-son'));
  assert.deepEqual(one.map(c=>c.id).sort(),['ingredient:orgeat','technique:float','technique:strain','technique:wet-shake']);
  assert.ok(one.every(c=>c.examples.every(e=>e.recipeId==='fortunate-son')));
  assert.match(one.find(c=>c.id==='ingredient:orgeat').scope,/allerg/i);
  assert.equal(getTermStudyCards(entries.filter(e=>e.family==='Wine')).length,0);
});

test('Corazon Reposado references preserve both exact Blanche versions without linking Blanco or asserting stock',async()=>{
  const {getSupplementalIngredientNotes,buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  const get=id=>entries.find(e=>e.id===id);
  const refs=buildSupplementalRecipeReferences(entries).get('corazon-reposado');
  assert.ok(refs,'missing standard reposado product reference');
  assert.deepEqual(refs.map(r=>[r.recipeId,r.page,r.catalogLine,r.trainingLine]),[
    ['blanche-devereaux-vol-2',29,'Corazón Reposado Tequila','2.0oz Corazon Reposado'],
    ['blanche-devereaux-vol-3',4,'Corazón Reposado','1.5 oz Corazon Reposado'],
  ]);
  assert.match(refs[0].product.notes,/standard Single Estate/i);
  assert.match(refs[0].product.notes,/not.*venue/i);
  assert.match(refs[0].product.notes,/earthy.*vanilla.*almond.*herb/i);
  assert.match(refs[0].product.sourceUrl,/tequilacorazon.com\/single-estate-tequila/);
  assert.match(refs[0].product.menuContext,/Vol\. 3/);
  assert.match(refs[0].product.menuContext,/historical Vol\. 2/);
  assert.equal(getSupplementalIngredientNotes(get('gris-gris-rita')).some(r=>r.product.id==='corazon-reposado'),false);
  assert.equal(getSupplementalIngredientNotes(get('snake-oil-saloon')).some(r=>r.product.id==='corazon-reposado'),false);
  assert.equal(getSupplementalIngredientNotes(get('corazon-tequila-blanco')).length,0);
});

test('exact menu-only product notes never claim the generic original sheet confirms a variant',async()=>{
  const {getSupplementalIngredientNotes}=await import('../js/build-sheets.js');
  const get=id=>entries.find(e=>e.id===id);
  const sh=get('shakeys-cajun-bloody-mary');
  const charleston=getSupplementalIngredientNotes(sh).find(r=>r.product.id==='charleston-fresh-veggie');
  assert.ok(charleston);
  assert.equal(charleston.catalogLine,'Charleston Fresh & Veggie Bloody Mary Mix');
  assert.equal(charleston.trainingLine,null);
  assert.equal(charleston.page,null);
  assert.equal(charleston.href,null);
  assert.match(charleston.product.notes,/anchovies/i);
  assert.match(charleston.product.notes,/not.*allerg/i);
  assert.match(charleston.product.sourceUrl,/charlestonmix.com\/ingredients/);
  assert.equal(getSupplementalIngredientNotes({...sh,ingredients:['Charleston Bloody Mary Mix']}).length,0);
  assert.equal(getSupplementalIngredientNotes({...sh,menu:{status:'not-found'}}).length,0);
  const endless=get('endless-bloody-mary');
  const refs=getSupplementalIngredientNotes(endless);
  assert.deepEqual(refs.map(r=>[r.product.id,r.catalogLine]),[
    ['irvines-vodka','Irvine Vodka'],['zing-zang-bloody-mary','Zing Zang Bloody Mary Mix']
  ]);
  assert.ok(refs.every(r=>r.trainingLine===null&&r.href===null&&r.product.menuContext));
  assert.match(refs[0].product.notes,/neutral aroma.*sweet finish/i);
  assert.match(refs[1].product.notes,/tomato.*vegetable.*pepper/i);
  assert.match(refs[1].product.notes,/not.*venue/i);
});

test('named ingredient product practice uses one card per exact reference and source-scoped selected examples',async()=>{
  const {getProductStudyCards}=await import('../js/build-sheets.js');
  const cards=getProductStudyCards(entries);
  assert.equal(cards.length,22);
  assert.equal(new Set(cards.map(c=>c.id)).size,22);
  assert.ok(cards.every(c=>c.id.startsWith('product:')&&c.sourceUrl.startsWith('https://')&&c.answer&&c.examples.length));
  const borghetti=cards.find(c=>c.id==='product:caffe-borghetti');
  assert.equal(borghetti.examples.length,3);
  const selected=getProductStudyCards(entries.filter(e=>e.id==='endless-bloody-mary'));
  assert.deepEqual(selected.map(c=>c.id),['product:irvines-vodka','product:zing-zang-bloody-mary']);
  assert.ok(selected.every(c=>c.examples[0].lines.every(l=>l.field==='Recorded menu ingredient')));
  assert.equal(getProductStudyCards(entries,{trainingOnly:true}).length,19);
  assert.equal(getProductStudyCards(entries.filter(e=>e.id==='endless-bloody-mary'),{trainingOnly:true}).length,0);
  const training=getProductStudyCards(entries,{trainingOnly:true}).find(c=>c.id==='product:caffe-borghetti');
  assert.ok(training.examples.every(e=>e.lines.every(l=>l.field.startsWith('Original training page'))));
});

test('Angostura aromatic bitters is a separate documented product with the exact training field or menu-only scope',async()=>{
  const {getSupplementalIngredientNotes,buildSupplementalRecipeReferences,getProductStudyCards}=await import('../js/build-sheets.js');
  const get=id=>entries.find(e=>e.id===id);
  const refs=buildSupplementalRecipeReferences(entries).get('angostura-aromatic-bitters');
  assert.ok(refs);
  assert.deepEqual(refs.map(r=>[r.recipeId,r.page,r.trainingField,r.trainingLine,r.catalogLine]),[
    ['breakfast-old-fashioned',22,'ingredients','2 Dashes Angostura Bitters','Angostura bitters'],
    ['fortunate-son',15,'presentation','2 Dashes Angostura Bitters','Angostura bitters'],
    ['blantons-private-barrel-old-fashioned',null,null,null,'Angostura bitters'],
  ]);
  assert.match(refs[0].product.notes,/fruit.*herb.*spice/i);
  assert.match(refs[0].product.notes,/not.*Amaro di ANGOSTURA/i);
  assert.match(refs[0].product.sourceUrl,/angosturabitters.com\/portfolio\/aromatic-bitters/);
  assert.equal(getSupplementalIngredientNotes(get('amaro-di-angostura')).length,0);
  assert.equal(getSupplementalIngredientNotes(get('blanche-devereaux-vol-3')).some(r=>r.product.id==='angostura-aromatic-bitters'),false);
  assert.equal(getSupplementalIngredientNotes({...get('blantons-private-barrel-old-fashioned'),ingredients:['Orange bitters']}).length,0);
  const card=getProductStudyCards(entries,{trainingOnly:true,trainingField:'presentation'}).find(c=>c.id==='product:angostura-aromatic-bitters');
  assert.deepEqual(card.examples.map(e=>e.recipeId),['fortunate-son']);
  assert.deepEqual(card.examples[0].lines,[{field:'Original training page 15 · Glass and garnish',line:'2 Dashes Angostura Bitters'}]);
  const ingredientCard=getProductStudyCards(entries,{trainingOnly:true,trainingField:'ingredients'}).find(c=>c.id==='product:angostura-aromatic-bitters');
  assert.deepEqual(ingredientCard.examples.map(e=>e.recipeId),['breakfast-old-fashioned']);
  assert.equal(getProductStudyCards(entries,{trainingOnly:true,trainingField:'ice'}).length,0);
});

test('new standard Gray Whale producer reference enriches its canonical profile, not a duplicate ingredient product',async()=>{
  const {getConsolidatedProductNote,getSupplementalIngredientNotes,buildSupplementalRecipeReferences}=await import('../js/build-sheets.js');
  const gray=entries.find(e=>e.id==='gray-whale-gin');
  const note=getConsolidatedProductNote(gray);
  assert.ok(note);
  assert.equal(note.id,'gray-whale-gin');
  assert.equal(note.name,'Gray Whale Gin');
  assert.match(note.sourceUrl,/graywhalespirits.com\/pages\/gin/);
  assert.match(note.notes,/citrus.*mint.*pine.*almond.*kombu.*dry/i);
  assert.match(note.menuContext,/not.*venue.*bottle/i);
  assert.match(note.menuContext,/allerg/i);
  assert.equal(getConsolidatedProductNote({...gray,name:'Different gin'}),null);
  assert.equal(getSupplementalIngredientNotes(gray).length,0);
  assert.equal(buildSupplementalRecipeReferences(entries).has('gray-whale-gin'),false);
  assert.equal(getConsolidatedProductNote(entries.find(e=>e.id==='branca-menta')).id,'brancamenta');
});

test('four core bar techniques explain exact original source lines without turning negative directions into actions',async()=>{
  const {getTrainingTechniqueNotes,getTermStudyCards}=await import('../js/build-sheets.js');
  const by=id=>entries.find(e=>e.id===id);
  const term=(id,key)=>getTrainingTechniqueNotes(by(id)).find(t=>t.id===key);
  assert.deepEqual(term('pimp-chalice','strain')?.lines,[{field:'build',line:'Dry Shake, Wet Shake, Strain'}]);
  assert.equal(term('blanche-devereaux-vol-2','strain'),undefined,'NOT Strained is not a positive straining cue');
  assert.deepEqual(term('the-big-lebowski','stir')?.lines,[{field:'build',line:'Stirred, Strained with Cream Layered on Top Using Bar Spoon'}]);
  assert.ok(term('breakfast-old-fashioned','muddle')?.definition.includes('press'));
  assert.deepEqual(term('shakeys-cajun-bloody-mary','build-in-glass')?.lines,[{field:'build',line:'Build in Glass Over Ice'}]);
  assert.equal(term('jameoretto-sour','build-in-glass'),undefined,'Full Build does not say built in serving glass');
  const cards=getTermStudyCards(entries);
  for(const key of ['strain','stir','muddle','build-in-glass'])assert.ok(cards.some(c=>c.id==='technique:'+key&&c.sourceUrl.startsWith('https://')));
  assert.equal(cards.find(c=>c.id==='technique:strain').examples.some(e=>e.recipeId==='blanche-devereaux-vol-2'),false);
});
