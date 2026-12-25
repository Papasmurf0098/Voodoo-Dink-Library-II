import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const target='[data-action="switch-tasting-corpus"]';
test('zero primary matches offer exact counted additional references without widening the selected family/category or query',async()=>{
 const ui=await mount('?q=chicory&family=Spirit&category=Rum&tasting=1');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const button=ui.$(target);assert.ok(button);
  assert.match(button.textContent,/1 matching additional reference/i);
  assert.equal(button.dataset.tastingScope,'Additional references');
  ui.click(target);
  const params=new URL(ui.win.location.href).searchParams;
  assert.equal(params.get('q'),'chicory');assert.equal(params.get('family'),'Spirit');assert.equal(params.get('category'),'Rum');
  assert.equal(params.get('tastingStage'),'Additional references');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.ok(ui.$('[data-drink-id="appleton-estate-12-year-old-rare-casks"]'));
  assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
 }finally{ui.close();}
});
test('additional notes with no matches offer primary results and never silently widen a pending query',async()=>{
 const ui=await mount('?q=yuzu&family=Cocktail&tasting=1&tastingStage=Additional+references');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const button=ui.$(target);assert.ok(button);assert.match(button.textContent,/2 matching primary tasting profiles/i);
  const input=ui.$('#searchInput');input.value='zzzzzznotfound';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  button.click();assert.equal(ui.$('#tastingStageSelect').value,'Additional references');
  assert.equal(ui.$(target),null);
  input.value='yuzu';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  // A filter render consumes the pending query before acting; wait by submitting the current search.
  ui.click('#librarySearch button[type="submit"]');
  assert.ok(ui.$(target));ui.click(target);
  assert.equal(ui.$('#tastingStageSelect').value,'');
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Cocktail');
  assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'yuzu');
 }finally{ui.close();}
});
