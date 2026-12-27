import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
test('program cards include a precise named menu-program context without changing stable card identity',()=>{
 const rows=cat.getDrinkProgramStudyCards('daily drink specials');assert.deepEqual(rows.map(x=>x.groupRate.programLabel),['Bourbon Bash Mondays','Bourbon Bash Mondays','Bourbon Bash Mondays','Fat Tuesdays','Daily Specials · Brunch Special','Daily Specials · Whiskey Flights']);
 assert.ok(cat.getDrinkProgramStudyCards('happy hour').every(x=>x.groupRate.programLabel==='Happy Hour'));
 assert.equal(cat.getDrinkProgramStudyCards('high noon buckets')[0].groupRate.programLabel,'Brunch Cocktails');
});
test('Tuesday recall identifies the actual special in the prompt, but the price and version caveat appear only after reveal',async()=>{
 const ui=await mount('?q=fat%20tuesday%20drinks');try{
  ui.click('[data-action="study-start-price"]');assert.match(ui.$('#studyQuestion').textContent,/Hurricanes.*Fat Tuesdays/);assert.doesNotMatch(ui.$('#studyQuestion').textContent,/\$6|Frozen version not specified/i);
  ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/\$6.*Frozen version not specified/is);
 }finally{ui.close();}
});
test('presentation-only program heading addition preserves the published 912 source fingerprint',async()=>{
 const ui=await mount('?q=fat%20tuesday%20drinks');try{
  ui.click('[data-action="study-start-price"]');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');
  const snapshot=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds['price:program:tuesday'];
  const card=cat.getDrinkProgramStudyCards('fat tuesday drinks')[0],{programLabel,...priorRow}=card.groupRate;
  const rate={...priorRow,heading:'Published group / package wording',window:[priorRow.window,priorRow.scope].filter(Boolean).join(' ')};
  const signature=JSON.stringify(['price','program:tuesday',[[card.id,card.name,rate]]]);let expected=2166136261;for(let i=0;i<signature.length;i++)expected=Math.imul(expected^signature.charCodeAt(i),16777619);
  assert.equal(snapshot.sourceFingerprint,(expected>>>0).toString(16),'unchanged source should retain the pre-heading fingerprint');
 }finally{ui.close();}
});
