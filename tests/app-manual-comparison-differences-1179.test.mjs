import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
async function open(left,right,fn){
 const u=await mount('?drink='+left+'&compare='+right);try{await until(()=>u.$('#compareOutput:not([hidden])'));await fn(u);}finally{u.close();}
}
function change(u,name,id){const f=u.$('#compareSearch');f.value=name;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.click('[data-compare-id="'+id+'"]');}
test('manual compare shows dated same-placement regular difference without a price rank or promotion arithmetic',async()=>{
 await open('bellini','aperol-spritz',u=>{
  const d=u.$('#compareManualPriceDifference');assert.ok(d);assert.match(d.textContent,/same published placement.*recorded difference \$3\.00/i);
  assert.match(d.textContent,/checked 2026-/i);assert.equal(u.$('#compareRegularPriceQuestion'),null);
  assert.doesNotMatch(d.textContent,/cheaper|higher recorded|lower recorded|happy hour/i);
  change(u,'Mimosa','bottomless-mimosa');assert.equal(u.$('#compareManualPriceDifference'),null);
 });
});
test('manual comparison preserves unique shared price placements but never computes across unrelated rates',async()=>{
 await open('turbo-lover-espresso-martini','black-magic-lemonade',u=>{
  const d=u.$('#compareSharedPricePlacements');assert.ok(d);assert.match(d.textContent,/same placement amounts only.*not an overall ranking.*recorded difference \$3\.00/is);
  assert.equal(u.$('#compareManualPriceDifference'),null);
 });
 await open('bud-light','stella',u=>{assert.equal(u.$('#compareManualPriceDifference'),null);assert.equal(u.$('#compareSharedPricePlacements'),null);});
});
test('manual comparison shows both recorded strength point differences only when available, recalculating for changed drink',async()=>{
 await open('wl-weller-antique-107','bernheim-original-wheat-whiskey',u=>{
  const d=u.$('#compareManualStrengthDifference');assert.ok(d);assert.match(d.textContent,/8\.5 ABV percentage points.*17 proof points/is);
  assert.match(u.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);
  change(u,'Monkey Shoulder','monkey-shoulder');assert.match(u.$('#compareManualStrengthDifference').textContent,/13\.5 ABV percentage points.*27 proof points/is);
  change(u,'Black Magic Lemonade','black-magic-lemonade');assert.equal(u.$('#compareManualStrengthDifference'),null);
 });
});
