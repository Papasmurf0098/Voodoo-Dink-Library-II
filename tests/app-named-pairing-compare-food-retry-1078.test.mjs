import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
test('named pairing comparison preserves exact drink identities and waits for food reference rather than mistaking missing menu for zero',async()=>{
 let release,calls=0;const delayed=new Promise(r=>release=r),food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8')),q="Compare pairings for Monkey Shoulder and Maker's Mark with Brick Oven Roasted Chicken";
 const u=await mount('?family=Whiskey&q='+encodeURIComponent(q),{fetch:async path=>path.endsWith('food.json')?(++calls===1?delayed:food()):new Response(readFileSync(new URL(path,root),'utf8'))});try{
  assert.equal(u.$('#foodProgramQueryStatus').hidden,false);assert.match(u.$('#foodProgramQueryStatus').textContent,/loading/i);assert.equal(u.$('#drinkQuestionJump').hidden,true);
  release(new Response('unavailable',{status:503}));await until(()=>!u.$('#foodProgramQueryRetry').hidden);assert.equal(u.$('#drinkQuestionJump').hidden,true);const origin=u.win.location.href;
  u.click('#foodProgramQueryRetry');await until(()=>!u.$('#drinkQuestionJump').hidden);assert.equal(u.$('#foodProgramQueryStatus').hidden,true);assert.equal(u.win.location.href,origin);assert.equal(u.win.document.activeElement.id,'drinkQuestionJump');
  assert.equal(u.$('#drinkQuestionJump').dataset.dish,'roast-chicken');
 }finally{release(food());u.close();}
});
