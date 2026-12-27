import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('missing comparison source offers the one available exact original without converting another drink into a recipe, with direct nested back',async()=>{
 const u=await mount();try{
  submit(u,'Compare original builds for Bellini and The Big Lebowski').click();
  await until(()=>u.win.document.activeElement.id==='compareBuildGapTitle');
  const gap=u.$('#compareBuildGap');assert.match(gap.textContent,/Bellini · no exact original training page/i);assert.match(gap.textContent,/separate original/i);
  const action=gap.querySelector('[data-action="compare-open-single-build"]');assert.ok(action);assert.match(action.textContent,/The Big Lebowski/);
  const route=u.win.location.href,real=action.dataset.profileId;action.dataset.profileId='monkey-shoulder';action.click();assert.equal(u.win.location.href,route);action.dataset.profileId=real;action.click();await until(()=>u.$('#profileTitle').textContent==='The Big Lebowski');await until(()=>u.win.document.activeElement.id==='training-field-ingredients');
  assert.equal(u.$('#profileTraining').open,true);u.win.history.back();await until(()=>u.win.location.href===route);await until(()=>u.win.document.activeElement===u.$('#compareBuildGap [data-action="compare-open-single-build"]'));
  assert.equal(u.$('#compareTraining'),null);assert.match(u.$('#compareBuildGap').textContent,/Bellini · no exact original training page/);
 }finally{u.close();}
});
test('left original opens its own training ingredient field in place, no route change; two missing pages have no action',async()=>{
 const u=await mount();try{
  submit(u,'Compare original builds for The Big Lebowski and Bellini').click();await until(()=>u.win.document.activeElement.id==='compareBuildGapTitle');
  const route=u.win.location.href;u.click('#compareBuildGap [data-action="compare-open-single-build"]');assert.equal(u.win.document.activeElement.id,'training-field-ingredients');assert.equal(u.win.location.href,route);assert.equal(u.$('#profileTraining').open,true);assert.equal(u.$('#compareTraining'),null);
  u.click('[data-action="close-profile"]');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  submit(u,'Compare original builds for Bellini and Monkey Shoulder').click();await until(()=>u.win.document.activeElement.id==='compareBuildGapTitle');
  assert.equal(u.$('#compareBuildGap [data-action="compare-open-single-build"]'),null);assert.match(u.$('#compareBuildGap').textContent,/Bellini · no exact original training page.*Monkey Shoulder · no exact original training page/s);
 }finally{u.close();}
});
