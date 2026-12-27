import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const recovery='[data-action="clear-service-query-only"]',cue='#selectedDish .dish-selected-price-match';
test('after choosing a real food-budget match, counted clear-only recovery retains the exact selected meal price evidence and distinct drink filtering',async()=>{
 let count;let ui=await mount('?family=Wine&dish=gumbo');try{count=parseInt(ui.$('#resultCount').textContent);assert.ok(count>0);}finally{ui.close();}
 const words='What dishes are under $12?';ui=await mount('?family=Wine&q='+encodeURIComponent(words));try{
  await until(()=>!ui.$('#foodProgramQueryJump').hidden);ui.click('#foodProgramQueryJump');ui.click('#dishLookupResults [data-dish="gumbo"]');
  assert.equal(ui.$('#dishSelect').value,'gumbo');assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.match(ui.$(cue).textContent,/Lunch.*\$11.99 small/);assert.match(ui.$(recovery).textContent,new RegExp('Show '+count+' matching drink'));
  assert.match(ui.$('.service-query-empty').textContent,/food budget.*drink prices are not limited/i);
  const priceContext=structuredClone(ui.win.history.state.voodoo.selectedDishPriceContext);ui.click(recovery);assert.equal(ui.$('#resultCount').textContent,count+' profile'+(count===1?'':'s'));assert.equal(ui.$('#dishSelect').value,'gumbo');assert.equal(ui.$('#searchInput').value,'');assert.match(ui.$(cue).textContent,/\$11.99 small/);assert.deepEqual(ui.win.history.state.voodoo.selectedDishPriceContext,priceContext);assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});
test('an unrelated selected dish or food amount with no verified regular match cannot imply a counted budget pairing recovery',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=food%20under%20%2412');try{assert.equal(ui.$(recovery).dataset.count,undefined);assert.doesNotMatch(ui.$(recovery).textContent,/Show \d+ matching drinks/);}finally{ui.close();}
});
