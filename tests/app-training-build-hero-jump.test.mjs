import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {getBuildSheet} from '../js/build-sheets.js';
const jump='#profileOverview [data-action="training-build-jump"]';
const back='#profileTraining [data-action="training-build-return"]';
test('a single inline readable build shortcut opens the exact original fields and returns to the hero without route or storage changes',async()=>{
 const ui=await mount('?drink=the-big-lebowski');try{
  const train=ui.$('#profileTraining'),button=ui.$(jump),originalPDF=ui.$('.build-sheet-link');
  assert.ok(button);assert.equal(button.getAttribute('aria-controls'),'profileTraining');assert.equal(button.getAttribute('aria-expanded'),'false');
  assert.equal(train.open,false);
  const path=originalPDF.getAttribute('href'),href=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  ui.click(jump);assert.equal(train.open,true);assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(ui.win.document.activeElement,ui.$('#trainingFieldNavigation'));assert.equal(originalPDF.getAttribute('href'),path);
  assert.equal(ui.$('#trainingFieldNavigation [data-field="presentation"]').getAttribute('aria-controls'),'training-field-presentation');
  assert.equal(ui.$(back).getAttribute('aria-controls'),'profileOverview');
  ui.click(back);assert.equal(ui.win.document.activeElement,button);
  assert.equal(ui.win.location.href,href);assert.equal(JSON.stringify(ui.win.localStorage),storage);
  train.open=false;train.dispatchEvent(new ui.win.Event('toggle'));assert.equal(button.getAttribute('aria-expanded'),'false');
 }finally{ui.close();}
});
test('readable build shortcut stays absent when no exact source exists, and prior source cannot act after switching drink',async()=>{
 const ui=await mount('?drink=bellini');try{assert.equal(ui.$(jump),null);assert.equal(ui.$('#profileTraining'),null);}finally{ui.close();}
 const another=await mount('?drink=the-big-lebowski');try{
  const old=another.$(jump);assert.ok(old);
  another.click('.profile-back');await until(()=>another.$('#profileLayer').getAttribute('aria-hidden')==='true');
  old.click();assert.equal(another.$('#profileLayer').getAttribute('aria-hidden'),'true');
 }finally{another.close();}
});
test('same-entry reload restores open readable build and exact PDF link without opening a new tab',async()=>{
 let ui=await mount('?drink=the-big-lebowski'),state,url,sourceHref;
 try{
  sourceHref=ui.$('.build-sheet-link').getAttribute('href');
  ui.click(jump);assert.equal(ui.win.history.state.voodoo.trainingOpen,true);
  state=structuredClone(ui.win.history.state);url=ui.win.location.search;
 }finally{ui.close();}
 ui=await mount(url,{initialHistory:state});try{
  assert.equal(ui.$('#profileTraining').open,true);assert.equal(ui.$(jump).getAttribute('aria-expanded'),'true');
  assert.equal(ui.$('.build-sheet-link').getAttribute('href'),sourceHref);
  const field=ui.$('#profileTraining [data-training-field="presentation"]');
  assert.ok(field.querySelector('li').textContent);
  ui.click(back);assert.equal(ui.win.document.activeElement,ui.$(jump));
 }finally{ui.close();}
});
