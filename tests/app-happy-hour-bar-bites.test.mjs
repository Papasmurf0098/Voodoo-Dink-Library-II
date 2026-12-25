import {EXPECTED_HAPPY_HOUR_BAR_BITE_IDS as bites,EXPECTED_HAPPY_HOUR_IDS as all} from './food-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'))),byId=new Map(food.map(d=>[d.id,d]));
const ids=(q,meal='')=>searchDishes(food,q,meal).map(d=>d.id).sort();
const note=id=>byId.get(id).serviceEvidence?.find(n=>n.label==='Happy Hour bar bites');
test('Happy Hour Bar Bites cover eight exact menu identities and preserve distinct ordinary components',()=>{
 assert.deepEqual(ids('Happy Hour bar bites'),bites);
 assert.deepEqual(ids('Happy Hour'),all);
 assert.deepEqual(ids('Happy Hour oysters'),['frenchmen-fried-oysters','oysters-rockefeller','raw-oysters','wood-oysters']);
 assert.deepEqual(ids('Happy Hour wings'),['wings']);
 assert.deepEqual(ids('Happy Hour burger'),['burger']);
 assert.deepEqual(ids('Happy Hour single patty'),[]);
 for(const meal of ['Lunch','Dinner','Brunch','Dessert'])assert.deepEqual(ids('Happy Hour',meal),[]);
 assert.deepEqual(ids('Happy Hour You Pick 2'),[]);
 assert.deepEqual(ids('Happy Hour Lunch'),[]);
 for(const id of bites){
  const d=byId.get(id),n=note(id);assert.ok(n,id);assert.equal(d.service,'Lunch / Dinner');
  assert.equal(n.checkedAt,'2026-12-25');assert.equal(n.sourceUrl,'https://voodoobayou.com/menu/');
  assert.match(n.detail,/bar only.*Mon–Fri open–7 PM.*Mon–Thu 10 PM–close/i);
  assert.match(n.detail,/confirm actual service/i);
 }
 assert.match(byId.get('burger').components,/Double patty/i);assert.match(note('burger').detail,/single patty.*other components.*not restated/i);
 assert.match(note('pear').detail,/lunch portion/i);assert.match(note('gumbo').detail,/cup of gumbo/i);
 assert.doesNotMatch(note('garden-district-ceviche').detail,/12 oz|twelve pieces|12 pieces/i);
 assert.ok(byId.get('pear').serviceEvidence.some(n=>n.label==='You Pick 2 lunch special'));
 assert.ok(byId.get('gumbo').serviceEvidence.some(n=>n.label==='You Pick 2 lunch special'));
 const ledger=JSON.parse(readFileSync(new URL('audits/happy-hour-bar-bites-2026-12-25.json',root),'utf8'));
 assert.deepEqual(ledger.updates.map(x=>x.dishId).sort(),bites);
});
test('bar-bite selection focuses exact single-patty note without replacing the regular burger recipe',async()=>{
 const ui=await mount('?family=Wine');
 try{
  ui.click('#dishLookup summary');const field=ui.$('#dishLookupInput');field.value='Happy Hour bar bites';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/8 dishes/);
  ui.click('#dishLookupResults [data-dish="burger"]');
  const wrap=ui.$('#selectedDish');assert.match(wrap.querySelector(':scope > p').textContent,/Double patty/);
  const exact=ui.win.document.activeElement;assert.equal(exact.textContent,'Happy Hour bar bites');
  assert.match(exact.closest('li').textContent,/single patty.*not restated/i);
  assert.equal(wrap.querySelector('.dish-service-evidence').open,true);
  assert.equal(ui.$('#dishSelect').value,'burger');assert.match(ui.$('#resultCount').textContent,/profiles?/);
 }finally{ui.close();}
});
