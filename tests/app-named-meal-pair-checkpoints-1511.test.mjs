import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const key='voodoo:study-session:v1',prefix='dish-price:named-meal-pair:',legacy='dish-price:named-meal-pair',q1='Compare prices of Raw Oysters at lunch and Raw Oysters at dinner',q2='Compare prices of Filet at dinner and Avocado Toast at brunch';
const route=q=>'?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q),rounds=u=>JSON.parse(u.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
const slot1=prefix+'meal:raw-oysters:Dinner|meal:raw-oysters:Lunch',slot2=prefix+'meal:avocado-toast:Brunch|meal:filet:Dinner';
async function open(u,q){if(q){const field=u.$('#searchInput');field.value=q;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));await until(()=>u.$('#foodProgramQueryJump').dataset.kind==='dish-scoped-price-pair'&&!u.$('#foodProgramQueryJump').disabled&&new URL(u.win.location.href).searchParams.get('q')===q);}await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');await until(()=>!u.$('#dishNamedPracticeActions').hidden);}
function pauseRevealed(u){u.click('#dishPriceStudyStart');const question=u.$('#studyQuestion').textContent;u.click('[data-action="study-reveal"]');const answer=u.$('#studyAnswer').textContent;u.click('[data-action="study-exit"]');return {question,answer};}
test('two independently started exact meal comparisons retain distinct paused revealed cards, even after reload or ending the other',async()=>{
 let u=await mount(route(q1)),first,second,saved,current;
 try{await open(u);first=pauseRevealed(u);await open(u,q2);second=pauseRevealed(u);
  assert.ok(rounds(u)[slot1]);assert.ok(rounds(u)[slot2]);assert.notEqual(rounds(u)[slot1].key,rounds(u)[slot2].key);
  await open(u,q1);assert.match(u.$('#dishPriceStudyStart').textContent,/Resume named meal prices/);
  current=u.win.location.search;saved={initialHistory:structuredClone(u.win.history.state),sessionStorage:{[key]:u.win.sessionStorage.getItem(key)}};
  assert.doesNotMatch(saved.sessionStorage[key],/\$15\.99|\$16\.99|\$49\.99|\$20|poached eggs/);
 }finally{u.close();}
 u=await mount(current,saved);try{await until(()=>!u.$('#dishNamedPracticeActions').hidden);u.click('#dishPriceStudyStart');assert.equal(u.$('#studyQuestion').textContent,first.question);assert.equal(u.$('#studyAnswer').textContent,first.answer);u.click('[data-action="study-end"]');assert.equal(rounds(u)[slot1],undefined);assert.ok(rounds(u)[slot2]);await open(u,q2);u.click('#dishPriceStudyStart');assert.equal(u.$('#studyQuestion').textContent,second.question);assert.equal(u.$('#studyAnswer').textContent,second.answer);}finally{u.close();}
});
test('the original single named-meal slot migrates its exact valid checkpoint without revealing a new answer or losing progress',async()=>{
 let first,saved,u=await mount(route(q1));try{await open(u);first=pauseRevealed(u);const old=JSON.parse(u.win.sessionStorage.getItem(key));const previous=old.rounds[slot1]||old.rounds[legacy];assert.ok(previous);delete old.rounds[slot1];old.rounds[legacy]=previous;saved={initialHistory:structuredClone(u.win.history.state),sessionStorage:{[key]:JSON.stringify(old)}};}finally{u.close();}
 u=await mount(route(q1),saved);try{await until(()=>!u.$('#dishNamedPracticeActions').hidden);assert.match(u.$('#dishPriceStudyStart').textContent,/Resume named meal prices/);u.click('#dishPriceStudyStart');assert.equal(u.$('#studyQuestion').textContent,first.question);assert.equal(u.$('#studyAnswer').textContent,first.answer);u.click('[data-action="study-exit"]');assert.ok(rounds(u)[slot1]);assert.equal(rounds(u)[legacy],undefined);}finally{u.close();}
});
test('the newest eight exact pair checkpoints survive bounded recovery; malformed and ordinary slots are isolated',async()=>{
 const roundsIn={},dummy=(key,ids)=>({key,cards:ids,remaining:[],revisit:[],index:0,revealed:false,styleGuideOpen:false,sourceFingerprint:'dummy'});
 const slots=[];
 for(let i=0;i<10;i++){const ids=['meal:fixture-'+i+':Lunch','meal:raw-oysters:Dinner'].sort(),slot=prefix+ids.join('|');slots.push(slot);roundsIn[slot]=dummy(slot,ids);}
 roundsIn[prefix+'forged']=dummy(slot1,['meal:raw-oysters:Dinner','meal:raw-oysters:Lunch']);
 roundsIn['dish-price:Lunch']=dummy('dish-price:Lunch:raw-oysters',['raw-oysters']);
 const u=await mount('?family=Wine&dish=raw-oysters',{sessionStorage:{[key]:JSON.stringify({version:1,rounds:roundsIn})}});
 try{
  // Trigger a real study checkpoint rewrite without touching a named meal slot.
  u.click('[data-action="study-start"]');assert.equal(u.$('#studyPanel').hidden,false);u.click('[data-action="study-exit"]');
  const out=rounds(u);assert.deepEqual(Object.keys(out).filter(k=>k.startsWith(prefix)),slots.slice(-8));assert.ok(out['dish-price:Lunch']);assert.equal(out[prefix+'forged'],undefined);
 }finally{u.close();}
});
test('a ninth active pair reserves its own bounded slot and preserves the seven most recent paused pairs',async()=>{
 const r={},old=[];for(let i=0;i<8;i++){const ids=['meal:fixture-'+i+':Dinner','meal:fixture-'+i+':Lunch'].sort(),slot=prefix+ids.join('|');old.push(slot);r[slot]={key:slot,cards:ids,remaining:[],revisit:[],index:0,revealed:false,styleGuideOpen:false,sourceFingerprint:'dummy'};}
 const u=await mount(route(q1),{sessionStorage:{[key]:JSON.stringify({version:1,rounds:r})}});
 try{await open(u);u.click('#dishPriceStudyStart');let out=rounds(u);assert.deepEqual(Object.keys(out).filter(k=>k.startsWith(prefix)),[...old.slice(1),slot1]);
  u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');out=rounds(u);assert.deepEqual(Object.keys(out).filter(k=>k.startsWith(prefix)),[...old.slice(1),slot1]);assert.equal(out[slot1].revealed,true);
 }finally{u.close();}
});
