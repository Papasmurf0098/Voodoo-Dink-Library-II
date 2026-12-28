import test from 'node:test';
import assert from 'node:assert/strict';
import{mount}from'./app-fixture.mjs';
test('long spoken comparison groups each drink with its own recorded and alternate strength in one accessible control',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which has higher proof Don Julio 70 Cristalino or Don Julio 1942?'));
 try{
  const b=u.$('#drinkQuestionJump'),blocks=[...b.querySelectorAll('.direct-answer-block')].map(x=>x.textContent);
  assert.equal(blocks.length,4);assert.match(blocks[0],/Don Julio 70 Cristalino.*80 proof.*35% ABV.*Mexico.*proof not stated/is);
  assert.doesNotMatch(blocks[0],/Don Julio 1942|38% ABV/);
  assert.match(blocks[1],/Don Julio 1942.*80 proof.*38% ABV.*Mexico.*proof not stated/is);
  assert.doesNotMatch(blocks[1],/Don Julio 70 Cristalino|35% ABV/);
  assert.match(blocks[2],/equal recorded proof.*0 proof points/is);
  assert.match(blocks[3],/not confirmed venue bottles or serving size/i);
  assert.equal(blocks.join(''),b.textContent);assert.equal(b.querySelectorAll('button,a').length,0);
  assert.equal((b.textContent.match(/Don Julio 70 Cristalino/g)||[]).length,1);
  assert.equal((b.textContent.match(/Don Julio 1942/g)||[]).length,1);
 }finally{u.close();}
});
