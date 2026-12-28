import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';

test('existing strength guide explains alternate market questions and makes the exact example runnable',async()=>{
 const u=await mount('');
 try{
  u.click('#searchQuestionHelp summary');
  const title=[...u.win.document.querySelectorAll('.search-question-subtopic h4')].find(h=>h.textContent==='Strength & origin');
  assert.ok(title);
  const section=title.closest('section'),ex=[...section.querySelectorAll('button')].find(b=>b.textContent.trim()==='Which has higher proof Don Julio 70 Cristalino or Don Julio 1942?');
  assert.ok(ex);assert.equal(ex.dataset.example,'61');
  const text=section.querySelector('p').textContent;
  assert.match(text,/recorded reference/i);
  assert.match(text,/another market|reviewed sample/i);
  assert.match(text,/do not derive.*proof/i);
  assert.match(text,/check the actual.*label/i);
  assert.ok(section.textContent.includes('What proof is Monkey Shoulder?'));
  ex.click();
  assert.equal(u.$('#drinkQuestionJump').querySelectorAll('.direct-answer-block').length,4);
 }finally{u.close();}
});
