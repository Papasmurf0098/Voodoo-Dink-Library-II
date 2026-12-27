import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('named drink pair and exact dish question compares the two editorial suggestions in local comparison without changing the library dish',async()=>{
 const u=await mount('?family=Whiskey&dish=waffles');try{
  const q="Compare pairings for Monkey Shoulder and Maker's Mark with Brick Oven Roasted Chicken";const b=submit(u,q),origin=u.win.location.href;
  assert.equal(b.hidden,false);assert.equal(b.dataset.unit,'pairing-compare');assert.equal(b.dataset.dish,'roast-chicken');assert.match(b.textContent,/Separate editorial pairing suggestions.*not a tested ranking/i);
  assert.match(b.textContent,/Reviewed pairing · Monkey Shoulder.*Reviewed pairing · Maker's Mark/s);
  b.click();await until(()=>u.win.document.activeElement===u.$('#comparePairingRow h4'));assert.equal(u.$('#compareDishSelect').value,'roast-chicken');assert.equal(u.$('#dishSelect').value,'waffles');assert.match(u.$('#comparePairingRow').textContent,/Selected dish · Brick Oven Roasted Chicken/);
  u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id==='drinkQuestionJump');assert.equal(u.$('#dishSelect').value,'waffles');
 }finally{u.close();}
});
test('one missing pairing is not unsuitable; names and dish must both be exact and comparison cannot widen active filters',async()=>{
 const u=await mount();try{
  const b=submit(u,'Compare pairings for Monkey Shoulder and Black Magic Lemonade with Chicken and Waffles');assert.equal(b.hidden,false);assert.match(b.textContent,/No reviewed pairing recorded · Black Magic Lemonade.*evidence gap, not unsuitable/i);
  b.click();await until(()=>u.win.document.activeElement===u.$('#comparePairingRow h4'));assert.match(u.$('#comparePairingRow').textContent,/No reviewed suggestion for this dish/);
 }finally{u.close();}
 const v=await mount('?family=Whiskey');try{assert.equal(submit(v,'Compare pairings for Monkey Shoulder and Black Magic Lemonade with Chicken and Waffles').hidden,true);assert.match(v.$('#drinkQuestionFilterNotice').textContent,/outside your current drink filters/i);assert.equal(submit(v,'Compare pairings for Monkey Shoulder and Maker’s Mark with chicken').hidden,true);assert.equal(submit(v,'Which pairs better with Chicken and Waffles, Monkey Shoulder or Maker’s Mark?').hidden,true);}finally{v.close();}
});
