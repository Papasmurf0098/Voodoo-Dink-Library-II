import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('drink guide jumps land on a short scoped note and runnable examples before optional full guidance',async()=>{
 const u=await mount('?family=Wine');
 try{
  const help=u.$('#searchQuestionHelp'),origin=u.win.location.href;
  u.click('#searchQuestionHelp > summary');
  const topics=[
   [1,/recorded.*not.*venue/i,/independent stage from a separate sample/],
   [2,/reference.*bottle/i,/do not derive alternate proof/],
   [3,/dated.*regular.*special/i,/charging unit not restated/],
   [6,/reveal/i,/explicitly sourced ABV \/ proof/],
   [7,/exact names.*no guessing/i,/wording is not allergen verification/]
  ];
  for(const [index,brief,full] of topics){
   u.click('[data-action="search-question-subtopic"][data-subtopic="'+index+'"]');
   const heading=u.$('#searchQuestionSubtopic'+index+'Title'),section=heading.parentElement,examples=section.querySelector(':scope > .search-question-examples'),fold=section.querySelector(':scope > .search-question-explanation');
   assert.equal(u.win.document.activeElement,heading);
   assert.match(heading.nextElementSibling.textContent,brief);
   assert.ok(heading.nextElementSibling.classList.contains('search-question-brief'));
   assert.ok(fold,'full source guidance remains in a native disclosure');
   assert.equal(heading.nextElementSibling.nextElementSibling,examples);assert.equal(examples.nextElementSibling,fold);assert.equal(fold.open,false);assert.match(fold.textContent,full);
   fold.querySelector('summary').click();assert.equal(fold.open,true);fold.querySelector('summary').click();assert.equal(fold.open,false);
   assert.equal(u.win.location.href,origin);
  }
  for(const i of [0,4,5])assert.equal(u.$('#searchQuestionSubtopic'+i+'Title').parentElement.querySelector('.search-question-explanation'),null);
  const all=[...help.querySelectorAll('[data-action="search-question-example"]')];assert.equal(all.length,74);assert.equal(new Set(all.map(b=>b.dataset.example)).size,74);
  const example=u.$('#searchQuestionSubtopic3Title').parentElement.querySelector('[data-action="search-question-example"]');example.click();assert.equal(help.open,false);assert.equal(u.$('#searchInput').value,example.textContent);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
 }finally{u.close();}
});
