import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';

test('folded regular price comparisons immediately follow the scan control, before the long scope note',async()=>{
 const u=await mount('?family=Cocktail&menuSection=brunch');
 try{
  u.click('#regularPriceScanToggle');
  const toggle=u.$('#regularPriceScanToggle'),comparison=u.$('#drinkRegularPriceComparison'),scope=u.$('#drinkRegularPriceScope');
  assert.equal(toggle.nextElementSibling,comparison);
  assert.equal(comparison.nextElementSibling,scope);
  assert.equal(comparison.hidden,false);
  assert.equal(comparison.open,false);
  assert.equal(scope.hidden,false);
  assert.equal(comparison.querySelector('summary').getAttribute('aria-describedby'),'drinkRegularPriceComparisonScope');
 }finally{u.close();}
});

test('exact price questions retain comparison and still display the scope when the scan toggle is hidden',async()=>{
 const u=await mount('?q=Which+brunch+cocktails+are+under+%2415%3F');
 try{
  const toggle=u.$('#regularPriceScanToggle'),comparison=u.$('#drinkRegularPriceComparison'),scope=u.$('#drinkPriceLookupScope');
  assert.equal(toggle.hidden,true);
  assert.equal(comparison.hidden,false);
  assert.equal(comparison.open,false);
  assert.equal(scope.hidden,false);
  assert.equal(toggle.nextElementSibling,comparison);
 }finally{u.close();}
});
