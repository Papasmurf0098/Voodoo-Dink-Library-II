import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const drinks=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const pair=(id,dish)=>drinks.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId===dish);
const secondary=ui=>ui.$('#profileService .service-secondary-pairing');
const choose=async(ui,id)=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const select=ui.$('#tablePairingSelect');select.value=id;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('shared profile shows both exact dish reasons and direct second-dish evidence, then restores the originating control',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await choose(ui,'oysters-rockefeller');ui.click('.table-pairing-open[data-drink-id="santa-margherita"]');
  assert.ok(secondary(ui),'shared inspection needs its own secondary reason');
  assert.match(ui.$('#profileService .service-pairings > h3').textContent,/Selected dish.*Raw Oysters/);
  assert.ok(ui.$('#profileService .service-pairings').textContent.includes(pair('santa-margherita','raw-oysters').reason));
  assert.match(secondary(ui).textContent,/Second dish.*Oysters Rockefeller/is);
  assert.ok(secondary(ui).textContent.includes(pair('santa-margherita','oysters-rockefeller').reason));
  assert.match(secondary(ui).textContent,/Editorial suggestion/);
  const jump=secondary(ui).querySelector('[data-profile-pairing="oysters-rockefeller"]');assert.ok(jump);jump.click();
  const target=ui.$('#profilePairings [data-pairing-dish="oysters-rockefeller"]');
  assert.equal(ui.win.document.activeElement,target);
  assert.match(target.textContent,/Oysters Rockefeller/);
  assert.equal(ui.$('#profilePairings .pairing-grid > :first-child [data-dish]').dataset.dish,'raw-oysters');
  assert.equal(new URL(ui.win.location.href).searchParams.has('tablePairing'),false);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$('.table-pairing-open[data-drink-id="santa-margherita"]'));
  assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');
  ui.click('.card-open[data-drink-id="santa-margherita"]');assert.equal(secondary(ui),null);
 }finally{ui.close();}
});
test('same-entry reload retains second-dish context but public and mismatched history do not',async()=>{
 let ui=await mount('?dish=raw-oysters&family=Wine');let snapshot,url;
 try{
  await choose(ui,'oysters-rockefeller');ui.click('.table-pairing-open[data-drink-id="santa-margherita"]');
  snapshot=structuredClone(ui.win.history.state);url=ui.win.location.search;
  assert.ok(secondary(ui));
 }finally{ui.close();}
 ui=await mount(url,{initialHistory:snapshot});try{assert.ok(secondary(ui));assert.ok(secondary(ui).textContent.includes(pair('santa-margherita','oysters-rockefeller').reason));}finally{ui.close();}
 ui=await mount(url);try{assert.equal(secondary(ui),null);}finally{ui.close();}
 const invalid=structuredClone(snapshot);invalid.voodoo.returnOrigin.second='scalloped-potatoes';
 ui=await mount(url,{initialHistory:invalid});try{assert.equal(secondary(ui),null);}finally{ui.close();}
 const unsupported=structuredClone(snapshot);unsupported.voodoo.returnOrigin.second='scalloped-potatoes';unsupported.voodoo.tablePairing.second='scalloped-potatoes';
 ui=await mount(url,{initialHistory:unsupported});try{assert.equal(secondary(ui),null);}finally{ui.close();}
 const other=structuredClone(snapshot);other.voodoo.returnId='opera-prima';
 ui=await mount(url,{initialHistory:other});try{assert.equal(secondary(ui),null);}finally{ui.close();}
 const nested=structuredClone(snapshot);nested.voodoo.depth=2;nested.voodoo.parentProfileId='opera-prima';
 ui=await mount(url,{initialHistory:nested});try{assert.equal(secondary(ui),null);}finally{ui.close();}
});
test('named lunch combo shared inspection retains ordinary preparation warning and source scope',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  await choose(ui,'red-beans-rice');ui.click('.table-pairing-open[data-drink-id="san-pellegrino"]');
  assert.ok(secondary(ui));assert.match(secondary(ui).textContent,/Red Beans & Rice/);
  assert.match(secondary(ui).textContent,/ordinary.*regular preparation.*special/is);
  assert.ok(secondary(ui).textContent.includes(pair('san-pellegrino','red-beans-rice').reason));
  assert.match(secondary(ui).textContent,/You Pick 2 lunch special/);
 }finally{ui.close();}
});
