import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import * as catalog from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const ids=(q,s='')=>catalog.searchDishes(food,q,s).map(d=>d.id).sort();
const oysters=['frenchmen-fried-oysters','oysters-rockefeller','raw-oysters','wood-oysters'];
const tue=['blackened-chicken-po-boy','fried-oyster-po-boy','prime-rib-po-boy','shrimp-po-boy','wings'];
test('special program label searches expose only recorded exact single-program contexts, never note ingredient details',()=>{
 assert.deepEqual(ids('Wednesday'),oysters);
 assert.deepEqual(ids('Fat Tuesday'),tue);
 assert.deepEqual(ids('Happy Hour'),[...oysters,'wings'].sort());
 assert.deepEqual(ids('Thursday'),['cajun-tomahawk','thursday-prime-rib']);
 assert.deepEqual(ids('You Pick 2'),['red-beans-rice','smokey-collards']);
 assert.deepEqual(ids('Wednesday Frenchman fried oysters'),['frenchmen-fried-oysters']);
 assert.deepEqual(ids('Wednesday Happy Hour'),[],'never combine two separate programs');
 assert.deepEqual(ids('Tuesday Thursday'),[]);
 assert.deepEqual(ids('ham hock'),[],'special note detail not indexed as ordinary food ingredients');
 assert.deepEqual(ids('pork marker combined'),[],'ambiguous warning never becomes a regular ingredient match');
 assert.deepEqual(ids('daily specials'),['thursday-prime-rib'],'recorded section still exact');
 const wood=food.find(d=>d.id==='wood-oysters');
 assert.equal(catalog.dishServiceContextMatch(wood,'Wednesday wood fired oysters'),'Wednesday oyster special');
 assert.equal(catalog.dishServiceContextMatch(wood,'wood fired oysters'),'');
});
test('special-context searches are independent of ordinary meal-service filters, with counted recovery',async()=>{
 const ui=await mount('?family=Wine');
 try{
  const route=ui.win.location.href;
  ui.click('#dishLookup summary');const field=ui.$('#dishLookupInput'),service=ui.$('#dishServiceSelect');
  field.value='Wednesday';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);
  const choices=[...ui.$('#dishLookupResults').children];assert.deepEqual(choices.map(c=>c.dataset.dish).sort(),oysters);
  for(const row of choices)assert.match(row.querySelector('.dish-context-match').textContent,/Matches special service note: Wednesday oyster special.*ordinary service below/i);
  assert.match(service.options[0].textContent,/Any service \(4\)/);
  for(const name of ['Lunch','Dinner','Brunch'])assert.match([...service.options].find(o=>o.value===name).textContent,/\(0\)/);
  service.value='Lunch';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#dishLookupEmpty').hidden,false);assert.match(ui.$('#dishLookupCount').textContent,/0 dishes/);
  assert.match(ui.$('[data-action="dish-lookup-recover"][data-recovery="service"]').textContent,/Show all services \(4\)/);
  ui.click('[data-action="dish-lookup-recover"][data-recovery="service"]');
  assert.equal(service.value,'');assert.equal(field.value,'Wednesday');assert.equal(ui.win.location.href,route);
  assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);
  ui.click('#dishLookupResults [data-dish="oysters-rockefeller"]');
  assert.equal(ui.$('#dishSelect').value,'oysters-rockefeller');assert.match(ui.$('#selectedDish').textContent,/Lunch \/ Dinner/);
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  const evidence=ui.$('#selectedDish .dish-service-evidence');assert.ok(evidence);
  assert.match(evidence.textContent,/Wednesday oyster special/);
 }finally{ui.close();}
});
test('ordinary dish queries stay eligible in meal filters and never get a misleading special-note match badge',async()=>{
 const ui=await mount('?family=Wine');
 try{
  ui.click('#dishLookup summary');const field=ui.$('#dishLookupInput'),service=ui.$('#dishServiceSelect');
  field.value='oysters-rockefeller';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  service.value='Lunch';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
  assert.equal(ui.$('#dishLookupResults .dish-context-match'),null);
  assert.match(ui.$('#dishLookupResults').textContent,/Special service notes \(3\)/);
 }finally{ui.close();}
});
