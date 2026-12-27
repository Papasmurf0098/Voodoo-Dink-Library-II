import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
async function check(route,fn){const u=await mount(route);try{await until(()=>u.$('#compareOutput:not([hidden])'));fn(u);}finally{u.close();}}
test('ordinary regular price difference names the unique actual placement and menu window',async()=>{
 await check('?drink=bellini&compare=aperol-spritz',u=>{
  const d=u.$('#compareManualPriceDifference');assert.ok(d);assert.match(d.textContent,/same published placement.*Brunch.*Bubbles.*checked 2026-.*recorded difference \$3\.00/i);
  assert.doesNotMatch(d.textContent,/current menu section only/i);assert.equal(u.$('#compareRegularPriceQuestion'),null);
 });
});
test('current menu section defines the unique difference even when other displayed menu promotions and placements differ',async()=>{
 await check('?drink=turbo-lover-espresso-martini&compare=black-magic-lemonade&menuSection=cocktails',u=>{
  const d=u.$('#compareManualPriceDifference');assert.ok(d);assert.match(d.textContent,/same published placement.*Cocktails.*recorded difference \$3\.00.*current menu section only/i);
  assert.doesNotMatch(d.textContent,/happy hour|higher recorded|lower recorded/i);assert.match(u.$('#compareMenuPriceReference').textContent,/Happy Hour/);assert.equal(u.$('#compareRegularPriceQuestion'),null);
 });
});
