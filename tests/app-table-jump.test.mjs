import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const shortcut='[data-action="table-pairing-jump"]';
const select=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const search=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const visible=ui=>Boolean(ui.$(shortcut)&&!ui.$(shortcut).hidden);
const ids=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults [data-drink-id]')].map(n=>n.dataset.drinkId);
test('reviewed primary exposes quick entry but any dish or unreviewed primary does not',async()=>{
 const ui=await mount('');
 try{
  assert.equal(visible(ui),false);
  select(ui,'#dishSelect','roast-chicken');assert.equal(visible(ui),true);
  assert.ok(ui.$(shortcut).compareDocumentPosition(ui.$('#dishLookup')) & ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.equal(ui.$(shortcut).getAttribute('aria-controls'),'tablePairing');
  select(ui,'#dishSelect','braised-green-beans');assert.equal(visible(ui),false);
  select(ui,'#dishSelect','');assert.equal(visible(ui),false);
 }finally{ui.close();}
});
test('quick entry opens the existing disclosure and focuses second-dish search with no filter or history URL change',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  const href=ui.win.location.href,store=JSON.stringify(ui.win.localStorage);
  assert.equal(visible(ui),true);ui.click(shortcut);
  await until(()=>ui.$('#tablePairingSelect').options.length>1);
  assert.equal(ui.$('#tablePairing').open,true);
  assert.equal(ui.$(shortcut).getAttribute('aria-expanded'),'true');
  assert.equal(ui.win.document.activeElement,ui.$('#tablePairingSearch'));
  assert.equal(ui.win.location.href,href);assert.equal(JSON.stringify(ui.win.localStorage),store);
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');
 }finally{ui.close();}
});
test('quick entry revisits the exact pair and secondary search, including after closing and reloading',async()=>{
 let ui=await mount('?dish=raw-oysters&family=Wine');let initialHistory;
 try{
  assert.equal(visible(ui),true);ui.click(shortcut);await until(()=>ui.$('#tablePairingSelect').options.length>1);
  select(ui,'#tablePairingSelect','oysters-rockefeller');search(ui,'#tablePairingSearch','rockefeller');
  assert.deepEqual(ids(ui),['santa-margherita']);
  ui.click('#tablePairing summary');await until(()=>ui.$(shortcut).getAttribute('aria-expanded')==='false');
  ui.click(shortcut);await until(()=>ids(ui).length===1);
  assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');assert.equal(ui.$('#tablePairingSearch').value,'rockefeller');
  assert.equal(ui.win.document.activeElement,ui.$('#tablePairingSearch'));
  initialHistory=ui.win.history.state;
 }finally{ui.close();}
 ui=await mount('?dish=raw-oysters&family=Wine',{initialHistory});
 try{assert.equal(ui.$(shortcut).getAttribute('aria-expanded'),'true');assert.equal(ui.$('#tablePairingSearch').value,'rockefeller');assert.deepEqual(ids(ui),['santa-margherita']);}
 finally{ui.close();}
});
test('quick entry cannot expose stale options while main search is pending and stays hidden during study',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  assert.equal(visible(ui),true);
  search(ui,'#searchInput','NoSuchDrink');
  assert.equal(ui.$(shortcut).disabled,true);
  ui.$(shortcut).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));
  assert.equal(ui.$('#tablePairing').open,false);
  await until(()=>ui.$('#resultCount').textContent==='0 profiles');
  assert.equal(ui.$(shortcut).disabled,false);
  search(ui,'#searchInput','');await until(()=>ui.$('#resultCount').textContent==='3 profiles');
  ui.click('[data-action="study-start-pairing"]');assert.equal(visible(ui),false);
  ui.click('[data-action="study-exit"]');assert.equal(visible(ui),true);
 }finally{ui.close();}
});
test('quick entry waits for optional food and only exposes the current primary',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve;});
 const ui=await mount('?dish=raw-oysters&family=Wine',{fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(visible(ui),false);
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
  await until(()=>!ui.$('#tablePairing').hidden);assert.equal(visible(ui),true);
  ui.click(shortcut);await until(()=>ui.$('#tablePairingSelect').options.length>1);
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  assert.equal(ui.$('#tablePairingSelect').value,'');
 }finally{ui.close();}
});
test('jump destination names the current first dish and updates its accessible context after swap',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  ui.click(shortcut);await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const field=ui.$('#tablePairingSearch'),primary=ui.$('#tablePairingPrimary');
  assert.ok(primary,'visible first-dish context');
  assert.match(primary.textContent,/Raw Oysters/);
  assert.ok(field.getAttribute('aria-describedby').split(/\s+/).includes(primary.id));
  select(ui,'#tablePairingSelect','oysters-rockefeller');
  ui.click('[data-action="table-pairing-swap"]');
  assert.equal(ui.$('#dishSelect').value,'oysters-rockefeller');
  assert.match(primary.textContent,/Oysters Rockefeller/);assert.doesNotMatch(primary.textContent,/Raw Oysters/);
  ui.click(shortcut);assert.equal(ui.win.document.activeElement,field);
  assert.equal(ui.$('#tablePairingSelect').value,'raw-oysters');
 }finally{ui.close();}
});
