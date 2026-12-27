import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='#foodProgramQueryJump',back='#foodProgramQueryReturn';
test('food program local lookup returns to the exact global search action, preserving both scopes and separate beverage reference',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=happy%20hour%20oysters');try{
  await until(()=>!ui.$(jump).hidden);ui.click(jump);await until(()=>ui.$('#dishLookup').open);
  const route=ui.win.location.href,history=ui.win.history.length;const field=ui.$('#dishLookupInput');field.value='oysters';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$(back).hidden,false);assert.equal(ui.$('#programFoodReferenceBack').hidden,false);
  ui.click(back);assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');assert.equal(ui.win.location.href,route);assert.equal(ui.win.history.length,history);assert.equal(field.value,'oysters');assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour-oysters');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#dishLookup').open,true);
  ui.click(jump);assert.equal(ui.win.document.activeElement.id,'dishServiceSelect');assert.equal(field.value,'oysters');
 }finally{ui.close();}
});
test('a different local scope, pending global query or closed lookup cannot leave a stale food return action',async()=>{
 const ui=await mount('?q=you%20pick%202');try{
  await until(()=>!ui.$(jump).hidden);ui.click(jump);assert.equal(ui.$(back).hidden,false);
  const service=ui.$('#dishServiceSelect');service.value='Dinner';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(back).hidden,true);
  ui.click(jump);assert.equal(ui.$(back).hidden,false);
  const lookup=ui.$('#dishLookup');lookup.open=false;lookup.dispatchEvent(new ui.win.Event('toggle'));assert.equal(ui.$(back).hidden,true);ui.click(jump);assert.equal(ui.$(back).hidden,false);
  const search=ui.$('#searchInput');search.value='Cabernet';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(back).hidden,true);
  ui.$(back).click();assert.notEqual(ui.win.document.activeElement.id,'foodProgramQueryJump');
  await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Cabernet');assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
