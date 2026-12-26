import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {normalizeCatalog} from '../js/catalog.js';
import {getBuildSheet} from '../js/build-sheets.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const pair=['the-big-lebowski','turbo-lover-espresso-martini'];
const sheets=pair.map(id=>getBuildSheet(entries.find(e=>e.id===id)));
const route='?drink='+pair[0]+'&compare='+pair[1];
const jump=key=>'#compareTraining [data-action="compare-build-field-jump"][data-field="'+key+'"]';
const heading=key=>'#compareTraining [data-build-field="'+key+'"] h4';
test('two exact original builds offer four direct field comparisons and reciprocal focus with no line changes',async()=>{
 const calls=[];const ui=await mount(route,{onScrollIntoView:id=>calls.push(id)});try{
  await until(()=>ui.$('#compareTraining'));assert.equal(ui.$('#compareTraining').open,false);
  ui.click('[data-action="compare-jump-recipe"]');const nav=ui.$('#compareBuildFieldNavigation');assert.ok(nav);
  assert.match(nav.textContent,/Two original training pages.*not confirmed current house recipes/i);
  const url=ui.win.location.href,saved=JSON.stringify(ui.win.localStorage);
  for(const key of ['ingredients','build','ice','presentation']){
   const button=ui.$(jump(key)),target=ui.$(heading(key)),field=target.parentElement;
   assert.ok(button);assert.equal(button.getAttribute('aria-controls'),target.id);
   const values=()=>[...field.querySelectorAll('.compare-columns > div')].map(column=>[...column.querySelectorAll('li .compare-source-line')].map(e=>e.textContent));
   const original=values();assert.deepEqual(original,sheets.map(s=>s.text[key]));
   ui.click(jump(key));assert.equal(ui.win.document.activeElement,target);assert.equal(calls.at(-1),target.id);
   ui.click('#compareTraining [data-build-field="'+key+'"] [data-action="compare-build-field-return"]');assert.equal(ui.win.document.activeElement,button);
   assert.deepEqual(values(),original);assert.equal(ui.win.location.href,url);assert.equal(JSON.stringify(ui.win.localStorage),saved);
  }
  assert.equal(nav.querySelectorAll('[data-action="compare-build-field-jump"]').length,4);
  const stale=ui.$(jump('ice'));ui.click('[data-action="compare-clear"]');assert.equal(ui.$('#compareBuildFieldNavigation'),null);stale.click();assert.notEqual(ui.win.document.activeElement,stale);
 }finally{ui.close();}
});
test('field heading and exact reciprocal button restore from same comparison checkpoint',async()=>{
 const ui=await mount(route);let focus,back,search;
 try{
  await until(()=>ui.$('#compareTraining'));ui.click('[data-action="compare-jump-recipe"]');ui.click(jump('presentation'));
  focus=JSON.parse(JSON.stringify(ui.win.history.state));assert.equal(focus.voodoo.compareTrainingOpen,true);
  ui.click('#compareTraining [data-build-field="presentation"] [data-action="compare-build-field-return"]');
  back=JSON.parse(JSON.stringify(ui.win.history.state));search=ui.win.location.search;
  assert.notEqual(focus.voodoo.compareFocus,back.voodoo.compareFocus);
 }finally{ui.close();}
 for(const [state,selector] of [[focus,heading('presentation')],[back,jump('presentation')]]){
  const restored=await mount(search,{initialHistory:state});try{
   await until(()=>restored.win.document.activeElement===restored.$(selector));assert.equal(restored.$('#compareTraining').open,true);assert.equal(restored.$('#compareOutput').dataset.compareId,pair[1]);
  }finally{restored.close();}
 }
});
test('original field navigation is absent when one source has no exact training page',async()=>{
 const ui=await mount('?drink=the-big-lebowski&compare=bellini');try{
  await until(()=>ui.$('#compareOutput')&&!ui.$('#compareOutput').hidden);assert.equal(ui.$('#compareTraining'),null);assert.equal(ui.$('#compareBuildFieldNavigation'),null);
 }finally{ui.close();}
});
