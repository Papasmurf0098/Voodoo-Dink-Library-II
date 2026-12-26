import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const select=(ui,selector,value)=>{const node=ui.$(selector);assert.ok(node,selector);node.value=value;node.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);};
const choose=(ui,id)=>select(ui,'#tablePairingSelect',id);
const option=(ui,id)=>[...ui.$('#tablePairingSelect').options].find(o=>o.value===id);
const context=ui=>ui.$('#tablePairingMenuContext');
const profileContext=ui=>ui.$('#profileService .service-secondary-pairing .table-pairing-menu-context');
const ids=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults [data-drink-id]')].map(n=>n.dataset.drinkId);
const assertCross=(node)=>{assert.ok(node);assert.match(node.textContent,/Voodoo Brunch Burger.*Brunch/is);assert.match(node.textContent,/Hanger Steak.*Lunch \/ Dinner/is);assert.match(node.textContent,/Different recorded menu service labels.*confirm simultaneous service/is);};
test('different current menu records show exact service labels and retain shared pairing results',async()=>{
 const ui=await mount('?dish=voodoo-brunch-burger');
 try{
  await open(ui);
  assert.match(ui.$('#tablePairingSearchCount').textContent,/66 recorded dishes/);
  assert.match(option(ui,'hanger-steak').textContent,/Hanger Steak.*Lunch \/ Dinner.*\(3\)$/);
  assert.match(option(ui,'bayou-breakfast-slam').textContent,/Bayou Breakfast Slam.*Brunch.*\(1\)$/);
  assert.ok(context(ui).hidden);
  const url=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  choose(ui,'hanger-steak');assert.equal(context(ui).hidden,false);assertCross(context(ui));
  assert.deepEqual(ids(ui).sort(),['mise-en-place','san-pellegrino','spearfish-amber']);
  assert.match(ui.$('#tablePairingCount').textContent,/3 reviewed profiles for both dishes/);
  assert.match(ui.$('#tablePairingSelect').getAttribute('aria-describedby'),/tablePairingMenuContext/);
  assert.equal(ui.win.location.href,url);assert.equal(JSON.stringify(ui.win.localStorage),storage);
  choose(ui,'bayou-breakfast-slam');assert.match(context(ui).textContent,/Both.*Brunch/i);assert.doesNotMatch(context(ui).textContent,/Different recorded menu service labels/i);
  assert.deepEqual(ids(ui),['spearfish-amber']);choose(ui,'');
  assert.ok(context(ui).hidden);assert.doesNotMatch(ui.$('#tablePairingSelect').getAttribute('aria-describedby'),/tablePairingMenuContext/);
 }finally{ui.close();}
});
test('dessert and named special labels remain recorded context, not evidence of incompatible meal service',async()=>{
 const ui=await mount('?dish=thursday-prime-rib');
 try{
  await open(ui);assert.match(option(ui,'chocolate').textContent,/Dessert \(Lunch \/ Dinner\)/);
  assert.match(option(ui,'ribeye').textContent,/Lunch \/ Dinner.*\(5\)$/);
  choose(ui,'ribeye');assert.match(context(ui).textContent,/Thursday special \(Dine-in only\).*Lunch \/ Dinner/is);
  assert.match(context(ui).textContent,/confirm simultaneous service/i);assert.doesNotMatch(context(ui).textContent,/incompatible|not served together|unavailable/i);
  assert.equal(ids(ui).length,5);
 }finally{ui.close();}
});
test('cross-menu context follows legitimate profile inspection and same-entry reload without leaking into ordinary links',async()=>{
 let ui=await mount('?dish=voodoo-brunch-burger');let snapshot,url;
 try{
  await open(ui);choose(ui,'hanger-steak');ui.click('.table-pairing-open[data-drink-id="spearfish-amber"]');assertCross(profileContext(ui));
  snapshot=structuredClone(ui.win.history.state);url=ui.win.location.search;
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$('.table-pairing-open[data-drink-id="spearfish-amber"]'));
  assertCross(context(ui));assert.equal(ui.$('#tablePairingSelect').value,'hanger-steak');
  ui.click('[data-action="table-pairing-swap"]');await until(()=>ui.$('#tablePairingSelect').value==='voodoo-brunch-burger');
  assertCross(context(ui));assert.deepEqual(ids(ui).sort(),['mise-en-place','san-pellegrino','spearfish-amber']);
 }finally{ui.close();}
 ui=await mount(url,{initialHistory:snapshot});try{assertCross(profileContext(ui));}finally{ui.close();}
 ui=await mount(url);try{assert.equal(profileContext(ui),null);}finally{ui.close();}
 const invalid=structuredClone(snapshot);invalid.voodoo.returnOrigin.second='caesar';
 ui=await mount(url,{initialHistory:invalid});try{assert.equal(profileContext(ui),null);}finally{ui.close();}
});
test('special-note search explains why a secondary dish matched without turning the note into ordinary service',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  await open(ui);
  const field=ui.$('#tablePairingSearch');
  field.value='Wednesday';field.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true}));
  assert.match(ui.$('#tablePairingSearchCount').textContent,/3 matching dishes/);
  assert.match(option(ui,'oysters-rockefeller').textContent,/Lunch \/ Dinner.*Matched special note: Wednesday oyster special.*\(1\)/);
  choose(ui,'oysters-rockefeller');assert.deepEqual(ids(ui),['santa-margherita']);
  assert.match(context(ui).textContent,/Both recorded under Lunch \/ Dinner/);
  assert.match(context(ui).textContent,/Search matches recorded special note: Wednesday oyster special.*may not describe its special preparation/is);
  ui.click('.table-pairing-open[data-drink-id="santa-margherita"]');assert.match(profileContext(ui).textContent,/Wednesday oyster special.*may not describe its special preparation/is);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  ui.click('[data-action="table-pairing-search-clear"]');assert.doesNotMatch(context(ui).textContent,/Search matches recorded special note/);
  assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');assert.deepEqual(ids(ui),['santa-margherita']);
 }finally{ui.close();}
});
