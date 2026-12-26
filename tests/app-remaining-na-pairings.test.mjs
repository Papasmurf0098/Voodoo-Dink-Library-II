import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root} from './app-fixture.mjs';
import {strengthScope} from '../js/catalog.js';
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const entries=read('data/drinks.json').entries, dishes=read('data/food.json').dishes;
const pairs=[
 ['aqua-panna','mushroom'],
 ['san-pellegrino','steak-eggs'],
 ['blackberry-lemonade','corn-ribs'],
 ['vicki-vallencourt','voodoo-krewe-snapper'],
 ['abita-root-beer','thursday-prime-rib'],
];
const reviewed=id=>entries.filter(e=>!e.duplicateOf&&e.menu.status==='listed'&&strengthScope(e.strength)==='menu-nonalcoholic'&&e.pairings.restaurant.some(p=>p.dishId===id));
test('five exact non-alcoholic matches are distinct editorial applications, not dish alcohol clearance',()=>{
 for(const [drink,id] of pairs){
  assert.deepEqual(reviewed(id).map(e=>e.id),[drink],id);
  const p=reviewed(id)[0].pairings.restaurant.find(p=>p.dishId===id);
  assert.equal(p.name,dishes.find(d=>d.id===id).name);
  assert.ok(p.conditional);assert.ok(p.editorialReview);
  assert.equal(p.editorialReview.foodSourceUrl,'https://voodoobayou.com/menu/');
  assert.ok(reviewed(id)[0].research.flavorCheck.evidenceUrls.includes(p.editorialReview.drinkSourceUrl));
  assert.match(p.editorialReview.scope,/not a tested pairing/i);
  assert.match(p.editorialReview.scope,/not.*dietary/i);
  assert.doesNotMatch(p.reason,/alcohol-free dish|no alcohol in|safe for|cools chile|guaranteed/i);
 }
 const steak=reviewed('steak-eggs')[0].pairings.restaurant.find(p=>p.dishId==='steak-eggs');
 assert.match(steak.editorialReview.dishFacts,/bourbon au jus/i);
 assert.match(steak.reason,/bourbon au jus.*confirm/i);
 const corn=reviewed('corn-ribs')[0].pairings.restaurant.find(p=>p.dishId==='corn-ribs');
 assert.match(corn.reason,/vinegar.*tart|tart.*vinegar/i);assert.doesNotMatch(corn.reason,/cheddar|crema|pork/i);
 assert.deepEqual(dishes.filter(d=>d.status==='listed'&&!reviewed(d.id).length).map(d=>d.id).sort(),['braised-green-beans','oysters-rockefeller']);
 const ledger=read('audits/pairing-expansion-2026-12-26-remaining-na.json');
 assert.equal(ledger.baselinePairings,833);assert.equal(ledger.activePairings,838);assert.equal(ledger.nonalcoholicDishCoverageAfter,65);
 for(const row of ledger.additions)assert.deepEqual(entries.find(e=>e.id===row.drinkId).pairings.restaurant.find(p=>p.dishId===row.pair.dishId),row.pair);
 assert.equal(read('data/flavor-audit.json').counts.pairings,838);
});
test('specific new option uses the exact dish and beverage and does not replace the unresolved-dish fallback',async()=>{
 const ui=await mount('?dish=steak-eggs&family=Wine');
 try{
  assert.match(ui.$('[data-action="dish-menu-nonalcoholic"]').textContent,/Non-alcoholic \(1\)/);
  assert.equal(ui.$('[data-action="dish-browse-menu-nonalcoholic"]'),null);
  ui.click('[data-action="dish-menu-nonalcoholic"]');
  assert.equal(ui.$('#dishSelect').value,'steak-eggs');assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.ok(ui.$('#catalogDeck [data-card-id="san-pellegrino"]'));
  assert.match(ui.$('#catalogDeck').textContent,/bourbon au jus.*confirm/i);
  const select=ui.$('#dishSelect');select.value='oysters-rockefeller';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('[data-action="dish-menu-nonalcoholic"]'),null);
  assert.ok(ui.$('[data-action="dish-browse-menu-nonalcoholic"]'));
 }finally{ui.close();}
});
