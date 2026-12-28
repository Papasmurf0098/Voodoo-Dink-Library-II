import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#drinkQuestionJump',head='#compareTwoTastingHeading',section='#compareTwoTasting';
test('partial two-stage comparison retains both requested stages, keeps two exact review samples and resumes the exact comparison heading after reload',async()=>{
 let u=await mount('?family=Whiskey&q='+encodeURIComponent('Compare independent finish and aroma of Monkey Shoulder and Glenlivet'));let route,saved,origin,originState;try{
  assert.equal(u.$(jump).hidden,true);const b=[...u.$('#availabilityNameChoices').querySelectorAll('button')].find(x=>x.textContent.trim()==='The Glenlivet 12 Year');assert.ok(b);b.click();await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.unit,'independent-compare-two-finish-aroma');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');origin=u.win.location.href;originState=structuredClone(u.win.history.state);
  u.click(jump);await until(()=>u.win.document.activeElement===u.$(head));const cells=[...u.$(section).querySelectorAll('.compare-columns > div')];assert.equal(cells.length,2);assert.match(cells[0].textContent,/2025 IWSC.*Moderate length.*Fresh pineapple/is);assert.match(cells[1].textContent,/May 29, 2025.*Fairly long and tingling.*Aroma:/is);assert.equal(u.$(section).querySelectorAll('a[href]').length,2);
  route=u.win.location.search;saved=structuredClone(u.win.history.state);assert.equal(saved.voodoo.compareFocus,'two-tasting-heading');u.close();u=await mount(route,{initialHistory:saved,initialBackEntry:{route:origin,state:originState}});await until(()=>u.win.document.activeElement===u.$(head));assert.equal(u.$(section).querySelectorAll('a[href]').length,2);
  u.click('.profile-back');await until(()=>u.win.location.href===origin);assert.equal(u.$(jump).dataset.unit,'independent-compare-two-finish-aroma');
 }finally{u.close();}
});
test('changing second drink removes requested two-stage comparison instead of carrying a stale sample pair',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare aroma and finish of Monkey Shoulder and The Glenlivet 12 Year'));try{
  u.click(jump);await until(()=>u.win.document.activeElement===u.$(head));const s=u.$('#compareSearch');s.value="Maker's Mark";s.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.click('[data-compare-id="makers-mark"]');assert.equal(u.$(section),null);assert.equal(u.$('#compareOutput').dataset.compareId,'makers-mark');
 }finally{u.close();}
});
