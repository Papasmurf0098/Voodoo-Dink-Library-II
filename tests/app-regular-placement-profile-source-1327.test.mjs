import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
test('opening a regular price-group member prioritizes that exact regular amount, not its separate promotional rate',async()=>{
 const u=await mount('?family=Cocktail&menuSection=brunch');
 try{
  u.click('#regularPriceScanToggle');u.click('#drinkRegularPriceComparison summary');
  const b=u.$('#drinkRegularPriceComparison [data-drink-id="bottomless-mimosa"]');
  b.closest('details').querySelector('summary').click();b.focus();b.click();
  await until(()=>u.$('#profileLayer').classList.contains('is-open'));
  const block=u.$('#profilePriceLookup');assert.ok(block);
  assert.match(block.querySelector('h2').textContent,/Selected regular price placement/i);
  assert.match(block.textContent,/\$18 per person.*Bottomless.*2-hour limit/is);
  assert.match(block.textContent,/Other.*prices.*separate/i);
  assert.doesNotMatch(block.textContent,/\$17\.99|Daily Specials/i);
  await until(()=>u.win.document.activeElement===block);
  assert.equal(u.$('#profilePriceShortcut'),null);
 }finally{u.close();}
});
test('a forged or direct public drink link cannot claim a selected price-group origin',async()=>{
 const u=await mount('?family=Cocktail&menuSection=brunch&drink=bottomless-mimosa');
 try{
  assert.doesNotMatch(u.$('#profilePanel').textContent,/Selected regular price placement/i);
  assert.match(u.$('#profilePriceShortcut').textContent,/\$18 per person.*\$17\.99/is);
 }finally{u.close();}
});
