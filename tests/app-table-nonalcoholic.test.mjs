import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {strengthScope} from '../js/catalog.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const dishes=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes.filter(x=>x.status==='listed');
const has=(e,id)=>e.pairings.restaurant.some(p=>p.dishId===id);
const eligible=(a,b)=>entries.filter(e=>!e.duplicateOf&&e.menu.status==='listed'&&strengthScope(e.strength)==='menu-nonalcoholic'&&has(e,a)&&has(e,b)).map(e=>e.id);
const action='[data-action="table-pairing-menu-nonalcoholic"]';
const group='#tablePairingNonalcoholic';
const select=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const input=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const ids=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults [data-drink-id]')].map(n=>n.dataset.drinkId);
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);};
test('in-table nonalcoholic action narrows exact 93 shared profiles to one and Back restores the scoped table',async()=>{
 const ui=await mount('?dish=roast-chicken');
 try{
  assert.equal(ui.$(group).hidden,true);await open(ui);input(ui,'#tablePairingSearch','cornbread');select(ui,'#tablePairingSelect','cornbread');
  assert.match(ui.$('#tablePairingCount').textContent,/93 reviewed profiles for both dishes/);
  assert.deepEqual(eligible('roast-chicken','cornbread'),['blackberry-lemonade']);
  const b=ui.$(action);assert.equal(ui.$(group).hidden,false);assert.equal(b.textContent,'Non-alcoholic (1)');
  assert.equal(b.getAttribute('aria-label'),'Non-alcoholic (1) · shared options');
  const scope=ui.win.document.getElementById(b.getAttribute('aria-describedby'));assert.equal(scope.textContent,'Both dishes · menu-listed · clears other drink filters');assert.ok(ui.$(group).contains(scope));
  const prior=ui.win.location.href,stored=JSON.stringify(ui.win.localStorage);
  ui.click(action);assert.deepEqual(ids(ui),['blackberry-lemonade']);assert.match(ui.$('#tablePairingCount').textContent,/1 reviewed profile for both dishes/);
  assert.equal(ui.$('#dishSelect').value,'roast-chicken');assert.equal(ui.$('#tablePairingSelect').value,'cornbread');assert.equal(ui.$('#tablePairingSearch').value,'cornbread');assert.equal(ui.$('#tablePairing').open,true);
  assert.equal(ui.$('#strengthScopeSelect').value,'menu-nonalcoholic');assert.equal(new URL(ui.win.location.href).searchParams.get('menu'),'listed');
  assert.equal(ui.win.document.activeElement,ui.$('#tablePairingResults .table-pairing-open'));assert.equal(ui.$(group).hidden,true);
  const card=ui.$('#tablePairingResults article'),entry=entries.find(e=>e.id==='blackberry-lemonade');
  for(const id of ['roast-chicken','cornbread'])assert.ok(card.textContent.includes(entry.pairings.restaurant.find(p=>p.dishId===id).reason));
  assert.equal(JSON.stringify(ui.win.localStorage),stored);
  ui.win.history.back();await until(()=>ui.win.location.href===prior&&/93 reviewed profiles/.test(ui.$('#tablePairingCount').textContent));
  assert.equal(ui.$('#tablePairingSelect').value,'cornbread');assert.equal(ui.$('#tablePairingSearch').value,'cornbread');assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$(group).hidden,false);
 }finally{ui.close();}
});
test('shared nonalcoholic action is not advertised for missing overlap, already-exact result or pending query',async()=>{
 const ui=await mount('?dish=redfish&family=Wine');
 try{
  await open(ui);select(ui,'#tablePairingSelect','salmon');assert.equal(ui.$(group).hidden,false);
  const b=ui.$(action),url=ui.win.location.href;input(ui,'#searchInput','Kim Crawford');assert.equal(ui.$(group).hidden,true);b.click();assert.equal(ui.$('#strengthScopeSelect').value,'');assert.equal(ui.win.location.href,url);
  await until(()=>ui.$(group).hidden===false);assert.equal(ui.$('#searchInput').value,'Kim Crawford');const before=ui.win.location.href;
  ui.click(action);assert.deepEqual(ids(ui),['vicki-vallencourt']);assert.equal(ui.$(group).hidden,true);
  ui.win.history.back();await until(()=>ui.win.location.href===before);assert.equal(ui.$('#searchInput').value,'Kim Crawford');
  const gap=dishes.find(d=>d.id!=='redfish'&&eligible('redfish',d.id).length===0&&entries.some(e=>!e.duplicateOf&&e.menu.status==='listed'&&strengthScope(e.strength)==='menu-nonalcoholic'&&has(e,d.id)));
  assert.ok(gap);select(ui,'#tablePairingSelect',gap.id);assert.equal(ui.$(group).hidden,true);b.click();assert.equal(ui.$('#tablePairingSelect').value,gap.id);assert.equal(ui.$('#strengthScopeSelect').value,'');
  ui.click('#tablePairing summary');assert.equal(ui.$(group).hidden,true);
 }finally{ui.close();}
});
test('in-panel action remains a scalable wrapping touch target',()=>{
 const css=readFileSync(new URL('styles.css',root),'utf8');
 assert.match(css,/\.table-pairing \.table-nonalcoholic-action\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*font-size:\s*\.875rem[^}]*white-space:\s*normal[^}]*overflow-wrap:\s*anywhere/);
});
test('shared nonalcoholic choice survives reload and swap using the same private ordered table context',async()=>{
 let ui=await mount('?dish=gator');let url,snapshot;
 try{
  await open(ui);select(ui,'#tablePairingSelect','burger');assert.equal(ui.$(action).textContent,'Non-alcoholic (3)');
  const expected=eligible('gator','burger').sort();assert.equal(expected.length,3);
  ui.click(action);assert.deepEqual(ids(ui).sort(),expected);assert.equal(ui.$(group).hidden,true);
  ui.click('[data-action="table-pairing-swap"]');assert.equal(ui.$('#dishSelect').value,'burger');assert.equal(ui.$('#tablePairingSelect').value,'gator');assert.deepEqual(ids(ui).sort(),expected);assert.equal(ui.$(group).hidden,true);
  url=ui.win.location.search;snapshot=ui.win.history.state;
 }finally{ui.close();}
 ui=await mount(url,{initialHistory:snapshot});try{
  assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$('#dishSelect').value,'burger');assert.equal(ui.$('#tablePairingSelect').value,'gator');
  assert.deepEqual(ids(ui).sort(),eligible('gator','burger').sort());assert.equal(ui.$(group).hidden,true);
 }finally{ui.close();}
});
test('unavailable optional food cannot expose a stale shared nonalcoholic action',async()=>{
 let finishFood;const delayed=new Promise(resolve=>{finishFood=resolve;});
 const initialHistory={voodoo:{tablePairing:{primary:'redfish',second:'salmon',open:true,visible:6}}};
 const ui=await mount('?dish=redfish&family=Wine',{initialHistory,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$('#tablePairing').hidden,true);assert.equal(ui.$(group).hidden,true);
  ui.$(action).click();assert.equal(ui.$('#strengthScopeSelect').value,'');
  finishFood(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$('#tablePairing').hidden&&!ui.$(group).hidden);
  assert.equal(ui.$('#tablePairingSelect').value,'salmon');ui.click(action);assert.deepEqual(ids(ui),['vicki-vallencourt']);
 }finally{ui.close();}
});
