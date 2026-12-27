import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',s='stella',other='lagavulin-16-year';
const storage={[fav]:[s,other],[groups]:[{name:'Other',ids:[other]},{name:'Label checks',ids:[s]}]};
function update(ui,rows){ui.win.localStorage.setItem(groups,JSON.stringify(rows));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));}
test('typing a query inside the deliberate empty label group does not silently search unrelated saved drinks',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});try{
  ui.click('[data-action="review-label-candidates-queue"]');update(ui,[{name:'Other',ids:[other]}]);assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const input=ui.$('#searchInput');input.value='Lagavulin';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>ui.win.location.search.includes('q=Lagavulin'));
  assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('[data-action="return-label-candidates"]').hidden,true);assert.match(ui.$('#catalogDeck [data-filter="savedGroup"]').textContent,/Search all saved/i);
  update(ui,[{name:'Other',ids:[other]},{name:'Label checks',ids:[s]}]);assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  input.value='Stella';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>ui.win.location.search.includes('q=Stella'));assert.equal(ui.$('#resultCount').textContent,'1 profile');
  update(ui,[{name:'Other',ids:[other]}]);assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#savedGroupSelect').value,'label checks');
  const sel=ui.$('#savedGroupSelect');sel.value='';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(sel.value,'');assert.equal(ui.win.history.state.voodoo.labelQueueReview,false);
 }finally{ui.close();}
});
test('explicit changed-filter review is retained on same-entry recovery without restoring Return',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});let snapshot,route;
 try{
  ui.click('[data-action="review-label-candidates-queue"]');update(ui,[{name:'Other',ids:[other]}]);const input=ui.$('#searchInput');input.value='Lagavulin';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>ui.win.location.search.includes('q=Lagavulin'));
  snapshot=structuredClone(ui.win.history.state);route=ui.win.location.search;assert.equal(snapshot.voodoo.labelQueueReview,true);assert.equal(snapshot.voodoo.labelCandidateReturn,null);
 }finally{ui.close();}
 const restored=await mount(route,{initialHistory:snapshot,storage:{[fav]:[s,other],[groups]:[{name:'Other',ids:[other]}]}});try{
  assert.equal(restored.$('#savedGroupSelect').value,'label checks');assert.equal(restored.$('#resultCount').textContent,'0 profiles');assert.equal(restored.$('[data-action="return-label-candidates"]').hidden,true);
  restored.click('#catalogDeck [data-filter="savedGroup"]');assert.equal(restored.$('#resultCount').textContent,'1 profile');assert.equal(restored.$('#savedGroupSelect').value,'');assert.equal(restored.win.history.state.voodoo.labelQueueReview,false);
 }finally{restored.close();}
});
test('family navigation retains the deliberate empty group until explicitly leaving Saved',async()=>{
 const ui=await mount('?strength=label-check-needed',{storage});try{
  ui.click('[data-action="review-label-candidates-queue"]');update(ui,[{name:'Other',ids:[other]}]);
  const beer=ui.win.document.querySelector('[data-family="Beer"]');assert.ok(beer);beer.click();
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.equal(ui.$('[data-action="return-label-candidates"]').hidden,true);assert.ok(ui.win.location.search.includes('family=Beer'));
  ui.click('.view-chip[data-scope="all"]');assert.equal(ui.win.history.state.voodoo.labelQueueReview,false);assert.notEqual(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#savedGroupSelect').value,'');
 }finally{ui.close();}
});
