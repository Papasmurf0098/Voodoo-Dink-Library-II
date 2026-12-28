import test from 'node:test';import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const cases=[
 ['How many ounces is Wood-Fired Steak & Eggs?',/6 oz blackened sirloin.*2 eggs.*listed regular Brunch/is,/6 oz blackened sirloin.*2 eggs.*Brunch regular/is],
 ['How many eggs in Avocado Toast?',/2 poached eggs.*listed regular Brunch/is,/2 poached eggs.*Brunch regular/is],
 ['How many eggs in Baked Eggs Sardou?',/3 baked eggs.*listed regular Brunch/is,/3 baked eggs.*Brunch regular/is],
 ['How many eggs in Crabcake Benedict?',/No recorded regular portion.*requested eggs unit/is,/No recorded regular portion for this request/is]
];
test('Brunch ounce and egg questions route exact base portions into the existing reference panel with source and filter recovery',async()=>{
 for(const [q,preview,panel] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.match(u.$('#foodProgramQueryJump').textContent,preview,q);
   const href=u.win.location.href;u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.match(p.textContent,panel,q);assert.equal(u.win.document.activeElement,p);
   assert.doesNotMatch(p.textContent,/optional bacon|\$3|0 eggs/i);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,href);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});
test('a cross-meal portion comparison keeps each meal scope and no equivalence or addon claim',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare portion sizes of Wood-Fired Steak & Eggs and Filet'));try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
  const cards=[...u.$('#dishNamedPriceReference').querySelectorAll('.serving-comparison-card')];assert.equal(cards.length,2);
  assert.match(cards[0].textContent,/6 oz blackened sirloin.*2 eggs.*Brunch regular/is);assert.doesNotMatch(cards[0].textContent,/Lunch \/ Dinner/);
  assert.match(cards[1].textContent,/8 oz.*Lunch \/ Dinner regular/is);assert.doesNotMatch(cards[1].textContent,/Brunch/);
 }finally{u.close();}
});
