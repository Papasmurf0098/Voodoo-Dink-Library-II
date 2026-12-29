import test from 'node:test';
import assert from 'node:assert/strict';
import{mount,until}from './app-fixture.mjs';
test('every actual profile with strength designation but no note still has the direct strength-reader destination',async()=>{
 const cases=[['Eric Louis Pinot Noir',/Check bottle vintage.*Vintage \/ label needed/i],['Red Bull Watermelon',/0% ABV.*Menu designation/i],['High West American Prairie Bourbon',/Check bottle label.*Label needed/i]];
 for(const [name,expected] of cases){
  const u=await mount('?q='+encodeURIComponent('ABV of '+name));
  try{assert.equal(u.$('#drinkQuestionJump').hidden,false,name);u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');assert.equal(u.win.document.activeElement.id,'profileServiceStrength',name);const brief=u.$('#profileServiceStrength');assert.match(brief.textContent,expected,name);assert.doesNotMatch(brief.textContent,/\d+(?:\.\d+)? proof/);if(name==='Eric Louis Pinot Noir')assert.doesNotMatch(brief.textContent,/\d+(?:\.\d+)?% ABV/);}
  finally{u.close();}
 }
});
