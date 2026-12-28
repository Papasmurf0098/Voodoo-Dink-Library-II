import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import{mount,until,root}from'./app-fixture.mjs';
const q='Which soft drinks are cheapest?',route='?dish=burger&q='+encodeURIComponent(q);
const entry=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries.find(e=>e.id==='red-bull');
async function openShared(u){
 u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').querySelector('[value="gator"]'));
 const s=u.$('#tablePairingSelect');s.value='gator';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));
 const b=u.$('#drinkRegularPriceComparison [data-drink-id="red-bull"]');b.closest('details').querySelector('summary').click();b.focus();b.click();
 await until(()=>u.$('#profileLayer').classList.contains('is-open'));
}
const secondary=u=>u.$('#profileService .service-secondary-pairing');
test('shared-price member opens exact price and both original pairing reasons without leaking private second dish',async()=>{
 const u=await mount(route);
 try{
  await openShared(u);
  assert.match(u.$('#profilePriceLookup').textContent,/\$6\.50.*Non-Alcoholic/i);
  assert.match(u.$('#profileService .service-pairings h3').textContent,/Voodoo Smash Burger/);
  assert.match(u.$('#profileService .service-pairings').textContent,/Recorded suggestion; confirm the reference first/i);
  assert.ok(u.$('#profilePairings [data-pairing-dish="burger"]').textContent.includes(entry.pairings.restaurant.find(p=>p.dishId==='burger').reason));
  assert.ok(secondary(u),'valid shared price member has its exact second dish');
  assert.match(secondary(u).textContent,/Second dish.*Gator Tail/is);
  assert.match(secondary(u).textContent,/Recorded suggestion; confirm the reference first/i);
  assert.ok(u.$('#profilePairings [data-pairing-dish="gator"]').textContent.includes(entry.pairings.restaurant.find(p=>p.dishId==='gator').reason));
  secondary(u).querySelector('[data-profile-pairing="gator"]').click();
  assert.equal(u.win.document.activeElement,u.$('#profilePairings [data-pairing-dish="gator"]'));
  const url=new URL(u.win.location.href);assert.equal(url.searchParams.has('tablePairing'),false);assert.equal(url.searchParams.has('second'),false);
  u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  await until(()=>u.win.document.activeElement.matches('.regular-price-member-open'));
  u.click('.card-open[data-drink-id="red-bull"]');assert.equal(secondary(u),null);
 }finally{u.close();}
});
test('same-entry and only valid shared price origin can revive the secondary pairing',async()=>{
 let target,initialHistory;
 const u=await mount(route);try{await openShared(u);target=u.win.location.search;initialHistory=structuredClone(u.win.history.state);}finally{u.close();}
 for(const [patch,expected] of [[null,true],[{overviewTable:'["burger","fried-chicken"]'},false],[{placement:'forged'},false]]){
  const h=structuredClone(initialHistory);if(patch)Object.assign(h.voodoo.returnOrigin,patch);
  const v=await mount(target,{initialHistory:h});try{assert.equal(Boolean(secondary(v)),expected);}finally{v.close();}
 }
 const v=await mount(target);try{assert.equal(secondary(v),null);}finally{v.close();}
});
