import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
test('service filter matches only recorded service, with overlapping lunch/dinner and dessert scope',()=>{
 assert.equal(searchDishes(food,'','Brunch').length,11);
 assert.equal(searchDishes(food,'','Lunch').length,45);
 assert.equal(searchDishes(food,'','Dinner').length,45);
 assert.equal(searchDishes(food,'','Dessert').length,5);
 assert.ok(searchDishes(food,'eggs','Brunch').some(d=>d.id==='eggs-sardou'));
 assert.ok(!searchDishes(food,'eggs','Brunch').some(d=>d.id==='eggs'));
 assert.deepEqual(searchDishes(food,'benedict','Brunch').map(d=>d.id).sort(),['bacon-benedict','crab-benedict','crawfish-benedict']);
 assert.equal(searchDishes(food,'benedict','Dinner').length,0);
 assert.equal(searchDishes(food,'','unknown').length,0);
});
test('one service selection narrows only prospective dish lookup and combines with query and matching drinks',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Wine');
 try{
  const url=ui.win.location.href,before=ui.$('#resultCount').textContent;
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  const service=ui.$('#dishServiceSelect');assert.ok(service);
  assert.equal(service.value,'');assert.match(service.options[0].textContent,/Any service \(56\)/);
  assert.match([...service.options].find(o=>o.value==='Brunch').textContent,/Brunch \(11\)/);
  service.value='Brunch';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/11 dishes/);
  assert.equal(ui.$('#dishSelect').value,'roast-chicken');assert.equal(ui.win.location.href,url);assert.equal(ui.$('#resultCount').textContent,before);
  const input=ui.$('#dishLookupInput');input.value='benedict';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/3 dishes/);
  assert.match([...service.options].find(o=>o.value==='Dinner').textContent,/Dinner \(0\)/);
  ui.click('#dishMatchesOnly');
  assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
  assert.match([...service.options].find(o=>o.value==='Brunch').textContent,/Brunch \(1\)/);
  assert.equal(ui.$('#dishLookupResults').children[0].dataset.dish,'bacon-benedict');
  assert.equal(ui.win.location.href,url);
  ui.click('[data-action="choose-dish"][data-dish="bacon-benedict"]');
  assert.equal(ui.$('#dishSelect').value,'bacon-benedict');assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  assert.equal(service.value,'Brunch');assert.equal(input.value,'benedict');assert.equal(ui.$('#dishMatchesOnly').checked,true);
 }finally{ui.close();}
});

test('empty dish lookup offers counted narrow recoveries without changing active drink filters or dish',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Wine');
 try{
  const route=ui.win.location.href,before=ui.$('#resultCount').textContent;
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  const input=ui.$('#dishLookupInput'),service=ui.$('#dishServiceSelect'),only=ui.$('#dishMatchesOnly');
  const setQuery=value=>{input.value=value;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
  const setService=value=>{service.value=value;service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
  const action=name=>ui.$('[data-action="dish-lookup-recover"][data-recovery="'+name+'"]');
  setService('Dinner');setQuery('benedict');
  assert.equal(ui.$('#dishLookupEmpty').hidden,false);assert.match(ui.$('#dishLookupEmpty').textContent,/no recorded dishes/i);
  assert.match(action('service').textContent,/all services \(3\)/i);
  assert.match(action('query').textContent,/clear dish search \(45\)/i);
  assert.equal(action('include').hidden,true);
  ui.click('[data-action="dish-lookup-recover"][data-recovery="service"]');
  assert.equal(service.value,'');assert.equal(input.value,'benedict');assert.equal(ui.win.document.activeElement,service);
  assert.match(ui.$('#dishLookupCount').textContent,/3 dishes/);assert.equal(ui.$('#dishLookupEmpty').hidden,true);
  assert.equal(ui.win.location.href,route);assert.equal(ui.$('#resultCount').textContent,before);
  setService('Brunch');setQuery('crawfish benedict');ui.click('#dishMatchesOnly');
  assert.match(ui.$('#dishLookupEmpty').textContent,/Turn off.*Only dishes with matching drinks/is);
  assert.match(action('include').textContent,/include.*\(1\)/i);
  assert.equal(action('service').hidden,true);
  ui.click('[data-action="dish-lookup-recover"][data-recovery="include"]');
  assert.equal(only.checked,false);assert.equal(service.value,'Brunch');assert.equal(input.value,'crawfish benedict');
  assert.equal(ui.win.document.activeElement,only);assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
  setQuery('not on this menu');
  assert.match(action('query').textContent,/clear dish search \(11\)/i);
  ui.click('[data-action="dish-lookup-recover"][data-recovery="query"]');
  assert.equal(input.value,'');assert.equal(ui.win.document.activeElement,input);
  assert.match(ui.$('#dishLookupCount').textContent,/11 dishes/);assert.equal(service.value,'Brunch');
  assert.equal(ui.win.location.href,route);assert.equal(ui.$('#dishSelect').value,'roast-chicken');
  assert.equal(ui.$('#resultCount').textContent,before);
 }finally{ui.close();}
});

test('when no single lookup change recovers any dish, reset only local lookup constraints',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Wine&q=not-a-drink');
 try{
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  const input=ui.$('#dishLookupInput'),service=ui.$('#dishServiceSelect'),only=ui.$('#dishMatchesOnly');
  service.value='Brunch';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  input.value='unknown dish';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('#dishMatchesOnly');
  const reset=ui.$('[data-action="dish-lookup-recover"][data-recovery="reset"]');
  assert.ok(!reset.hidden);assert.match(reset.textContent,/reset dish lookup \(56\)/i);
  const url=ui.win.location.href;
  ui.click('[data-action="dish-lookup-recover"][data-recovery="reset"]');
  assert.equal(input.value,'');assert.equal(service.value,'');assert.equal(only.checked,false);
  assert.equal(ui.$('#searchInput').value,'not-a-drink');assert.equal(ui.$('#dishSelect').value,'roast-chicken');
  assert.equal(ui.win.location.href,url);assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.match(ui.$('#dishLookupCount').textContent,/56 dishes/);
 }finally{ui.close();}
});

test('menu group plural lookups find exact separate Benedict and Po Boy records without generic substring stemming',()=>{
 const ids=(q,s='')=>searchDishes(food,q,s).map(d=>d.id).sort();
 const benedicts=['bacon-benedict','crab-benedict','crawfish-benedict'];
 const boys=['blackened-chicken-po-boy','fried-oyster-po-boy','prime-rib-po-boy','shrimp-po-boy'];
 assert.deepEqual(ids('benedicts','Brunch'),benedicts);
 assert.deepEqual(ids('benedicts','Dinner'),[]);
 assert.deepEqual(ids('po boys','Lunch'),boys);
 assert.deepEqual(ids('po’ boys'),boys);
 assert.deepEqual(ids('poboys'),boys);
 assert.deepEqual(ids('shrimp po boys'),['shrimp-po-boy']);
 assert.deepEqual(ids('fish'),['redfish']);
 assert.deepEqual(ids('ham'),[]);
});
