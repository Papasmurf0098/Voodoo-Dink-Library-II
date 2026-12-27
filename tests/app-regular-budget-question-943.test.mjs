import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRegularDishPriceQuery,exactFoodProgramQuery} from '../js/catalog.js';
import {mount,until} from './app-fixture.mjs';
const p=parseRegularDishPriceQuery;
test('bounded regular budget wording is equivalent to exact explicit dollar bounds, without interpreting a program, product or total bill',()=>{
 for(const [words,plain] of [['Show me $7','$7'],['What can I get under $12?','under $12'],['What can I get for up to $20?','at most $20'],['less than $15','under $15'],['below $10','under $10'],['no more than $14.50','at most $14.50'],['Show me between $7 and $15?','between $7 and $15'],['$7?','$7']])assert.deepEqual(p(words),p(plain),words);
 for(const words of ['show me You Pick 2','What can I get for 15?','show me bourbon under $12','How much is Happy Hour oysters?','What can I get under $20 including tip?','under $15 today','What can I get around $15?','show me $7 each','show me $10 per person','show me $15.999','show me $7 and $12','show me drinks under $15'])assert.equal(p(words),null,words);
 assert.equal(exactFoodProgramQuery('show me You Pick 2'),'program:you-pick-2');
});
test('budget question in drink search and food lookup preserves exact recorded units and the original independent scopes',async()=>{
 const ui=await mount('?family=Beer&q='+encodeURIComponent('Show me $7'));try{
  assert.equal(ui.$('#drinkPriceLookupScope').hidden,false);assert.match(ui.$('[data-card-id="stella"] .drink-price-match').textContent,/\$7 each.*Drafts/);assert.equal(ui.$('#searchInput').value,'Show me $7');
  const route=ui.win.location.href,count=ui.$('#resultCount').textContent;ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);
  const field=ui.$('#dishLookupInput');field.value='What can I get under $12?';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$('#dishPriceLookupScope').hidden,false);assert.match(ui.$('#dishLookupResults [data-dish="gumbo"] .dish-price-match').textContent,/\$11.99 small.*\$21.99 large/);
  assert.equal(ui.win.location.href,route);assert.equal(ui.$('#resultCount').textContent,count);assert.equal(field.value,'What can I get under $12?');
 }finally{ui.close();}
});
