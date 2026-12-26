import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {normalizeCatalog,searchDishes,dishServiceMatches} from '../js/catalog.js';
import {EXPECTED_PAIRING_COUNT} from './pairing-expectations.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,root),'utf8'));
const menu='https://voodoobayou.com/menu/';
const brunch='https://voodoobayou.com/wp-content/uploads/2026/10/VB-Brunch-10.9.26.pdf#page=2';
const happy='https://voodoobayou.com/wp-content/uploads/2026/10/VB-MENU-Happy-Hour-10.12.26.pdf#page=1';
const ids=['bacon-benedict','crab-benedict','crawfish-benedict'];
test('all three Benedicts retain source-specific side choices, common options and distinct evidence dates',()=>{
 const raw=read('data/food.json'),food=validateFood(raw),byId=new Map(food.map(x=>[x.id,x]));
 for(const id of ids){
  const d=byId.get(id);assert.equal(d.service,'Brunch');assert.equal(d.checkedAt,'2026-12-25');
  assert.match(d.components,/HTML menu.*choice of one side.*breakfast potatoes.*cheddar grits.*multigrain toast.*watermelon salad/i);
  assert.doesNotMatch(d.components,/roasted peach/i);assert.match(d.note,/both.*breakfast potatoes.*multigrain toast.*confirm/i);
  const [html,pdf]=d.serviceEvidence;assert.equal(html.sourceUrl,menu);assert.equal(pdf.sourceUrl,brunch);assert.equal(html.checkedAt,'2026-12-26');assert.equal(pdf.checkedAt,'2026-12-26');
  assert.match(html.detail,/potatoes.*cheddar grits.*multigrain toast.*watermelon salad/i);assert.doesNotMatch(html.detail,/roasted peach/i);
  assert.match(pdf.detail,/potatoes.*multigrain toast.*roasted peach salad/i);assert.doesNotMatch(pdf.detail,/cheddar grits|watermelon salad/i);
  assert.ok(d.menuHistory.some(n=>n.checkedAt==='2026-12-25'&&n.components.includes('choice of one side:')));
 }
 assert.equal(food.filter(x=>x.service==='Brunch').length,11);
 assert.deepEqual(searchDishes(food,'roasted peach salad','Brunch').map(x=>x.id),[]);
 assert.equal(byId.get('roasted-peach-salad').service,'Lunch / Dinner');
 assert.deepEqual(searchDishes(food,'benedict','Brunch').map(x=>x.id).sort(),ids);
 const ledger=read('audits/menu-source-discrepancies-2026-12-26.json');
 // The immutable Dec 26 discrepancy ledger captured 833 active relationships before the later five additions.
 assert.equal(ledger.affected,4);assert.equal(ledger.pairingCount,833);assert.equal(ledger.sources.length,3);
 assert.equal(read('data/flavor-audit.json').counts.pairings,EXPECTED_PAIRING_COUNT);
 for(const {id,after} of ledger.records)assert.deepEqual(raw.dishes.find(d=>d.id===id),after);
});
test('PDF-only Hushpuppies context never establishes Happy Hour program membership or a new pairing',()=>{
 const food=validateFood(read('data/food.json')),d=food.find(x=>x.id==='cajun-crab-hushpuppies');
 assert.equal(d.service,'Lunch / Dinner');assert.match(d.note,/October 12.*PDF.*HTML.*does not.*confirm/i);
 const pdf=d.serviceEvidence.find(x=>x.sourceUrl===happy);assert.ok(pdf);assert.match(pdf.detail,/Happy Hour PDF.*bar bites.*HTML.*does not/i);
 assert.equal(dishServiceMatches(d,'program:happy-hour'),false);assert.equal(dishServiceMatches(d,'program:happy-hour-bar-bites'),false);
 assert.deepEqual(searchDishes(food,'hushpuppies','program:happy-hour').map(x=>x.id),[]);
 const drinks=normalizeCatalog(read('data/drinks.json'));assert.equal(drinks.flatMap(e=>e.pairings.restaurant).length,EXPECTED_PAIRING_COUNT);
 assert.deepEqual(drinks.filter(e=>e.pairings.restaurant.some(p=>p.dishId===d.id)).map(e=>e.id).sort(),['corona-light','jameoretto-sour','san-pellegrino','santa-margherita']);
});
test('selected Benedict reveals immediate discrepancy and both distinct source links in dish and profile',async()=>{
 const ui=await mount('?dish=crab-benedict');
 try{
  const detail=ui.$('#selectedDish');assert.match(detail.querySelector('.dish-menu-context').textContent,/both.*breakfast potatoes.*multigrain toast.*confirm/i);
  const evidence=detail.querySelector('.dish-service-evidence');assert.ok(evidence);
  ui.click('#selectedDish .dish-service-evidence summary');assert.equal(evidence.open,true);
  assert.deepEqual([...evidence.querySelectorAll('a')].map(a=>a.getAttribute('href')),[menu,brunch]);
  assert.match(evidence.textContent,/cheddar grits.*watermelon salad.*roasted peach salad/is);
  const before=ui.win.location.href;assert.equal(ui.$('#resultCount').textContent,'5 profiles');
  ui.click('#catalogDeck .card-open[data-drink-id="san-pellegrino"]');await until(()=>ui.$('#profileService'));
  assert.match(ui.$('#profileService').textContent,/side choices differ/i);
  const links=[...ui.$('#profileService').querySelectorAll('a')].map(a=>a.getAttribute('href'));assert.ok(links.includes(brunch));assert.ok(links.includes(menu));
  ui.click('.profile-back');await until(()=>ui.win.location.href===before);assert.equal(ui.$('#dishSelect').value,'crab-benedict');
 }finally{ui.close();}
});
