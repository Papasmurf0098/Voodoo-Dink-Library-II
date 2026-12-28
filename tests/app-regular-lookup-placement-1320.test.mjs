import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';

test('exact price questions can compare matching regular placements without enabling a separate scan',async()=>{
 const u=await mount('?q=Which+brunch+cocktails+under+%2420%3F');
 try{
  const details=u.$('#drinkRegularPriceComparison'),toggle=u.$('#regularPriceScanToggle');
  assert.equal(toggle.hidden,true);
  assert.equal(details.hidden,false);
  assert.equal(details.open,false);
  assert.match(details.querySelector('summary').textContent,/\(3\)/);
  u.click('#drinkRegularPriceComparison summary');
  assert.match(u.$('#drinkRegularPriceComparisonScope').textContent,/only amounts matching your price question/i);
  assert.match(details.textContent,/\$11.*Bellini.*\$14.*Aperol Spritz/is);
  assert.match(details.textContent,/\$18 per person.*equal.*2 profiles/is);
  assert.doesNotMatch(details.textContent,/\$80|\$17\.99/);
  assert.equal(u.$('#resultCount').textContent,'6 profiles');
  const input=u.$('#searchInput');input.value='Which brunch cocktails under $15?';
  input.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  assert.equal(details.hidden,true);
  u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(details.hidden,false);
  assert.equal(details.open,false);assert.match(details.querySelector('summary').textContent,/\(1\)/);
  u.click('#drinkRegularPriceComparison summary');
  assert.match(details.textContent,/Bubbles/);assert.doesNotMatch(details.textContent,/Bottomless|\$15|\$16|\$18/);
  input.value='Which brunch cocktails under $1?';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(details.hidden,true);assert.equal(details.open,false);
 }finally{u.close();}
});
