import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
const cases=[
 ['How much is Raw Oysters at lunch?','dishPriceStudyStart','dishDetailsStudyStart',/Published dish price practice/i,/\$15\.99 half dozen/],
 ['Does Avocado Toast list bacon at brunch?','dishDetailsStudyStart','dishPriceStudyStart',/Recorded dish detail practice/i,/optional bacon.*2 poached eggs/is],
 ['How many ounces is Filet at dinner?','dishDetailsStudyStart','dishPriceStudyStart',/Recorded dish detail practice/i,/8 oz/]
];
test('single exact meal source puts the existing matching practice action next to its answer, preserves one control and restores pause focus',async()=>{
 for(const [q,selected,other,title,answer] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));
  try{
   const button=u.$('#'+selected),otherButton=u.$('#'+other);
   await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
   const host=u.$('#dishNamedPracticeActions'),panel=u.$('#dishNamedPriceReference');
   assert.equal(panel.nextElementSibling,host);assert.equal(host.hidden,false);assert.equal(button.parentElement,host);assert.notEqual(otherButton.parentElement,host);
   assert.equal(u.win.document.querySelectorAll('#'+selected).length,1);
   const route=u.win.location.href;u.click('#'+selected);
   assert.match(u.$('#studyTitle').textContent,title);assert.equal(host.hidden,true);assert.equal(u.$('#studyAnswer'),null);
   u.click('[data-action="study-reveal"]');assert.match(u.$('#studyAnswer').textContent,answer);
   u.click('[data-action="study-exit"]');assert.match(button.textContent,/Resume/);assert.equal(button.parentElement,host);assert.equal(u.win.document.activeElement,button);
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,route);
   // A local meal change must restore the action to its ordinary home,
   // not leave a stale source-specific shortcut beside the old answer.
   const field=u.$('#dishServiceSelect');field.value='';field.dispatchEvent(new u.win.Event('change',{bubbles:true}));
   assert.equal(host.hidden,true);assert.notEqual(button.parentElement,host);assert.equal(u.win.document.querySelectorAll('#'+selected).length,1);
  }finally{u.close();}
 }
});
test('missing meal or incomplete multi-source comparison never promotes an unrelated study action; controls retain normal 44px styling',async()=>{
 for(const q of ['How much is Filet at brunch?','Compare prices of Filet at brunch and Filet at dinner']){
  const u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.equal(u.$('#dishNamedPracticeActions').hidden,true);}finally{u.close();}
 }
 const css=readFileSync(new URL('styles.css',root),'utf8');assert.match(css,/\.named-meal-practice-actions\s*\{[^}]*flex-wrap:\s*wrap/);assert.match(css,/\.named-meal-practice-actions\s+button\s*\{[^}]*min-height:\s*44px/);
});
test('paused named meal recall remains adjacent and resumes the same revealed card after same-tab reload',async()=>{
 let route='?family=Wine&dish=raw-oysters&q='+encodeURIComponent(cases[1][0]),saved,raw,u=await mount(route);
 try {
  u.click('#foodProgramQueryJump');u.click('#dishDetailsStudyStart');u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');
  saved=structuredClone(u.win.history.state);raw=u.win.sessionStorage.getItem('voodoo:study-session:v1');route=u.win.location.search;
 }finally{u.close();}
 u=await mount(route,{initialHistory:saved,sessionStorage:{'voodoo:study-session:v1':raw}});
 try{
  await until(()=>!u.$('#dishNamedPracticeActions').hidden);const b=u.$('#dishDetailsStudyStart');assert.equal(b.parentElement,u.$('#dishNamedPracticeActions'));assert.match(b.textContent,/Resume/);
  u.click('#dishDetailsStudyStart');assert.match(u.$('#studyQuestion').textContent,/Avocado Toast/);assert.match(u.$('#studyAnswer').textContent,/optional bacon.*2 poached eggs/is);assert.equal(u.$('#dishNamedPracticeActions').hidden,true);
 }finally{u.close();}
});
