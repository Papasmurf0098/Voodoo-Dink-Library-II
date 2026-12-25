import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {EXPECTED_YOU_PICK_IDS} from './food-expectations.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const entries=read('data/drinks.json').entries,food=read('data/food.json').dishes;
const ids=id=>entries.filter(e=>!e.duplicateOf&&e.pairings.restaurant.some(p=>p.dishId===id)).map(e=>e.id).sort();
test('red beans and rice has three exact source-qualified choices, completing recorded You Pick 2 coverage',()=>{
 assert.deepEqual(ids('red-beans-rice'),['mannequin','meiomi','san-pellegrino']);
 assert.equal(EXPECTED_YOU_PICK_IDS.length,11);
 for(const id of EXPECTED_YOU_PICK_IDS)assert.ok(ids(id).length>0,id+' has at least one reviewed suggestion');
 const dish=food.find(d=>d.id==='red-beans-rice');
 assert.equal(dish.components,'Menu marks this side as containing pork at lunch and dinner; other ingredients not specified.');
 const ledger=read('audits/pairing-expansion-2026-12-25-red-beans.json');
 assert.equal(ledger.baselinePairings,810);assert.equal(ledger.addedPairings,3);assert.equal(ledger.activePairings,813);
 for(const row of ledger.additions){
  const entry=entries.find(e=>e.id===row.drinkId),pair=entry.pairings.restaurant.find(p=>p.dishId===dish.id);
  assert.deepEqual(pair,row.pair);assert.equal(row.before,null);assert.equal(pair.conditional,true);
  assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
  assert.match(pair.editorialReview.scope,/not a tested pairing/i);assert.match(pair.editorialReview.dishFacts,/pork.*not specified/i);
  assert.doesNotMatch(pair.reason,/ham hock|andouille|sausage|smoked/i);
  if(entry.family==='Wine')assert.match(pair.reason,/confirm.*vintage/i);
  else assert.match(pair.reason,/non-alcoholic/i);
 }
 for(const id of ['crawfish-cornbread-stuffing','scalloped-potatoes','braised-green-beans'])assert.deepEqual(ids(id),[]);
 assert.ok(readFileSync(new URL('data/drinks.json',root)).equals(readFileSync(new URL('drinks.json',root))));
});
test('two-piece chicken and red beans share the exact plain water option, without inheriting special recipe',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  assert.match([...ui.$('#tablePairingSelect').options].find(o=>o.value==='red-beans-rice').textContent,/\(1\)$/);
  const select=ui.$('#tablePairingSelect');select.value='red-beans-rice';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.deepEqual([...ui.win.document.querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId),['san-pellegrino']);
  assert.match(ui.$('#tablePairingResults').textContent,/non-alcoholic/i);
  assert.match(ui.$('#tablePairingProgram').textContent,/ordinary dish.*regular preparation/i);
  assert.equal(ui.$('#resultCount').textContent,'6 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'fried-chicken-lunch-special');
 }finally{ui.close();}
});
