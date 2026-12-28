import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const exact='Which lunch dishes under $20 list shrimp?',local='under $20 list shrimp',jump='#foodProgramQueryJump';
test('joint food price and exact recorded phrase has a separate grammar, not a drink price or allergy inference',()=>{
 assert.deepEqual(cat.exactFoodBudgetQuery(exact),{words:local,price:{kind:'under',cents:2000,componentWords:'shrimp'},service:'Lunch'});
 assert.equal(cat.parseRegularDishPriceQuery(local),null);assert.equal(cat.parseRegularDrinkPriceQuery(local),null);
 assert.equal(cat.parseRegularDrinkPriceQuery(exact),null);
 for(const phrase of ['no shrimp','shrimp free','shrimp or chicken','shrimp allergy','without shrimp','shrimp safe'])assert.equal(cat.exactFoodBudgetQuery('Which lunch dishes under $20 list '+phrase+'?'),null);
 assert.deepEqual(cat.searchDishLookup(food,local,'Lunch').map(x=>x.id),['bbq-shrimp','gumbo','shrimp-po-boy']);
 assert.deepEqual(cat.searchDishLookup(food,'under $20 list shr','Lunch'),[]);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('under $12 list bacon','Brunch'),[]);
});
test('joint food lookup selects three sourced lunch descriptions, visibly distinguishes wording from allergen evidence, and retains both conditions',async()=>{
 const u=await mount('?family=Wine&q='+encodeURIComponent(exact));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/Lunch.*3 dishes/);u.click(jump);
 assert.equal(u.$('#dishLookupInput').value,local);assert.equal(u.$('#dishServiceSelect').value,'Lunch');
 assert.match(u.$('#dishPriceLookupScope').textContent,/recorded.*shrimp.*not allergen verification/i);
 const cards=[...u.win.document.querySelectorAll('#dishLookupResults [data-dish]')];assert.deepEqual(cards.map(c=>c.dataset.dish),['bbq-shrimp','gumbo','shrimp-po-boy']);
 for(const row of cards){assert.ok(row.querySelector('[data-component-source-hit="true"]'));assert.match(row.querySelector('.dish-price-match').textContent,/Lunch regular/);}
 u.click('#dishLookupResults [data-dish="gumbo"]');
 assert.match(u.$('#selectedDish .dish-selected-price-match').textContent,/Lunch.*\$11.99 small/);
 assert.match(u.$('#selectedDish .dish-regular-prices').textContent,/recorded.*shrimp.*not allergen verification/i);
 assert.deepEqual(u.win.history.state.voodoo.selectedDishPriceContext,{id:'gumbo',queryText:local,service:'Lunch'});
 u.click('[data-action="clear-service-query-only"]');assert.equal(u.$('#searchInput').value,'');assert.match(u.$('#selectedDish .dish-regular-prices').textContent,/recorded.*shrimp.*not allergen verification/i);
 }finally{u.close();}
});
test('a no-result wording query cannot match a special, a name prefix, or a separate $9 brunch standalone listing',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which brunch dishes under $12 list bacon?'));try{
 await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/0 dishes/);assert.doesNotMatch(u.$(jump).textContent,/standalone/);u.click(jump);
 assert.equal(u.$('#dishLookupResults').children.length,0);assert.equal(u.$('#dishBrunchStandalone').hidden,true);assert.equal(u.$('#dishLookupEmpty').hidden,false);
 assert.match(u.$('#dishPriceLookupScope').textContent,/not allergen verification/);
 }finally{u.close();}
});
test('same-tab two-dish lookup restores the joint phrase, prices and exact choice without exposing it in the public route',async()=>{
 const route='?dish=raw-oysters&family=Wine';let u=await mount(route),saved;try{
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);
 const field=u.$('#tablePairingSearch');field.value=local;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));
 const select=u.$('#tablePairingSelect');
 assert.deepEqual([...select.options].slice(1).map(o=>o.value),['bbq-shrimp','gumbo','shrimp-po-boy']);
 assert.match(u.$('#tablePairingSearchCount').textContent,/recorded description wording.*shrimp.*not allergen verification/i);
 select.value='gumbo';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));
 assert.match(u.$('#tableSecondRegularPrices').textContent,/recorded description.*shrimp.*not allergen verification/i);
 assert.equal(new URL(u.win.location.href).searchParams.has('tablePairingSearch'),false);saved=structuredClone(u.win.history.state);
 }finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{
 assert.equal(u.$('#tablePairingSearch').value,local);assert.equal(u.$('#tablePairingSelect').value,'gumbo');
 assert.match(u.$('#tableSecondRegularPrices').textContent,/recorded description.*shrimp.*not allergen verification/i);
 }finally{u.close();}
});
