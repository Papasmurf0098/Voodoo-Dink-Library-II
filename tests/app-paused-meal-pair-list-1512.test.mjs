import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const storage='voodoo:study-session:v1',prefix='dish-price:named-meal-pair:',host='#pausedMealPairPractice',q1='Compare prices of Raw Oysters at lunch and Raw Oysters at dinner',q2='Compare prices of Filet at dinner and Avocado Toast at brunch',route=q=>'?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q);
const rounds=u=>JSON.parse(u.win.sessionStorage.getItem(storage)||'{"rounds":{}}').rounds;
function search(u,q){u.$('#searchInput').value=q;u.win.document.querySelector('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
async function pause(u,q){search(u,q);await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');await until(()=>!u.$('#dishNamedPracticeActions').hidden);u.click('#dishPriceStudyStart');const question=u.$('#studyQuestion').textContent;u.click('[data-action="study-reveal"]');const answer=u.$('#studyAnswer').textContent;u.click('[data-action="study-exit"]');return {question,answer};}
test('paused meal pairs are visible only when useful and can reopen exact recall without retyping or revealing prices',async()=>{
 const u=await mount(route(''));try{
  assert.equal(u.$(host).hidden,true);const first=await pause(u,q1),second=await pause(u,q2);
  search(u,'Monet');const h=u.$(host);assert.equal(h.hidden,false);assert.equal(h.open,false);assert.match(h.querySelector('summary').textContent,/Paused meal price pairs \(2\)/);u.click(host+' > summary');
  const rows=[...h.querySelectorAll('[data-action="open-paused-meal-pair"]')];assert.equal(rows.length,2);assert.match(rows[0].textContent,/Avocado Toast · Brunch.*Filet · Dinner/);assert.match(rows[1].textContent,/Raw Oysters · Dinner.*Raw Oysters · Lunch/);assert.doesNotMatch(h.textContent,/\$\d|poached eggs/);
  rows[1].click();await until(()=>!u.$('#foodProgramStudyJump').hidden);assert.equal(u.$('#studyPanel').hidden,true);assert.match(u.$('#searchInput').value,/^Study prices of Raw Oysters at dinner and Raw Oysters at lunch$/);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
  u.click('#foodProgramStudyJump');assert.equal(u.$('#studyQuestion').textContent,first.question);assert.equal(u.$('#studyAnswer').textContent,first.answer);assert.equal(h.hidden,true);u.click('[data-action="study-end"]');
  assert.equal(h.hidden,false);assert.match(h.querySelector('summary').textContent,/\(1\)/);if(!h.open)u.click(host+' > summary');u.click(host+' [data-action="open-paused-meal-pair"]');u.click('#foodProgramStudyJump');assert.equal(u.$('#studyQuestion').textContent,second.question);assert.equal(u.$('#studyAnswer').textContent,second.answer);
 }finally{u.close();}
});
test('stale or forged pair list controls cannot change the current search; changed source stays out of the list',async()=>{
 let u=await mount(route(q1)),saved;try{await pause(u,q1);search(u,'Monet');const h=u.$(host);u.click(host+' > summary');const b=h.querySelector('[data-action="open-paused-meal-pair"]');const slot=b.dataset.slot;const q=u.$('#searchInput').value;b.dataset.slot=prefix+'forged';b.click();assert.equal(u.$('#searchInput').value,q);b.dataset.slot=slot;u.click(host+' > summary');b.click();assert.equal(u.$('#searchInput').value,q);
  const raw=JSON.parse(u.win.sessionStorage.getItem(storage));raw.rounds[slot].sourceFingerprint='changed';saved={initialHistory:structuredClone(u.win.history.state),sessionStorage:{[storage]:JSON.stringify(raw)}};
 }finally{u.close();}
 u=await mount(route('Monet'),saved);try{assert.equal(u.$(host).hidden,true);assert.equal(u.$(host).querySelectorAll('[data-action="open-paused-meal-pair"]').length,0);assert.equal(u.$('#studyPanel').hidden,true);}finally{u.close();}
});
