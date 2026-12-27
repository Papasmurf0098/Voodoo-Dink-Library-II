import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const q=x=>'?q='+encodeURIComponent(x);
test('explicit limited question for unassigned exact profiles distinguishes a library evidence gap from current stock',async()=>{
 for(const [name,date] of [['Monkey Shoulder','2026-09-06'],['Widow Jane 10 Year','2026-09-06'],['Pappy Flight','2026-09-07']]){
  const u=await mount(q('Is '+name+' limited?'));try{const b=u.$('#drinkQuestionJump');assert.equal(b.hidden,false,name);assert.match(b.textContent,/No exact limited-availability marker recorded/i);assert.match(b.textContent,/menu (?:listed|listing) checked/i);assert.ok(b.textContent.includes(date),name);assert.match(b.textContent,/actual stock or service not confirmed/i);assert.doesNotMatch(b.textContent,/not limited|unlimited|currently available/i);
   b.click();await until(()=>u.win.document.activeElement.id==='profileMenuAvailability');const note=u.$('#profileMenuAvailability');assert.match(note.textContent,/No exact limited-availability marker recorded/i);assert.match(note.textContent,/confirm current stock and service/i);assert.equal(note.querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');u.click('.profile-back');await until(()=>u.win.document.activeElement===u.$('#drinkQuestionJump'));
  }finally{u.close();}
 }
});
test('marked, supplies-last and ordinary availability inquiries keep their exact existing wording; no ambiguous mapping is promoted',async()=>{
 for(const [query,pattern] of [['Is Eagle Rare 10 Year limited?',/Menu lists limited availability/],['Is W.L. Weller Special Reserve limited?',/while supplies last/],['Is Monkey Shoulder in stock?',/Menu listed/]]){
  const u=await mount(q(query));try{assert.match(u.$('#drinkQuestionJump').textContent,pattern);assert.doesNotMatch(u.$('#drinkQuestionJump').textContent,/No exact limited-availability marker/);}finally{u.close();}
 }
});
