import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const roast="How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?",waffles="How do Monkey Shoulder and Maker's Mark pair with Chicken and Waffles?",start='[data-action="study-start-pairing"]',inspect='[data-action="study-open-profile"]',checkpoint='voodoo:study-session:v1';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(start);}
test('named exact dish comparison becomes two reviewed pairing cards, without changing the library dish or filters',async()=>{
 const u=await mount('?family=Whiskey&dish=waffles');try{
  const b=submit(u,roast),route=u.win.location.href;assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.match(b.textContent,/Study named pairings \(2\)/i);
  assert.equal(u.$('#dishSelect').value,'waffles');b.click();await until(()=>u.$('#studyQuestion'));const seen=[];
  for(let i=0;i<2;i++){
   const name=u.$('#studyQuestion').textContent,entry=entries.find(e=>e.name===name),pair=entry.pairings.restaurant.find(p=>p.dishId==='roast-chicken');
   seen.push(name);assert.match(u.$('#studyPanel').textContent,/Brick Oven Roasted Chicken/);assert.equal(u.$('#studyAnswer'),null);
   u.click('[data-action="study-reveal"]');assert.ok(u.$('#studyAnswer').textContent.includes(pair.reason));assert.match(u.$('#studyAnswer').textContent,/editorial suggestion.*not tested compatibility/i);assert.ok(u.$('#studyAnswer a[href]'));
   if(i===0){u.click('[data-action="study-next"]');await until(()=>u.$('#studyQuestion').textContent!==name);}
  }
  assert.deepEqual(seen.sort(),["Maker's Mark",'Monkey Shoulder'].sort());assert.equal(u.win.location.href,route);
  const answer=u.$('#studyAnswer').textContent;u.click(inspect);
  await until(()=>u.win.document.activeElement?.dataset.pairingDish==='roast-chicken');assert.equal(u.$('#dishSelect').value,'waffles');
  u.click('.profile-back');await until(()=>u.win.document.activeElement?.matches(inspect));assert.equal(u.$('#studyAnswer').textContent,answer);assert.equal(u.win.location.href,route);
 }finally{u.close();}
});
test('named pairing pause/reload preserves its own dish/IDs independently of broad pairing and another exact dish',async()=>{
 const u=await mount('?family=Whiskey&dish=waffles');let route,storage,name,answer;try{
  assert.match(u.$(start).textContent,/Study pairings/);u.click(start);u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');
  submit(u,roast).click();name=u.$('#studyQuestion').textContent;u.click('[data-action="study-reveal"]');answer=u.$('#studyAnswer').textContent;u.click('[data-action="study-exit"]');
  const raw=JSON.parse(u.win.sessionStorage.getItem(checkpoint));assert.ok(raw.rounds['pairing:named']);assert.ok(raw.rounds.pairing);assert.ok(raw.rounds['pairing:named'].sourceFingerprint);assert.equal(raw.rounds['pairing:named'].cards.length,2);assert.doesNotMatch(JSON.stringify(raw),/Brick Oven Roasted Chicken/);
  route=u.win.location.search;storage=Object.fromEntries(Object.entries(u.win.sessionStorage));
 }finally{u.close();}
 const v=await mount(route,{sessionStorage:storage});try{
  assert.match(v.$(start).textContent,/Resume named pairings \(1 of 2\)/i);
  assert.match(submit(v,"How do Maker's Mark and Monkey Shoulder pair with Brick Oven Roasted Chicken?").textContent,/Resume named pairings/i);
  assert.match(submit(v,waffles).textContent,/Study named pairings \(2\)/i);submit(v,roast).click();assert.equal(v.$('#studyQuestion').textContent,name);assert.equal(v.$('#studyAnswer').textContent,answer);v.click('[data-action="study-exit"]');
  submit(v,'');assert.match(v.$(start).textContent,/Resume pairings/i);
 }finally{v.close();}
});
test('a missing pairing, inexact identity, missing menu or excluded family cannot create a named round or widen to unrelated drinks',async()=>{
 const u=await mount('?family=Whiskey');try{
  for(const q of ["How do Monkey Shoulder and The Glenlivet 12 Year pair with Cajun Ribeye?","How do Monkey Shoulder and Makers pair with Brick Oven Roasted Chicken?","How do Monkey Shoulder and Maker's Mark pair with Roasted Chicken?"]){const b=submit(u,q);assert.equal(b.disabled,true,q);}
 }finally{u.close();}
 const v=await mount('?family=Wine');try{const b=submit(v,roast);assert.equal(b.hidden,true);assert.match(v.$('#drinkQuestionFilterNotice').textContent,/outside your current drink filters/i);}finally{v.close();}
});

test('food recovery enables the exact named pair only after the menu arrives',async()=>{
 let release;const pending=new Promise(r=>release=r);const food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const u=await mount('?q='+encodeURIComponent(roast),{fetch:async p=>p.endsWith('food.json')?pending:new Response(readFileSync(new URL(p,root),'utf8'))});
 try{assert.equal(u.$(start).hidden,true);assert.equal(u.$(start).disabled,true);release(food());await until(()=>!u.$(start).disabled);assert.match(u.$(start).textContent,/Study named pairings \(2\)/i);assert.equal(u.$('#dishSelect').value,'');}
 finally{release(food());u.close();}
});
test('changed named pairing sources invalidate only their own paused round',async()=>{
 const u=await mount('?family=Whiskey&dish=waffles');let storage,route;try{
  u.click(start);u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');submit(u,roast).click();u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');
  const raw=JSON.parse(u.win.sessionStorage.getItem(checkpoint));raw.rounds['pairing:named'].sourceFingerprint='changed';storage={[checkpoint]:JSON.stringify(raw)};route=u.win.location.search;
 }finally{u.close();}
 const v=await mount(route,{sessionStorage:storage});try{
  assert.match(v.$(start).textContent,/Study named pairings \(2\)/i);assert.match(v.$('#studyRecoveryNotice').textContent,/Paused pairing practice source changed/);
  assert.equal(JSON.parse(v.win.sessionStorage.getItem(checkpoint)).rounds['pairing:named'],undefined);submit(v,'');assert.match(v.$(start).textContent,/Resume pairings/i);
 }finally{v.close();}
});
test('reload a named pairing during exact dish inspection and return to the identical revealed card',async()=>{
 const u=await mount('?q='+encodeURIComponent(roast));let route,initialHistory,initialBackEntry,sessionStorage,name,answer;
 try{
  u.click(start);u.click('[data-action="study-reveal"]');name=u.$('#studyQuestion').textContent;answer=u.$('#studyAnswer').textContent;const backRoute=u.win.location.search;
  u.click(inspect);await until(()=>u.win.document.activeElement?.dataset.pairingDish==='roast-chicken');route=u.win.location.search;initialHistory=structuredClone(u.win.history.state);sessionStorage=Object.fromEntries(Object.entries(u.win.sessionStorage));
  u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));initialBackEntry={route:backRoute,state:structuredClone(u.win.history.state)};
 }finally{u.close();}
 const v=await mount(route,{initialHistory,initialBackEntry,sessionStorage});try{
  assert.match(v.$('.profile-back-label').textContent,/Back to practice/);await until(()=>v.win.document.activeElement?.dataset.pairingDish==='roast-chicken');
  v.click('.profile-back');await until(()=>v.win.document.activeElement?.matches(inspect));assert.equal(v.$('#studyQuestion').textContent,name);assert.equal(v.$('#studyAnswer').textContent,answer);
 }finally{v.close();}
});
