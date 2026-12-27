import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const inspect='[data-action="study-open-profile"]',start='[data-action="study-start-price"]';
test('synthetic published group-rate card has source/review/next, never a non-existent full product profile',async()=>{
 for(const q of ['happy hour menu','fat tuesday drinks','high noon buckets']){
  const ui=await mount('?q='+encodeURIComponent(q));try{
   ui.click(start);ui.click('[data-action="study-reveal"]');assert.ok(ui.$('#studyAnswer'));assert.equal(ui.$(inspect),null,q);assert.ok(ui.$('#studyAnswer a.training-source-link'));
   assert.ok(ui.$('[data-action="study-next"]'));assert.ok(ui.$('[data-action="study-mark"]'));
   ui.click('[data-action="study-exit"]');assert.equal(ui.$('#dailyDrinkReference').hidden,false);ui.click(start);assert.ok(ui.$('#studyAnswer'));assert.equal(ui.$(inspect),null);
  }finally{ui.close();}
 }
});
test('actual named menu price card still offers full profile, with return to revealed answer',async()=>{
 const ui=await mount('?family=Beer');try{ui.click(start);ui.click('[data-action="study-reveal"]');const question=ui.$('#studyQuestion').textContent;assert.ok(ui.$(inspect));ui.click(inspect);await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.ok(ui.$('#profileTitle'));ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');assert.equal(ui.$('#studyQuestion').textContent,question);assert.ok(ui.$('#studyAnswer'));assert.ok(ui.$(inspect));}finally{ui.close();}
});
