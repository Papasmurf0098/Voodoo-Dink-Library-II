import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const row='#compareStrengthReference',jump='#drinkQuestionJump';
test('exact wine ABV comparison stays unranked but detailed reader shows each dated source separately',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which has higher ABV Proverb Chardonnay California or Chalk Hill Chardonnay?'));
 try{
  assert.match(u.$(jump).textContent,/no numeric ranking/i);assert.doesNotMatch(u.$(jump).textContent,/13% ABV|14\.5% ABV/);
  const origin=u.win.location.href;u.click(jump);await until(()=>u.win.document.activeElement.id==='compareStrengthHeading');
  const cells=[...u.$(row).querySelectorAll('[data-wine-scoped-strength]')];
  assert.equal(cells.length,2);assert.match(cells[0].textContent,/2016 California Chardonnay.*13% ABV.*not the current venue bottle/i);assert.match(cells[1].textContent,/2024 Sonoma Coast Chardonnay.*14\.5% ABV.*not the current venue bottle/i);
  assert.match(cells[0].querySelector('a').href,/Proverb_Brand_Presentation/);assert.match(cells[1].querySelector('a').href,/chalkhill\.com/);
  assert.match(u.$(row).textContent,/not a numeric ranking/i);assert.doesNotMatch(u.$(row).textContent,/ABV percentage points|higher by|26 proof|29 proof/i);
  assert.equal(u.$(row).querySelectorAll('[data-strength-evidence]').length,0);
  u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);
 }finally{u.close();}
});
test('NV source discrepancies remain per-cell, unsupported wine no new number, exact proof questions no derived number',async()=>{
 const u=await mount('?drink=perrier-jouet&compare=eric-louis-pinot-noir');
 try{
  await until(()=>u.$(row));const cells=[...u.$(row).querySelectorAll('[data-wine-scoped-strength]')];assert.equal(cells.length,1);assert.match(cells[0].textContent,/October 1, 2024 issue.*12\.5% ABV.*US 750 mL product listing.*12% ABV/s);assert.equal(cells[0].querySelectorAll('a').length,2);assert.doesNotMatch(u.$(row).textContent,/24 proof|25 proof|ABV percentage points/);
 }finally{u.close();}
 const v=await mount('?q='+encodeURIComponent('Which has higher proof Proverb Chardonnay California or Chalk Hill Chardonnay?'));try{v.click(jump);await until(()=>v.win.document.activeElement.id==='compareStrengthHeading');assert.equal(v.$(row).querySelectorAll('[data-wine-scoped-strength]').length,0);assert.doesNotMatch(v.$(row).textContent,/13% ABV|14\.5% ABV|26 proof|29 proof/);}finally{v.close();}
});
test('mixed strength comparison keeps sourced spirit reference separate from unconfirmed wine evidence and no study membership',async()=>{
 const u=await mount('?drink=chalk-hill&compare=monkey-shoulder');try{
  await until(()=>u.$(row));assert.equal(u.$(row).querySelectorAll('[data-wine-scoped-strength]').length,1);assert.equal(u.$(row).querySelectorAll('[data-strength-evidence]').length,1);
  assert.match(u.$(row).textContent,/2024 Sonoma Coast Chardonnay.*14\.5% ABV.*not the current venue bottle/is);assert.match(u.$(row).textContent,/Monkey Shoulder.*40\.0% ABV/is);
  assert.match(u.$(row).textContent,/not a numeric ranking/i);assert.doesNotMatch(u.$(row).textContent,/ABV percentage points|higher by/);
 }finally{u.close();}
});
