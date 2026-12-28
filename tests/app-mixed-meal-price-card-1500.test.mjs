import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
test('mixed meal price cards avoid duplicate nested price panels, keep dated serving and optional charge on distinct rows',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent('Compare prices of Filet at dinner and Avocado Toast at brunch'));
 try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
  const panel=u.$('#dishNamedPriceReference'),[filet,toast]=panel.querySelectorAll('.meal-price-comparison-card');
  assert.equal(panel.querySelectorAll('.dish-regular-prices').length,0);
  assert.match(filet.querySelector('.meal-price-amount').textContent,/\$49\.99.*price checked 2026-12-26/i);
  assert.match(filet.querySelector('.meal-price-serving').textContent,/8 oz.*2026-12-28/i);
  assert.match(toast.querySelector('.meal-price-amount').textContent,/\$20.*price checked 2026-12-26/i);
  assert.match(toast.querySelector('.meal-price-serving').textContent,/2 poached eggs.*2026-12-28/i);
  assert.match(toast.querySelector('.meal-price-printed-context').textContent,/Optional 2 bacon pieces \+\$3, not included in base/);
  assert.equal(panel.querySelectorAll('a').length,2);assert.match(panel.querySelector('.serving-comparison-scope').textContent,/Separate printed prices.*not.*value.*Specials.*combination.*Confirm/is);
  assert.ok(panel.querySelector('.serving-comparison-scope').textContent.length<150);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');
 }finally{u.close();}
});
test('held price retains only the independently dated portion and labels its source, never another meal price',async()=>{
 const fetch=async path=>{const raw=readFileSync(new URL(path,root),'utf8');if(!path.endsWith('food.json'))return new Response(raw);const food=JSON.parse(raw);food.dishes.find(d=>d.id==='ribeye').checkedAt='2026-12-27';return new Response(JSON.stringify(food));};
 const u=await mount('?q='+encodeURIComponent('Compare prices of Cajun Ribeye at dinner and Avocado Toast at brunch'),{fetch});
 try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const first=u.$('.meal-price-comparison-card');assert.match(first.querySelector('.meal-price-amount').textContent,/Dinner menu price needs recheck/i);assert.doesNotMatch(first.textContent,/\$\d|Lunch/);assert.match(first.querySelector('.meal-price-serving').textContent,/16 oz bone-in.*2026-12-28/i);assert.match(first.querySelector('a').textContent,/Portion source/);}finally{u.close();}
});
test('natural plural meal-price phrasing keeps exact dish scope and never borrows a different meal',async()=>{
 for(const q of ['How much are Raw Oysters at lunch?','What do Raw Oysters at lunch cost?']){
 const u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.match(u.$('#foodProgramQueryJump').textContent,/Lunch.*\$15\.99 half dozen/);assert.doesNotMatch(u.$('#foodProgramQueryJump').textContent,/Dinner|\$16\.99/);}finally{u.close();}
 }
});
