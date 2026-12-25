import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);};
const choose=(ui,id)=>{const n=ui.$('#tablePairingSelect');n.value=id;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const shared=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults .table-pairing-open')].map(n=>n.dataset.drinkId);
const recovery=ui=>ui.$('[data-action="table-pairing-browse-all"]');
test('exact counted shared recovery clears drink filters only after explicit action, keeps both dishes and focuses result',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Water');try{
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  await open(ui);choose(ui,'oysters-rockefeller');
  assert.equal(shared(ui).length,0);assert.match(ui.$('#tablePairingCount').textContent,/1 in the full library/);
  assert.ok(recovery(ui));assert.equal(recovery(ui).hidden,false);assert.match(recovery(ui).textContent,/1 shared.*clear drink filters/i);
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Water');
  ui.click('[data-action="table-pairing-browse-all"]');assert.deepEqual(shared(ui),['santa-margherita']);
  assert.equal(ui.$('#resultCount').textContent,'5 profiles');
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');
  assert.equal(ui.$('#tablePairing').open,true);assert.equal(recovery(ui).hidden,true);
  const url=new URL(ui.win.location.href);assert.equal(url.searchParams.has('family'),false);assert.equal(url.searchParams.get('dish'),'raw-oysters');
  assert.equal(url.searchParams.has('tablePairing'),false);
  assert.equal(ui.win.document.activeElement,ui.$('#tablePairingResults .table-pairing-open'));
 }finally{ui.close();}
});
test('shared recovery never offers a nonexistent full overlap or missing reviewed evidence',async()=>{
 const ui=await mount('?dish=burger');try{
  await open(ui);choose(ui,'gumbo');assert.equal(recovery(ui).hidden,true);
  choose(ui,'braised-green-beans');assert.equal(recovery(ui).hidden,true);
  choose(ui,'');assert.equal(recovery(ui).hidden,true);
 }finally{ui.close();}
});
test('pending query and closed panel reject stale shared recovery actions without clearing selection',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Water');try{
  await open(ui);choose(ui,'oysters-rockefeller');
  const button=recovery(ui);assert.ok(button);assert.equal(button.hidden,false);
  const field=ui.$('#searchInput');field.value='water';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(button.hidden,true);button.click();
  await until(()=>ui.$('#tablePairingCount').textContent.includes('full library'));
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Water');
  assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'water');
  ui.click('#tablePairing summary');await until(()=>!ui.$('#tablePairing').open);
  button.click();assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Water');
 }finally{ui.close();}
});
test('explicit recovery from Saved leaves private bookmarks untouched; restored history retains both dishes',async()=>{
 const key='nightcap:v2:favorites',stored=['aqua-panna','verdita'];
 let ui=await mount('?dish=raw-oysters&scope=favorites',{storage:{[key]:stored}}),snap;
 try{
  await open(ui);choose(ui,'oysters-rockefeller');assert.equal(recovery(ui).hidden,false);
  assert.equal(new URL(ui.win.location.href).searchParams.get('scope'),'favorites');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),stored);
  ui.click('[data-action="table-pairing-browse-all"]');assert.deepEqual(shared(ui),['santa-margherita']);
  assert.equal(new URL(ui.win.location.href).searchParams.has('scope'),false);
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),stored);
  snap=ui.win.history.state;
 }finally{ui.close();}
 ui=await mount('?dish=raw-oysters',{initialHistory:snap,storage:{[key]:stored}});
 try{
  assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');
  assert.deepEqual(shared(ui),['santa-margherita']);assert.equal(recovery(ui).hidden,true);
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),stored);
 }finally{ui.close();}
});
