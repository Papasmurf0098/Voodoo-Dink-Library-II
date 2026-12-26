import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const pairs=id=>entries.find(x=>x.id===id).pairings.restaurant.map(p=>p.name);
const list=(ui,side)=>ui.$(`#comparePairingRow [data-compare-pair-list="${side}"]`);
function compare(ui,query,id){ui.$('#profileCompare').open=true;const input=ui.$('#compareSearch');input.value=query;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.click(`[data-compare-id="${id}"]`);}
function pick(ui,id){const s=ui.$('#compareDishSelect');s.value=id;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
test('comparison compresses only long unselected pairing lists while retaining every exact recorded name',async()=>{
 const ui=await mount('?drink=san-pellegrino');try{
  compare(ui,'Abita Root Beer','abita-root-beer');const p=pairs('san-pellegrino'),d=list(ui,'left');assert.ok(d);assert.equal(d.open,false);
  assert.match(d.querySelector('summary').textContent,new RegExp('36'));const parent=d.parentElement;assert.ok(parent.textContent.includes(p.slice(0,3).join(' · ')));assert.deepEqual([...d.querySelectorAll('li')].map(n=>n.textContent),p);
  assert.equal(list(ui,'right'),null);assert.ok(ui.$('#comparePairingRow .compare-columns').children[1].textContent.includes(pairs('abita-root-beer').join(' · ')));
  const route=ui.win.location.href,store=JSON.stringify(ui.win.localStorage);pick(ui,'steak-eggs');assert.equal(list(ui,'left'),null);assert.match(ui.$('#comparePairingRow').textContent,/No reviewed suggestion for this dish/);assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),store);
  pick(ui,'library');assert.equal(list(ui,'left').open,false);
 }finally{ui.close();}
});
test('comparison shows the exact special service in options and selected row, not ordinary dishes',async()=>{
 const ui=await mount('?drink=san-pellegrino');try{
  compare(ui,'Abita Root Beer','abita-root-beer');const select=ui.$('#compareDishSelect');const option=id=>[...select.options].find(o=>o.value===id).textContent;
  assert.match(option('steak-eggs'),/Brunch/);assert.match(option('thursday-prime-rib'),/Thursday special \(Dine-in only\)/);assert.equal(option('raw-oysters'),'Raw Oysters');
  pick(ui,'thursday-prime-rib');let label=ui.$('#comparePairingRow [data-compare-pairing-service]');assert.match(label.textContent,/Recorded menu: Thursday special \(Dine-in only\) · checked 2026-12-25\. Confirm current service\./);
  assert.match(ui.$('#comparePairingRow').textContent,/house-smoked beef/i);pick(ui,'raw-oysters');assert.equal(ui.$('#comparePairingRow [data-compare-pairing-service]'),null);
 }finally{ui.close();}
});
test('long comparison pairing disclosure survives a profile inspection and Back but not a different drink',async()=>{
 const ui=await mount('?drink=san-pellegrino');try{
  compare(ui,'Abita Root Beer','abita-root-beer');const d=list(ui,'left');assert.ok(d);const s=d.querySelector('summary');s.focus();d.open=true;d.dispatchEvent(new ui.win.Event('toggle'));assert.equal(ui.win.history.state.voodoo.comparePairingLeftOpen,true);
  ui.click('[data-action="compare-open-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Abita Root Beer');ui.win.history.back();await until(()=>ui.$('#profileTitle').textContent.includes('S.Pellegrino')&&list(ui,'left'));assert.equal(list(ui,'left').open,true);
  compare(ui,'Woodford Reserve Rye','woodford-reserve-rye');assert.equal(list(ui,'left').open,false);
 }finally{ui.close();}
});
test('food recovery preserves open exact list and focus while adding service labels only after the successful source load',async()=>{
 let offline=true;const ui=await mount('?drink=san-pellegrino',{fetch:async path=>path.endsWith('food.json')&&offline?new Response('offline',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});try{
  compare(ui,'Abita Root Beer','abita-root-beer');const d=list(ui,'left');assert.ok(d);d.open=true;const summary=d.querySelector('summary');assert.equal(ui.$('#compareDishSelect').disabled,true);assert.equal(ui.$('#comparePairingRow [data-compare-pairing-service]'),null);
  offline=false;ui.click('[data-action="retry-food"]');summary.focus();await until(()=>!ui.$('#compareDishSelect').disabled);assert.equal(list(ui,'left').open,true);assert.equal(ui.win.document.activeElement,list(ui,'left').querySelector('summary'));assert.match([...ui.$('#compareDishSelect').options].find(o=>o.value==='steak-eggs').textContent,/Brunch/);
 }finally{ui.close();}
});
test('two long rosters have independent bounded disclosure state and reload restores exact summary focus',async()=>{
 const ui=await mount('?drink=san-pellegrino');let saved,route;try{
  compare(ui,'Acqua Panna','aqua-panna');const a=list(ui,'left'),b=list(ui,'right');assert.equal(a.open,false);assert.equal(b.open,false);assert.deepEqual([...b.querySelectorAll('li')].map(n=>n.textContent),pairs('aqua-panna'));
  b.querySelector('summary').focus();b.open=true;b.dispatchEvent(new ui.win.Event('toggle'));assert.equal(a.open,false);saved=JSON.parse(JSON.stringify(ui.win.history.state));route=ui.win.location.search;assert.equal(saved.voodoo.comparePairingLeftOpen,false);assert.equal(saved.voodoo.comparePairingRightOpen,true);
 }finally{ui.close();}
 const again=await mount(route,{initialHistory:saved});try{await until(()=>again.win.document.activeElement===list(again,'right')?.querySelector('summary'));assert.equal(list(again,'left').open,false);assert.equal(list(again,'right').open,true);}finally{again.close();}
});
test('optional menu repair restores exact comparison pairing heading focus when the selected dish becomes available',async()=>{
 let offline=true;const ui=await mount('?drink=san-pellegrino&dish=steak-eggs',{fetch:async path=>path.endsWith('food.json')&&offline?new Response('offline',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});try{
  compare(ui,'Abita Root Beer','abita-root-beer');ui.click('[data-action="compare-jump-pairings"]');assert.equal(ui.win.document.activeElement,ui.$('#comparePairingRow h4'));assert.match(ui.$('#comparePairingRow h4').textContent,/Food pairing suggestions/);
  offline=false;ui.click('[data-action="retry-food"]');ui.$('#comparePairingRow h4').focus();await until(()=>!ui.$('#compareDishSelect').disabled);assert.equal(ui.win.document.activeElement,ui.$('#comparePairingRow h4'));assert.match(ui.$('#comparePairingRow h4').textContent,/Wood-Fired Steak/);assert.match(ui.$('#comparePairingRow [data-compare-pairing-service]').textContent,/Brunch/);
 }finally{ui.close();}
});
