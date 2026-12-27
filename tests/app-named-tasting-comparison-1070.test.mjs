import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('exact tasting comparison shows separate labeled preview and opens primary tasting evidence instead of the generic comparison controls',async()=>{
 const u=await mount();try{
  const q='Compare tasting notes for Monkey Shoulder and Black Magic Lemonade';const b=submit(u,q),origin=u.win.location.href;
  assert.equal(b.hidden,false);assert.equal(b.dataset.unit,'tasting-compare');assert.match(b.textContent,/Separate tasting references.*not verified venue taste/i);
  assert.match(b.textContent,/Reference palate · Monkey Shoulder.*Expected palate · Black Magic Lemonade/s);assert.match(b.textContent,/recipe expectation, not a documented tasting|confirm current recipe/i);
  b.click();await until(()=>u.win.document.activeElement.id==='compareTastingStart');assert.equal(u.$('#profileCompare').open,true);
  assert.match(u.$('#compareTastingStart').textContent,/Primary tasting references/);assert.match(u.$('.compare-name-row').textContent,/Monkey Shoulder.*Black Magic Lemonade.*Ingredient-based expectation/s);
  assert.equal(new URL(u.win.location.href).searchParams.get('q'),q);u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id==='drinkQuestionJump');
  const plain=submit(u,'Compare Monkey Shoulder and Black Magic Lemonade');assert.equal(plain.dataset.unit,'');assert.doesNotMatch(plain.textContent,/Separate tasting references/);
  assert.equal(submit(u,'Which tastes better Monkey Shoulder or Black Magic Lemonade?').hidden,true);
 }finally{u.close();}
});
test('tasting comparison honors existing exact pair filter and ambiguous identity guards',async()=>{
 const u=await mount('?family=Whiskey');try{
  assert.equal(submit(u,'Compare the tasting notes of Monkey Shoulder and Black Magic Lemonade').hidden,true);
  assert.match(u.$('#drinkQuestionFilterNotice').textContent,/outside your current drink filters/i);
  assert.equal(submit(u,'Compare tasting notes for Monkey Shoulder and Glenlivet').hidden,true);
 }finally{u.close();}
});
