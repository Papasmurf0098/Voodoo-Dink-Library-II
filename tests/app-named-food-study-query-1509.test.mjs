import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
const cases=[
 ['Study price of Raw Oysters at lunch','#dishPriceStudyStart',/Lunch.*\$15\.99 half dozen/is,/published dish price practice/i],
 ['Study details of Avocado Toast at brunch','#dishDetailsStudyStart',/Brunch.*Poached eggs.*optional bacon/is,/recorded dish detail practice/i],
 ['Study portion size of Filet at dinner','#dishDetailsStudyStart',/8 oz.*Dinner regular/is,/recorded dish detail practice/i],
 ['Study prices of Raw Oysters at lunch and Raw Oysters at dinner','#dishPriceStudyStart',/Lunch.*\$15\.99.*Dinner.*\$16\.99/is,/published dish price practice/i]
];
test('explicit study intent opens the exact ordinary meal source without starting a round; existing adjacent action is ready',async()=>{
 for(const [q,study,source,title] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);const route=u.win.location.search;
   assert.equal(u.$('#studyPanel').hidden,true);assert.equal(u.$('#dishNamedPriceReference').hidden,true);
   u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.match(p.textContent,source,q);assert.equal(u.$('#studyPanel').hidden,true);assert.equal(u.$(study).parentElement,u.$('#dishNamedPracticeActions'));assert.equal(u.win.document.querySelectorAll(study).length,1);
   u.click(study);assert.match(u.$('#studyTitle').textContent,title);assert.equal(u.$('#studyAnswer'),null);u.click('[data-action="study-exit"]');assert.equal(u.win.document.activeElement,u.$(study));assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.search,route,q);
   assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
  }finally{u.close();}
 }
});
test('unsupported partial or missing meal study never produces an unrelated round, while exact gap remains inspectable',async()=>{
 for(const q of ['Study prices of Filet and Raw Oysters at lunch','Study details of Fil at dinner','Study price of Filet']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$('#foodProgramQueryJump').hidden,true,q);assert.equal(u.$('#studyPanel').hidden,true);}finally{u.close();}
 }
 const u=await mount('?q='+encodeURIComponent('Study price of Filet at brunch'));try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.match(u.$('#dishNamedPriceReference').textContent,/No recorded regular price.*Brunch|No recorded.*Brunch.*price/is);assert.equal(u.$('#dishNamedPracticeActions').hidden,true);assert.equal(u.$('#studyPanel').hidden,true);}finally{u.close();}
});
test('explicit study question waits for optional food data, restores exact source and does not change global filter',async()=>{
 let calls=0;const u=await mount('?family=Wine&q='+encodeURIComponent(cases[0][0]),{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{await until(()=>!u.$('#foodProgramQueryRetry').hidden);u.click('#foodProgramQueryRetry');await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.equal(u.$('#dishLookup').open,false);
  u.click('#foodProgramQueryJump');assert.match(u.$('#dishNamedPriceReference').textContent,/\$15\.99 half dozen/);assert.equal(u.$('#dishPriceStudyStart').parentElement,u.$('#dishNamedPracticeActions'));assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');assert.equal(u.$('#studyPanel').hidden,true);
 }finally{u.close();}
});
