import {EXPECTED_PAIRING_COUNT} from './pairing-expectations.mjs';
import {EXPECTED_ACTIVE_DISH_COUNT} from './food-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fetchJson, validateCatalog, validateFood } from '../js/data.js';
const read = (path) => JSON.parse(readFileSync(new URL(`../data/${path}.json`, import.meta.url)));

test('data boundaries accept the reviewed catalog and reject malformed data before rendering', () => {
  assert.equal(validateCatalog(read('drinks')).length, 359);
  assert.equal(validateFood(read('food')).length, EXPECTED_ACTIVE_DISH_COUNT);
  for (const payload of [null, {}, { entries: [] }, { entries: [null] }]) assert.throws(() => validateCatalog(payload));
  const data = read('drinks');
  data.entries[0].tasting.aroma = 'wrong shape';
  assert.throws(() => validateCatalog(data));
  assert.throws(() => validateFood({ dishes: [null] }));
});

test('request timeout covers both an unresponsive server and a stalled JSON body', async () => {
  for (const fetcher of [() => new Promise(() => {}), async () => ({ ok: true, json: () => new Promise(() => {}) })]) {
    await assert.rejects(fetchJson('/slow', { fetcher, timeoutMs: 10 }), /timed out/);
  }
  await assert.rejects(fetchJson('/failed', { fetcher: async () => new Response('', { status: 503 }) }), /503/);
  assert.deepEqual(await fetchJson('/ok', { fetcher: async () => new Response('{"ok":true}') }), { ok: true });
});

test('two targeted menu records retain prior scope and now identify menu-listed pork sides and lunch/dinner service',()=>{
  const payload=read('food');
  const dishes=validateFood(payload);
  for(const [id,side] of [['redfish','braised green beans'],['roast-chicken','smoky collards']]){
    const dish=dishes.find(d=>d.id===id);
    assert.equal(dish.checkedAt,'2026-12-23');
    assert.equal(dish.service,'Lunch / Dinner');
    assert.match(dish.components,new RegExp(side+' \\(menu lists pork\\)','i'));
    assert.equal(dish.sourceUrl,'https://voodoobayou.com/menu/');
    assert.ok(dish.menuHistory.some(row=>row.replacedAt==='2026-12-23'&&row.service==='Dinner'&&row.checkedAt==='2026-09-07'));
  }
  assert.equal(payload.reviewedAt,'2026-09-07','do not date the whole food menu as newly reviewed');
  assert.deepEqual(dishes.filter(d=>d.checkedAt==='2026-12-23').map(d=>d.id).sort(),['redfish','roast-chicken','bbq-shrimp','caesar','cajun-crab-hushpuppies','salmon-tartare','carbonara','biscuits','gumbo','etouffee','jambalaya','holy-sunday'].sort());
});

test('nested fields consumed by profile, study and pairing rendering are validated before use',()=>{
  const template=read('drinks').entries.find(e=>e.pairings.restaurant.length&&e.research.sources.length&&e.strength.abv!=null);
  const variants=[
    e=>{e.research.confidence=[];},
    e=>{e.pairings.restaurant[0].reason=42;},
    e=>{e.pairings.restaurant[0].dishId='';},
    e=>{e.pairings.restaurant[0].conditional='false';},
    e=>{e.pairings.restaurant.push(structuredClone(e.pairings.restaurant[0]));},
    e=>{e.pairings.restaurant[0].editorialReview={kind:'editorial-source-application',drinkFacts:[]};},
    e=>{e.research.sources[0].url={href:'https://example.com'};},
    e=>{e.strength.abv=101;},
    e=>{e.strength.proof='80';},
    e=>{e.strength.abvDisplay={text:'40%'};},
    e=>{e.tasting.body=[];},
    e=>{e.menu.seasonal='false';},
    e=>{e.menu.status='unknown';},
    e=>{e.pairingReview.conditional=1;},
  ];
  for(const [index,mutate] of variants.entries()){
    const entry=structuredClone(template);mutate(entry);
    assert.throws(()=>validateCatalog({entries:[entry]}),undefined,'nested malformed case '+index);
  }
  // Preserve a legitimate minimal historical reference and optional unknowns.
  const minimal={id:'old',name:'Old reference',family:'Spirit',category:'Gin',strength:{abv:null},origin:{country:null},research:{confidence:null},pairings:{restaurant:[]}};
  assert.equal(validateCatalog({entries:[minimal]}).length,1);
  assert.equal(validateCatalog(read('drinks')).length,359);
});

