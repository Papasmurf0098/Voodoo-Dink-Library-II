import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const compare='Which is cheaper: Bellini or Aperol Spritz?',q=x=>'?q='+encodeURIComponent(x),prepare='[data-action="compare-study-prepare"]',direct='[data-action="study-return-comparison"]',start='[data-action="study-start-price"]';
test('one explicit pause-and-return action restores comparison and preserves exact revealed answer',async()=>{
 const u=await mount(q(compare));try{
  u.click('#drinkQuestionJump');await until(()=>u.$(prepare));const origin=u.win.location.href,second=u.$('#compareOutput').dataset.compareId;u.click(prepare);u.click(start);u.click('[data-action="study-reveal"]');const answer=u.$('#studyAnswer').textContent,name=u.$('#studyQuestion').textContent;
  const button=u.$(direct);assert.ok(button);assert.match(button.textContent,/Pause.*return to comparison/i);assert.ok(u.$('[data-action="study-exit"]'));const marker=structuredClone(u.win.history.state);
  const forged=structuredClone(marker);forged.voodoo.comparisonStudyReturn.right='monkey-shoulder';u.win.history.replaceState(forged,'',u.win.location.href);button.click();assert.equal(u.$('#studyAnswer').textContent,answer);u.win.history.replaceState(marker,'',u.win.location.href);
  button.click();await until(()=>u.win.location.href===origin&&u.$('#profileLayer').classList.contains('is-open'));await until(()=>u.win.document.activeElement===u.$(prepare));assert.equal(u.$('#compareOutput').dataset.compareId,second);
  u.click(prepare);assert.match(u.$(start).textContent,/Resume named prices/);u.click(start);assert.equal(u.$('#studyQuestion').textContent,name);assert.equal(u.$('#studyAnswer').textContent,answer);
 }finally{u.close();}
});
test('standalone Study has no comparison return; completed comparison round can return without a stale resume',async()=>{
 const v=await mount(q('Study prices of Bellini and Aperol Spritz'));try{v.click(start);assert.equal(v.$(direct),null);}finally{v.close();}
 const u=await mount(q(compare));try{u.click('#drinkQuestionJump');await until(()=>u.$(prepare));const origin=u.win.location.href;u.click(prepare);u.click(start);
  for(let i=0;i<2;i++){u.click('[data-action="study-reveal"]');u.click('[data-action="study-next"]');}assert.match(u.$('#studyQuestion').textContent,/Round complete/);assert.match(u.$(direct).textContent,/^Return to comparison/);u.click(direct);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(prepare));u.click(prepare);assert.doesNotMatch(u.$(start).textContent,/Resume/);
 }finally{u.close();}
});
