import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const expected={
 'cajun-waffle-fries':['laurent-perrier-brut-champagne','opera-prima','san-pellegrino'],
 'tasso-ham-mac-cheese':['opera-prima','san-pellegrino','stella']
};
const others=['braised-green-beans'];
const ids=(entries,id)=>entries.filter(e=>!e.duplicateOf&&e.pairings.restaurant.some(p=>p.dishId===id)).map(e=>e.id).sort();
test('regular waffle fries and Tasso mac have exact separate source-qualified suggestions, one sparse side remains unpaired',()=>{
 const drinks=read('data/drinks.json').entries,food=read('data/food.json').dishes;
 for(const [id,list] of Object.entries(expected))assert.deepEqual(ids(drinks,id),list);
 for(const id of others)assert.deepEqual(ids(drinks,id),[]);
 assert.deepEqual(ids(drinks,'scalloped-potatoes'),['far-niente','san-pellegrino']);
 assert.deepEqual(ids(drinks,'crawfish-cornbread-stuffing'),['san-pellegrino','santa-margherita']);
 assert.deepEqual(ids(drinks,'smokey-collards'),['beeker','kim-crawford','san-pellegrino']);
 assert.deepEqual(ids(drinks,'red-beans-rice'),['mannequin','meiomi','san-pellegrino']);
 assert.deepEqual(ids(drinks,'cajun-fries-lunch-special'),['laurent-perrier-brut-champagne','moet-chandon','opera-prima','san-pellegrino']);
 const ledger=read('audits/pairing-expansion-2026-12-25-regular-sides.json');
 assert.equal(ledger.baselinePairings,796);assert.equal(ledger.addedPairings,6);assert.equal(ledger.activePairings,802);
 for(const row of ledger.additions){
  const entry=drinks.find(e=>e.id===row.drinkId),pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
  assert.deepEqual(pair,row.pair);assert.equal(row.before,null);assert.equal(pair.conditional,true);
  assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
  assert.match(pair.editorialReview.scope,/not a tested pairing/i);assert.match(pair.editorialReview.dishFacts,/not specified/i);
  assert.equal(pair.name,food.find(d=>d.id===pair.dishId).name);
  assert.match(pair.reason,/\bif\b|confirm/i);
 }
 assert.equal(food.find(d=>d.id==='mac').status,'not-found');
 assert.ok(readFileSync(new URL('data/drinks.json',root)).equals(readFileSync(new URL('drinks.json',root))));
});
test('regular side shared pairing shows two exact choices including water without claiming a You Pick 2 combo',async()=>{
 const ui=await mount('?dish=cajun-waffle-fries');try{
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const second=ui.$('#tablePairingSelect');second.value='tasso-ham-mac-cheese';second.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.deepEqual([...ui.win.document.querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId).sort(),['opera-prima','san-pellegrino']);
  assert.match(ui.$('#tablePairingCount').textContent,/2 reviewed profiles/);
  assert.equal(ui.$('#tablePairingProgram').hidden,true);
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  const water=ui.$('.table-pairing-open[data-drink-id="san-pellegrino"]').closest('article');
  assert.match(water.textContent,/non-alcoholic/i);
  assert.match(water.textContent,/Cajun Waffle Fries/);assert.match(water.textContent,/Tasso Ham Mac & Cheese/);
  assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'cajun-waffle-fries');
 }finally{ui.close();}
});
