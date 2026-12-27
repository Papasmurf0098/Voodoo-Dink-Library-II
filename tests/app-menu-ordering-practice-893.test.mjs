import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
const start='[data-action="study-start-dish-details"]',sessionKey='voodoo:study-session:v1';
test('grouped ordering practice uses only source-backed reference cards, never invented dish pairing entries',()=>{
 const kids=catalog.getMenuOrderingStudyCards('kids'),brunch=catalog.getMenuOrderingStudyCards('brunch');
 assert.equal(kids.length,4);assert.equal(brunch.length,5);
 assert.deepEqual(kids.find(c=>c.id==='ordering:kids:rule').answer,['Kids 12 & Under','Choice of one side and soft drink']);
 assert.deepEqual(brunch.map(c=>c.answer[0]),['$10','$6','$8','$9','$9']);
 assert.ok([...kids,...brunch].every(c=>c.id.startsWith('ordering:')&&c.sourceUrl==='https://voodoobayou.com/menu/'&&c.checkedAt==='2026-12-27'));
});
test('Kids ordering practice hides the entire ordering answer, pauses and resumes separately in the current tab',async()=>{
 let saved,history;let ui=await mount('?dish=raw-oysters');try{
 ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');ui.click('[data-action="dish-kids-menu"]');assert.match(ui.$(start).textContent,/Study Kids Menu ordering \(4\)/);assert.equal(ui.$(start).hidden,false);assert.equal(ui.$('#dishPriceStudyStart').hidden,true);
 ui.click(start);assert.match(ui.$('#studyTitle').textContent,/Kids Menu ordering/);assert.equal(ui.$('#dishKidsMenu').hidden,true);assert.equal(ui.$('.dish-ordering-shortcuts').hidden,true);assert.equal(ui.$('#studyAnswer'),null);
 ui.click('[data-action="study-reveal"]');assert.ok(ui.$('#studyAnswer a.training-source-link'));const question=ui.$('#studyQuestion').textContent;ui.click('[data-action="study-exit"]');assert.equal(ui.$('#dishKidsMenu').hidden,false);assert.equal(ui.$('.dish-ordering-shortcuts').hidden,false);assert.match(ui.$(start).textContent,/Resume Kids Menu ordering/);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 saved=JSON.parse(ui.win.sessionStorage.getItem(sessionKey));assert.ok(saved.rounds['dish-details:ordering:kids']);assert.ok(saved.rounds['dish-details:ordering:kids'].sourceFingerprint);assert.doesNotMatch(JSON.stringify(saved),/one side and soft drink|Grilled Cheese/i);
 history=structuredClone(ui.win.history.state);
 ui.click('[data-action="dish-brunch-standalone"]');assert.match(ui.$(start).textContent,/Study Brunch side prices \(5\)/);ui.click(start);assert.equal(ui.$('#dishBrunchStandalone').hidden,true);ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/\$\d/);ui.click('[data-action="study-exit"]');assert.ok(JSON.parse(ui.win.sessionStorage.getItem(sessionKey)).rounds['dish-details:ordering:brunch']);
 ui.click('[data-action="dish-kids-menu"]');assert.match(ui.$(start).textContent,/Resume Kids Menu ordering/);ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,question);assert.ok(ui.$('#studyAnswer'));
 }finally{ui.close();}
 ui=await mount('?dish=raw-oysters',{initialHistory:history,sessionStorage:{[sessionKey]:JSON.stringify(saved)}});try{assert.match(ui.$(start).textContent,/Resume Kids Menu ordering/);assert.equal(ui.$('#dishSelect').value,'raw-oysters');}finally{ui.close();}
});
test('regular Brunch detail mode does not turn into standalone ordering practice unless explicitly requested',async()=>{
 const ui=await mount();try{ui.click('#dishLookup summary');const s=ui.$('#dishServiceSelect');s.value='Brunch';s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.match(ui.$(start).textContent,/Study recorded dish details/);assert.doesNotMatch(ui.$(start).textContent,/side prices/);}finally{ui.close();}
});
