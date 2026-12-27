import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
function submit(ui,text){const field=ui.$('#searchInput');field.focus();field.value=text;field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('submitting a direct source-only program query lands on the actual answer heading, but genuine drink results remain primary',async()=>{
 const ui=await mount('?family=Wine');try{
  submit(ui,'fat tuesday drinks');assert.equal(ui.$('#dailyDrinkReference').hidden,false);assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');assert.equal(ui.$('#dailyDrinkReferenceTitle').getAttribute('tabindex'),'-1');
  submit(ui,'Cabernet');assert.match(ui.$('#resultCount').textContent,/\d+ profiles?/i);assert.equal(ui.$('#dailyDrinkReference').hidden,true);assert.equal(ui.win.document.activeElement.id,'resultCount');
 }finally{ui.close();}
});
test('named section query with zero ordinary profiles focuses the exact counted action, not the empty result',async()=>{
 const ui=await mount('?family=Cocktail');try{
  submit(ui,'after dinner drinks');const action=ui.$('#menuSectionQueryJump');assert.equal(action.hidden,false);assert.match(action.textContent,/After-dinner drinks \(5\)/i);
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.win.document.activeElement.id,'menuSectionQueryJump');
  submit(ui,'Lavender Love');assert.equal(action.hidden,true);assert.equal(ui.win.document.activeElement.id,'resultCount');
 }finally{ui.close();}
});
