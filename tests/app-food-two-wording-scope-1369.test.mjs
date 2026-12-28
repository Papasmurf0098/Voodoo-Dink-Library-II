import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'))),q='Which lunch dishes list shrimp and chicken under $20?',local='list shrimp and chicken under $20',jump='#foodProgramQueryJump';
test('two explicit positive recorded phrases are both required, with phrase boundaries and amount in either order',()=>{
 const price={kind:'under',cents:2000,componentWords:'shrimp and chicken'};
 assert.deepEqual(cat.exactFoodBudgetQuery(q),{service:'Lunch',words:local,price});
 assert.deepEqual(cat.exactFoodBudgetQuery('Which lunch dishes under $20 list shrimp and chicken?').price,price);
 assert.equal(cat.exactFoodWordingQuery(q),null);
 assert.deepEqual(cat.searchDishLookup(food,local,'Lunch').map(d=>d.id),['gumbo']);
 assert.deepEqual(cat.searchDishLookup(food,'list shrimp and chicken','Lunch').map(d=>d.id),['gumbo','jambalaya']);
 assert.deepEqual(cat.searchDishLookup(food,'list shrimp and garlic','Lunch').map(d=>d.id),['bbq-shrimp']);
 assert.equal(cat.foodDescriptionWordsMatch('Shrimp, rice and chicken with white sauce','shrimp and white rice'),false);
 assert.equal(cat.foodDescriptionWordsMatch('White rice with chicken; shrimp','shrimp and white rice'),true);
 for(const request of ['shrimp or chicken','shrimp and no chicken','shrimp and chicken and garlic','shrimp and shrimp','shrimp and shellfish free','shrimp and allergy safe']){
 assert.equal(cat.exactFoodBudgetQuery('Which lunch dishes under $20 list '+request+'?'),null);
 assert.equal(cat.exactFoodWordingQuery('Which lunch dishes list '+request+'?'),null);
 }
});
test('reverse-order joint question highlights both exact recorded phrases and the qualifying price, not gluten/allergen or current recipe inference',async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/1 dish/);u.click(jump);
 assert.equal(u.$('#dishLookupInput').value,local);assert.equal(u.$('#dishServiceSelect').value,'Lunch');
 assert.match(u.$('#dishPriceLookupScope').textContent,/“shrimp” and “chicken”.*not allergen verification/is);
 const card=u.$('#dishLookupResults [data-dish="gumbo"]');assert.ok(card.querySelector('[data-component-source-hit="true"]'));assert.match(card.querySelector('.dish-price-match').textContent,/\$11\.99 small.*\$21\.99 large/i);
 u.click('#dishLookupResults [data-dish="gumbo"]');assert.match(u.$('#selectedDish .dish-regular-prices').textContent,/“shrimp” and “chicken”.*not allergen verification/is);
 }finally{u.close();}
});
test('empty two-phrase budget recovers both phrases in the exact same meal and restores the original query',async()=>{
 const query='Which lunch dishes under $1 list shrimp and chicken?',u=await mount('?q='+encodeURIComponent(query));try{
 await until(()=>!u.$(jump).hidden);u.click(jump);u.click('#dishWordingPriceClear');
 assert.equal(u.$('#dishLookupInput').value,'list shrimp and chicken');assert.equal(u.$('#dishServiceSelect').value,'Lunch');
 assert.deepEqual([...u.win.document.querySelectorAll('#dishLookupResults [data-dish]')].map(d=>d.dataset.dish),['gumbo','jambalaya']);
 assert.match(u.$('#dishWordingLookupScope').textContent,/“shrimp” and “chicken”.*not allergen verification/i);
 u.click('#dishWordingPriceReturn');assert.equal(u.$('#dishLookupInput').value,'under $1 list shrimp and chicken');
 }finally{u.close();}
});
test('the two-dish local picker preserves both separately quoted phrases and exact price matches',async()=>{
 const u=await mount('?dish=raw-oysters&family=Wine');try{
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);
 const field=u.$('#tablePairingSearch');field.value=local;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
 const select=u.$('#tablePairingSelect');assert.deepEqual([...select.options].slice(1).map(o=>o.value),['gumbo']);
 assert.match(u.$('#tablePairingSearchCount').textContent,/“shrimp” and “chicken”.*not allergen verification/i);
 select.value='gumbo';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));
 assert.match(u.$('#tableSecondRegularPrices').textContent,/“shrimp” and “chicken”.*not allergen verification/i);
 assert.match(u.$('#tableSecondRegularPrices summary').textContent,/matched.*\$11\.99 small/);
 assert.equal(u.$('#dishSelect').value,'raw-oysters');
 }finally{u.close();}
});
