import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';

test('alternate strength does not reverse recorded rank even when the market value would reverse it',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which has higher ABV: Monkey Shoulder or Straight Edge Bourbon?'));
 try{
  const blocks=[...u.$('#drinkQuestionJump').querySelectorAll('.direct-answer-block')].map(e=>e.textContent);
  assert.equal(blocks.length,4);
  assert.match(blocks[0],/Monkey Shoulder.*40\.0% ABV.*Alternate market lists 43% ABV.*Virginia ABC.*check label/i);
  assert.match(blocks[1],/Straight Edge Bourbon.*42\.0% ABV/i);
  assert.doesNotMatch(blocks[1],/43% ABV|Virginia ABC/);
  assert.match(blocks[2],/Straight Edge Bourbon higher recorded ABV.*difference 2 ABV percentage points/i);
  assert.doesNotMatch(blocks[2],/Monkey Shoulder higher|difference 1 ABV/);
  assert.match(blocks[3],/Alternate references are separate from the recorded ranking.*not confirmed venue bottles or serving size/i);
 }finally{u.close();}
});
