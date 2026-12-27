import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
const start='#dishDetailsStudyStart',sessionKey='voodoo:study-session:v1';
const q=(ui,value)=>{const field=ui.$('#dishLookupInput');field.value=value;field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('additional scoop ordering study cards use the canonical exact source and stable identities',()=>{
 const cards=catalog.getMenuOrderingStudyCards('dessert');assert.deepEqual(cards.map(x=>x.id),['ordering:dessert:scoop-rate','ordering:dessert:scoop-flavors']);
 assert.deepEqual(cards.map(x=>x.answer),[[catalog.DESSERT_SCOOP_REFERENCE.rate],[...catalog.DESSERT_SCOOP_REFERENCE.flavors]]);
 assert.ok(cards.every(c=>c.sourceUrl===catalog.DESSERT_SCOOP_REFERENCE.sourceUrl&&c.checkedAt===catalog.DESSERT_SCOOP_REFERENCE.checkedAt));
});
test('specific dessert scoop query offers separate two-card ordering practice, hides clues, and resumes without mixing base prices or saved answers',async()=>{
 let history,session,question;let ui=await mount('?dish=raw-oysters');
 try{
   ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');const service=ui.$('#dishServiceSelect');service.value='Dessert';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
   assert.match(ui.$('#dishPriceStudyStart').textContent,/\(5\)/);assert.doesNotMatch(ui.$(start).textContent,/scoop/i);
   q(ui,'ice cream');assert.doesNotMatch(ui.$(start).textContent,/scoop practice/i);
   q(ui,'ice cream flavors');assert.match(ui.$(start).textContent,/Study dessert scoop ordering \(2\)/i);assert.equal(ui.$('#dishDessertScoopReference').hidden,false);
   ui.click(start);assert.equal(ui.$('#dishDessertScoopReference').hidden,true);assert.match(ui.$('#studyTitle').textContent,/dessert scoop ordering/i);assert.equal(ui.$('#studyAnswer'),null);
   ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/not.*standalone.*Kids Menu/is);question=ui.$('#studyQuestion').textContent;ui.click('[data-action="study-exit"]');
   assert.equal(ui.$('#dishDessertScoopReference').hidden,false);assert.match(ui.$(start).textContent,/Resume dessert scoop ordering/i);
   session=ui.win.sessionStorage.getItem(sessionKey);history=structuredClone(ui.win.history.state);assert.ok(JSON.parse(session).rounds['dish-details:ordering:dessert']);assert.doesNotMatch(session,/Cookies & Cream|\$3 per additional scoop/);
 }finally{ui.close();}
 ui=await mount('?dish=raw-oysters',{initialHistory:history,sessionStorage:{[sessionKey]:session}});try{assert.match(ui.$(start).textContent,/Resume dessert scoop ordering/i);ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,question);assert.ok(ui.$('#studyAnswer'));}finally{ui.close();}
});
