import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const storage='nightcap:v2:favorites';
function update(u,ids){u.win.localStorage.setItem(storage,JSON.stringify(ids));u.win.dispatchEvent(new u.win.StorageEvent('storage',{key:storage,storageArea:u.win.localStorage}));}
test('ordinary external save changes update only affected bookmark and avoid whole-document bookmark scans',async()=>{
 const u=await mount();try{
 const deck=u.$('#catalogDeck'),buttons=[...deck.querySelectorAll('[data-favorite-id]')],first=buttons[0],id=first.dataset.favoriteId;assert.equal(buttons.length,42);const obs=new u.win.MutationObserver(()=>{});obs.observe(deck,{attributes:true,subtree:true,attributeFilter:['class','aria-pressed','title']});
 const original=u.win.document.querySelectorAll.bind(u.win.document);let scans=0;u.win.document.querySelectorAll=(selector)=>{if(selector==='[data-favorite-id]')scans++;return original(selector);};
 update(u,[id]);let records=obs.takeRecords().filter(r=>r.target.matches('[data-favorite-id]'));assert.equal(first.getAttribute('aria-pressed'),'true');assert.ok(first.classList.contains('is-saved'));assert.equal(first.title,'Remove from saved');assert.ok(records.length>0);assert.ok(records.every(r=>r.target===first),records.map(r=>r.target.dataset.favoriteId));assert.equal(scans,0);
 update(u,[id]);records=obs.takeRecords().filter(r=>r.target.matches('[data-favorite-id]'));assert.equal(records.length,0);assert.equal(deck.querySelectorAll('[data-favorite-id]').length,42);assert.equal(scans,0);
 update(u,[]);assert.equal(first.getAttribute('aria-pressed'),'false');assert.ok(!first.classList.contains('is-saved'));assert.equal(first.title,'Save profile');assert.ok(obs.takeRecords().filter(r=>r.target.matches('[data-favorite-id]')).every(r=>r.target===first));assert.equal(scans,0);obs.disconnect();
 }finally{u.close();}
});
test('a saved profile toggles both exact card and open reader bookmark without replacing the reader',async()=>{
 const u=await mount();try{const card=u.$('.catalog-card'),id=card.dataset.cardId;card.querySelector('.card-open').click();await until(()=>u.$('#profileLayer').classList.contains('is-open'));const p=u.$('#profilePanel [data-favorite-id]');assert.equal(p.dataset.favoriteId,id);p.click();assert.equal(p.getAttribute('aria-pressed'),'true');assert.equal(card.querySelector('[data-favorite-id]').getAttribute('aria-pressed'),'true');assert.ok(!u.$('#profileGroups').hidden);assert.equal(u.$('#profilePanel [data-favorite-id]'),p);p.click();assert.equal(p.getAttribute('aria-pressed'),'false');assert.equal(card.querySelector('[data-favorite-id]').getAttribute('aria-pressed'),'false');assert.ok(u.$('#profileGroups').hidden);}finally{u.close();}
});
test('unrelated storage saves do not rewrite hidden label-scope shortcut attributes',async()=>{
 const u=await mount();try{const b=u.$('#labelScopeShortcut');assert.ok(b.hidden&&b.disabled);const obs=new u.win.MutationObserver(()=>{});obs.observe(b,{attributes:true});update(u,[u.$('.catalog-card').dataset.cardId]);assert.equal(obs.takeRecords().length,0);assert.ok(b.hidden&&b.disabled);obs.disconnect();}finally{u.close();}
});
