import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const start='#foodProgramStudyJump',source='#foodProgramQueryJump';
const cases=[
 ['Study price of Raw Oysters at lunch',/\$15\.99 half dozen/,'#dishPriceStudyStart',/Raw Oysters/],
 ['Study details of Avocado Toast at brunch',/optional bacon.*2 poached eggs/is,'#dishDetailsStudyStart',/Avocado Toast/],
 ['Study portion size of Filet at dinner',/8 oz/,'#dishDetailsStudyStart',/Filet/],
 ['Study prices of Raw Oysters at lunch and Raw Oysters at dinner',/\$(15|16)\.99/,'#dishPriceStudyStart',/Raw Oysters · (Lunch|Dinner)/]
];
test('explicit meal study offers direct recall without showing recorded answers in the search preview or automatically starting',async()=>{
 for(const [q,answer,existing,question] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
   await until(()=>!u.$(source).hidden);const route=u.win.location.search,b=u.$(start);assert.ok(b,q);assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.match(b.textContent,/Practice.*meal/i);assert.doesNotMatch(u.$(source).textContent,answer);assert.doesNotMatch(b.textContent,answer);
   assert.equal(u.$('#dishNamedPriceReference').hidden,true);assert.equal(u.$('#studyPanel').hidden,true);
   u.click(start);assert.match(u.$('#studyQuestion').textContent,question);assert.equal(u.$('#studyAnswer'),null);assert.equal(u.$(start).hidden,true);
   assert.equal(u.$('#dishNamedPriceReference').hidden,true);assert.doesNotMatch(u.$('#studyPanel').textContent,answer);u.click('[data-action="study-reveal"]');assert.match(u.$('#studyAnswer').textContent,answer);
   u.click('[data-action="study-exit"]');assert.equal(u.$(existing).parentElement,u.$('#dishNamedPracticeActions'));assert.equal(u.win.document.activeElement,u.$(existing));assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.search,route);
  }finally{u.close();}
 }
});
test('ordinary source questions and missing/partial study scopes never offer direct practice; forged/stale intent cannot begin a round',async()=>{
 for(const q of ['How much is Raw Oysters at lunch?','Study price of Filet at brunch','Study details of Fil at dinner','Compare prices of Raw Oysters at lunch and Raw Oysters at dinner']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.ok(u.$(start));assert.equal(u.$(start).hidden,true,q);u.$(start).dispatchEvent(new u.win.MouseEvent('click',{bubbles:true}));assert.equal(u.$('#studyPanel').hidden,true);}finally{u.close();}
 }
 const u=await mount('?q='+encodeURIComponent(cases[0][0]));try{await until(()=>!u.$(source).hidden);const b=u.$(start);assert.equal(b.hidden,false);const key=b.dataset.key;b.dataset.key='forged';u.click(start);assert.equal(u.$('#studyPanel').hidden,true);assert.equal(u.$('#dishLookup').open,false);b.dataset.key=key;u.click(start);assert.equal(u.$('#studyAnswer'),null);}finally{u.close();}
});
test('source remains available explicitly and named meal practice does not silently reveal on a fresh start',async()=>{
 const u=await mount('?q='+encodeURIComponent(cases[0][0]));try{await until(()=>!u.$(source).hidden);assert.match(u.$(source).textContent,/Read recorded/i);assert.doesNotMatch(u.$(source).textContent,/\$15\.99/);u.click(source);assert.match(u.$('#dishNamedPriceReference').textContent,/\$15\.99 half dozen/);assert.equal(u.$('#studyPanel').hidden,true);u.click('#dishPriceStudyStart');assert.equal(u.$('#studyAnswer'),null);}finally{u.close();}
});
