import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{normalizeCatalog,searchComparison,sourceMatchedStrength}from'../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const cue=(ui,id)=>ui.$('[data-compare-id="'+id+'"] [data-compare-lookup-evidence]');
const query=(ui,q)=>{const el=ui.$('#compareSearch');el.value=q;el.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('exact comparison lookup shows candidate-specific status and scoped count without opening profiles',async()=>{
 const ui=await mount('?drink=abita-purple-haze');try{
  ui.click('#profileCompare summary');const route=ui.win.location.href;ui.click('[data-action="compare-same-strength"]');
  assert.match(ui.$('#compareStatus').textContent,/of 2 matches.*1 of 2 have matching numeric source/i);
  assert.match(cue(ui,'michelob-ultra').textContent,/Matching numeric source|ABV explicitly sourced/);
  assert.equal(cue(ui,'bud-light').dataset.compareLookupEvidence,'conflict');assert.match(cue(ui,'bud-light').textContent,/Menu differs.*check label/);
  assert.equal(ui.$('#compareOutput').hidden,true);assert.equal(ui.win.location.href,route);
  query(ui,'Bud Light');assert.equal(cue(ui,'bud-light'),null);assert.doesNotMatch(ui.$('#compareStatus').textContent,/matching numeric source/);
 }finally{ui.close();}
});
test('proof candidates keep exact scoped roster, count all matching source IDs and preserve cues on pagination',async()=>{
 const origin='evan-williams-bottled-in-bond-100-proof';const ui=await mount('?drink='+origin+'&dish=roast-chicken');try{
  ui.click('#profileCompare summary');ui.click('[data-action="compare-dish-scope"]');ui.click('[data-action="compare-same-strength"]');
  const pool=entries.filter(e=>e.pairings?.restaurant?.some(p=>p.dishId==='roast-chicken')),matches=searchComparison(pool,origin,'100 proof');
  const n=matches.filter(sourceMatchedStrength).length;
  assert.match(ui.$('#compareStatus').textContent,new RegExp(n+' of '+matches.length+' have matching numeric source'));
  const first=[...ui.win.document.querySelectorAll('#compareResults [data-compare-id]')];assert.equal(first.length,8);
  for(const el of first)assert.ok(el.querySelector('[data-compare-lookup-evidence]'),el.dataset.compareId);
  ui.click('[data-action="compare-more"]');assert.equal(ui.$('#compareResults').children.length,16);
  assert.match(ui.$('#compareStatus').textContent,new RegExp(n+' of '+matches.length+' have matching numeric source'));
  for(const el of ui.win.document.querySelectorAll('#compareResults [data-compare-id]'))assert.ok(el.querySelector('[data-compare-lookup-evidence]'),el.dataset.compareId);
  assert.equal(ui.$('[data-action="compare-dish-scope"]').getAttribute('aria-pressed'),'true');assert.equal(ui.$('#compareOutput').hidden,true);
 }finally{ui.close();}
});