test('menu record types and replacement targets are validated without changing valid historical IDs',()=>{
  const valid={id:'new',name:'Current dish',status:'listed',components:'Recorded components',service:'Dinner'};
  const old={id:'old',name:'Previous dish',status:'not-found',replacedBy:'new'};
  assert.deepEqual(validateFood({dishes:[valid,old]})[0].legacyIds,['old']);
  for(const dish of [
    {...valid,components:['not a string']},
    {...valid,service:42},
    {...valid,status:'unknown'},
    {...valid,aliases:'wrong'},
    {...old,replacedBy:'missing'},
    {...old,replacedBy:'old'},
    {...old,status:'listed'},
  ]) assert.throws(()=>validateFood({dishes:[{...valid,id:'other'},dish]}));
  assert.throws(()=>validateFood({dishes:[{...old,replacedBy:undefined}]}));
  assert.equal(validateFood(read('food')).length,EXPECTED_ACTIVE_DISH_COUNT);
});

test('Rockefeller has its own sourced dish identity and the four rechecked classic listings keep history',()=>{
  const payload=read('food'),dishes=validateFood(payload),byId=new Map(dishes.map(d=>[d.id,d]));
  const rockefeller=byId.get('oysters-rockefeller');
  assert.ok(rockefeller);
  assert.equal(rockefeller.name,'Oysters Rockefeller');
  assert.equal(rockefeller.service,'Lunch / Dinner');
  assert.equal(rockefeller.checkedAt,'2026-12-24');
  assert.match(rockefeller.components,/garlic bread.*topping not specified/i);
  assert.doesNotMatch(rockefeller.components,/chili butter|spinach|bacon|pork-free/i);
  assert.deepEqual(rockefeller.legacyIds,[]);
  assert.equal(rockefeller.sourceUrl,'https://voodoobayou.com/menu/');
  for(const id of ['raw-oysters','wood-oysters','frenchmen-fried-oysters','burger']){
    const dish=byId.get(id);
    assert.equal(dish.service,'Lunch / Dinner');
    assert.equal(dish.checkedAt,'2026-12-24');
    assert.ok(dish.menuHistory.some(row=>row.service==='Dinner'&&row.checkedAt==='2026-09-07'&&row.replacedAt==='2026-12-24'),id);
  }
  assert.match(byId.get('wood-oysters').components,/chili butter/i);
  assert.match(byId.get('burger').components,/double patty/i);
  assert.equal(byId.get('biscuits').checkedAt,'2026-12-23');
  const catalog=read('drinks').entries.filter(e=>!e.duplicateOf);
  assert.equal(catalog.flatMap(e=>e.pairings.restaurant).length,EXPECTED_PAIRING_COUNT);
  assert.deepEqual(catalog.filter(e=>e.pairings.restaurant.some(p=>p.dishId===rockefeller.id)).map(e=>e.id).sort(),['laurent-perrier-brut-champagne','santa-margherita']);
});
test('17 rechecked existing menu items expose actual lunch and dinner service and preserve prior dates',()=>{
 const payload=read('food'),dishes=validateFood(payload),byId=new Map(dishes.map(d=>[d.id,d]));
 const meals=['cornbread','gator','wings','eggs','tomato','pear','fried-chicken','waffles','mushroom','salmon','crab','filet','ribeye'];
 const desserts=['beignets','chocolate','date-cake','elvis'];
 for(const id of [...meals,...desserts]){
  const d=byId.get(id);assert.ok(d,id);
  assert.equal(d.service,meals.includes(id)?'Lunch / Dinner':'Dessert (Lunch / Dinner)',id);
  assert.equal(d.checkedAt,'2026-12-25',id);
  const history=d.menuHistory.find(h=>h.replacedAt==='2026-12-25');assert.ok(history,id);
  assert.equal(history.service,'Dinner',id);assert.equal(history.checkedAt,'2026-09-07',id);
  assert.equal(history.components,d.components,'service-only review preserves original component scope');
 }
 assert.equal(payload.reviewedAt,'2026-09-07');
 assert.deepEqual(dishes.filter(d=>d.checkedAt==='2026-12-25'&&d.menuHistory?.some(h=>h.replacedAt==='2026-12-25'&&h.service==='Dinner')).map(d=>d.id).sort(),[...meals,...desserts].sort());
 assert.deepEqual(dishes.filter(d=>d.checkedAt==='2026-12-25'&&d.menuHistory?.some(h=>h.replacedAt==='2026-12-25'&&h.service==='Brunch')).map(d=>d.id).sort(),['crab-benedict','gravy','steak-eggs','watermelon']);
});
