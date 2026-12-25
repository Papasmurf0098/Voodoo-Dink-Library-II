import {EXPECTED_ACTIVE_DISH_COUNT,expectedServiceCount,expectedServiceIds} from './food-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {normalizeCatalog,searchDishes,filterCatalog} from '../js/catalog.js';
const read=name=>JSON.parse(readFileSync(new URL(name,root),'utf8'));
const rows=[
 ['hanger-steak','Hanger Steak',5],['cajun-tomahawk','Cajun Tomahawk',5],
 ['blackened-chicken-po-boy','Blackened Chicken Po’ Boy',4],['shrimp-po-boy','Shrimp Po’ Boy',4],
 ['fried-oyster-po-boy','Fried Oyster Po’ Boy',4],['prime-rib-po-boy','Prime Rib Po’ Boy',5],
 ['fried-chicken-sandwich','Fried Chicken Sandwich',4],
];
test('seven missing location-menu entrees have separate food IDs and individually sourced diverse suggestions',()=>{
 const food=validateFood(read('data/food.json')),all=normalizeCatalog(read('data/drinks.json'));
 const ledger=read('audits/pairing-expansion-2026-12-25-entrees.json');
 assert.equal(food.length,EXPECTED_ACTIVE_DISH_COUNT);assert.equal(ledger.baselinePairings,718);assert.equal(ledger.activePairings,749);
 for(const [id,name,count] of rows){
  const dish=food.find(x=>x.id===id);assert.ok(dish,id);assert.equal(dish.name,name);assert.equal(dish.service,'Lunch / Dinner');assert.equal(dish.checkedAt,'2026-12-25');
  assert.deepEqual(dish.legacyIds,[]);assert.equal(dish.sourceUrl,'https://voodoobayou.com/menu/');
  const matches=all.filter(e=>e.pairings.restaurant.some(p=>p.dishId===id));assert.equal(matches.length,count,id);
  assert.ok(matches.some(e=>e.family==='Wine'));assert.ok(matches.some(e=>e.family==='Beer'));assert.ok(matches.some(e=>e.family==='Water'));
  for(const e of matches){
   const p=e.pairings.restaurant.find(p=>p.dishId===id);const a=ledger.additions.find(r=>r.drinkId===e.id&&r.pair.dishId===id);
   assert.deepEqual(p,a.pair);assert.equal(p.conditional,true);
   assert.match(p.editorialReview.scope,/not a tested pairing/i);assert.equal(p.editorialReview.checkedAt,'2026-12-25');
   assert.ok(e.research.flavorCheck.evidenceUrls.includes(p.editorialReview.drinkSourceUrl));assert.equal(e.menu.status,'listed');
  }
 }
 assert.match(food.find(d=>d.id==='shrimp-po-boy').components,/blackened or fried/i);
 assert.match(food.find(d=>d.id==='prime-rib-po-boy').components,/horseradish/i);
 assert.match(food.find(d=>d.id==='hanger-steak').components,/chili butter/i);
 assert.doesNotMatch(food.find(d=>d.id==='fried-oyster-po-boy').components,/green goddess|compressed honeydew/i);
 assert.equal(searchDishes(food,'poboy').length,4);
 assert.deepEqual(searchDishes(food,'lunch').map(d=>d.id).sort(),[...expectedServiceIds('Lunch'),'cajun-fries-lunch-special','fried-chicken-lunch-special'].sort());
 assert.equal(searchDishes(food,'','Lunch').length,expectedServiceCount('Lunch'));
 assert.equal(searchDishes(food,'dessert').length,5);
});
test('service lookup, selected dish and practice work for independently added po boy options',async()=>{
 const ui=await mount('');
 try{
  ui.click('#dishLookup summary');
  const input=ui.$('#dishLookupInput');input.value='fried oyster poboy';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  const choose=ui.$('[data-action="choose-dish"][data-dish="fried-oyster-po-boy"]');assert.ok(choose);
  assert.match(choose.textContent,/remoulade.*4 reviewed/i);
  ui.click('[data-action="choose-dish"][data-dish="fried-oyster-po-boy"]');
  assert.equal(ui.$('#dishSelect').value,'fried-oyster-po-boy');assert.equal(ui.$('#resultCount').textContent,'4 profiles');
  assert.match(ui.$('#selectedDish').textContent,/Lunch \/ Dinner/);
  assert.ok([...ui.win.document.querySelectorAll('.catalog-card__pairing--selected')].every(x=>x.textContent.includes('Fried Oyster Po’ Boy')));
  assert.match(ui.$('[data-action="study-start-pairing"]').textContent,/Study pairings \(4\)/);
  ui.click('[data-action="study-start-pairing"]');ui.click('[data-action="study-reveal"]');
  assert.match(ui.$('#studyAnswer').textContent,/not a tested pairing|not tested compatibility/i);
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.win.document.activeElement?.id==='profilePairings');
  ui.click('[data-action="close-profile"]');
  await until(()=>ui.win.document.activeElement?.dataset.action==='study-open-profile');
  assert.equal(ui.$('#dishSelect').value,'fried-oyster-po-boy');
 }finally{ui.close();}
});
test('shared product and pairing guidance links are represented once with both evidence roles, in profile and practice',async()=>{
 const ui=await mount('?dish=hanger-steak&family=Water');
 try{
  ui.click('[data-card-id="san-pellegrino"] .card-open');
  const evidence=ui.$('.pairing-group--selected .pairing-editorial-evidence');
  const list=[...evidence.querySelectorAll('a')];
  assert.equal(list.length,2);
  assert.deepEqual(list.map(a=>a.href),['https://voodoobayou.com/menu/','https://www.sanpellegrino.com/s.pellegrino-water/origins']);
  assert.match(list[1].textContent,/Drink reference.*General pairing guidance/i);
  assert.match(list[1].getAttribute('aria-label'),/Hanger Steak.*opens in new tab/i);
  assert.match(evidence.textContent,/not a tested pairing/i);
  ui.click('[data-action="close-profile"]');
  ui.click('[data-action="study-start-pairing"]');ui.click('[data-action="study-reveal"]');
  assert.equal(ui.$('#studyAnswer .pairing-editorial-evidence').querySelectorAll('a').length,2);
 }finally{ui.close();}
});
test('shared venue listing already used for both dish and beverage does not duplicate a link or invent independent evidence',async()=>{
 const ui=await mount('?dish=gumbo');
 try{
  ui.click('[data-card-id="blackberry-lemonade"] .card-open');
  const evidence=ui.$('.pairing-group--selected .pairing-editorial-evidence');
  const links=[...evidence.querySelectorAll('a')];
  assert.equal(links.length,1);
  assert.equal(links[0].href,'https://voodoobayou.com/menu/');
  assert.match(links[0].textContent,/Menu components.*Drink reference/i);
  assert.match(evidence.textContent,/not.*tested/i);
 }finally{ui.close();}
});
