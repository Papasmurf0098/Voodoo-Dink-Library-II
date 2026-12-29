import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from './app-fixture.mjs';
const note='#tableItemSourceCount';
function choose(u,id){const s=u.$('#tablePairingSelect');s.value=id;s.dispatchEvent(new u.win.Event('change',{bubbles:true}));}
test('shared pairing source count requires two exact dish relationships, never one source on a drink or a different dish',async()=>{const u=await mount('?dish=gator');try{u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);assert.equal(u.$(note).hidden,true);choose(u,'garden-district-ceviche');const n=u.$(note);assert.equal(n.hidden,false);assert.equal(n.textContent,'Individual source notes for both dishes: 12 of 12 shared suggestions.');assert.ok(u.$('#tablePairingSelect').getAttribute('aria-describedby').includes('tableItemSourceCount'));
 choose(u,'roasted-peach-salad');assert.equal(n.textContent,'Individual source notes for both dishes: 0 of 7 shared suggestions.');assert.equal(n.hidden,false);
 choose(u,'roast-chicken');assert.equal(n.hidden,true);assert.doesNotMatch(u.$('#tablePairingSelect').getAttribute('aria-describedby'),/tableItemSourceCount/);
 choose(u,'garden-district-ceviche');const search=u.$('#searchInput');search.value='ghost';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(n.hidden,true);await until(()=>!n.hidden);assert.equal(n.textContent,'Individual source notes for both dishes: 1 of 1 shared suggestions.');u.click('#tablePairing summary');await until(()=>n.hidden);
 }finally{u.close();}});
