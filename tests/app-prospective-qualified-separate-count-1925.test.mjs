import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const cases=[
 ['Which bourbons under 100 proof pair with Filet and Brick Oven Roasted Chicken?','5 + 35'],
 ['Which bourbons have vanilla on the palate and pair with Filet and Brick Oven Roasted Chicken?','4 + 23'],
 ['Which bourbons have vanilla in independent aroma notes and pair with Filet and Brick Oven Roasted Chicken?','3 + 27'],
 ['Which bourbons under 100 proof have vanilla on the palate and pair with Filet and Brick Oven Roasted Chicken?','1 + 9'],
 ['Which bourbons have vanilla in the aroma and pepper on the palate and pair with Brick Oven Roasted Chicken and Cajun Ribeye?','3 + 1'],
 ['Which brunch cocktails list the exact phrase Champagne Brut and pair with Crabcake Benedict and Roasted Peach Salad?','1 + 1']
],jump='#pairingQuestionJump',panel='#tablePairingSeparateNonalcoholic';
for(const [q,counts] of cases)test('exact prospective qualified separate options match opened scope: '+counts+' '+q,async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{
  const b=u.$(jump),origin=u.win.location.href;assert.equal(b.dataset.count,'0');
  assert.ok(b.textContent.includes('separate menu-listed options available ('+counts+')'),'exact separate counts must accompany the existing evidence cue');
  assert.equal(u.$('#dishSelect').value,'');assert.equal(u.win.location.href,origin);
  u.click(jump);await until(()=>!u.$(panel).hidden);assert.ok(u.$(panel+' summary').textContent.endsWith('('+counts+')'));
 }finally{u.close();}
});
test('blocked, all-zero, and shared qualified scopes never promise separate counts',async()=>{
 for(const [q,extra] of [[cases[0][0].replace('100 proof','1 proof'),''],[cases[0][0],'&family=Wine'],['Which bourbons have vanilla in the aroma and pepper on the palate and pair with Brick Oven Roasted Chicken and Famous Cornbread?','']]){
  const u=await mount('?menu=listed&q='+encodeURIComponent(q)+extra);try{assert.doesNotMatch(u.$(jump).textContent,/separate menu-listed options available \(\d/i);}finally{u.close();}
 }
});
