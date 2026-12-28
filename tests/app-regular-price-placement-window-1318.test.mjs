import test from 'node:test';
import assert from 'node:assert/strict';
import{mount}from'./app-fixture.mjs';

test('every comparable Brunch group carries its own recorded service window and Bottomless limit',async()=>{
 const u=await mount('?family=Cocktail&menuSection=brunch');
 try{
  u.click('#regularPriceScanToggle');u.click('#drinkRegularPriceComparison summary');
  const rows=[...u.$('#drinkRegularPriceComparisonGroups').children];
  assert.equal(rows.length,3);
  for(const row of rows){
   assert.match(row.textContent,/Sat–Sun open–3 PM/);
   assert.match(row.textContent,/checked 2026-/);
   if(row.querySelector('b').textContent.includes('Bottomless'))assert.match(row.textContent,/2-hour limit/);
   else assert.doesNotMatch(row.textContent,/2-hour limit/);
  }
  assert.doesNotMatch(u.$('#drinkRegularPriceComparison').innerHTML,/Dine-in only|\$17\.99/);
 }finally{u.close();}
});
