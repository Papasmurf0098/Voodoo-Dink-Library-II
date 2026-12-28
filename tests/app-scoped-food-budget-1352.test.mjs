import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {exactFoodBudgetQuery,parseRegularDrinkPriceQuery,parseRegularDishPriceQuery,searchDishLookup} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const jump='#foodProgramQueryJump', back='#foodProgramQueryReturn', select='#dishServiceSelect';
test('explicit meal-service food budget is distinct from drink or promotional prices',()=>{
 for(const [q,s,words] of [['Which lunch dishes cost under $12?','Lunch','under $12'],['What dinner dishes are under $12?','Dinner','under $12'],['Show me brunch food up to $12','Brunch','up to $12'],['Which desserts are between $10 and $20?','Dessert','between $10 and $20']]){
  assert.deepEqual(exactFoodBudgetQuery(q),{words,price:parseRegularDishPriceQuery(words),service:s},q);
  assert.equal(parseRegularDrinkPriceQuery(q),null,q);
  assert.equal(parseRegularDishPriceQuery(q),null,q);
 }
 for(const q of ['Which lunch specials cost under $12?','Which brunch cocktails cost under $12?','Which dinner dishes under $12 for two?','Which happy hour dishes are under $12?','Which lunch and dinner dishes are under $12?','What dinner dishes are under $12 today?'])assert.equal(exactFoodBudgetQuery(q),null,q);
});
test('dinner food lookup has seven exact regular dishes, no lunch-only or standalone brunch prices, and preserves drink route',async()=>{
 const words='What dinner dishes are under $12?',amount='under $12';
 const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(words));
 try{
  await until(()=>!u.$(jump).hidden);
  const route=u.win.location.href;
  assert.equal(u.$(jump).dataset.service,'Dinner');
  assert.match(u.$(jump).textContent,/Dinner.*7 dishes/);
  assert.doesNotMatch(u.$(jump).textContent,/brunch reference/i);
  u.click(jump);
  assert.equal(u.$(select).value,'Dinner');assert.equal(u.$('#dishLookupInput').value,amount);
  assert.equal(u.$('#dishLookupCount').textContent,'7 dishes · Showing 7');
  assert.deepEqual([...u.win.document.querySelectorAll('#dishLookupResults [data-dish]')].map(x=>x.dataset.dish),searchDishLookup(food,amount,'Dinner').map(x=>x.id));
  assert.equal(u.$('#dishBrunchStandalone').hidden,true);
  for(const row of u.win.document.querySelectorAll('#dishLookupResults .dish-price-match'))assert.match(row.textContent,/Dinner regular/);
  assert.equal(u.$('#drinkPriceLookupScope').hidden,true);
  assert.equal(u.win.location.href,route);assert.equal(u.$('#dishSelect').value,'raw-oysters');
  assert.equal(u.$(back).hidden,false);u.click(back);assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');
  u.$(select).value='Lunch';u.$(select).dispatchEvent(new u.win.Event('change',{bubbles:true}));
  assert.equal(u.$(back).hidden,true);assert.match(u.$(jump).textContent,/Dinner.*7 dishes/);u.click(jump);
  assert.equal(u.$(select).value,'Dinner');
 }finally{u.close();}
});
test('brunch-only priced standalone references retain their separate counts with no fabricated priced dish',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which brunch dishes cost under $12?'));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Brunch.*0 dishes.*5 standalone brunch references/);
 u.click(jump);assert.equal(u.$(select).value,'Brunch');assert.equal(u.$('#dishLookupResults').children.length,0);assert.equal(u.$('#dishBrunchStandalone').hidden,false);assert.equal(u.$('#dishBrunchStandaloneRows').children.length,5);assert.equal(u.$('#dishLookupEmpty').hidden,true);
 }finally{u.close();}
});
test('scope-exact pairing recovery does not offer dinner budget pairings for a dish with only a qualifying lunch rate',async()=>{
 const u=await mount('?dish=gumbo&q='+encodeURIComponent('Which dinner dishes cost under $12?'));try{
 await until(()=>!u.$(jump).hidden);assert.equal(u.$('#foodProgramPairingRecovery').hidden,true);
 assert.equal(u.$('[data-action="clear-service-query-only"]')?.dataset.count,undefined);
 }finally{u.close();}
});
test('food budget return cannot silently reuse a paired-only lookup with global menu counts',async()=>{
 const u=await mount('?family=Wine&q='+encodeURIComponent('Which dinner dishes cost under $12?'));try{
 await until(()=>!u.$(jump).hidden);u.click(jump);
 const only=u.$('#dishMatchesOnly');only.checked=true;only.dispatchEvent(new u.win.Event('change',{bubbles:true}));
 assert.equal(u.$(back).hidden,true);assert.match(u.$(jump).textContent,/Open Dinner.*7 dishes/);
 u.click(jump);assert.equal(only.checked,false);assert.equal(u.$('#dishLookupResults').children.length,7);
 }finally{u.close();}
});
test('optional menu outage exposes an exact scoped retry, not a drink price search',async()=>{
 let calls=0;const u=await mount('?q='+encodeURIComponent('Which lunch dishes cost under $12?'),{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});try{
 await until(()=>!u.$('#foodProgramQueryRetry').hidden);
 assert.equal(u.$(jump).hidden,true);assert.equal(u.$('#drinkPriceLookupScope').hidden,true);
 u.click('#foodProgramQueryRetry');await until(()=>!u.$(jump).hidden);
 assert.match(u.$(jump).textContent,/Lunch.*9 dishes/);assert.doesNotMatch(u.$(jump).textContent,/standalone brunch/);
 assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');u.click(jump);
 assert.equal(u.$(select).value,'Lunch');assert.equal(u.$('#dishLookupResults').children.length,8); // ordinary initial preview
 }finally{u.close();}
});
