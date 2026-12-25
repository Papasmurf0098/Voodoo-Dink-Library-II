import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,pause,root} from './app-fixture.mjs';
const source=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const ids=ui=>[...ui.win.document.querySelectorAll('#tablePairingResults [data-drink-id]')].map(n=>n.dataset.drinkId);
const select=(ui,selector,value)=>{const node=ui.$(selector);assert.ok(node,selector);node.value=value;node.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const changeSearch=(ui,query)=>{const input=ui.$('#searchInput');input.value=query;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);};
const choose=(ui,id)=>select(ui,'#tablePairingSelect',id);
const option=(ui,id)=>[...ui.$('#tablePairingSelect').options].find(n=>n.value===id);
test('optional table pairing intersects two exact dish relationships, without altering ordinary collection',async()=>{
 const ui=await mount('?family=Wine&dish=thursday-prime-rib&q=Cabernet');
 try{
  assert.ok(ui.$('#tablePairing'),'selected dish exposes optional table pairing');assert.equal(ui.$('#tablePairing').open,false);
  await open(ui);assert.ok(!option(ui,'thursday-prime-rib'));assert.ok(!option(ui,'mac'));assert.match(option(ui,'ribeye').textContent,/\(5\)$/);
  const href=ui.win.location.href,stored=JSON.stringify(ui.win.localStorage);const ordinary=[...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId);
  choose(ui,'ribeye');assert.deepEqual(ids(ui).sort(),['caymus','darioush','martin-ray','mise-en-place','silver-oak']);
  assert.match(ui.$('#tablePairingCount').textContent,/5 reviewed profiles for both dishes/);
  assert.equal(ui.win.location.href,href);assert.equal(JSON.stringify(ui.win.localStorage),stored);assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId),ordinary);
  assert.equal(ui.$('#resultCount').textContent,'5 profiles');
  for(const row of ui.win.document.querySelectorAll('#tablePairingResults article')){
   const entry=source.find(d=>d.id===row.querySelector('[data-drink-id]').dataset.drinkId);
   for(const id of ['thursday-prime-rib','ribeye'])assert.ok(row.textContent.includes(entry.pairings.restaurant.find(p=>p.dishId===id).reason));
   assert.match(row.textContent,/Editorial suggestion/);
  }
 }finally{ui.close();}
});
test('table pairing distinguishes two known dishes with no overlap from a dish without reviewed suggestions',async()=>{
 const ui=await mount('?dish=burger');
 try{
  assert.ok(ui.$('#tablePairing'));await open(ui);choose(ui,'gumbo');assert.equal(ids(ui).length,0);assert.match(ui.$('#tablePairingCount').textContent,/No shared reviewed pairings/);assert.match(ui.$('#tablePairingCount').textContent,/not.*impossible|not.*unsuitable/i);
  choose(ui,'tasso-ham-mac-cheese');assert.match(ui.$('#tablePairingCount').textContent,/has no reviewed drink suggestions/);
  choose(ui,'');assert.match(ui.$('#tablePairingCount').textContent,/Choose a second dish/);assert.equal(ui.$('#dishSelect').value,'burger');assert.equal(ui.$('#resultCount').textContent,'20 profiles');
  select(ui,'#dishSelect','');assert.equal(ui.$('#tablePairing').hidden,true);assert.equal(ui.$('#tablePairing').open,false);
 }finally{ui.close();}
});
test('table pairing respects changing filters and rejects a stale result during debounce',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{
  assert.ok(ui.$('#tablePairing'));await open(ui);choose(ui,'oysters-rockefeller');assert.deepEqual(ids(ui),['santa-margherita']);
  const stale=ui.$('#tablePairingResults [data-drink-id]');changeSearch(ui,'NoSuchDrink');assert.equal(ui.$('#tablePairingResults').hidden,true);stale.click();
  await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');assert.equal(ids(ui).length,0);
  assert.match(ui.$('#tablePairingCount').textContent,/No shared reviewed pairings in this selection/);assert.match(ui.$('#tablePairingCount').textContent,/1 in the full library/);
  changeSearch(ui,'');await until(()=>ids(ui).length===1);assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');
 }finally{ui.close();}
});
test('table pairing profile inspection and same-entry reload restore exact choice without sharing it',async()=>{
 let ui=await mount('?dish=raw-oysters&family=Wine');let snapshot;
 try{
  assert.ok(ui.$('#tablePairing'));await open(ui);choose(ui,'oysters-rockefeller');const control=ui.$('#tablePairingResults [data-drink-id]');control.focus();control.click();
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.equal(new URL(ui.win.location.href).searchParams.get('drink'),'santa-margherita');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$('#tablePairingResults [data-drink-id]'));
  assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');
  assert.equal(new URL(ui.win.location.href).searchParams.has('tablePairing'),false);snapshot=ui.win.history.state;
 }finally{ui.close();}
 ui=await mount('?dish=raw-oysters&family=Wine',{initialHistory:snapshot});try{assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');assert.deepEqual(ids(ui),['santa-margherita']);}finally{ui.close();}
});
test('large intersection is bounded, progressively browsable and resets on a different primary dish',async()=>{
 const ui=await mount('?dish=roast-chicken');
 try{
  assert.ok(ui.$('#tablePairing'));await open(ui);assert.match(option(ui,'cornbread').textContent,/\(92\)$/);choose(ui,'cornbread');assert.equal(ids(ui).length,6);assert.match(ui.$('#tablePairingCount').textContent,/92 reviewed profiles for both dishes/);
  const first=ids(ui);ui.click('[data-action="table-pairing-more"]');assert.equal(ids(ui).length,12);assert.deepEqual(ids(ui).slice(0,6),first);assert.equal(new Set(ids(ui)).size,12);
  select(ui,'#dishSelect','raw-oysters');assert.equal(ui.$('#tablePairing').open,false);await open(ui);assert.equal(ui.$('#tablePairingSelect').value,'');assert.equal(ids(ui).length,0);
 }finally{ui.close();}
});

