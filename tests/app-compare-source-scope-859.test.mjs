import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{normalizeCatalog,searchComparison,sourceMatchedStrength}from'../js/catalog.js';
import{fetchStrengthCatalog}from'./strength-synthetic-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const scope='[data-action="compare-source-scope"]',results='#compareResults',status='#compareStatus';
const query=(ui,q)=>{const i=ui.$('#compareSearch');i.value=q;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const ids=ui=>[...ui.$(results).children].map(x=>x.dataset.compareId);
const matches=(pool,q,origin='four-roses-small-batch')=>searchComparison(pool,origin,q);
test('mixed explicit strength candidates can narrow to exact sourced matches without changing current comparison or ordinary name search',async()=>{
 const ui=await mount('?drink=four-roses-small-batch');try{ui.click('#profileCompare summary');assert.equal(ui.$(scope).hidden,true);ui.click('[data-action="compare-same-strength"]');
 const all=matches(entries,'90 proof'),sourced=all.filter(sourceMatchedStrength);assert.ok(sourced.length>8&&sourced.length<all.length);assert.equal(ui.$(scope).hidden,false);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');assert.match(ui.$(scope).textContent,new RegExp(sourced.length));
 const route=ui.win.location.href;ui.click(scope);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.deepEqual(ids(ui),sourced.slice(0,8).map(x=>x.id));assert.match(ui.$(status).textContent,new RegExp(sourced.length+' of '+all.length+' have matching numeric source'));assert.match(ui.$(status).textContent,/sourced matches only/i);
 ui.click('[data-action="compare-more"]');assert.deepEqual(ids(ui),sourced.slice(0,16).map(x=>x.id));
 ui.click('[data-compare-id="'+sourced[0].id+'"]');assert.equal(ui.$('#compareOutput').dataset.compareId,sourced[0].id);
 query(ui,'Russell');assert.equal(ui.$(scope).hidden,true);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');assert.equal(ui.$('#compareOutput').dataset.compareId,sourced[0].id);assert.ok(ids(ui).includes('russells-reserve-single-barrel-bourbon'));assert.doesNotMatch(ui.$(status).textContent,/sourced matches only/);
 query(ui,'90 proof');assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');assert.deepEqual(ids(ui),all.slice(0,8).map(x=>x.id));assert.equal(new URL(ui.win.location.href).searchParams.get('drink'),'four-roses-small-batch');assert.equal(new URL(route).searchParams.get('drink'),'four-roses-small-batch');
 }finally{ui.close();}
});
test('active sourced scope intersects dish selection, remains explicit for zero matching source, and never auto-widens',async()=>{
 // The real Straight Edge 84-proof source is now matched. Recreate the
 // historical unavailable-source condition without modifying production evidence.
 const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root)));
 payload.entries.find(e=>e.id==='straight-edge-bourbon').name+=' (synthetic source unavailable)';
 const fixture=normalizeCatalog(payload);
 assert.equal(sourceMatchedStrength(entries.find(e=>e.id==='straight-edge-bourbon')),true);
 assert.equal(sourceMatchedStrength(fixture.find(e=>e.id==='straight-edge-bourbon')),false);
 const ui=await mount('?drink=evan-williams-bottled-in-bond-100-proof&dish=roast-chicken',{fetch:fetchStrengthCatalog(payload)});try{ui.click('#profileCompare summary');ui.click('[data-action="compare-dish-scope"]');ui.click('[data-action="compare-same-strength"]');
 const pool=fixture.filter(e=>e.pairings?.restaurant?.some(p=>p.dishId==='roast-chicken'));const all=matches(pool,'100 proof','evan-williams-bottled-in-bond-100-proof'),sourced=all.filter(sourceMatchedStrength);assert.ok(sourced.length>0&&sourced.length<all.length);ui.click(scope);assert.deepEqual(ids(ui),sourced.slice(0,8).map(x=>x.id));assert.equal(ui.$('[data-action="compare-dish-scope"]').getAttribute('aria-pressed'),'true');
 query(ui,'84 proof');assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.equal(ui.$(scope).hidden,false);assert.equal(ids(ui).length,0);assert.match(ui.$(status).textContent,/sourced matches only/i);assert.equal(ui.$('[data-action="compare-same-strength"]').textContent,'Same 100 proof reference ('+sourced.length+')');
 ui.click(scope);assert.ok(ids(ui).includes('straight-edge-bourbon'));assert.equal(ui.$(scope).hidden,true);assert.equal(ui.win.document.activeElement.id,'compareSearch');assert.equal(ui.$('#compareOutput').hidden,true);
 }finally{ui.close();}
});
test('same-tab comparison recovery restores explicit numeric source scope and candidate count without copying it to new profile',async()=>{
 let ui=await mount('?drink=four-roses-small-batch');let checkpoint;
 try{ui.click('#profileCompare summary');ui.click('[data-action="compare-same-strength"]');ui.click(scope);ui.click('[data-action="compare-more"]');checkpoint=structuredClone(ui.win.history.state);assert.equal(checkpoint.voodoo.compareSourceScope,'1');}finally{ui.close();}
 ui=await mount('?drink=four-roses-small-batch',{initialHistory:checkpoint});try{assert.equal(ui.$('#compareSearch').value,'90 proof');assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.ok(ids(ui).length>8);assert.ok(ids(ui).every(id=>sourceMatchedStrength(entries.find(e=>e.id===id))));}finally{ui.close();}
 const next=await mount('?drink=abita-purple-haze');try{assert.equal(next.$(scope).hidden,true);assert.equal(next.$(scope).getAttribute('aria-pressed'),'false');}finally{next.close();}
});
test('source scope refuses composition and clears on invalid or ordinary search, with full 44px wrap-safe control',async()=>{
 const ui=await mount('?drink=four-roses-small-batch');try{
 ui.click('#profileCompare summary');ui.click('[data-action="compare-same-strength"]');const input=ui.$('#compareSearch');
 input.dispatchEvent(new ui.win.CompositionEvent('compositionstart',{bubbles:true}));ui.click(scope);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');
 input.dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true}));ui.click(scope);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
 query(ui,'100–90 proof');assert.equal(ui.$(scope).hidden,true);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');
 query(ui,'90 proof');assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');
 }finally{ui.close();}
 const css=readFileSync(new URL('styles.css',root),'utf8');assert.match(css,/\.compare-source-scope \{[^}]*min-height: 44px[^}]*max-width: 100%[^}]*overflow-wrap: anywhere/);
});
