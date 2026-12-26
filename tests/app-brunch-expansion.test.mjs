import {EXPECTED_PAIRING_COUNT} from './pairing-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {normalizeCatalog,searchDishes} from '../js/catalog.js';
import {pairingGuidance} from '../js/pairing-guidance.js';
const read=name=>JSON.parse(readFileSync(new URL(name,root),'utf8'));
const rows=[
 ['bayou-breakfast-slam','Bayou Breakfast Slam',4],
 ['avocado-toast','Avocado Toast',4],
 ['eggs-sardou','Baked Eggs Sardou',3],
 ['voodoo-brunch-burger','Voodoo Brunch Burger',4],
 ['banana-french-toast-sticks','Banana French Toast Sticks',3],
 ['crawfish-benedict','Crawfish Benedict',3],
 ['bacon-benedict','Bacon Benedict',4],
];
test('seven individually checked brunch mains have separate IDs and exact menu boundaries',()=>{
 const food=validateFood(read('data/food.json')),byId=new Map(food.map(d=>[d.id,d]));
 for(const [id,name] of rows){
  const d=byId.get(id);assert.ok(d,id);assert.equal(d.name,name);
  assert.equal(d.service,'Brunch');assert.equal(d.checkedAt,'2026-12-25');
  assert.deepEqual(d.legacyIds,[]);assert.equal(d.sourceUrl,'https://voodoobayou.com/menu/');
 }
 assert.match(byId.get('bayou-breakfast-slam').components,/bacon or sausage/i);
 assert.match(byId.get('avocado-toast').components,/optional bacon/i);
 assert.match(byId.get('eggs-sardou').components,/spinach.*artichoke/i);
 assert.match(byId.get('voodoo-brunch-burger').components,/fried egg/i);
 assert.notEqual(byId.get('voodoo-brunch-burger').id,byId.get('burger').id);
 assert.match(byId.get('banana-french-toast-sticks').components,/cinnamon[- ]sugar.*maple syrup/i);
 for(const id of ['crawfish-benedict','bacon-benedict']){
  assert.match(byId.get(id).components,/poached eggs.*hollandaise/i);
  assert.match(byId.get(id).components,/choice of one side.*potatoes.*cheddar grits.*multigrain toast.*watermelon salad/i);
 }
 assert.match(byId.get('crawfish-benedict').components,/spicy Creole sauce/i);
 assert.match(byId.get('bacon-benedict').components,/smoked pork belly/i);
 assert.deepEqual(searchDishes(food,'benedict').map(d=>d.id).sort(),['bacon-benedict','crab-benedict','crawfish-benedict']);
 assert.equal(food.filter(d=>d.service==='Brunch').length,11);
});
test('brunch suggestions are individually ledgered, diverse and appropriate for sweet and spicy dishes',()=>{
 const all=normalizeCatalog(read('data/drinks.json'));
 assert.equal(all.flatMap(e=>e.pairings.restaurant).length,EXPECTED_PAIRING_COUNT);
 const ledger=read('audits/pairing-expansion-2026-12-25-brunch.json');
 assert.equal(ledger.baselinePairings,749);assert.equal(ledger.addedPairings,25);assert.equal(ledger.activePairings,774);
 const nonalcohol=new Set(['Water','Mocktail','Soft Drink']);
 for(const [id,name,count] of rows){
  const matches=all.filter(e=>e.pairings.restaurant.some(p=>p.dishId===id));assert.equal(matches.length,count,id);
  assert.ok(matches.some(e=>nonalcohol.has(e.family)),id);
  if(['banana-french-toast-sticks','crawfish-benedict'].includes(id))assert.ok(matches.every(e=>nonalcohol.has(e.family)),id);
  const reasons=new Set();
  for(const e of matches){
   const p=e.pairings.restaurant.find(p=>p.dishId===id),row=ledger.additions.find(r=>r.drinkId===e.id&&r.pair.dishId===id);
   assert.equal(p.name,name);assert.deepEqual(row.pair,p);assert.equal(row.before,null);
   assert.equal(p.conditional,true);assert.match(p.editorialReview.scope,/not a tested pairing/i);
   assert.ok(e.research.flavorCheck.evidenceUrls.includes(p.editorialReview.drinkSourceUrl));
   assert.equal(p.editorialReview.foodSourceUrl,'https://voodoobayou.com/menu/');assert.equal(e.menu.status,'listed');
   assert.ok(!reasons.has(p.reason));reasons.add(p.reason);
  }
 }
 const wine=all.find(e=>e.id==='laurent-perrier-brut-champagne');
 assert.match(pairingGuidance(wine,{dishId:'crawfish-benedict',conditional:true}).join(' '),/may intensify chile heat/i);
 assert.match(pairingGuidance(wine,{dishId:'banana-french-toast-sticks',conditional:true}).join(' '),/sweet dish.*drier/i);
});
test('new brunch dish opens all three nonalcoholic options, selected profile and exact pairing practice',async()=>{
 const ui=await mount('');
 try{
  ui.click('#dishLookup summary');
  const input=ui.$('#dishLookupInput');input.value='crawfish benedict';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  const choose=ui.$('[data-action="choose-dish"][data-dish="crawfish-benedict"]');assert.ok(choose);
  assert.match(choose.textContent,/spicy Creole sauce.*3 reviewed/i);
  ui.click('[data-action="choose-dish"][data-dish="crawfish-benedict"]');
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');assert.match(ui.$('#selectedDish').textContent,/Brunch/);
  assert.match(ui.$('[data-action="study-start-pairing"]').textContent,/Study pairings \(3\)/);
  ui.click('[data-action="study-start-pairing"]');ui.click('[data-action="study-reveal"]');
  assert.match(ui.$('#studyAnswer').textContent,/not a tested pairing|not tested compatibility/i);
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.win.document.activeElement?.id==='profilePairings');
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset.action==='study-open-profile');
  assert.equal(ui.$('#dishSelect').value,'crawfish-benedict');
 }finally{ui.close();}
});

