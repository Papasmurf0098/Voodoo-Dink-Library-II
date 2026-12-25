import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const chicken='fried-chicken-lunch-special',fries='cajun-fries-lunch-special';
const chickenIds=['corona-light','laurent-perrier-brut-champagne','moet-chandon','opera-prima','perrier-jouet','san-pellegrino'];
const friesIds=['laurent-perrier-brut-champagne','moet-chandon','opera-prima','san-pellegrino'];
const rows=read('data/drinks.json').entries;
const ids=dish=>rows.filter(d=>!d.duplicateOf&&d.pairings.restaurant.some(p=>p.dishId===dish)).map(d=>d.id).sort();
test('two distinct You Pick 2 records have exact conditional, provenance-backed beverage choices including water',()=>{
 assert.deepEqual(ids(chicken),chickenIds);assert.deepEqual(ids(fries),friesIds);
 const ledger=read('audits/pairing-expansion-2026-12-25-lunch-specials.json');assert.equal(ledger.baselinePairings,781);assert.equal(ledger.addedPairings,10);assert.equal(ledger.activePairings,791);
 for(const row of ledger.additions){
  const entry=rows.find(d=>d.id===row.drinkId),pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
  assert.deepEqual(pair,row.pair);assert.equal(row.before,null);assert.equal(pair.conditional,true);assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));assert.match(pair.editorialReview.scope,/not a tested pairing/i);
  assert.match(pair.editorialReview.dishFacts,pair.dishId===chicken?/two-piece.*fried chicken/i:/only.*Cajun Fries|Cajun Fries.*by name/i);
  if(pair.dishId===fries){assert.match(pair.reason,/if.*fried/i);assert.match(pair.editorialReview.dishFacts,/shape, seasoning and preparation not specified/i);}
  assert.doesNotMatch(pair.reason,/hot honey|buttermilk biscuit|waffle fries|included drink/i);
 }
 assert.deepEqual(ids('cajun-waffle-fries'),['laurent-perrier-brut-champagne','opera-prima','san-pellegrino']);assert.equal(ids('fried-chicken').length,10);
 assert.deepEqual(fsSame(),true);
});
function fsSame(){return readFileSync(new URL('data/drinks.json',root)).equals(readFileSync(new URL('drinks.json',root)));}
test('new lunch combo supports exact shared selection for two dishes without altering the primary result list',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');
 try{
  assert.equal(ui.$('#resultCount').textContent,'6 profiles');ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const select=ui.$('#tablePairingSelect');select.value=fries;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  const buttons=[...ui.win.document.querySelectorAll('#tablePairingResults [data-drink-id]')];assert.deepEqual(buttons.map(n=>n.dataset.drinkId).sort(),friesIds);
  assert.match(ui.$('#tablePairingCount').textContent,/4 reviewed profiles for both dishes/);assert.equal(ui.$('#resultCount').textContent,'6 profiles');
  const water=buttons.find(n=>n.dataset.drinkId==='san-pellegrino');assert.match(water.closest('article').textContent,/non-alcoholic/i);assert.match(water.closest('article').textContent,/if.*fried/i);assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),chicken);
 }finally{ui.close();}
});
