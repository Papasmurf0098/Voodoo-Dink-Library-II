import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const pairs=[
 ['Compare regular prices of Raw Oysters at lunch and Raw Oysters at dinner',[/Raw Oysters.*Lunch regular.*\$15\.99 half dozen.*\$24\.99 dozen/is,/Raw Oysters.*Dinner regular.*\$16\.99 half dozen.*\$24\.99 dozen/is]],
 ['Compare prices of Filet at dinner and Avocado Toast at brunch',[/Filet.*Dinner regular.*\$\d/is,/Avocado Toast.*Brunch regular.*\$20.*2 poached eggs/is]],
 ['Compare prices of Filet at brunch and Filet at dinner',[/Filet.*Brunch regular.*No recorded regular price/is,/Filet.*Dinner regular.*\$\d/is]]
];
test('mixed meal prices open two exact source records with independent scope, no value ranking or pairing detour',async()=>{
 for(const [question,labels] of pairs){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(question));
  try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);
   const jump=u.$('#foodProgramQueryJump');assert.match(jump.textContent,/Recorded meal price references/);
   const route=u.win.location.href;u.click('#foodProgramQueryJump');
   const panel=u.$('#dishNamedPriceReference'),cards=[...panel.querySelectorAll('.meal-price-comparison-card')];assert.equal(cards.length,2);
   labels.forEach((label,i)=>assert.match(cards[i].textContent,label,question));
   assert.match(panel.textContent,/Separate printed prices.*not.*value/is);assert.equal(panel.querySelector('#foodPricePairingJump'),null);
   assert.equal(u.$('#dishServiceSelect').value,'');assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,route);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,jump);
  }finally{u.close();}
 }
});
test('partial names, missing explicit meal, and identical dish/meal cannot fabricate a mixed price comparison',async()=>{
 for(const q of ['Compare prices of Filet at dinner and Filet at dinner','Compare prices of Filet and Raw Oysters at lunch','Compare prices of Fil at dinner and Raw Oysters at lunch']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$('#foodProgramQueryJump').hidden,true,q);}finally{u.close();}
 }
});

test('a mixed meal price pair restores its exact reader, preserves separately valid portion on held price, and documents the guide',async()=>{
 const q='Compare prices of Cajun Ribeye at dinner and Avocado Toast at brunch';
 const fetch=async path=>{const raw=readFileSync(new URL(path,root),'utf8');if(!path.endsWith('food.json'))return new Response(raw);const food=JSON.parse(raw);food.dishes.find(d=>d.id==='ribeye').checkedAt='2026-12-27';return new Response(JSON.stringify(food));};
 let u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q),{fetch}),route,history;
 try{
  u.click('#searchQuestionHelp summary');assert.match(u.$('#searchQuestionHelp .search-question-group').textContent,/Compare prices of Filet at dinner and Avocado Toast at brunch.*separate meal prices, not a value ranking/is);
  assert.match(u.$('#foodProgramQueryJump').textContent,/Cajun Ribeye.*Dinner regular.*price not recorded.*price needs recheck/is);
  u.click('#foodProgramQueryJump');let [first,second]=u.$('#dishNamedPriceReference').querySelectorAll('.meal-price-comparison-card');
  assert.match(first.textContent,/Dinner menu price needs recheck.*16 oz bone-in.*2026-12-28/is);assert.doesNotMatch(first.textContent,/\$\d|Lunch/);
  assert.match(second.textContent,/Brunch.*\$20.*2 poached eggs/is);
  route=u.win.location.search;history=structuredClone(u.win.history.state);
 }finally{u.close();}
 u=await mount(route,{initialHistory:history,fetch});
 try{
  await until(()=>!u.$('#dishNamedPriceReference').hidden);
  assert.match(u.$('#foodProgramQueryJump').textContent,/Return to recorded meal prices/);
  assert.equal(u.$('#dishNamedPriceReference').querySelectorAll('.meal-price-comparison-card').length,2);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.search,route);
 }finally{u.close();}
});
