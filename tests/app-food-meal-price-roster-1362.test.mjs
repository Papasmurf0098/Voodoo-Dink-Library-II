import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const query='Which dishes cost more at dinner than lunch?',local='dinner regular price higher',jump='#foodProgramQueryJump',scope='#dishMealPriceRosterScope';
test('explicit same-dish meal price roster is not a global budget or beverage ranking; all prices must have matching printed labels',()=>{
 assert.deepEqual(cat.exactFoodMealPriceRosterQuery(query),{words:local,mode:'dinner-higher'});
 assert.equal(cat.exactFoodBudgetQuery(query),null);assert.equal(cat.parseRegularDrinkPriceQuery(query),null);
 const higher=cat.searchDishLookup(food,local,'');assert.equal(higher.length,32);assert.ok(higher.some(d=>d.id==='raw-oysters'));
 assert.equal(cat.searchDishLookup(food,'same lunch and dinner regular prices','').length,21);
 assert.ok(!cat.searchDishLookup(food,'same lunch and dinner regular prices','').some(d=>d.id==='raw-oysters'));
 assert.equal(cat.searchDishLookup(food,'lunch regular price higher','').length,0);
 assert.equal(cat.searchDishLookup(food,local,'program:happy-hour').length,0);
 assert.equal(cat.searchDishLookup(food,local,'Brunch').length,0);
 for(const q of ['Which drinks cost more at dinner than lunch?','Which dishes are more profitable at dinner?','Which specials cost more at dinner than lunch?','Why are dishes more expensive for dinner?'])assert.equal(cat.exactFoodMealPriceRosterQuery(q),null,q);
});
test('recorded higher-dinner price roster shows actual same-dish rows, preserves route and avoids specials or meal-size claims',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Dinner.*higher.*32 dishes/i);const route=u.win.location.href;
 u.click(jump);assert.equal(u.$('#dishLookupInput').value,local);assert.equal(u.$(scope).hidden,false);assert.match(u.$(scope).textContent,/same dish.*printed.*not.*serving.*special/i);assert.match(u.$(scope).textContent,/53 dishes with matched printed amounts.*32 match this question/i);
 assert.match(u.$('#dishLookupCount').textContent,/32 dishes.*Showing 8/);
 const card=u.$('#dishLookupResults [data-dish="bbq-shrimp"]');assert.ok(card);assert.match(card.querySelector('.dish-meal-price-match').textContent,/Lunch \$16\.99.*Dinner \$18\.99.*Dinner \$2\.00 higher/is);
 assert.equal(card.getAttribute('aria-describedby'),'dishMealPriceRosterScope');
 assert.equal(u.win.location.href,route);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.$('#drinkPriceLookupScope').hidden,true);
 }finally{u.close();}
});
test('the same-price group excludes mixed raw oyster rates while zero higher-lunch result does not imply unavailable dishes',async()=>{
 let u=await mount('?q='+encodeURIComponent('Which dishes cost the same at lunch and dinner?'));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/21 dishes/);u.click(jump);
 assert.match(u.$('#dishLookupCount').textContent,/21 dishes/);assert.equal(u.$('#dishLookupResults [data-dish="raw-oysters"]'),null);
 const row=u.$('#dishLookupResults [data-dish="beignets"]');assert.match(row.querySelector('.dish-meal-price-match').textContent,/Lunch \$12\.99.*Dinner \$12\.99.*equal recorded amount/is);
 }finally{u.close();}
 u=await mount('?q='+encodeURIComponent('Which dishes cost more at lunch than dinner?'));try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/0 dishes/);u.click(jump);assert.equal(u.$('#dishLookupResults').children.length,0);assert.match(u.$('#dishLookupEmptyMessage').textContent,/No exact recorded.*comparison.*not.*unavailable/i);assert.match(u.$(scope).textContent,/53 dishes with matched printed amounts.*0 match this question/i);assert.ok(u.$(scope+' a[href="https://voodoobayou.com/menu/"]'));}finally{u.close();}
});

test('selecting a real meal-price match preserves source and allows a clear-only pairing search; table local comparison is not a budget',async()=>{
 let u=await mount('?family=Wine&q='+encodeURIComponent(query));try{
 await until(()=>!u.$(jump).hidden);u.click(jump);u.click('#dishLookupResults [data-dish="bbq-shrimp"]');
 assert.equal(u.$('#dishSelect').value,'bbq-shrimp');assert.match(u.$('#selectedDish').textContent,/Lunch \$16\.99.*Dinner \$18\.99/is);
 u.click('[data-action="clear-service-query-only"]');assert.equal(u.$('#searchInput').value,'');assert.equal(u.$('#dishSelect').value,'bbq-shrimp');
 }finally{u.close();}
 u=await mount('?dish=raw-oysters&family=Wine');try{
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);
 const field=u.$('#tablePairingSearch');field.value=local;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
 assert.match(u.$('#tablePairingSearchCount').textContent,/same-dish regular.*printed amounts.*not.*serving/i);
 const select=u.$('#tablePairingSelect'),option=[...select.options].find(o=>o.value==='bbq-shrimp');
 assert.match(option.textContent,/Dinner \$2\.00 higher/);
 select.value='bbq-shrimp';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));
 assert.match(u.$('#tableSecondRegularPrices').textContent,/Lunch \$16\.99.*Dinner \$18\.99/is);assert.doesNotMatch(u.$('#tableSecondRegularPrices summary').textContent,/matched.*\$/);
 }finally{u.close();}
});
test('meal price source links and comparison rows retain scalable reading and minimum touch size',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/#dishMealPriceRosterScope a[^{}]*\{[^}]*min-height:\s*44px/);
 assert.match(css,/#dishNamedPriceReference a[^{}]*\{[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.dish-lookup-choice \.dish-meal-price-match\s*\{[^}]*font-size:\s*\.875rem/);
});
