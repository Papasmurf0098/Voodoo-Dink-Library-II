import test from 'node:test';
import assert from 'node:assert/strict';
import{mount,until}from'./app-fixture.mjs';

async function capture(route,scan,id){
 const u=await mount(route);
 try{
  if(scan)u.click('#regularPriceScanToggle');
  u.click('#drinkRegularPriceComparison summary');
  const button=u.$('#drinkRegularPriceComparison [data-drink-id="'+id+'"]');
  assert.ok(button);button.closest('details').querySelector('summary').click();button.focus();button.click();
  await until(()=>u.$('#profileLayer').classList.contains('is-open'));
  const target=u.win.location.search,initialHistory=structuredClone(u.win.history.state);
  u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  return {target,initialHistory,initialBackEntry:{route:u.win.location.search,state:structuredClone(u.win.history.state)}};
 }finally{u.close();}
}
test('same-entry reload restores the opt-in Beer scan and exact previous price-group member',async()=>{
 const id='abita-purple-haze',m=await capture('?family=Beer',true,id);
 const v=await mount(m.target,m);
 try{
  v.click('.profile-back');
  await until(()=>!v.$('#profileLayer').classList.contains('is-open'));
  await until(()=>v.win.document.activeElement.matches('.regular-price-member-open'));
  assert.equal(v.win.document.activeElement.dataset.drinkId,id);
  assert.equal(v.$('#regularPriceScanToggle').getAttribute('aria-pressed'),'true');
  assert.equal(v.$('#drinkRegularPriceComparison').open,true);
  assert.equal(v.win.document.activeElement.closest('details').open,true);
  assert.equal(new URL(v.win.location.href).searchParams.get('family'),'Beer');
 }finally{v.close();}
});
test('forged price-placement history cannot restore an unrelated result or enable scan',async()=>{
 const id='abita-purple-haze',m=await capture('?family=Beer',true,id);
 const corrupt=structuredClone(m.initialBackEntry.state);corrupt.voodoo.returnOrigin.placement='forged placement';
 const v=await mount(m.target,{initialHistory:m.initialHistory,initialBackEntry:{...m.initialBackEntry,state:corrupt}});
 try{
  v.click('.profile-back');await until(()=>!v.$('#profileLayer').classList.contains('is-open'));
  await until(()=>v.win.document.activeElement===v.$('#resultCount'));
  assert.equal(v.$('#drinkRegularPriceComparison').hidden,true);
  assert.equal(v.$('#regularPriceScanToggle').getAttribute('aria-pressed'),'false');
 }finally{v.close();}
});
test('history from another saved selection or route cannot revive a previously valid price member',async()=>{
 const id='abita-purple-haze',m=await capture('?family=Beer',true,id);
 for(const patch of [{savedGroup:'different group'},{route:'/library/?family=Cocktail'}]){
  const corrupt=structuredClone(m.initialBackEntry.state);Object.assign(corrupt.voodoo.returnOrigin,patch);
  const v=await mount(m.target,{initialHistory:m.initialHistory,initialBackEntry:{...m.initialBackEntry,state:corrupt}});
  try{
   v.click('.profile-back');await until(()=>!v.$('#profileLayer').classList.contains('is-open'));
   await until(()=>v.win.document.activeElement===v.$('#resultCount'));
   assert.equal(v.$('#drinkRegularPriceComparison').hidden,true);
   assert.equal(v.$('#regularPriceScanToggle').getAttribute('aria-pressed'),'false');
  }finally{v.close();}
 }
});
