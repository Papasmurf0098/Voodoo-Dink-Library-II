import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const field=ui=>ui.$('#tablePairingSearch');
const select=ui=>ui.$('#tablePairingSelect');
const options=ui=>[...select(ui).options].map(o=>o.value);
const query=(ui,value,composing=false)=>{const f=field(ui);assert.ok(f);f.value=value;f.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true,isComposing:composing}));};
const choose=(ui,id)=>{select(ui).value=id;select(ui).dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const shared=ui=>[...ui.win.document.querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId);
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>select(ui).options.length>1);};
test('second dish search narrows the exact menu options without changing drink filters or choosing a dish',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special&family=Water');try{
  await open(ui);assert.equal(options(ui).length,67);assert.equal(select(ui).value,'');
  const url=ui.win.location.href,prior=ui.$('#resultCount').textContent;
  query(ui,'red beans');assert.deepEqual(options(ui),['','red-beans-rice','redfish']);
  assert.match(ui.$('#tablePairingSearchCount').textContent,/2 matching dishes/);
  assert.match(select(ui).querySelector('optgroup').label,/soup.*salad.*side/i);
  assert.match(select(ui).querySelectorAll('optgroup')[1].label,/Other recorded dishes/);
  assert.equal(select(ui).value,'');assert.equal(ui.win.location.href,url);
  assert.equal(ui.$('#resultCount').textContent,prior);
  choose(ui,'red-beans-rice');assert.deepEqual(shared(ui),['san-pellegrino']);
  assert.equal(ui.win.location.href,url);assert.equal(field(ui).value,'red beans');
 }finally{ui.close();}
});
test('search with no matches retains the exact selected dish and shared result, and clear restores choices',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await open(ui);choose(ui,'oysters-rockefeller');const url=ui.win.location.href;
  query(ui,'synthetic no match');assert.deepEqual(options(ui),['','oysters-rockefeller']);
  assert.equal(select(ui).value,'oysters-rockefeller');assert.match(select(ui).querySelector('optgroup').label,/Current choice/);
  assert.match(ui.$('#tablePairingSearchCount').textContent,/0 matching dishes.*current choice retained/i);
  assert.deepEqual(shared(ui),['santa-margherita']);assert.equal(ui.win.location.href,url);
  ui.click('[data-action="table-pairing-search-clear"]');assert.equal(field(ui).value,'');
  assert.equal(options(ui).length,67);assert.equal(select(ui).value,'oysters-rockefeller');assert.equal(ui.win.document.activeElement,field(ui));
 }finally{ui.close();}
});
test('second dish search remains private in current history and resets when primary changes',async()=>{
 let ui=await mount('?dish=raw-oysters&family=Wine');let snapshot;
 try{
  await open(ui);query(ui,'Rockefeller');choose(ui,'oysters-rockefeller');const url=ui.win.location.href;
  assert.equal(new URL(url).searchParams.has('tablePairingSearch'),false);
  ui.click('.table-pairing-open[data-drink-id="santa-margherita"]');ui.click('.profile-back');
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(field(ui).value,'Rockefeller');assert.equal(select(ui).value,'oysters-rockefeller');snapshot=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 ui=await mount('?dish=raw-oysters&family=Wine',{initialHistory:snapshot});try{
  assert.equal(field(ui).value,'Rockefeller');assert.equal(select(ui).value,'oysters-rockefeller');
  const primary=ui.$('#dishSelect');primary.value='redfish';primary.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  await open(ui);assert.equal(field(ui).value,'');assert.equal(select(ui).value,'');assert.equal(options(ui).length,67);
 }finally{ui.close();}
});
test('composition and main drink debounce do not advertise stale secondary matches',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await open(ui);query(ui,'Rockefeller',true);assert.equal(options(ui).length,67);
  field(ui).dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true}));assert.ok(options(ui).includes('oysters-rockefeller'));assert.ok(options(ui).length<67);
  const main=ui.$('#searchInput');main.value='Kim Crawford';main.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(field(ui).disabled,true);assert.equal(ui.$('#tablePairingSearchCount').hidden,true);
  await until(()=>field(ui).disabled===false);assert.equal(field(ui).value,'Rockefeller');assert.match(ui.$('#tablePairingSearchCount').textContent,/matching dish/);
 }finally{ui.close();}
});
