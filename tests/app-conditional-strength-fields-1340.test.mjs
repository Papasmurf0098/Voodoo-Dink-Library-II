import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';

test('conditional strength comparison distinguishes explicitly sourced proof and ABV while keeping label check',async()=>{
 const u=await mount('?drink=heaven-hill-heritage-collection-20-year-bourbon&compare=high-west-bourye');
 try{
  const cells=[...u.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];
  assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['label-check','label-check']);
  assert.match(cells[0].querySelector('.compare-strength-status').textContent,/Label check needed.*Proof explicitly sourced.*ABV recorded/i);
  assert.doesNotMatch(cells[0].querySelector('.compare-strength-status').textContent,/ABV explicitly sourced/i);
  assert.match(cells[1].querySelector('.compare-strength-status').textContent,/Label check needed.*ABV explicitly sourced.*proof recorded/i);
  assert.match(u.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/i);
 }finally{u.close();}
});
test('named conditional proof answers and profile scope retain unverified release and separate sourced fields',async()=>{
 const u=await mount('?q='+encodeURIComponent('What proof is Sazerac 18 Year Rye?'));
 try{
  const answer=u.$('#drinkQuestionJump');
  assert.match(answer.textContent,/Recorded reference proof.*90 proof.*Label check needed.*Proof explicitly sourced.*ABV recorded.*check bottle/is);
  answer.click();u.click('[data-action="service-strength-source-jump"]');
  const s=u.$('#profileProductStrengthEvidence');
  assert.match(s.textContent,/Conditional strength reference.*Proof explicitly sourced.*ABV recorded.*Check the exact venue expression/is);
  assert.match(s.textContent,/Fall 2025.*90 proof/is);
 }finally{u.close();}
});
