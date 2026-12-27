import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const query='Study prices of Bellini and Aperol Spritz',start='[data-action="study-start-price"]',single='#drinkQuestionFilterRecovery',multi='#drinkQuestionMultiRecovery';
for(const [filters,button,remaining] of [['family=Wine&menu=listed',single,'listed'],['family=Wine&menu=not-found',multi,null]])test('explicit study filter recovery focuses eligible hidden-answer action without auto-start: '+filters,async()=>{
 const u=await mount('?'+filters+'&q='+encodeURIComponent(query));try{
  const recover=u.$(button);assert.equal(recover.hidden,false);assert.match(recover.textContent,/study option/i);assert.equal(u.$(start).hidden,true);const origin=u.win.location.href;recover.click();await until(()=>!u.$(start).hidden);assert.equal(u.win.document.activeElement,u.$(start));assert.match(u.$(start).textContent,/Study named prices \(2\)/);assert.equal(u.$('#studyAnswer'),null);assert.match(u.$('#drinkQuestionJump').textContent,/answers hidden/i);assert.doesNotMatch(u.$('#drinkQuestionJump').textContent,/\$11|\$14/);const url=new URL(u.win.location.href);assert.equal(url.searchParams.get('family'),null);assert.equal(url.searchParams.get('menu'),remaining);assert.equal(url.searchParams.get('q'),query);
  u.click('#drinkQuestionMultiReturn');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(button));
 }finally{u.close();}
});
test('ineligible exact study pair recovery gives reference action, not an invented or automatic practice',async()=>{
 const u=await mount('?family=Wine&q='+encodeURIComponent("Study prices of Monkey Shoulder and Maker's Mark"));try{const b=u.$(single);assert.equal(b.hidden,false);b.click();await until(()=>!u.$('#drinkQuestionJump').hidden);assert.equal(u.$(start).hidden,true);assert.equal(u.win.document.activeElement.id,'drinkQuestionJump');assert.match(u.$('#drinkQuestionJump').textContent,/No eligible two-card round/);assert.equal(u.$('#studyAnswer'),null);}finally{u.close();}
});
