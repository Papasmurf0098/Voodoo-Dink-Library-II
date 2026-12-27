import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {exactFoodBudgetQuery,parseRegularDishPriceQuery,searchDishLookup,searchBrunchStandaloneOrdering} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const jump='#foodProgramQueryJump',back='#foodProgramQueryReturn';
test('explicit food-budget subject never becomes a regular drink price search or ambiguous group query',()=>{
 for(const [words,amount] of [['What dishes are under $12?','under $12'],['Show me food up to $20','up to $20'],['Menu dishes $19.99','$19.99'],['Which dishes are between $10 and $15?','between $10 and $15']]){
  assert.deepEqual(exactFoodBudgetQuery(words),{words:amount,price:parseRegularDishPriceQuery(amount)});assert.equal(parseRegularDishPriceQuery(words),null);
 }
 for(const words of ['drinks under $12','What can I get under $12?','You Pick 2','food under 12','dishes $20–$10','food under $12 today','what dishes are gluten free','food under $12 including tip'])assert.equal(exactFoodBudgetQuery(words),null,words);
});
test('global explicit food budget opens independently counted exact regular menu price lookup, including separately labelled brunch references',async()=>{
 const words='What dishes are under $12?',amount='under $12',count=searchDishLookup(food,amount,'').length,standalone=searchBrunchStandaloneOrdering(amount,'').length;
 const ui=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(words));try{
  await until(()=>!ui.$(jump).hidden);assert.match(ui.$(jump).textContent,new RegExp(count+' dishes'));assert.match(ui.$(jump).textContent,new RegExp(standalone+' standalone brunch references'));
  assert.equal(ui.$('#drinkPriceLookupScope').hidden,true);const route=ui.win.location.href,prior=ui.$('#resultCount').textContent;ui.click(jump);assert.equal(ui.$('#dishServiceSelect').value,'');assert.equal(ui.$('#dishLookupInput').value,amount);assert.equal(ui.$('#dishPriceLookupScope').hidden,false);assert.match(ui.$('#dishLookupCount').textContent,new RegExp('^'+count+' dishes'));assert.match(ui.$('#dishLookupCount').textContent,new RegExp(standalone+' standalone brunch'));
  assert.equal(ui.$('#searchInput').value,words);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,route);assert.equal(ui.$('#resultCount').textContent,prior);assert.equal(ui.$(back).hidden,false);ui.click(back);assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{ui.close();}
});
test('exact food budget with no regular prices remains an honest zero-source lookup, and stale/tampered action cannot activate',async()=>{
 const ui=await mount('?family=Wine&q=food%20%240.01');try{
  await until(()=>!ui.$(jump).hidden);assert.match(ui.$(jump).textContent,/0 dishes/);ui.$(jump).dataset.count='100';ui.$(jump).click();assert.equal(ui.$('#dishLookup').open,false);ui.$(jump).dataset.count='0';ui.click(jump);assert.equal(ui.$('#dishLookupInput').value,'$0.01');assert.equal(ui.$('#dishLookupResults').children.length,0);
  const f=ui.$('#searchInput');f.value='Cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(jump).hidden,true);await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Cabernet');assert.equal(ui.$(jump).hidden,true);
 }finally{ui.close();}
});
test('optional food failure preserves explicit budget words and guarded retry restores the exact action without focus theft',async()=>{
 let calls=0;const ui=await mount('?family=Wine&q=food%20under%20%2412',{fetch:async path=>path.endsWith('food.json')?(++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>!ui.$('#foodProgramQueryRetry').hidden);assert.equal(ui.$(jump).hidden,true);assert.match(ui.$('#foodProgramQueryStatus').textContent,/unavailable/);ui.click('#foodProgramQueryRetry');await until(()=>!ui.$(jump).hidden);
  assert.match(ui.$(jump).textContent,/9 dishes.*5 standalone brunch references/);assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');assert.equal(ui.$('#searchInput').value,'food under $12');assert.equal(ui.$('#dishLookup').open,false);
 }finally{ui.close();}
});
