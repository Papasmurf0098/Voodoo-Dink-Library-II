import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const start='[data-action="study-start-price"]',storageKey='voodoo:study-session:v1';
test('explicit program price study uses source-scoped stable synthetic cards, not canonical drink IDs',()=>{
 const cards=cat.getDrinkProgramStudyCards('happy hour menu');assert.equal(cards.length,6);assert.ok(cards.every(x=>x.id.startsWith('group-price:happy-hour:')&&x.groupRate.checkedAt===cat.HAPPY_HOUR_RATE_REFERENCE.checkedAt));
 assert.deepEqual(cards.map(x=>[x.name,x.groupRate.rate]),cat.getDailyDrinkSpecialRows('happy hour menu').map(x=>[x.label,x.rate]));
 assert.equal(cat.getDrinkProgramStudyCards('fat tuesday drinks').length,1);assert.equal(cat.getDrinkProgramStudyCards('high noon buckets').length,1);assert.deepEqual(cat.getDrinkProgramStudyCards('hurricane'),[]);
});
test('separate group price practice hides source chart, reveals scoped group terms, and independently resumes after reload',async()=>{
 let history,session,question;let ui=await mount('?q=happy%20hour%20menu');try{
  assert.match(ui.$(start).textContent,/Study program group rates \(6\)/i);assert.equal(ui.$(start).hidden,false);ui.click(start);
  assert.equal(ui.$('#dailyDrinkReference').hidden,true);assert.equal(ui.$('#menuSectionQueryJump').hidden,true);assert.equal(ui.$('#studyAnswer'),null);assert.match(ui.$('#studyTitle').textContent,/group rate/i);
  ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/not an exact product price/i);assert.match(ui.$('#studyAnswer').textContent,/2026-12-26/);assert.ok(ui.$('#studyAnswer a.training-source-link'));question=ui.$('#studyQuestion').textContent;
  ui.click('[data-action="study-exit"]');assert.equal(ui.$('#dailyDrinkReference').hidden,false);assert.match(ui.$(start).textContent,/Resume program group rates/i);
  session=ui.win.sessionStorage.getItem(storageKey);history=structuredClone(ui.win.history.state);const rounds=JSON.parse(session).rounds;
  assert.ok(rounds['price:program:happy-hour']);assert.ok(rounds['price:program:happy-hour'].sourceFingerprint);assert.doesNotMatch(session,/\$7\.50|Mon–Fri|Old Forester/);
 }finally{ui.close();}
 ui=await mount('?q=happy%20hour%20menu',{initialHistory:history,sessionStorage:{[storageKey]:session}});try{assert.match(ui.$(start).textContent,/Resume program group rates/i);ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,question);assert.ok(ui.$('#studyAnswer'));ui.click('[data-action="study-exit"]');ui.click('#menuSectionQueryJump');assert.match(ui.$(start).textContent,/Study published special rates \(8\)/);assert.notEqual(ui.$(start).textContent, 'Resume program group rates');}finally{ui.close();}
});
