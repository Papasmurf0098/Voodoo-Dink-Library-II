import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';

test('regular placement comparison announces group count and distinct dated source links, then resets count when hidden',async()=>{
  const u=await mount('?family=Cocktail&menuSection=brunch');
  try{
    const detail=u.$('#drinkRegularPriceComparison'),summary=detail.querySelector('summary');
    assert.equal(detail.hidden,true);
    u.click('#regularPriceScanToggle');
    assert.match(summary.textContent,/Compare recorded amounts by placement \(3\)/);
    assert.equal(summary.getAttribute('aria-describedby'), 'drinkRegularPriceComparisonScope');
    assert.match(u.$('#drinkRegularPriceComparisonScope').textContent,/same dated placement and unit/i);
    u.click('#drinkRegularPriceComparison summary');
    const links=[...detail.querySelectorAll('li a')];
    assert.equal(links.length,3);
    const labels=links.map(a=>a.getAttribute('aria-label'));
    assert.equal(new Set(labels).size,3);
    for(const heading of ['Bubbles','Brunch cocktails','Bottomless']){
      assert.ok(labels.some(label=>label?.includes(heading)&&label.includes('opens in a new tab')));
    }
    assert.equal(u.$('#resultCount').textContent,'7 profiles');
    u.click('#regularPriceScanToggle');
    assert.equal(detail.hidden,true);
    assert.equal(summary.textContent,'Compare recorded amounts by placement');
  }finally{u.close();}
});