test('a collapsed table disclosure leaves the existing pairing finder and option work untouched',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{assert.equal(ui.$('#tablePairing').open,false);assert.equal(ui.$('#tablePairingSelect').options.length,1);assert.equal(ids(ui).length,0);assert.equal(ui.$('#resultCount').textContent,'3 profiles');}finally{ui.close();}
});
test('single-tap clear affects only the secondary selection and restores focus',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{await open(ui);await until(()=>Boolean(option(ui,'oysters-rockefeller')));choose(ui,'oysters-rockefeller');const url=ui.win.location.href;const clear=ui.$('[data-action="table-pairing-clear"]');assert.ok(clear);assert.equal(clear.hidden,false);ui.click('[data-action="table-pairing-clear"]');assert.equal(ui.$('#tablePairingSelect').value,'');assert.equal(ids(ui).length,0);assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.win.location.href,url);assert.equal(ui.win.document.activeElement,ui.$('#tablePairingSelect'));assert.equal(clear.hidden,true);}finally{ui.close();}
});
test('practice hides the secondary panel and returning never alters the chosen pair',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');
 try{await open(ui);await until(()=>Boolean(option(ui,'oysters-rockefeller')));choose(ui,'oysters-rockefeller');ui.click('[data-action="study-start-pairing"]');assert.equal(ui.$('#tablePairing').hidden,true);
  ui.win.dispatchEvent(new ui.win.Event('storage')); // collection may re-render during a round
  ui.click('[data-action="study-exit"]');assert.equal(ui.$('#tablePairing').hidden,false);assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');assert.deepEqual(ids(ui),['santa-margherita']);
 }finally{ui.close();}
});
test('table selection rejects invalid historical checkpoint and cannot leak to a different dish',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine',{initialHistory:{voodoo:{tablePairing:{primary:'raw-oysters',second:'fried-oysters',open:true,visible:5000000}}}});
 try{assert.equal(ui.$('#tablePairing').open,true);assert.equal(ui.$('#tablePairingSelect').value,'');assert.equal(ids(ui).length,0);select(ui,'#dishSelect','oysters-rockefeller');assert.equal(ui.$('#tablePairing').open,false);assert.equal(ui.$('#tablePairingSelect').value,'');}finally{ui.close();}
});

test('an unpaired primary stays with the existing evidence-gap message and no redundant disclosure',async()=>{
 const ui=await mount('?dish=tasso-ham-mac-cheese');
 try{assert.equal(ui.$('#tablePairing').hidden,true);assert.match(ui.$('.empty-state').textContent,/No reviewed pairings/);}finally{ui.close();}
});
test('a restored second dish waits for the optional menu without exposing stale controls',async()=>{
 let finishFood;const delayed=new Promise(resolve=>{finishFood=resolve;});
 const initialHistory={voodoo:{tablePairing:{primary:'raw-oysters',second:'oysters-rockefeller',open:true,visible:6}}};
 const ui=await mount('?dish=raw-oysters&family=Wine',{initialHistory,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$('#tablePairing').hidden,true);assert.equal(ids(ui).length,0);finishFood(new Response(readFileSync(new URL('data/food.json',root),'utf8')));await until(()=>!ui.$('#tablePairing').hidden&&ids(ui).length===1);assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');assert.deepEqual(ids(ui),['santa-margherita']);}finally{ui.close();}
});
