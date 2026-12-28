import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{mount,until,root}from'./app-fixture.mjs';
const route='?dish=burger&q='+encodeURIComponent('Which soft drinks are cheapest?'),key='table:burger|gator',scope='[data-action="compare-dish-scope"]',row='#comparePairingRow';
async function makeCheckpoint(){
 const u=await mount(route);let source,saved,base;
 try{
  u.click('#tablePairingJump');await until(()=>u.$('#tablePairingSelect').querySelector('[value="gator"]'));
  const s=u.$('#tablePairingSelect');s.value='gator';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  const b=u.$('#drinkRegularPriceComparison [data-drink-id="red-bull"]');b.closest('details').querySelector('summary').click();b.click();
  u.click('#profileCompare > summary');assert.match(u.$(scope).textContent,/Both dish matches/);u.click(scope);
  const search=u.$('#compareSearch');search.value='Red Bull Sugarfree';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  u.click('[data-compare-id="sugar-free-red-bull"]');assert.equal(u.$('#compareDishSelect').value,key);
  assert.ok(u.$(row+' [data-compare-table-dish="gator"]'));u.win.dispatchEvent(new u.win.Event('pagehide'));source=u.win.location.search;saved=structuredClone(u.win.history.state);
  u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));base=structuredClone(u.win.history.state);
  return {source,saved,base};
 }finally{u.close();}
}
test('shared price-member comparison waits for exact optional menu recovery before restoring both dish selection',async()=>{
 const {source,saved,base}=await makeCheckpoint();let offline=true;
 const u=await mount(source,{configureSessionStorage(win){win.history.replaceState(base,'',route);win.history.pushState(saved,'',source);},fetch:async p=>p.endsWith('food.json')&&offline?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{
  assert.equal(u.$('#profileService .service-secondary-pairing'),null);
  assert.equal(u.$('#compareDishSelect').disabled,true);
  assert.equal(u.$(row+' [data-compare-table-dish]'),null);
  assert.equal(u.$('#compareResults').querySelectorAll('[data-compare-id]').length,0);
  assert.match(u.$('#compareStatus').textContent,/both.*food menu/i);
  offline=false;u.$('[data-action="retry-food"]').click();
  await until(()=>!u.$('#compareDishSelect').disabled&&u.$('#compareDishSelect').value===key&&u.$(row+' [data-compare-table-dish="gator"]'));
  assert.ok(u.$('#profileService .service-secondary-pairing'));
  assert.equal(u.$(scope).getAttribute('aria-pressed'),'true');
  assert.equal(u.win.location.search,source);
  u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open')&&u.win.document.activeElement.matches('.regular-price-member-open'));
  assert.equal(u.win.document.activeElement.dataset.drinkId,'red-bull');
 }finally{u.close();}
});

test('forged pending placement cannot revive a private shared comparison after food recovery',async()=>{
 const {source,saved,base}=await makeCheckpoint();saved.voodoo.returnOrigin.placement='forged placement';
 let offline=true;
 const u=await mount(source,{configureSessionStorage(win){win.history.replaceState(base,'',route);win.history.pushState(saved,'',source);},fetch:async p=>p.endsWith('food.json')&&offline?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{
  assert.equal(u.$('#profileService .service-secondary-pairing'),null);
  assert.equal(u.$(row+' [data-compare-table-dish]'),null);
  offline=false;u.$('[data-action="retry-food"]').click();await until(()=>!u.$('#compareDishSelect').disabled);
  assert.equal(u.$('#profileService .service-secondary-pairing'),null);
  assert.equal([...u.$('#compareDishSelect').options].some(o=>o.value===key),false);
  assert.equal(u.$(row+' [data-compare-table-dish]'),null);
 }finally{u.close();}
});
