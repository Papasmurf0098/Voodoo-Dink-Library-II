import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const cases=[
 ['How many oysters come with Oysters Rockefeller?',/Oysters Rockefeller.*5 oysters.*regular Lunch \/ Dinner.*checked 2026-12-26/is,/5 oysters.*Lunch \/ Dinner regular/is],
 ['How many oysters are in Wood-Fired Oysters?',/Wood-Fired Oysters.*5 oysters.*regular Lunch \/ Dinner/is,/5 oysters.*Lunch \/ Dinner regular/is],
 ['How many oysters are in Frenchmen Fried Oysters?',/Frenchmen Fried Oysters.*5 oysters.*regular Lunch \/ Dinner/is,/5 oysters.*Lunch \/ Dinner regular/is],
 ['How many oysters in Raw Oysters?',/Raw Oysters.*half dozen or dozen.*regular Lunch \/ Dinner/is,/half dozen or dozen.*Lunch \/ Dinner regular/is],
 ['How many wings come with Hickory Smoked Chicken Wings?',/Hickory Smoked Chicken Wings.*8 wings.*regular Lunch \/ Dinner/is,/8 wings.*Lunch \/ Dinner regular/is],
];
test('exact oyster/wings count questions use already published regular portion labels and preserve raw oyster choices',async()=>{
 for(const [query,preview,reader] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));
  try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);
   const b=u.$('#foodProgramQueryJump');assert.match(b.textContent,preview);
   assert.doesNotMatch(b.textContent,/minimum|each|\$1\.55|\$1\.30/);
   const href=u.win.location.href;u.click('#foodProgramQueryJump');
   const p=u.$('#dishNamedPriceReference');assert.match(p.textContent,reader);assert.ok(p.querySelector('a[href="https://voodoobayou.com/menu/"]'));assert.equal(u.win.document.activeElement,p);
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,href);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});
test('count units never imply a different kind of ingredient or a special minimum; no count gap is a zero quantity',async()=>{
 for(const [query,expected] of [
  ['How many wings are in Oysters Rockefeller?',/No recorded regular portion.*requested wings unit/],
  ['How many oysters in Filet?',/No recorded regular portion.*requested oysters unit/],
  ['How many oysters in Two-piece Fried Chicken (You Pick 2)?',/Requested oyster count not stated/i],
  ['How many wings in House Smoked Angus Prime Rib?',/Requested wing count not stated/i]
 ]){
  const u=await mount('?q='+encodeURIComponent(query));try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.match(u.$('#foodProgramQueryJump').textContent,expected,query);
   assert.doesNotMatch(u.$('#foodProgramQueryJump').textContent,/\b0 (?:oysters|wings)\b|2 pieces|12 oz/);
  }finally{u.close();}
 }
});
