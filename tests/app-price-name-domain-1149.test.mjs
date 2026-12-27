import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
const route=q=>'?q='+encodeURIComponent(q),group='#availabilityNameChoices',answer='#drinkQuestionJump';
test('partial price questions with a possible listed food name never suggest just a drink identity',async()=>{
 for(const q of ['How much is Cajun?','How much is Voodoo?','How much is Watermelon?','How much is Peach?']){const u=await mount(route(q));try{assert.equal(u.$(group).hidden,true,q);assert.equal(u.$(answer).hidden,true,q);}finally{u.close();}}
 const v=await mount(route('How much is Shakey’s Cajun Bloody Mary?'));try{assert.equal(v.$(answer).hidden,false);assert.equal(v.$(answer).dataset.mode,'price');assert.equal(v.$(group).hidden,true);}finally{v.close();}
});
test('partial price questions wait for optional menu evidence and explicit retry restores only exact compatible choices',async()=>{
 let release,calls=0;const pending=new Promise(r=>release=r),food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const u=await mount(route('How much is Weller?'),{fetch:async p=>p.endsWith('food.json')?(++calls===1?pending:food()):new Response(readFileSync(new URL(p,root),'utf8'))});try{assert.equal(u.$(group).hidden,true);release(new Response('unavailable',{status:503}));await until(()=>!u.$('#foodProgramQueryRetry').hidden);u.click('#foodProgramQueryRetry');await until(()=>!u.$(group).hidden);const b=[...u.$(group).querySelectorAll('button')];assert.deepEqual(b.map(x=>x.textContent.trim()),['W.L. Weller Antique 107','W.L. Weller Special Reserve']);assert.equal(u.win.document.activeElement,b[0]);assert.equal(u.$(answer).hidden,true);}finally{release(food());u.close();}
});
