import test from 'node:test';
import assert from 'node:assert/strict';
import{mount,until}from'./app-fixture.mjs';
const q='Which soft drinks are cheapest?',route='?dish=burger&q='+encodeURIComponent(q),details='#drinkRegularPriceComparison';
const allMembers=u=>[...u.$(details).querySelectorAll('.regular-price-member-open')].map(e=>e.dataset.drinkId).sort();
async function setSecond(u,id){
 const table=u.$('#tablePairing');if(!table.open)u.click('#tablePairing summary');
 await until(()=>u.$('#tablePairingSelect').querySelector('[value="'+id+'"]'));
 const select=u.$('#tablePairingSelect');select.value=id;select.dispatchEvent(new u.win.Event('change',{bubbles:true}));
}
test('price extrema respect both reviewed dishes, retain first-dish library cards and refresh on second changes/clear',async()=>{
 const u=await mount(route);
 try{
  const d=u.$(details);
  assert.match(d.textContent,/Lowest \$4\.60.*Iced Tea/is);
  assert.ok(allMembers(u).includes('iced-tea'));
  await setSecond(u,'gator');
  assert.equal(u.$('#resultCount').textContent,'6 profiles');
  assert.equal(d.hidden,false);assert.equal(d.open,true);
  assert.match(u.$('#drinkRegularPriceComparisonScope').textContent,/both.*Voodoo Smash Burger.*Shakey.*Gator Tail.*library cards.*first dish/is);
  assert.deepEqual(allMembers(u),['red-bull','red-bull-watermelon','sugar-free-red-bull']);
  assert.match(d.textContent,/\$6\.50.*equal recorded amount.*3 profiles/is);
  assert.doesNotMatch(d.textContent,/\$4\.60|Iced Tea/);
  const m=d.querySelector('[data-drink-id="red-bull"]');m.closest('details').querySelector('summary').click();m.focus();m.click();
  await until(()=>u.$('#profileLayer').classList.contains('is-open'));assert.equal(u.win.history.state.voodoo.returnOrigin.overviewTable,'["burger","gator"]');
  u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  await until(()=>u.win.document.activeElement.matches('.regular-price-member-open'));
  assert.equal(u.win.document.activeElement.dataset.drinkId,'red-bull');
  await setSecond(u,'fried-chicken');assert.deepEqual(allMembers(u),['bottled-coca-cola','iced-tea','southern-sweet-tea']);
  assert.match(d.textContent,/Lowest \$4\.60.*Iced Tea/is);assert.doesNotMatch(d.textContent,/Red Bull/);
  u.click('[data-action="table-pairing-clear"]');assert.equal(allMembers(u).length,6);
  assert.doesNotMatch(u.$('#drinkRegularPriceComparisonScope').textContent,/both/);
 }finally{u.close();}
});
test('shared comparison does not silently substitute first-dish results when placements are not comparable',async()=>{
 const u=await mount('?dish=steak-eggs&q='+encodeURIComponent('What are the cheapest brunch cocktails?'));
 try{
  assert.equal(u.$(details).hidden,false);
  await setSecond(u,'gravy');
  assert.equal(u.$(details).hidden,true);
  assert.match(u.$('#drinkPriceLookupSummary').textContent,/No comparable shared placement.*library cards.*first dish/i);
  assert.equal(u.$('#resultCount').textContent,'3 profiles');
 }finally{u.close();}
});

test('same-entry reload preserves the exact shared price source and rejects a forged table origin',async()=>{
 let target,initialHistory,initialBackEntry;
 const u=await mount(route);
 try{
  await setSecond(u,'gator');
  const member=u.$(details+' [data-drink-id="red-bull"]');member.closest('details').querySelector('summary').click();member.focus();member.click();
  await until(()=>u.$('#profileLayer').classList.contains('is-open'));
  target=u.win.location.search;initialHistory=structuredClone(u.win.history.state);
  assert.equal(initialHistory.voodoo.returnOrigin.overviewTable,'["burger","gator"]');
  u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  initialBackEntry={route:u.win.location.search,state:structuredClone(u.win.history.state)};
 }finally{u.close();}
 const v=await mount(target,{initialHistory,initialBackEntry});
 try{
  assert.match(v.$('#profilePriceLookup').textContent,/\$6\.50.*Non-Alcoholic/i);
  v.click('.profile-back');await until(()=>!v.$('#profileLayer').classList.contains('is-open'));
  await until(()=>v.win.document.activeElement.matches('.regular-price-member-open'));
  assert.equal(v.win.document.activeElement.dataset.drinkId,'red-bull');
  assert.equal(v.$('#tablePairingSelect').value,'gator');
 }finally{v.close();}
 const bad=structuredClone(initialBackEntry.state);bad.voodoo.returnOrigin.overviewTable='["burger","fried-chicken"]';
 const w=await mount(target,{initialHistory,initialBackEntry:{...initialBackEntry,state:bad}});
 try{
  w.click('.profile-back');await until(()=>!w.$('#profileLayer').classList.contains('is-open'));
  await until(()=>w.win.document.activeElement===w.$('#resultCount'));
  assert.equal(w.$('#tablePairingSelect').value,'gator');
  assert.deepEqual(allMembers(w),['red-bull','red-bull-watermelon','sugar-free-red-bull']);
 }finally{w.close();}
});
