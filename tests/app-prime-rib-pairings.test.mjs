import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import {validateCatalog,validateFood} from '../js/data.js';
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const entries=validateCatalog(read('data/drinks.json')),food=validateFood(read('data/food.json'));
const ids=['caymus','darioush','martin-ray','mise-en-place','silver-oak'];
test('Thursday prime rib has five explicitly vintage-scoped Cabernet suggestions and no inherited sandwich pairings',()=>{
 const actual=entries.flatMap(d=>d.pairings.restaurant.filter(p=>p.dishId==='thursday-prime-rib').map(p=>({id:d.id,p,d}))).sort((a,b)=>a.id.localeCompare(b.id));
 assert.deepEqual(actual.map(x=>x.id),['abita-root-beer',...ids]);
 const rootBeer=actual.find(x=>x.id==='abita-root-beer');
 const added=read('audits/pairing-expansion-2026-12-26-remaining-na.json');
 assert.deepEqual(rootBeer.p,added.additions.find(x=>x.drinkId==='abita-root-beer').pair);
 assert.equal(rootBeer.d.family,'Soft Drink');
 const ledger=read('audits/pairing-expansion-2026-12-25-prime-rib.json');
 assert.equal(ledger.baselinePairings,776);assert.equal(ledger.addedPairings,5);assert.equal(ledger.activePairings,781);
 for(const {id,p,d} of actual.filter(x=>x.d.family==='Wine')){
  assert.equal(d.menu.status,'listed');assert.equal(p.conditional,true);
  assert.equal(p.name,'House-Smoked Angus Prime Rib');assert.equal(p.editorialReview.checkedAt,'2026-12-25');
  assert.match(p.editorialReview.drinkFacts,/20(19|22|23)/);
  assert.match(p.editorialReview.dishFacts,/12 oz house-smoked Angus prime rib.*accompaniments not specified/i);
  assert.match(p.editorialReview.scope,/not a tested pairing.*venue endorsement.*stock confirmation.*dietary guarantee/i);
  assert.match(p.editorialReview.scope,/actual dish and bottle/i);
  assert.ok(d.research.flavorCheck.evidenceUrls.includes(p.editorialReview.drinkSourceUrl));
  assert.doesNotMatch(p.reason,/bourbon jus|chili butter|horseradish|gravy|cheese|salted|pepper crust/i);
  assert.deepEqual(p,ledger.additions.find(x=>x.drinkId===id).pair);
 }
 assert.deepEqual(entries.filter(e=>e.pairings.restaurant.some(p=>p.dishId==='prime-rib-po-boy')).map(e=>e.id).sort(),['beeker','makers-mark','san-pellegrino','silver-oak','spearfish-amber'].sort());
 assert.equal(food.find(d=>d.id==='thursday-prime-rib').components,'12 oz house-smoked Angus prime rib; accompaniments not specified.');
});
test('Thursday prime rib returns only the five reviewed wine profiles and no Whiskey suggestions',async()=>{
 const ui=await mount('?dish=thursday-prime-rib&family=Wine');
 try{
  assert.equal(ui.$('#resultCount').textContent,'5 profiles');
  assert.deepEqual([...ui.$('#catalogDeck').querySelectorAll('.card-open')].map(x=>x.dataset.drinkId).sort(),ids);
  assert.match(ui.$('#selectedDish').textContent,/6 reviewed drink suggestions/);
  ui.click('.card-open');assert.match(ui.$('#profileService .service-pairings').textContent,/Editorial suggestion.*Confirm reference bottle or recipe/i);
  assert.match(ui.$('#profileService .service-pairings').textContent,/House-Smoked Angus Prime Rib/i);
 }finally{ui.close();}
 const whiskey=await mount('?dish=thursday-prime-rib&family=Whiskey');
 try{assert.equal(whiskey.$('#resultCount').textContent,'0 profiles');assert.match(whiskey.$('[data-action="browse-dish-all"]').textContent,/Browse all reviewed drinks for this dish \(6\)/);whiskey.click('[data-action="browse-dish-all"]');assert.equal(whiskey.$('#resultCount').textContent,'6 profiles');assert.equal(whiskey.$('#dishSelect').value,'thursday-prime-rib');}
 finally{whiskey.close();}
});
