import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const selector='#foodProgramPairingRecovery';
test('a positive exact food-source match offers more reviewed pairings only when clearing just the food words expands selected dish results',async()=>{
 const ui=await mount('?family=Wine&dish=fried-oyster-po-boy&q=you%20pick%202');try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const b=ui.$(selector);assert.equal(b.hidden,false);assert.match(b.textContent,/Show 2 reviewed pairings.*clear food search/i);
  assert.equal(ui.$('#foodProgramQueryJump').hidden,false);assert.equal(ui.$('#dishSelect').value,'fried-oyster-po-boy');
  b.dataset.count='8';b.click();assert.equal(ui.$('#searchInput').value,'you pick 2');assert.equal(ui.$('#resultCount').textContent,'1 profile');
  b.dataset.count='2';ui.click(selector);assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(ui.$('#dishSelect').value,'fried-oyster-po-boy');assert.equal(ui.$('#searchInput').value,'');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');assert.equal(ui.win.document.activeElement.id,'resultCount');assert.equal(b.hidden,true);
 }finally{ui.close();}
});
test('zero-result recovery keeps its original placement; pending and narrow/private scopes do not advertise a stale partial food recovery',async()=>{
 const zero=await mount('?family=Wine&dish=raw-oysters&q=happy%20hour%20oysters');try{assert.equal(zero.$(selector).hidden,true);assert.match(zero.$('[data-action="clear-service-query-only"]').textContent,/Show 3 matching drinks/);}finally{zero.close();}
 const ui=await mount('?family=Wine&dish=fried-oyster-po-boy&q=you%20pick%202');try{
  const b=ui.$(selector);assert.equal(b.hidden,false);ui.$('#searchInput').value='cabernet';ui.$('#searchInput').dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(b.hidden,true);b.click();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='cabernet');assert.equal(ui.$('#dishSelect').value,'fried-oyster-po-boy');assert.equal(b.hidden,true);
 }finally{ui.close();}
 const privateUI=await mount('?scope=favorites&family=Wine&dish=fried-oyster-po-boy&q=you%20pick%202');try{assert.equal(privateUI.$(selector).hidden,true);}finally{privateUI.close();}
});
test('positive recovery is hidden during study and restored on pause; no selected pairing dish means no inferred recovery',async()=>{
 const ui=await mount('?dish=wings&q=you%20pick%202');try{
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');assert.match(ui.$(selector).textContent,/Show 12 reviewed pairings/);ui.click('[data-action="study-start"]');assert.equal(ui.$(selector).hidden,true);ui.$(selector).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$('#studyPanel').hidden,false);ui.click('[data-action="study-exit"]');assert.equal(ui.$(selector).hidden,false);assert.equal(ui.$('#searchInput').value,'you pick 2');
 }finally{ui.close();}
 const noDish=await mount('?family=Wine&q=you%20pick%202');try{assert.equal(noDish.$('#resultCount').textContent,'4 profiles');assert.equal(noDish.$(selector).hidden,true);}finally{noDish.close();}
});
