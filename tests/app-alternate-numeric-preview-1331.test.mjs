import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';

test('exact proof question displays recorded proof, separately reported alternate ABV and scope without deriving alternate proof',async()=>{
 const u=await mount('?q='+encodeURIComponent('What proof is Sailor Jerry Spiced Rum?'));
 try{
  const b=u.$('#drinkQuestionJump');assert.equal(b.hidden,false);
  assert.match(b.textContent,/Recorded reference proof.*92 proof.*46.0% ABV/is);
  assert.match(b.textContent,/Reviewed sample lists 40% ABV.*2025.*proof not stated/is);
  assert.doesNotMatch(b.textContent,/80 proof/);
  assert.match(b.textContent,/check bottle.*scoped reference/i);
  b.click();await until(()=>u.$('#profileLayer').classList.contains('is-open'));assert.match(u.$('#profileProductStrengthEvidence').textContent,/Reviewed sample: 40% ABV/);
 }finally{u.close();}
});
test('two explicit strength references keep their recorded rank separate from the differing named Mexican market listings',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which has higher proof Don Julio 70 Cristalino or Don Julio 1942?'));
 try{
  const b=u.$('#drinkQuestionJump');assert.equal(b.hidden,false);const copy=b.textContent;
  assert.match(copy,/Don Julio 70 Cristalino.*80 proof.*Don Julio 1942.*80 proof/is);
  assert.match(copy,/equal recorded proof/i);
  assert.match(copy,/Don Julio 70 Cristalino:.*35% ABV.*Mexico.*proof not stated/is);
  assert.match(copy,/Don Julio 1942:.*38% ABV.*Mexico.*proof not stated/is);
  assert.doesNotMatch(copy,/70 proof|76 proof/);
  assert.match(copy,/not confirmed venue bottles or serving size/i);
 }finally{u.close();}
});
