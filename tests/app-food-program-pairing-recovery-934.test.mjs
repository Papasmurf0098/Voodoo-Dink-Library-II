import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const clear='[data-action="clear-service-query-only"]';
test('exact selected food source offers a precisely counted clear-food-search recovery while preserving dish and family',async()=>{
 let expected;let ui=await mount('?family=Wine&dish=raw-oysters');try{expected=ui.$('#resultCount').textContent;assert.ok(parseInt(expected)>0);}finally{ui.close();}
 ui=await mount('?family=Wine&q=happy%20hour%20oysters');try{
  await until(()=>!ui.$('#foodProgramQueryJump').hidden);ui.click('#foodProgramQueryJump');ui.click('#dishLookupResults [data-dish="raw-oysters"]');
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#searchInput').value,'happy hour oysters');assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.match(ui.$(clear).textContent,new RegExp('Show '+parseInt(expected)+' matching drink'));assert.match(ui.$('.service-query-empty').textContent,/Clear only the food search/);
  const old=ui.$(clear);old.dataset.count='999';ui.click(clear);assert.equal(ui.$('#searchInput').value,'happy hour oysters');assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  old.dataset.count=String(parseInt(expected));ui.click(clear);assert.equal(ui.$('#resultCount').textContent,expected);assert.equal(ui.$('#searchInput').value,'');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});
test('an unrelated selected dish or zero prospective pairing count never advertises the counted recovery',async()=>{
 for(const search of ['?family=Wine&dish=raw-oysters&q=prime%20rib%20thursday','?family=RTD&dish=raw-oysters&q=happy%20hour%20oysters']){
  const ui=await mount(search);try{assert.equal(ui.$(clear).dataset.count,undefined);assert.match(ui.$(clear).textContent,/Clear service search only/);}finally{ui.close();}
 }
});
