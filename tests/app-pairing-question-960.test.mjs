import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='#pairingQuestionJump',back='#pairingQuestionReturn';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('exact pairing question offers counted explicit dish choice and restores original search and previous dish',async()=>{
 const ui=await mount('?family=Wine&dish=gumbo');try{
  const words='What pairs with Raw Oysters?';submit(ui,words);const original=ui.win.location.href;
  assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/3 reviewed pairings.*Raw Oysters.*replace Gumbo/i);assert.equal(ui.$('#dishSelect').value,'gumbo');assert.equal(ui.win.document.activeElement.id,'pairingQuestionJump');
  ui.click(jump);assert.equal(ui.$('#resultCount').textContent,'3 profiles');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#searchInput').value,'');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  assert.equal(ui.$(back).hidden,false);ui.click(back);await until(()=>ui.win.location.href===original);await until(()=>ui.win.document.activeElement.id==='pairingQuestionJump');assert.equal(ui.$('#dishSelect').value,'gumbo');assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
test('pairing question never guesses a product, partial dish, special preparation, allergy, or private query',async()=>{
 for(const route of ['?q=What%20pairs%20with%20oyst','?q=What%20pairs%20with%20Happy%20Hour%20oysters','?q=What%20pairs%20with%20Maker%27s%20Mark','?q=What%20pairs%20with%20Raw%20Oysters%20without%20shellfish','?scope=favorites&q=What%20pairs%20with%20Raw%20Oysters']){
  const ui=await mount(route);try{assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}
 }
});
test('zero reviewed pairings does not widen the active family or invent a match',async()=>{
 const ui=await mount('?family=RTD');try{submit(ui,'Drink pairings for Raw Oysters');assert.match(ui.$(jump).textContent,/0 reviewed pairings.*Raw Oysters/i);ui.click(jump);assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'RTD');}finally{ui.close();}
});
test('pending optional menu offers honest status then shows exact action without stealing typed focus',async()=>{
 const {readFileSync}=await import('node:fs');const {root}=await import('./app-fixture.mjs');let release;
 const pending=new Promise(resolve=>release=resolve);
 const response=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const ui=await mount('?q=What%20pairs%20with%20Raw%20Oysters',{fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$(jump).hidden,true);assert.match(ui.$('#foodProgramQueryStatus').textContent,/loading/i);ui.$('#searchInput').focus();release(response());await until(()=>!ui.$(jump).hidden);assert.equal(ui.win.document.activeElement.id,'searchInput');assert.match(ui.$(jump).textContent,/reviewed pairings.*Raw Oysters/);}finally{release(response());ui.close();}
});
test('tampered prospective count and pending query cannot activate stale named pairing action',async()=>{
 const ui=await mount('?family=Wine&q=What%20pairs%20with%20Raw%20Oysters');try{
  const b=ui.$(jump);assert.equal(b.dataset.count,'3');b.dataset.count='999';ui.click(jump);assert.equal(ui.$('#dishSelect').value,'');assert.equal(ui.$('#searchInput').value,'What pairs with Raw Oysters');const f=ui.$('#searchInput');f.value='Cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(b.hidden,true);b.click();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Cabernet');assert.equal(ui.$('#dishSelect').value,'');
 }finally{ui.close();}
 const shared=await mount('?family=Wine&dish=raw-oysters');try{assert.equal(shared.$(back).hidden,true);}finally{shared.close();}
});
test('same-tab pairing return marker stays inactive until pending food data validates the exact target and origin',async()=>{
 const {readFileSync}=await import('node:fs');const {root}=await import('./app-fixture.mjs');let snapshot,route;
 const ui=await mount('?family=Wine&dish=gumbo');try{submit(ui,'What pairs with Raw Oysters?');ui.click(jump);snapshot=structuredClone(ui.win.history.state);route=ui.win.location.search;assert.ok(snapshot.voodoo.pairingQuestionReturn);}finally{ui.close();}
 let release;const task=new Promise(r=>release=r);const response=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const recovered=await mount(route,{initialHistory:snapshot,fetch:async path=>path.endsWith('food.json')?task:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(recovered.$(back).hidden,true);assert.ok(recovered.win.history.state.voodoo.pairingQuestionReturn);release(response());await until(()=>recovered.$('#dishSelect').value==='raw-oysters');assert.deepEqual(recovered.win.history.state.voodoo.pairingQuestionReturn,snapshot.voodoo.pairingQuestionReturn);}finally{release(response());recovered.close();}
});
