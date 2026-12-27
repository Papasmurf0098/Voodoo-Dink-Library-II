import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('spoken two-drink pairing questions use the existing exact local comparison, preserve drink and dish scopes and avoid ranking',async()=>{
 const u=await mount('?family=Whiskey&dish=waffles');try{
  for(const q of ["How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?","Do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?","Do both Monkey Shoulder and Maker's Mark go with Brick Oven Roasted Chicken?"]){const b=submit(u,q);assert.equal(b.hidden,false,q);assert.equal(b.dataset.unit,'pairing-compare');assert.equal(b.dataset.dish,'roast-chicken');assert.match(b.textContent,/Separate editorial pairing suggestions.*not a tested ranking/i);}
  const q="How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?",b=submit(u,q),origin=u.win.location.href;b.click();await until(()=>u.win.document.activeElement===u.$('#comparePairingRow h4'));assert.equal(u.$('#compareDishSelect').value,'roast-chicken');assert.equal(u.$('#dishSelect').value,'waffles');u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id==='drinkQuestionJump');
 }finally{u.close();}
});
test('exact dish containing and and reviewed gap remain supported; no subjective ranking, fuzzy names, or source expansion',async()=>{const u=await mount();try{
 let b=submit(u,'Do Monkey Shoulder and Black Magic Lemonade go with Chicken and Waffles?');assert.equal(b.hidden,false);assert.match(b.textContent,/No reviewed pairing recorded · Black Magic Lemonade.*evidence gap, not unsuitable/i);
 for(const q of ['Do Monkey Shoulder and Glenlivet go with Chicken and Waffles?','How do Monkey Shoulder and Maker’s Mark pair with chicken?','Which of Monkey Shoulder and Maker’s Mark pairs better with Chicken and Waffles?'])assert.equal(submit(u,q).hidden,true,q);
 b=submit(u,'Do Black Magic Lemonade and Bellini list rosemary syrup?');assert.equal(b.dataset.unit,'component-compare');b=submit(u,'Does Monkey Shoulder pair with Chicken and Waffles?');assert.equal(b.dataset.mode,'pairing-check');
 }finally{u.close();}});
test('spoken exact pair recognizes pending optional dish source and retry resumes identical route',async()=>{
 const {readFileSync}=await import('node:fs'),{root}=await import('./app-fixture.mjs');let release,calls=0;const delayed=new Promise(r=>release=r),food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8')),q="Do Monkey Shoulder and Maker's Mark go with Brick Oven Roasted Chicken?";
 const u=await mount('?family=Whiskey&q='+encodeURIComponent(q),{fetch:async path=>path.endsWith('food.json')?(++calls===1?delayed:food()):new Response(readFileSync(new URL(path,root),'utf8'))});try{
  assert.equal(u.$('#foodProgramQueryStatus').hidden,false);assert.match(u.$('#foodProgramQueryStatus').textContent,/loading/i);assert.equal(u.$('#drinkQuestionJump').hidden,true);release(new Response('unavailable',{status:503}));await until(()=>!u.$('#foodProgramQueryRetry').hidden);const origin=u.win.location.href;
  u.click('#foodProgramQueryRetry');await until(()=>!u.$('#drinkQuestionJump').hidden);assert.equal(u.win.location.href,origin);assert.equal(u.$('#drinkQuestionJump').dataset.dish,'roast-chicken');
 }finally{release(food());u.close();}
});
