import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const entries=read('data/drinks.json').entries,food=read('data/food.json').dishes;
const ids=id=>entries.filter(e=>!e.duplicateOf&&e.pairings.restaurant.some(p=>p.dishId===id)).map(e=>e.id).sort();
test('named scalloped potatoes and crawfish stuffing each receive exact conditional wine and non-alcoholic references',()=>{
 assert.deepEqual(ids('scalloped-potatoes'),['far-niente','san-pellegrino']);
 assert.deepEqual(ids('crawfish-cornbread-stuffing'),['san-pellegrino','santa-margherita']);
 assert.deepEqual(ids('braised-green-beans'),[]);
 const ledger=read('audits/pairing-expansion-2026-12-25-last-sides.json');
 assert.equal(ledger.baselinePairings,813);assert.equal(ledger.addedPairings,4);assert.equal(ledger.activePairings,817);
 for(const row of ledger.additions){
  const entry=entries.find(e=>e.id===row.drinkId),pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
  assert.deepEqual(pair,row.pair);assert.equal(row.before,null);assert.equal(pair.conditional,true);
  assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
  assert.match(pair.editorialReview.scope,/not a tested pairing/i);assert.match(pair.editorialReview.dishFacts,/not specified/i);
  assert.equal(pair.name,food.find(d=>d.id===pair.dishId).name);
  assert.match(pair.reason,/\bif\b|confirm/i);
  assert.doesNotMatch(pair.reason,/contains (?:cheese|cream|butter|pork|ham|bacon)/i);
 }
 assert.ok(readFileSync(new URL('data/drinks.json',root)).equals(readFileSync(new URL('drinks.json',root))));
});
test('two separately recorded regular sides share only plain water, without a special preparation claim',async()=>{
 const ui=await mount('?dish=scalloped-potatoes');try{
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const select=ui.$('#tablePairingSelect');select.value='crawfish-cornbread-stuffing';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.deepEqual([...ui.win.document.querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId),['san-pellegrino']);
  assert.match(ui.$('#tablePairingResults').textContent,/non-alcoholic/i);
  assert.equal(ui.$('#tablePairingProgram').hidden,true);
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'scalloped-potatoes');
 }finally{ui.close();}
});
