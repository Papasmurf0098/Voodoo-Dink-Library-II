import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes} from '../js/catalog.js';
const raw=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
const food=validateFood(raw),byId=new Map(food.map(d=>[d.id,d]));
const expected=[
 ['caesar',['Chicken','Shrimp','Steak','Salmon']],
 ['pear',['Chicken','Shrimp','Steak','Salmon']],
 ['roasted-peach-salad',['Chicken','Shrimp','Steak','Salmon']],
 ['carbonara',['Grilled chicken','Shrimp','Steak','Crab cake']],
 ['mushroom',['Grilled chicken','Shrimp','Steak']],
 ['roast-chicken',['Shrimp','Crab cake','High Life (shrimp and crab cake)']]
];
const selector='#selectedDish .dish-regular-options';
const source='https://voodoobayou.com/menu/';
test('six exact regular menu ordering choices retain separate dates and source, base dish, and special membership',()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/regular-ordering-options-783-2026-12-26.json',root),'utf8'));
 assert.deepEqual(ledger.dishes.map(d=>d.id),expected.map(([id])=>id));
 for(const [id,addOns] of expected){
  const dish=byId.get(id),note=dish.regularOptions;
  assert.ok(note,id);assert.deepEqual(note.addOns,addOns);
  assert.equal(note.scope,'Lunch / Dinner');assert.equal(note.sourceUrl,source);assert.equal(note.checkedAt,'2026-12-26');
  const record=ledger.dishes.find(d=>d.id===id);assert.deepEqual(record.after,note);assert.equal(record.baseComponents,dish.components);
 }
 assert.match(byId.get('mushroom').regularOptions.request,/both Grana Padano and herb butter/i);
 const chicken=byId.get('roast-chicken');assert.doesNotMatch(chicken.components,/shrimp|crab cake|High Life/i);
 assert.match(chicken.note,/collards|this side/i);assert.match(chicken.note,/pork/);
 assert.equal(byId.get('pear').serviceEvidence.length,2);assert.equal(byId.get('caesar').serviceEvidence.length,1);
 assert.equal(searchDishes(food,'','program:you-pick-2').length,11);
 assert.equal(searchDishes(food,'','program:happy-hour').length,13);
 assert.equal(searchDishes(food,'high life').length,0);
 assert.equal(searchDishes(food,'shrimp').some(d=>d.id==='caesar'),false);
 assert.equal(searchDishes(food,'herb butter').some(d=>d.id==='mushroom'),false);
 assert.equal(searchDishes(food,'vegan').some(d=>d.id==='mushroom'),false);
});
test('selected dish exposes a separate optional source disclosure rather than replacing base or special notes',async()=>{
 const ui=await mount('?dish=roast-chicken');
 try{
  const box=ui.$(selector);assert.ok(box);assert.equal(box.open,false);
  assert.match(box.querySelector('summary').textContent,/Regular Lunch.*Dinner options/i);
  assert.equal(ui.$('#selectedDish > p').textContent,byId.get('roast-chicken').components);
  ui.click(selector+' > summary');await until(()=>box.open);
  assert.match(box.textContent,/High Life.*shrimp and crab cake/i);
  assert.match(box.textContent,/not confirmed for specials/i);
  assert.match(box.textContent,/2026-12-26/);assert.equal(box.querySelector('a').getAttribute('href'),source);
  assert.equal(box.querySelector('a').getAttribute('rel'),'noopener noreferrer');
  assert.match(ui.$('#selectedDish .dish-menu-context').textContent,/pork/i);
  const dish=ui.$('#dishSelect');dish.value='pear';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$(selector).open,false);assert.match(ui.$(selector).textContent,/chicken.*shrimp.*steak.*salmon/is);
  assert.doesNotMatch(ui.$(selector).textContent,/High Life/);
  const specials=ui.$('#selectedDish .dish-service-evidence');assert.ok(specials);
  assert.match(specials.textContent,/You Pick 2 lunch special.*Happy Hour bar bites/s);
  assert.doesNotMatch(specials.textContent,/Regular Lunch|Add-ons|High Life/i);
 }finally{ui.close();}
});
test('profile selected dish retains exact options even with no reviewed pairing, and original note remains separate',async()=>{
 for(const [drink,id] of [['chalk-hill','roast-chicken'],['red-bull','mushroom']]){
  const ui=await mount('?drink='+drink+'&dish='+id);
  try{
   const box=ui.$('.service-pairings .dish-regular-options');assert.ok(box);
   if(id==='roast-chicken')assert.match(box.textContent,/High Life/);
   else {
    assert.match(ui.$('.service-pairings').textContent,/No reviewed suggestion/);
    assert.match(box.textContent,/both Grana Padano and herb butter/i);
    assert.match(box.textContent,/not a dietary or allergen guarantee/i);
   }
   assert.equal(box.querySelector('a').getAttribute('href'),source);
  }finally{ui.close();}
 }
});
test('ordinary dish finder signals optional regular context without indexing extras or adding a special',async()=>{
 const ui=await mount();
 try{
  ui.click('#dishLookup summary');
  const input=ui.$('#dishLookupInput');input.value='Brick Oven Roasted Chicken';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  const card=ui.$('[data-action="choose-dish"][data-dish="roast-chicken"]');
  assert.match(card.textContent,/Regular menu options available/i);
  assert.doesNotMatch(card.textContent,/High Life|shrimp and crab cake/i);
  input.value='High Life';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$('[data-action="choose-dish"][data-dish="roast-chicken"]'),null);
 }finally{ui.close();}
});
test('new optional schema rejects invalid dates, scope, unsafe URLs or malformed options while legacy food remains readable',()=>{
 const original=structuredClone(raw);
 for(const d of original.dishes)delete d.regularOptions;
 assert.equal(validateFood(original).length,67);
 for(const mutate of [
  o=>o.scope='Happy Hour',
  o=>o.checkedAt='',
  o=>o.sourceUrl='javascript:alert(1)',
  o=>o.addOns=[''],
  o=>o.request={text:'unverified'},
  o=>o.addOns=[]
 ]){
  const bad=structuredClone(raw);const d=bad.dishes.find(d=>d.id==='roast-chicken');
  mutate(d.regularOptions);assert.throws(()=>validateFood(bad),/invalid dishes/);
 }
});
