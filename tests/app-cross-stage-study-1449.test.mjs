import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const p='Which bourbons have vanilla in the aroma and pepper on the palate?',i='Which whiskeys have pineapple in independent aroma notes and malt in independent finish notes?',start='[data-action="study-start"]',reveal='[data-action="study-reveal"]',pause='[data-action="study-exit"]',storageKey='voodoo:study-session:v1',route=q=>'?menu=listed&q='+encodeURIComponent(q);
for(const [kind,q,section,pattern]of [['primary',p,'#profileTasting',/Aroma:.*vanilla.*Palate:.*pepper/is],['independent',i,'#profileIndependentTasting',/Aroma:.*Fresh pineapple.*Finish:.*little malt/is]]){
 test(kind+' cross-stage search practices the exact matching note fields, inspects matching source and resumes a distinct same-tab round',async()=>{
 const u=await mount(route(q));let checkpoint,answer;try{assert.match(u.$(start).textContent,/Study matched (?:recorded|independent) stages/i);u.click(start);assert.match(u.$('#studyQuestion').textContent,/\S/);assert.match(u.$('#studyPanel').textContent,/recall.*requested.*stages/i);assert.equal(u.$('#studyAnswer'),null);u.click(reveal);answer=u.$('#studyAnswer').textContent;assert.match(answer,pattern);if(kind==='independent'){assert.match(answer,/2025 IWSC.*separate/i);assert.doesNotMatch(answer,/Short close with vanilla/);}
 u.click('[data-action="study-open-profile"]');await until(()=>u.win.document.activeElement===u.$(section));assert.match(u.$(section+' .profile-cross-stage-match').textContent,pattern);u.click('.profile-back');await until(()=>u.win.document.activeElement?.dataset.action==='study-open-profile');assert.equal(u.$('#studyAnswer').textContent,answer);
 u.click(pause);checkpoint=u.win.sessionStorage.getItem(storageKey);const rounds=JSON.parse(checkpoint).rounds;assert.ok(rounds[kind==='primary'?'tasting:cross-stage':'reference:cross-stage']);assert.doesNotMatch(checkpoint,/Which bourbons have|Which whiskeys have/);
 }finally{u.close();}
 const v=await mount(route(q),{sessionStorage:{[storageKey]:checkpoint}});try{assert.match(v.$(start).textContent,/Resume matched (?:recorded|independent) stages/i);v.click(start);assert.equal(v.$('#studyAnswer').textContent,answer);}finally{v.close();}
 });
}
test('same ID but changed exact query or ordinary unscoped selection does not resume the cross-stage answer',async()=>{
 const u=await mount(route(i));let checkpoint;try{u.click(start);u.click(reveal);u.click(pause);checkpoint=u.win.sessionStorage.getItem(storageKey);}finally{u.close();}
 const v=await mount('?menu=listed&q=Monkey%20Shoulder',{sessionStorage:{[storageKey]:checkpoint}});try{assert.doesNotMatch(v.$(start).textContent,/Resume matched/);assert.match(v.$(start).textContent,/Study selection/);}finally{v.close();}
});
