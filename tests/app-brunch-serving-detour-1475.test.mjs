import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
test('one exact Brunch serving question selects its local meal scope and makes price and component practice immediately available',async()=>{
 const route='?family=Wine&dish=raw-oysters&q='+encodeURIComponent('How many eggs in Avocado Toast?');
 const u=await mount(route);try{
  const jump=u.$('#foodProgramQueryJump');assert.match(jump.textContent,/2 poached eggs.*Brunch/);const href=u.win.location.href;u.click('#foodProgramQueryJump');
  const panel=u.$('#dishNamedPriceReference');assert.equal(u.$('#dishServiceSelect').value,'Brunch');assert.equal(panel.getAttribute('aria-label'),'Recorded regular dish portion');assert.equal(u.win.document.activeElement,panel);
  assert.match(panel.textContent,/2 poached eggs.*Brunch regular/is);assert.doesNotMatch(panel.textContent,/special portion|Lunch \/ Dinner/);
  assert.equal(u.$('#dishDetailsStudyStart').hidden,false);assert.equal(u.$('#dishPriceStudyStart').hidden,false);
  u.click('#dishDetailsStudyStart');u.click('[data-action="study-reveal"]');assert.match(u.$('#studyAnswer').textContent,/2 poached eggs.*2026-12-28/is);
  u.click('[data-action="study-exit"]');u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,href);
 }finally{u.close();}
});
test('exact Brunch count gap remains scoped to Brunch and never claims a timed special, without changing global dish',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent('How many eggs in Crabcake Benedict?'));
 try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
  const panel=u.$('#dishNamedPriceReference');assert.equal(u.$('#dishServiceSelect').value,'Brunch');assert.match(panel.textContent,/No recorded regular portion/);assert.doesNotMatch(panel.textContent,/2 eggs|special portion/);assert.equal(u.$('#dishSelect').value,'raw-oysters');
 }finally{u.close();}
});