test('four prior brunch records are rechecked without erasing historical item facts or rewriting beverage relationships',()=>{
 const payload=read('data/food.json'),food=validateFood(payload),byId=new Map(food.map(d=>[d.id,d]));
 const prior={
  'steak-eggs':'Blackened sirloin, eggs, potatoes and bourbon jus',
  gravy:'Buttermilk biscuits and smoky andouille gravy',
  'crab-benedict':'Crab cake, fried green tomato, poached eggs and Cajun hollandaise',
  watermelon:'Listed as a brunch side; current ingredients are not specified.',
 };
 for(const [id,old] of Object.entries(prior)){
  const d=byId.get(id);assert.equal(d.checkedAt,'2026-12-25');assert.equal(d.service,'Brunch');
  assert.ok(d.menuHistory.some(h=>h.checkedAt==='2026-09-07'&&h.replacedAt==='2026-12-25'&&h.components===old));
 }
 const crab=byId.get('crab-benedict');
 assert.match(crab.components,/choice of one side.*potatoes.*cheddar grits.*multigrain toast.*watermelon salad/i);
 assert.match(byId.get('steak-eggs').components,/6 oz.*two eggs.*breakfast potatoes/i);
 assert.match(byId.get('gravy').components,/andouille sausage gravy/i);
 assert.doesNotMatch(byId.get('watermelon').components,/feta|pistachio|fennel/i);
 assert.equal(payload.reviewedAt,'2026-09-07');
 const all=normalizeCatalog(read('data/drinks.json'));
 assert.equal(all.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='crab-benedict')).length,5);
 assert.equal(all.flatMap(e=>e.pairings.restaurant).length,EXPECTED_PAIRING_COUNT);
 const ledger=read('audits/brunch-existing-recheck-2026-12-25.json');
 assert.deepEqual(ledger.updates.map(x=>x.id).sort(),Object.keys(prior).sort());
});
