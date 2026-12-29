import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn';
async function resolve(q){const u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(q));try{
 await until(()=>!u.$(jump).hidden);const b=u.$(jump),origin=u.win.location.href,dataset={...b.dataset};
 assert.equal(b.disabled,false,q);assert.match(b.textContent,/not allergen verification/i,q);
 u.click(jump);const selection={dish:u.$('#dishSelect').value,second:u.$('#tablePairingSelect').value,q:u.$('#searchInput').value,params:new URL(u.win.location.href).search};
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$('#dishSelect').value,'burger');return{dataset,selection};
 }finally{u.close();}}
test('natural requests explicitly listing a contiguous ingredient phrase reuse exact ingredient, price and shared-dish reference scope',async()=>{
 const pairs=[
 ['Recommend cocktails listing the exact phrase rosemary syrup for Brick Oven Roasted Chicken','Which cocktails list the exact phrase rosemary syrup and pair with Brick Oven Roasted Chicken'],
 ['Suggest brunch cocktails under $20 listing the exact phrase Champagne Brut for Crabcake Benedict and Chicken and Waffles','Which brunch cocktails under $20 list the exact phrase Champagne Brut and pair with Crabcake Benedict and Chicken and Waffles'],
 ['Recommend brunch cocktails under $20 listing the exact phrases Champagne Brut and orange juice for Crabcake Benedict and Chicken and Waffles','Which brunch cocktails under $20 list the exact phrases Champagne Brut and orange juice and pair with Crabcake Benedict and Chicken and Waffles']
 ];for(const[q,canonical]of pairs)assert.deepEqual(await resolve(q),await resolve(canonical),q);
});
test('ingredient recommendation aliases require the explicit positive exact-phrase grammar and never infer absence, allergen clearance or ranking',async()=>{
 for(const q of ['Recommend cocktails listing no eggs for Filet','Recommend cocktails listing the exact phrase no eggs for Filet','Suggest a cocktail without nuts for Filet','Recommend cocktails listing the exact phrase orgeat or syrup for Filet','Recommend the best cocktail listing the exact phrase orgeat for Filet','Recommend cocktails listing the exact phrase rosemary syrup for Filet or Raw Oysters']){
  const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true,q);}finally{u.close();}
 }
});
test('two partial dish choices retain the exact listed phrase and explicit budget with source qualifications',async()=>{
 const q='Recommend brunch cocktails under $20 listing the exact phrase Champagne Brut for oysters and roasted peach',u=await mount('?menu=listed&q='+encodeURIComponent(q));try{
  const group='#menuPriceNameChoices',title='#menuPriceNameChoiceTitle';await until(()=>!u.$(group).hidden);assert.match(u.$(title).textContent,/under \$20 list the exact phrase Champagne Brut.*not allergen verification/i);
  const first=u.$(group).querySelector('[data-choice-id="frenchmen-fried-oysters"]');assert.ok(first);first.click();
  assert.match(u.$(title).textContent,/Frenchmen Fried Oysters is fixed.*under \$20 list the exact phrase Champagne Brut.*not allergen verification/i);
  const second=u.$(group).querySelector('[data-choice-id="roasted-peach-salad"]');assert.ok(second);second.click();await until(()=>!u.$(jump).hidden);
  assert.equal(u.$(jump).dataset.budget,'Which brunch cocktails under $20 list the exact phrase Champagne Brut?');assert.equal(u.$(jump).dataset.count,'1');
  assert.match(u.$(jump).textContent,/not allergen verification/i);
 }finally{u.close();}
});
