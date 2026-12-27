import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',s='stella',other='lagavulin-16-year';
const storage={[fav]:[s,other],[groups]:[{name:'Other',ids:[other]},{name:'Label checks',ids:[s]}]};
const jump='[data-action="review-label-candidates-queue"]',back='[data-action="return-label-candidates"]';
function update(ui,rows){ui.win.localStorage.setItem(groups,JSON.stringify(rows));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));}
test('empty label detour remains an explicit empty queue instead of displaying unrelated Saved drinks',async()=>{
 const ui=await mount('?family=Beer&strength=label-check-needed',{storage});try{
  const original=ui.win.location.href;ui.click(jump);await until(()=>!ui.$(back).hidden);
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  update(ui,[{name:'Other',ids:[other]}]);
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.match(ui.$('#savedGroupSelect').selectedOptions[0].textContent,/Label checks \(0\)/);assert.match(ui.$('#catalogDeck').textContent,/No available label checks/i);assert.doesNotMatch(ui.$('#catalogDeck').textContent,/Lagavulin/);assert.equal(ui.$(back).hidden,false);assert.equal(ui.$('#labelChecklistExport').hidden,true);
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(fav)),[s,other]);assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'Other',ids:[other]}]);
  update(ui,[{name:'Other',ids:[other]},{name:'Label checks',ids:[s]}]);assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.equal(ui.$('#labelChecklistExport').hidden,false);
  update(ui,[{name:'Other',ids:[other]}]);ui.click(back);await until(()=>ui.win.location.href===original);assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
test('explicit All saved leaves empty detour without recreating membership; direct Saved remains ordinary',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});try{
  ui.click(jump);await until(()=>!ui.$(back).hidden);update(ui,[{name:'Other',ids:[other]}]);
  const sel=ui.$('#savedGroupSelect');sel.value='';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(ui.$('#savedGroupSelect').value,'');assert.equal(ui.$(back).hidden,true);assert.ok(![...sel.options].some(o=>o.value==='label checks'));
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'Other',ids:[other]}]);
 }finally{ui.close();}
 const direct=await mount('?scope=favorites',{storage:{[fav]:[s,other],[groups]:[{name:'Other',ids:[other]}]}});try{
  assert.equal(direct.$('#resultCount').textContent,'2 profiles');assert.equal(direct.$(back).hidden,true);assert.ok(![...direct.$('#savedGroupSelect').options].some(o=>o.value==='label checks'));
 }finally{direct.close();}
});
test('same-entry recovery keeps virtual queue empty and explicit recovery shows all saved',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});let snapshot,route;
 try{
  ui.click(jump);await until(()=>!ui.$(back).hidden);update(ui,[{name:'Other',ids:[other]}]);
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  snapshot=structuredClone(ui.win.history.state);route=ui.win.location.search;
  ui.click('#catalogDeck [data-action="remove-filter"][data-filter="savedGroup"]');assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:snapshot,storage:{[fav]:[s,other],[groups]:[{name:'Other',ids:[other]}]}});try{
  assert.equal(restored.$('#resultCount').textContent,'0 profiles');assert.equal(restored.$('#savedGroupSelect').value,'label checks');assert.match(restored.$('#catalogDeck').textContent,/No available label checks/i);
  assert.deepEqual(JSON.parse(restored.win.localStorage.getItem(groups)),[{name:'Other',ids:[other]}]);
 }finally{restored.close();}
});
test('unavailable queued references are retained and not presented as verified empty storage',async()=>{
 const missing='newer-reference';const ui=await mount('?strength=label-check-needed',{storage:{[fav]:[s,other,missing],[groups]:[{name:'Other',ids:[other]},{name:'Label checks',ids:[s,missing]}]}});try{
  ui.click(jump);await until(()=>!ui.$(back).hidden);
  update(ui,[{name:'Other',ids:[other]},{name:'Label checks',ids:[missing]}]);
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.match(ui.$('#catalogDeck').textContent,/No available label checks/i);assert.equal(ui.$('#savedGroupSelect').value,'label checks');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'Other',ids:[other]},{name:'Label checks',ids:[missing]}]);assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(fav)),[s,other,missing]);
 }finally{ui.close();}
});
