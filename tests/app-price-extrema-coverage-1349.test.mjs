import test from 'node:test';
import assert from 'node:assert/strict';
import{mount}from'./app-fixture.mjs';
const note='#drinkPriceLookupSummary',d='#drinkRegularPriceComparison';
test('one priced RTD is shown as its exact recorded price, not a cheapest or highest rank',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which RTDs are cheapest?'));
 try{
  assert.equal(u.$('#resultCount').textContent,'1 profile');assert.equal(u.$(d).hidden,true);
  assert.match(u.$(note).textContent,/1 profile with a recorded regular price.*no comparable placement to rank/i);
  assert.match(u.$('[data-card-id="high-noon-black-cherry"] .drink-price-match').textContent,/\$7 each.*Bottles & Cans/i);
  assert.doesNotMatch(u.$(note).textContent,/\$7.*lowest/i);
 }finally{u.close();}
});
test('overview explains exact comparable-placement coverage and never treats no prices as unavailability',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which brunch cocktails are cheapest?'));
 try{
  assert.match(u.$(note).textContent,/7 profiles with recorded regular prices.*3 comparable placements.*1 outside comparable groups/i);
  const input=u.$('#searchInput');input.value='Which spirits are cheapest?';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  assert.equal(u.$(d).hidden,true);u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(u.$(d).hidden,true);assert.match(u.$(note).textContent,/No recorded regular prices.*not evidence of unavailability/i);
  assert.equal(u.$('#resultCount').textContent,'0 profiles');
 }finally{u.close();}
});
