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
test('empty primary Palate search offers exact all-primary-stage result without widening dish or family',async()=>{
 const ui=await mount('?q=tar&family=Whiskey&category=Scotch+whisky&dish=ribeye&tasting=1&tastingStage=Palate');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const button=ui.$(target);assert.ok(button);
  assert.match(button.textContent,/Search all primary tasting stages \(1 match\)/i);
  assert.equal(button.dataset.tastingScope,'');
  ui.click(target);const params=new URL(ui.win.location.href).searchParams;
  assert.equal(params.get('q'),'tar');assert.equal(params.get('family'),'Whiskey');assert.equal(params.get('category'),'Scotch whisky');assert.equal(params.get('dish'),'ribeye');
  assert.equal(params.has('tastingStage'),false);assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.ok(ui.$('[data-drink-id="lagavulin-16-year"]'));
 }finally{ui.close();}
});
test('when a narrowed primary stage has no primary match, offer the exact independent reference without widening scope',async()=>{
 const ui=await mount('?q=chicory&family=Spirit&category=Rum&tasting=1&tastingStage=Palate');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const button=ui.$(target);assert.ok(button);assert.match(button.textContent,/1 matching additional reference/i);
  ui.click(target);assert.equal(ui.$('#tastingStageSelect').value,'Additional references');assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.equal(new URL(ui.win.location.href).searchParams.get('category'),'Rum');
 }finally{ui.close();}
});
test('narrowed independent stage with no independent match offers exact primary results, not an empty all-review switch',async()=>{
 const ui=await mount('?q=tar&family=Whiskey&category=Scotch+whisky&tasting=1&tastingStage=Additional+finish');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const button=ui.$(target);assert.ok(button);assert.match(button.textContent,/1 matching primary tasting profile/i);
  ui.click(target);assert.equal(ui.$('#tastingStageSelect').value,'');assert.equal(ui.$('#resultCount').textContent,'1 profile');
 }finally{ui.close();}
});
test('same-corpus recovery takes priority over a separate review and keeps a private Saved scope',async()=>{
 const ui=await mount('?q=cinnamon&family=Whiskey&tasting=1&tastingStage=Body');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const button=ui.$(target);assert.ok(button);assert.match(button.textContent,/Search all primary tasting stages \(39 matches\)/i);
  // More independent reviews are available, but the same corpus is preferred.
  assert.equal(button.dataset.tastingScope,'');ui.click(target);assert.equal(ui.$('#resultCount').textContent,'39 profiles');
 }finally{ui.close();}
 const saved=await mount('?q=tar&family=Whiskey&scope=favorites&category=Scotch+whisky&tasting=1&tastingStage=Palate',{storage:{'nightcap:v2:favorites':['lagavulin-16-year']}});
 try{
  const button=saved.$(target);assert.ok(button);assert.match(button.textContent,/1 match/);
  const input=saved.$('#searchInput');input.value='zzzzno-matches';input.dispatchEvent(new saved.win.Event('input',{bubbles:true}));
  button.click();assert.equal(saved.$('#tastingStageSelect').value,'Palate');assert.equal(saved.$(target),null);
  input.value='tar';input.dispatchEvent(new saved.win.Event('input',{bubbles:true}));saved.click('#librarySearch button[type="submit"]');saved.click(target);
  assert.equal(new URL(saved.win.location.href).searchParams.get('scope'),'favorites');
  assert.equal(saved.$('#resultCount').textContent,'1 profile');
 }finally{saved.close();}
});
