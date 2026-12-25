import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const dishId='charred-broccolini-cauliflower',expected=['kim-crawford','mannequin','opera-prima','san-pellegrino','stella'];
test('documented charred vegetable side has five exact conditional references, distinct scope and nonalcoholic choice',()=>{
 const drinks=read('data/drinks.json').entries,food=read('data/food.json').dishes.find(d=>d.id===dishId);assert.equal(food.components,'Pecan romesco, Parmesan, pepitas and extra-virgin olive oil.');
 const choices=drinks.filter(d=>!d.duplicateOf&&d.pairings.restaurant.some(p=>p.dishId===dishId));assert.deepEqual(choices.map(d=>d.id).sort(),expected);
 const ledger=read('audits/pairing-expansion-2026-12-25-charred-side.json');assert.equal(ledger.baselinePairings,791);assert.equal(ledger.addedPairings,5);assert.equal(ledger.activePairings,796);
 for(const row of ledger.additions){const entry=drinks.find(d=>d.id===row.drinkId),p=entry.pairings.restaurant.find(p=>p.dishId===dishId);assert.deepEqual(p,row.pair);assert.equal(row.before,null);assert.equal(p.conditional,true);assert.ok(entry.research.flavorCheck.evidenceUrls.includes(p.editorialReview.drinkSourceUrl));assert.match(p.editorialReview.scope,/not a tested pairing/i);assert.match(p.editorialReview.dishFacts,/pecan romesco.*Parmesan.*pepitas.*olive oil/i);assert.doesNotMatch(p.reason,/garlic|chile|tomato|allergen[- ]free/i);}
 const rich=choices.find(d=>d.id==='mannequin').pairings.restaurant.find(p=>p.dishId===dishId);assert.match(rich.reason,/2022.*walnut/i);assert.match(rich.reason,/confirm.*vintage/i);
 assert.ok(readFileSync(new URL('data/drinks.json',root)).equals(readFileSync(new URL('drinks.json',root))));
});
test('charred side and shrimp po boy offer three exact shared reviewed drinks including water, without changing the primary collection',async()=>{
 const ui=await mount('?dish=charred-broccolini-cauliflower');try{assert.equal(ui.$('#resultCount').textContent,'5 profiles');ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const select=ui.$('#tablePairingSelect');select.value='shrimp-po-boy';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.deepEqual([...ui.win.document.querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId).sort(),['kim-crawford','san-pellegrino','stella']);assert.match(ui.$('#tablePairingCount').textContent,/3 reviewed profiles/);assert.equal(ui.$('#resultCount').textContent,'5 profiles');assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),dishId);}finally{ui.close();}
});
