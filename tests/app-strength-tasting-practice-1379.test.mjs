import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const question='Which bourbons under 100 proof have coffee in the aroma?',url='?menu=listed&q='+encodeURIComponent(question),start='[data-action="study-start"]',reveal='[data-action="study-reveal"]',pause='[data-action="study-exit"]',storageKey='voodoo:study-session:v1';
test('compound search practices the exact primary stage rather than default palate and inspects the matching source stage',async()=>{
 const u=await mount(url);let checkpoint,answer;
 try{assert.match(u.$(start).textContent,/Study aroma.*1/);u.click(start);assert.match(u.$('#studyPanel').textContent,/documented aroma/i);assert.match(u.$('#studyPanel').textContent,/numeric reference.*selection.*not.*strength practice/i);u.click(reveal);assert.equal(u.$('#studyAnswer h4').textContent,'Reference aroma');answer=u.$('#studyAnswer p').textContent;assert.match(answer,/coffee/i);assert.ok(u.$('#studyAnswer .source-links a'));
 u.click('[data-action="study-open-profile"]');await until(()=>u.win.document.activeElement?.id==='profileTasting');assert.equal(u.$('#profileTasting [data-primary-tasting-stage]').dataset.primaryTastingStage,'Aroma');u.click('.profile-back');await until(()=>u.win.document.activeElement?.dataset.action==='study-open-profile');assert.equal(u.$('#studyAnswer p').textContent,answer);u.click(pause);checkpoint=u.win.sessionStorage.getItem(storageKey);assert.ok(checkpoint);
 }finally{u.close();}
 const resumed=await mount(url,{sessionStorage:{[storageKey]:checkpoint}});try{assert.match(resumed.$(start).textContent,/Resume aroma/);resumed.click(start);assert.equal(resumed.$('#studyAnswer p').textContent,answer);}finally{resumed.close();}
});
test('a prior exact aroma checkpoint cannot resume palate practice for the same single profile',async()=>{
 const u=await mount(url);let checkpoint;try{u.click(start);u.click(reveal);u.click(pause);checkpoint=u.win.sessionStorage.getItem(storageKey);}finally{u.close();}
 const v=await mount('?scope=favorites',{sessionStorage:{[storageKey]:checkpoint},storage:{'nightcap:v2:favorites':['old-forester-1910-old-fine-whisky']}});
 try{assert.doesNotMatch(v.$(start).textContent,/Resume aroma/);assert.match(v.$(start).textContent,/Study selection/);}finally{v.close();}
});
