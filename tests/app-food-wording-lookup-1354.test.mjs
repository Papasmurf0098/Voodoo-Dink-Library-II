import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const query='Which dinner dishes list shrimp?',local='list shrimp',jump='#foodProgramQueryJump',scope='#dishWordingLookupScope';
test('exact food wording search matches positive regular description phrases, not special labels, names or partial words',()=>{
 assert.deepEqual(cat.exactFoodWordingQuery(query),{words:local,componentWords:'shrimp',service:'Dinner'});
 assert.deepEqual(cat.exactFoodWordingQuery('Which dishes list shrimp?'),{words:local,componentWords:'shrimp',service:''});
 assert.equal(cat.exactFoodBudgetQuery(query),null);assert.equal(cat.parseRegularDrinkPriceQuery(query),null);
 for(const q of ['Which cocktails list shrimp?','Which dinner dishes list no shrimp?','Which happy hour dishes list shrimp?','Which dinner dishes list shrimp or chicken?','Which dinner dishes contain shrimp?'])assert.equal(cat.exactFoodWordingQuery(q),null,q);
 const expected=['bbq-shrimp','gumbo','jambalaya','etouffee','shrimp-po-boy'];
 assert.deepEqual(cat.searchDishLookup(food,local,'Dinner').map(d=>d.id),expected);
 assert.deepEqual(cat.searchDishLookup(food,'list shr','Dinner'),[]);
 assert.deepEqual(cat.searchDishLookup(food,local,'program:happy-hour'),[]);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('list bacon','Brunch'),[]);
});
test('exact dinner wording lookup opens five descriptions and keeps price, existing drink and meal filters separate',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Dinner.*recorded.*shrimp.*5 dishes/i);const route=u.win.location.href;u.click(jump);
 assert.equal(u.$('#dishLookupInput').value,local);assert.equal(u.$('#dishServiceSelect').value,'Dinner');
 assert.equal(u.$(scope).hidden,false);assert.match(u.$(scope).textContent,/shrimp.*not allergen verification.*not evidence of absence/i);assert.equal(u.$('#dishPriceLookupScope').hidden,true);
 const rows=[...u.win.document.querySelectorAll('#dishLookupResults [data-dish]')];assert.equal(rows.length,5);
 for(const row of rows){assert.ok(row.querySelector('[data-component-source-hit="true"]'));assert.match(row.getAttribute('aria-describedby'),/dishWordingLookupScope/);}
 assert.equal(u.win.location.href,route);assert.equal(u.$('#dishSelect').value,'raw-oysters');
 u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');
 u.click('#dishLookupResults [data-dish="gumbo"]');assert.match(u.$('.service-query-empty').textContent,/clear only the food search/i);
 u.click('[data-action="clear-service-query-only"]');assert.equal(u.$('#searchInput').value,'');assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
 }finally{u.close();}
});
test('empty scoped phrase lookup declines to give any dietary assurance and never falls back to a special',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which brunch dishes list shrimp?'));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/0 dishes/);u.click(jump);
 assert.equal(u.$('#dishLookupResults').children.length,0);assert.equal(u.$('#dishLookupEmpty').hidden,false);assert.match(u.$(scope).textContent,/not allergen verification.*not evidence of absence/i);assert.equal(u.$('#dishBrunchStandalone').hidden,true);
 }finally{u.close();}
});
test('optional menu retry recovers the exact wording scope without claiming a beverage price or opening a dish automatically',async()=>{
 let calls=0;const u=await mount('?q='+encodeURIComponent(query),{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});try{
 await until(()=>!u.$('#foodProgramQueryRetry').hidden);assert.equal(u.$(jump).hidden,true);
 u.click('#foodProgramQueryRetry');await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/5 dishes/);assert.equal(u.$('#dishLookup').open,false);assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{u.close();}
});
test('two-dish selector keeps exact source wording in a private local search and does not create a price budget',async()=>{
 const u=await mount('?dish=raw-oysters&family=Wine');try{
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);
 const field=u.$('#tablePairingSearch');field.value=local;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
 const select=u.$('#tablePairingSelect');assert.deepEqual([...select.options].slice(1).map(o=>o.value),['bbq-shrimp','gumbo','jambalaya','etouffee','shrimp-po-boy']);
 assert.match(u.$('#tablePairingSearchCount').textContent,/recorded description wording.*shrimp.*not allergen verification/i);
 select.value='gumbo';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$('#dishSelect').value,'raw-oysters');
 assert.match(u.$('#tableSecondRegularPrices summary').textContent,/Second dish.*regular menu prices/i);assert.doesNotMatch(u.$('#tableSecondRegularPrices summary').textContent,/matched.*\$/);
 }finally{u.close();}
});
