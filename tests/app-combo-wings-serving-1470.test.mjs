import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const cases=[
 ['How many wings in You Pick 2 Hickory Smoked Chicken Wings?',/Hickory Smoked Chicken Wings.*4 wings.*You Pick 2 entree choice.*Monday–Friday open–3 PM/is],
 ['How many oysters in You Pick 2 wings?',/Requested oyster count not stated.*You Pick 2/is],
 ['How many wings in Hickory Smoked Chicken Wings?',/8 wings.*listed regular Lunch \/ Dinner/is],
];
test('explicit combination wings answer four from the special note while ordinary wings stay eight; wrong unit is a gap',async()=>{
 for(const [query,expected] of cases){
  const u=await mount('?dish=raw-oysters&family=Wine&q='+encodeURIComponent(query));try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);
   const text=u.$('#foodProgramQueryJump').textContent;assert.match(text,expected,query);
   if(query.includes('You Pick 2'))assert.doesNotMatch(text,/8 wings|\$15\.99|\$1\.30|minimum 3/i);
   const route=u.win.location.href;u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.match(p.textContent,query.includes("You Pick 2")?expected:/8 wings.*Lunch \/ Dinner regular/);
   assert.ok(p.querySelector('a[href="https://voodoobayou.com/menu/"]'));assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,route);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});
test('exact regular and combination same-dish comparison keeps 8 and 4 separate without inferring the combo price or equal serving',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare portion sizes of Hickory Smoked Chicken Wings and You Pick 2 wings'));
 try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
  const cards=[...u.$('#dishNamedPriceReference').querySelectorAll('.serving-comparison-card')];assert.equal(cards.length,2);
  assert.match(cards[0].textContent,/8 wings.*Lunch \/ Dinner regular/is);assert.doesNotMatch(cards[0].textContent,/4 wings|You Pick 2/);
  assert.match(cards[1].textContent,/4 wings.*You Pick 2 entree choice/is);assert.doesNotMatch(cards[1].textContent,/8 wings|\$15\.99|\$1\.30/);
  assert.equal(cards[0].querySelectorAll('a').length,1);assert.equal(cards[1].querySelectorAll('a').length,1);
  assert.match(u.$('.serving-comparison-scope').textContent,/not.*serving equivalence/i);
 }finally{u.close();}
});
