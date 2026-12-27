import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('explicit recorded ingredient comparison previews the separate source scope and opens the literal recorded lists without opening original builds',async()=>{
 const u=await mount();try{
  const q='Compare recorded ingredients for Black Magic Lemonade and The Big Lebowski';const b=submit(u,q),origin=u.win.location.href;
  assert.equal(b.hidden,false);assert.equal(b.dataset.unit,'ingredient-compare');assert.match(b.textContent,/Recorded ingredient wording only · not allergen verification/);
  assert.match(b.textContent,/Black Magic Lemonade.*The Big Lebowski/s);
  b.click();await until(()=>u.win.document.activeElement.id==='compareRecordedIngredientsHeading');
  const row=u.$('#compareIngredientRow');assert.match(row.textContent,/Recorded lists may be incomplete.*Not allergen verification/i);assert.match(row.textContent,/torched rosemary/i);
  assert.doesNotMatch(row.textContent,/0\.75 oz Rosemary Syrup/);assert.equal(u.$('#compareTraining').open,false);
  u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id==='drinkQuestionJump');
 }finally{u.close();}
});
test('missing recorded list is an explicit evidence gap, not absence; the other source remains readable',async()=>{
 const u=await mount();try{const b=submit(u,'Compare ingredients for Monkey Shoulder and Black Magic Lemonade');assert.equal(b.hidden,false);assert.match(b.textContent,/Monkey Shoulder · no recorded ingredient list/i);assert.match(b.textContent,/not evidence of absence/i);
  b.click();await until(()=>u.win.document.activeElement.id==='compareRecordedIngredientsHeading');assert.match(u.$('#compareIngredientRow').textContent,/No ingredient list recorded/);assert.equal(u.$('#compareTraining'),null);
 }finally{u.close();}
});

test('two absent ingredient lists remain separate explicit gaps, without a fabricated original source',async()=>{
 const u=await mount();try{const b=submit(u,'Compare recorded ingredients for Monkey Shoulder and The Glenlivet 12 Year');assert.equal(b.hidden,false);assert.match(b.textContent,/Monkey Shoulder · no recorded ingredient list.*The Glenlivet 12 Year · no recorded ingredient list/s);b.click();await until(()=>u.win.document.activeElement.id==='compareRecordedIngredientsHeading');assert.equal(u.$('#compareIngredientRow').querySelectorAll('.compare-columns > div').length,2);assert.equal((u.$('#compareIngredientRow').textContent.match(/No ingredient list recorded/g)||[]).length,2);assert.equal(u.$('#compareTraining'),null);}finally{u.close();}
});
