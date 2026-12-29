import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const q='Compare prices of Garden District Ceviche at lunch and Voodoo Krewe Snapper at dinner';
test('mixed meal cards use short self-contained printed-price scope and rechecks without changing copied source evidence',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));
 try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
  const panel=u.$('#dishNamedPriceReference'),cards=[...panel.querySelectorAll('.meal-price-comparison-card')],scope=panel.querySelector('.serving-comparison-scope');
  assert.equal(cards.length,2);
  assert.equal(scope.textContent,'Separate printed prices, not actual or equal servings or value. No specials/combinations. Confirm current price and portion.');
  assert.ok(scope.textContent.length<=124);
  assert.deepEqual(cards.map(c=>c.querySelector('.dish-regular-recheck').textContent),['Lunch price unchanged · rechecked 2026-12-29','Dinner price unchanged · rechecked 2026-12-29']);
  assert.deepEqual(cards.map(c=>c.querySelector('h4').textContent),['Garden District Ceviche · Lunch regular','Voodoo Krewe Snapper · Dinner regular']);
  assert.deepEqual(cards.map(c=>c.querySelector('.meal-price-amount').textContent),['$16.99 · price checked 2026-12-26','$34.99 · price checked 2026-12-26']);
  assert.match(cards[0].querySelector('a').getAttribute('aria-label'),/Garden District Ceviche · Lunch regular/);
  assert.match(cards[1].querySelector('a').getAttribute('aria-label'),/Voodoo Krewe Snapper · Dinner regular/);
  let copy='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async v=>copy=v}});
  u.click('#dishNamedReferenceCopyButton');await until(()=>copy.length>0);
  assert.match(copy,/Separate printed prices, not current quotes, actual servings, serving equivalence or value/);
  assert.match(copy,/Garden District Ceviche · Lunch regular[\s\S]*Regular Lunch printed price rechecked 2026-12-29; unchanged\.[\s\S]*Voodoo Krewe Snapper · Dinner regular[\s\S]*Regular Dinner printed price rechecked 2026-12-29; unchanged\./);
  assert.match(copy,/Specials, combinations and add-on charges remain separate\. Confirm current price and portion/);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.match(u.win.location.search,/family=Wine/);
 }finally{u.close();}
});
