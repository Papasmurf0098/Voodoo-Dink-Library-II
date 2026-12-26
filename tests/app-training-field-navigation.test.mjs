import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {getBuildSheet} from '../js/build-sheets.js';
import {readFileSync} from 'node:fs';
import {root} from './app-fixture.mjs';
import {normalizeCatalog} from '../js/catalog.js';
const entry=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))).find(d=>d.id==='the-big-lebowski');
const sheet=getBuildSheet(entry);
const shortcut=field=>'#profileTraining [data-action="training-field-jump"][data-field="'+field+'"]';
test('original build field navigator jumps to each exact source field and returns to same shortcut',async()=>{
 const calls=[];const ui=await mount('?drink=the-big-lebowski',{onScrollIntoView:id=>calls.push(id)});try{
  const section=ui.$('#profileTraining');
  assert.ok(section);assert.equal(section.open,false);
  ui.click('#profileSections > summary');ui.click('#profileSections [data-profile-section="profileTraining"]');assert.equal(section.open,true);
  const nav=ui.$('#trainingFieldNavigation');assert.ok(nav);
  assert.match(nav.textContent,/Original training page 23.*not a confirmed current house recipe/i);
  const href=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  for(const field of ['ingredients','build','ice','presentation']){
   const button=ui.$(shortcut(field));assert.ok(button);
   const target=ui.$('#profileTraining [data-training-field="'+field+'"]');
   const original=[...target.querySelectorAll('li')].map(li=>li.textContent);
   assert.deepEqual(original,sheet.text[field]);
   ui.click(shortcut(field));assert.equal(ui.win.document.activeElement,target);assert.equal(calls.at(-1),target.id);
   assert.equal(button.getAttribute('aria-controls'),target.id);assert.ok(target.getAttribute('aria-describedby'));
   const ret=target.querySelector('[data-action="training-field-return"]');assert.ok(ret);ret.click();
   assert.equal(ui.win.document.activeElement,button);assert.deepEqual([...target.querySelectorAll('li')].map(li=>li.textContent),original);
   assert.equal(ui.win.location.href,href);assert.equal(JSON.stringify(ui.win.localStorage),storage);
  }
  assert.equal(nav.querySelectorAll('[data-action="training-field-jump"]').length,4);
  assert.match(ui.$(shortcut('presentation')).textContent,/glass.*garnish/i);
  const invalid=ui.$(shortcut('ice'));invalid.dataset.field='not-a-field';invalid.click();assert.notEqual(ui.win.document.activeElement,ui.$('#profileTraining [data-training-field="ice"]'));
 }finally{ui.close();}
});
test('field navigator is absent without exact source and from the original-build practice answer',async()=>{
 const missing=await mount('?drink=bellini');try{assert.equal(missing.$('#trainingFieldNavigation'),null);}finally{missing.close();}
 const ui=await mount('?q=The+Big+Lebowski');try{
  ui.click('[data-action="study-start-build"]');await until(()=>ui.$('#studyQuestion'));
  assert.equal(ui.$('#trainingFieldNavigation'),null);ui.click('[data-action="study-reveal"]');
  assert.ok(ui.$('#studyAnswer'));assert.equal(ui.$('#studyAnswer [data-action="training-field-jump"]'),null);
  assert.equal(ui.$('#studyAnswer [data-action="training-field-return"]'),null);
 }finally{ui.close();}
});
