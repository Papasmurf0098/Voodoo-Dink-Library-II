import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',s='stella',other='lagavulin-16-year';
const storage={[fav]:[s,other],[groups]:[{name:'Other',ids:[other]},{name:'Label checks',ids:[s]}]};
const back='[data-action="return-pairing-profile"]';
function update(ui,rows){ui.win.localStorage.setItem(groups,JSON.stringify(rows));ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:groups,storageArea:ui.win.localStorage}));}
test('review from a drink profile retains empty private label scope instead of unrelated favorites and returns to exact origin',async()=>{
 const ui=await mount('?drink=stella',{storage});try{
  const source=ui.win.location.href;ui.click('[data-action="browse-label-checks"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');update(ui,[{name:'Other',ids:[other]}]);
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.match(ui.$('#catalogDeck').textContent,/No available label checks/i);assert.doesNotMatch(ui.$('#catalogDeck').textContent,/Lagavulin/);assert.equal(ui.$(back).hidden,false);
  ui.click(back);await until(()=>ui.win.location.href===source&&ui.$('#profileLayer').getAttribute('aria-hidden')==='false'&&ui.$('#profileTitle')?.textContent.includes('Stella'));assert.equal(ui.win.location.href,source);assert.equal(ui.$('[data-action="label-check-queue"]').getAttribute('aria-pressed'),'false');
  assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(fav)),[s,other]);assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'Other',ids:[other]}]);
 }finally{ui.close();}
});
test('old same-entry profile-origin marker keeps absent group isolated and explicit Show all saved abandons review',async()=>{
 const original=await mount('?drink=stella',{storage});let route,snapshot;
 try{original.click('[data-action="browse-label-checks"]');await until(()=>original.$('#profileLayer').getAttribute('aria-hidden')==='true');route=original.win.location.search;snapshot=structuredClone(original.win.history.state);delete snapshot.voodoo.labelQueueReview;}finally{original.close();}
 const ui=await mount(route,{initialHistory:snapshot,storage:{[fav]:[s,other],[groups]:[{name:'Other',ids:[other]}]}});try{
  assert.equal(ui.$('#savedGroupSelect').value,'label checks');assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  ui.click('#catalogDeck [data-filter="savedGroup"]');assert.equal(ui.$('#savedGroupSelect').value,'');assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(ui.win.history.state.voodoo.labelQueueReview,false);
 }finally{ui.close();}
});
