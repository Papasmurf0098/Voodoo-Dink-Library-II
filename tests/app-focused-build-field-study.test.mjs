import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {normalizeCatalog} from '../js/catalog.js';
import {getBuildSheet} from '../js/build-sheets.js';
const catalog=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const fieldStart='[data-action="study-start-build-field"]',whole='[data-action="study-start-build"]';
const checkpoint='voodoo:study-session:v1';
const storage={'nightcap:v2:favorites':['saint-vallencourt','the-big-lebowski']};
const route='?scope=favorites&training=1&trainingField=presentation';
const change=(ui,field)=>{const n=ui.$('#trainingFieldSelect');n.value=field;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const fieldAnswer=(ui,field)=>{
 const title=ui.$('#studyQuestion').textContent;
 const sheet=getBuildSheet(catalog.find(e=>e.name===title));
 assert.ok(sheet);
 const answer=ui.$('#studyAnswer');assert.ok(answer);
 assert.deepEqual([...answer.querySelectorAll('li')].map(x=>x.textContent),sheet.text[field]);
 assert.match(answer.textContent,new RegExp('page '+sheet.page,'i'));
 assert.equal(answer.querySelector('a.training-source-link')?.getAttribute('href'),sheet.href);
 return {title,text:answer.textContent};
};
test('explicit field study reveals only that original source field, and inspection returns to exact answer',async()=>{
 const ui=await mount(route,{storage});try{
  const button=ui.$(fieldStart);assert.ok(button);assert.equal(button.hidden,false);
  assert.match(button.textContent,/Study glass \/ garnish \(2\)/i);assert.match(ui.$(whole).textContent,/Study builds \(2\)/);
  const original=ui.win.location.href,saved=JSON.stringify(ui.win.localStorage);
  ui.click(fieldStart);assert.match(ui.$('#studyTitle').textContent,/Glass \/ garnish/i);assert.equal(ui.$('#studyAnswer'),null);
  ui.click('[data-action="study-reveal"]');const snapshot=fieldAnswer(ui,'presentation');
  const s=JSON.parse(ui.win.sessionStorage.getItem(checkpoint));assert.ok(s.rounds['build-field:presentation']);assert.equal(s.rounds.build,undefined);
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.trainingField==='presentation');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches('[data-action="study-open-profile"]'));
  assert.equal(ui.$('#studyQuestion').textContent,snapshot.title);assert.equal(ui.$('#studyAnswer').textContent,snapshot.text);
  assert.equal(ui.win.location.href,original);assert.equal(JSON.stringify(ui.win.localStorage),saved);
  ui.click('[data-action="study-exit"]');assert.equal(ui.win.document.activeElement,button);assert.match(button.textContent,/Resume glass \/ garnish/i);
 }finally{ui.close();}
});
test('full builds and independent field rounds survive pause, scope detour and reload without answer crossover',async()=>{
 const ui=await mount(route,{storage});let raw,presentation,ice,full;
 try{
  ui.click(whole);ui.click('[data-action="study-reveal"]');full=ui.$('#studyQuestion').textContent;
  assert.equal(ui.$('#studyAnswer .training-build-grid').querySelectorAll('[data-training-field]').length,4);
  ui.click('[data-action="study-exit"]');
  ui.click(fieldStart);ui.click('[data-action="study-reveal"]');presentation=fieldAnswer(ui,'presentation');ui.click('[data-action="study-exit"]');
  change(ui,'ice');assert.match(ui.$(fieldStart).textContent,/Study ice \/ method/i);
  ui.click(fieldStart);ui.click('[data-action="study-reveal"]');ice=fieldAnswer(ui,'ice');ui.click('[data-action="study-exit"]');
  raw=ui.win.sessionStorage.getItem(checkpoint);
  const rounds=JSON.parse(raw).rounds;assert.ok(rounds.build&&rounds['build-field:ice']&&rounds['build-field:presentation']);
  assert.notEqual(rounds['build-field:ice'].key,rounds['build-field:presentation'].key);
 }finally{ui.close();}
 const reopened=await mount(route,{storage,sessionStorage:{[checkpoint]:raw}});try{
  assert.match(reopened.$(fieldStart).textContent,/Resume glass \/ garnish/i);assert.match(reopened.$(whole).textContent,/Resume builds/);
  reopened.click(fieldStart);assert.deepEqual(fieldAnswer(reopened,'presentation'),presentation);reopened.click('[data-action="study-end"]');
  change(reopened,'ice');assert.match(reopened.$(fieldStart).textContent,/Resume ice \/ method/i);reopened.click(fieldStart);assert.deepEqual(fieldAnswer(reopened,'ice'),ice);reopened.click('[data-action="study-exit"]');
  reopened.click(whole);assert.equal(reopened.$('#studyQuestion').textContent,full);assert.equal(reopened.$('#studyAnswer .training-build-grid').querySelectorAll('[data-training-field]').length,4);
 }finally{reopened.close();}
});
test('focused build action is absent outside explicit original field or without exact eligible results',async()=>{
 for(const q of ['?family=Cocktail','?training=1','?training=1&trainingField=ice&q=no-source-match']){
  const ui=await mount(q);try{assert.ok(ui.$(fieldStart));assert.equal(ui.$(fieldStart).hidden,true);}finally{ui.close();}
 }
});

test('a changed focused source fingerprint cannot resume or overwrite a whole-build checkpoint',async()=>{
 const initial=await mount(route,{storage});let raw,full;
 try{
  initial.click(whole);initial.click('[data-action="study-reveal"]');full=initial.$('#studyQuestion').textContent;initial.click('[data-action="study-exit"]');
  initial.click(fieldStart);initial.click('[data-action="study-reveal"]');initial.click('[data-action="study-exit"]');
  const value=JSON.parse(initial.win.sessionStorage.getItem(checkpoint));
  value.rounds['build-field:presentation'].sourceFingerprint='changed-source';
  raw=JSON.stringify(value);
 }finally{initial.close();}
 const ui=await mount(route,{storage,sessionStorage:{[checkpoint]:raw}});try{
  assert.match(ui.$(fieldStart).textContent,/^Study glass \/ garnish/i);
  assert.match(ui.$('#studyRecoveryNotice').textContent,/Paused training field practice source changed/);
  assert.equal(ui.$('#studyRecoveryNotice').hidden,false);
  assert.match(ui.$(whole).textContent,/Resume builds/);ui.click(whole);assert.equal(ui.$('#studyQuestion').textContent,full);
 }finally{ui.close();}
});
