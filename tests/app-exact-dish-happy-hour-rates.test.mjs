import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
import {validateFood} from '../js/data.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const get=id=>food.find(d=>d.id===id);
const scope='program:happy-hour',bites='program:happy-hour-bar-bites',oysters='program:happy-hour-oysters',wings='program:happy-hour-wings';
const expected=new Map([
 ['biscuits',['$9.99',bites]],['eggs',['$9.99',bites]],['cornbread',['$9.99',bites]],['gumbo',['$9.99',bites]],['pear',['$9.99',bites]],['gator',['$9.99',bites]],['burger',['$9.99',bites]],['garden-district-ceviche',['$12',bites]],
 ['wings',['$1.30 listing',wings]],['raw-oysters',['$1.55 each',oysters]],['wood-oysters',['$2.30 each',oysters]],['frenchmen-fried-oysters',['$2.10 each',oysters]],['oysters-rockefeller',['$2.30 each',oysters]]
]);
test('only 13 exact HTML special records receive scoped rates with special portion and timing',()=>{
 assert.equal(typeof cat.getPublishedDishHappyHourRate,'function');
 for(const d of food){
  const r=cat.getPublishedDishHappyHourRate(d,scope),expect=expected.get(d.id);
  if(!expect){assert.equal(r,null,d.id);continue;}
  assert.equal(r.rate,expect[0],d.id);assert.equal(r.checkedAt,'2026-12-26');assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');assert.deepEqual(cat.getPublishedDishHappyHourRate(d,expect[1]),r);
  for(const s of [bites,oysters,wings].filter(s=>s!==expect[1]))assert.equal(cat.getPublishedDishHappyHourRate(d,s),null);
  for(const s of ['','Lunch','Dinner','program:fat-tuesdays','program:wild-oyster-wednesday','constructor'])assert.equal(cat.getPublishedDishHappyHourRate(d,s),null);
  if(expect[1]===oysters)assert.match(r.detail,/4–7 PM.*minimum.*3/i);
 }
 for(const [id,re] of [['burger',/single patty/i],['pear',/lunch portion/i],['gumbo',/cup/i],['oysters-rockefeller',/wood-fired.*Rockefeller.*not.*standalone/i],['wings',/minimum.*3/i],['garden-district-ceviche',/separate.*portion/i]])assert.match(cat.getPublishedDishHappyHourRate(get(id),scope).detail,re);
 const d=get('wings');for(const x of [null,{...d,id:'constructor'},{...d,status:'not-found'},{...d,serviceEvidence:[]},{...d,serviceEvidence:d.serviceEvidence.map(n=>({...n,sourceUrl:'https://voodoobayou.com/other/'}))}])assert.equal(cat.getPublishedDishHappyHourRate(x,scope),null);
 const ledger=JSON.parse(readFileSync(new URL('audits/exact-dish-happy-hour-rates-2026-12-26.json',root),'utf8'));assert.equal(ledger.records.length,13);
 for(const r of ledger.records){assert.equal(r.rate,expected.get(r.id)[0]);assert.equal(r.section,expected.get(r.id)[1]);}
});
const choose=(ui,value)=>{const n=ui.$('#dishServiceSelect');n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const prices=ui=>[...ui.win.document.querySelectorAll('#dishLookupResults .dish-program-rate[data-program="happy-hour"]')];
test('special lookup rows expose exact amounts/portions only in active Happy Hour scopes',async()=>{
 const ui=await mount('?family=Wine');
 try{
  const url=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  choose(ui,scope);assert.match(ui.$('#dishLookupCount').textContent,/13 dishes · Showing 8/);assert.equal(prices(ui).length,8);ui.click('[data-action="dish-lookup-more"]');assert.match(ui.$('#dishLookupCount').textContent,/13 dishes · Showing 13/);assert.equal(prices(ui).length,13);
  for(const p of prices(ui)){const id=p.closest('[data-dish]').dataset.dish;assert.ok(p.textContent.includes(expected.get(id)[0]),id);assert.match(p.textContent,/published special/i);assert.match(ui.$('#dishProgramPriceScope').textContent,/Published Happy Hour.*2026-12-26.*confirm/i);}
  assert.match(ui.$('[data-dish="burger"] .dish-program-rate').textContent,/\$9\.99.*single patty/i);
  choose(ui,oysters);assert.equal(prices(ui).length,4);assert.match(ui.$('[data-dish="oysters-rockefeller"] .dish-program-rate').textContent,/wood-fired.*Rockefeller.*not.*standalone/i);
  choose(ui,'program:wild-oyster-wednesday');assert.equal(prices(ui).length,0);
  choose(ui,'Lunch');assert.equal(prices(ui).length,0);assert.equal(ui.win.location.href,url);assert.equal(JSON.stringify(ui.win.localStorage),storage);
 }finally{ui.close();}
});
test('selected dish and paired profile show the amount in only the exact source note, retaining other service notes',async()=>{
 const ui=await mount('?dish=raw-oysters');
 try{
  const ev=ui.$('#selectedDish .dish-service-evidence');ui.click('#selectedDish .dish-service-evidence summary');
  const nodes=ev.querySelectorAll('.dish-evidence-rate[data-program="happy-hour"]');assert.equal(nodes.length,1);
  assert.equal(nodes[0].closest('li').querySelector('h4').textContent,'Happy Hour oysters');
  assert.match(nodes[0].textContent,/\$1\.55 each.*4–7 PM.*minimum.*3.*2026-12-26.*confirm/i);
  assert.ok([...ev.querySelectorAll('h4')].some(n=>/Wednesday/i.test(n.textContent)));
  ui.click('#catalogDeck .card-open');await until(()=>ui.$('#profileService'));const ref=ui.$('#profileService .dish-evidence-rate');assert.ok(ref);assert.match(ref.textContent,/\$1\.55 each/);
 }finally{ui.close();}
 const x=await mount('?dish=cajun-crab-hushpuppies');try{assert.equal(x.win.document.querySelectorAll('#selectedDish .dish-evidence-rate').length,0);}finally{x.close();}
});
