import {expectedReferenceCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('Refine can browse all additional reviews in the selected family without inventing a search query',async()=>{
 const ui=await mount('?family=Whiskey&sort=name-desc');
 try{
  assert.equal(ui.$('#resultCount').textContent,'172 profiles');
  ui.click('#filterToggle');
  const toggle=ui.$('#additionalTastingOnly');
  assert.ok(toggle);assert.equal(toggle.checked,false);
  ui.click('#additionalTastingOnly');
  let p=new URL(ui.win.location.href).searchParams;
  assert.equal(p.get('family'),'Whiskey');assert.equal(p.get('sort'),'name-desc');assert.equal(p.get('q'),null);
  assert.equal(p.get('tasting'),'1');assert.equal(p.get('tastingStage'),'Additional references');
  assert.equal(ui.$('#resultCount').textContent,expectedReferenceCount('Additional references','Whiskey')+' profiles');
  assert.equal(ui.$('[data-action="study-start"]').textContent,'Study additional references ('+expectedReferenceCount('Additional references','Whiskey')+')');
  assert.equal(toggle.checked,true);assert.equal(ui.win.document.activeElement,toggle);
  ui.click('#trainingOnly');assert.equal(toggle.checked,false);
  p=new URL(ui.win.location.href).searchParams;assert.equal(p.get('training'),'1');assert.equal(p.get('tastingStage'),null);
  ui.click('#additionalTastingOnly');assert.equal(ui.$('#trainingOnly').checked,false);
  assert.equal(ui.$('#resultCount').textContent,expectedReferenceCount('Additional references','Whiskey')+' profiles');
  ui.click('#additionalTastingOnly');assert.equal(toggle.checked,false);
  assert.equal(ui.$('#resultCount').textContent,'172 profiles');
  p=new URL(ui.win.location.href).searchParams;assert.equal(p.get('tasting'),null);assert.equal(p.get('family'),'Whiskey');
 }finally{ui.close();}
});
test('direct reference browse control stays synchronized with stage changes and preserves the query and flavor filter',async()=>{
 const ui=await mount('?q=ginseng&family=Whiskey&tasting=1&tastingStage=Additional+references&flavor=Spice');
 try{
  const box=ui.$('#additionalTastingOnly');assert.ok(box);assert.equal(box.checked,true);
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  const stage=ui.$('#tastingStageSelect');stage.value='Aroma';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(box.checked,false);
  ui.click('#filterToggle');ui.click('#additionalTastingOnly');
  assert.equal(stage.value,'Additional references');assert.equal(box.checked,true);
  const p=new URL(ui.win.location.href).searchParams;
  assert.equal(p.get('q'),'ginseng');assert.equal(p.get('flavor'),'Spice');assert.equal(p.get('family'),'Whiskey');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
 }finally{ui.close();}
});
