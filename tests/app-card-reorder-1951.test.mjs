import test from 'node:test';import assert from 'node:assert/strict';import{mount}from'./app-fixture.mjs';
function sort(u,value){const s=u.$('#sortSelect');s.value=value;s.dispatchEvent(new u.win.Event('change',{bubbles:true}));}
const cards=u=>[...u.$('#catalogDeck').querySelectorAll('.catalog-card')];
test('pure resort of the exact same visible Beer roster reuses every card and preserves its focused bookmark',async()=>{
 const u=await mount('?family=Beer&sort=name');try{const before=cards(u);assert.equal(before.length,13);const first=before[0],favorite=first.querySelector('[data-favorite-id]'),beforeIds=before.map(c=>c.dataset.cardId);favorite.focus();sort(u,'name-desc');const after=cards(u);assert.deepEqual(after.map(c=>c.dataset.cardId),[...beforeIds].reverse());assert.equal(after.length,before.length);for(const [i,c]of after.entries()){assert.equal(c,before.find(x=>x.dataset.cardId===c.dataset.cardId));assert.equal(c.style.getPropertyValue('--card-order'),String(i%8));}assert.equal(u.win.document.activeElement,favorite);assert.equal(first.querySelector('[data-favorite-id]'),favorite);
 }finally{u.close();}
});
test('same exact dish resort retains original evidence disclosure/link; changed dish deliberately re-renders scope',async()=>{
 const u=await mount('?family=Beer&dish=frenchmen-fried-oysters&sort=name');try{const before=cards(u);assert.ok(before.length>=2);const withEvidence=before.find(c=>c.querySelector('details[data-pairing-evidence-dish] a'));assert.ok(withEvidence);const detail=withEvidence.querySelector('details[data-pairing-evidence-dish]'),link=detail.querySelector('a');detail.open=true;link.focus();sort(u,'name-desc');const after=cards(u);assert.notDeepEqual(after.map(c=>c.dataset.cardId),before.map(c=>c.dataset.cardId));assert.deepEqual(new Set(after.map(c=>c.dataset.cardId)),new Set(before.map(c=>c.dataset.cardId)));assert.ok(after.includes(withEvidence));assert.equal(withEvidence.querySelector('details[data-pairing-evidence-dish]'),detail);assert.equal(u.win.document.activeElement,link);assert.ok(detail.open);
 const d=u.$('#dishSelect');d.value='';d.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$('#dishSelect').value,'');assert.ok(!u.$('#catalogDeck').contains(detail));assert.ok(cards(u).every(c=>!c.querySelector('details[data-pairing-evidence-dish]')));
 }finally{u.close();}
});
test('different visible roster falls back to full exact rendering rather than keeping obsolete cards',async()=>{
 const u=await mount('?sort=name');try{const old=cards(u);assert.equal(old.length,42);sort(u,'name-desc');const newer=cards(u);assert.equal(newer.length,42);assert.equal(new Set(newer.map(c=>c.dataset.cardId)).size,42);assert.notDeepEqual(newer.map(c=>c.dataset.cardId),old.map(c=>c.dataset.cardId));assert.ok(newer.some(n=>!old.includes(n)));for(const [i,c] of newer.entries())assert.equal(c.style.getPropertyValue('--card-order'),String(i%8));}finally{u.close();}
});
test('a mismatched deck identity forces reconstruction even when the expected roster is unchanged',async()=>{
 const u=await mount('?family=Beer&sort=name');try{const old=cards(u),expected=old.map(c=>c.dataset.cardId).reverse();old[0].dataset.cardId='stale-card';sort(u,'name-desc');const after=cards(u);assert.deepEqual(after.map(c=>c.dataset.cardId),expected);assert.ok(after.every(c=>!old.includes(c)));assert.equal(after.length,13);}finally{u.close();}
});
