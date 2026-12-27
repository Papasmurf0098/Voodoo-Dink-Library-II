import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('two-drink preview is shorter with visibly distinct names, two exact notes each, preserved scope and full original data one action away',async()=>{
 const u=await mount();try{
  const q='Compare tasting notes for Monkey Shoulder and Black Magic Lemonade',b=submit(u,q);
  assert.ok(b.textContent.length<280,b.textContent);assert.match(b.textContent,/Separate tasting references.*not verified venue taste/i);
  assert.match(b.textContent,/Reference palate · Monkey Shoulder · vanilla fudge · caramel/);assert.match(b.textContent,/Expected palate · Black Magic Lemonade · blackberry · tart lemon/);assert.match(b.textContent,/recipe expectation, not a documented tasting/);assert.match(b.textContent,/full notes/i);
  assert.doesNotMatch(b.textContent,/milk chocolate|rosemary syrup/);assert.deepEqual([...b.querySelectorAll('.direct-answer-value')].map(x=>x.textContent),['Monkey Shoulder','Black Magic Lemonade']);
  b.click();await until(()=>u.win.document.activeElement.id==='compareTastingStart');assert.match(u.$('#comparePrimaryTasting').textContent,/milk chocolate.*rosemary syrup/s);
  u.click('[data-action="close-profile"]');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));const single=submit(u,'What does Monkey Shoulder taste like?');assert.match(single.textContent,/vanilla fudge · caramel · milk chocolate/);
 }finally{u.close();}
});
test('conditional sample scope stays complete; unresolved or recipe constraints are not converted into confident flavor notes',async()=>{
 const u=await mount();try{let b=submit(u,'Compare tasting notes for Chalk Hill Chardonnay and Black Magic Lemonade');assert.equal(b.hidden,false);assert.match(b.textContent,/Conditional reference palate.*Chalk Hill Chardonnay/);assert.match(b.textContent,/Conditional 2024 Sonoma Coast Chardonnay technical reference/);assert.match(b.textContent,/Expected palate.*recipe expectation/i);}finally{u.close();}
});
