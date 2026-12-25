import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {pairingGuidance,pairingExamples} from '../js/pairing-guidance.js';
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8')),data=read('data/drinks.json').entries,food=read('data/food.json').dishes;
const oldWings=['high-west-campfire','iron-smoke-straight-bourbon-whiskey','compass-box-peat-monster','lagavulin-16-year','laphroaig-10-year','oban-14-year','nikka-taketsuru-pure-malt'];
const newWings=['thomas-schmitt','opera-prima','corona-light','funky-buddha-floridian','san-pellegrino'];
const collards=['beeker','kim-crawford','san-pellegrino'];
const ids=id=>data.filter(e=>!e.duplicateOf&&e.pairings.restaurant.some(p=>p.dishId===id)).map(e=>e.id).sort();
test('wings add exact wine, beer and water choices without losing seven whiskey references; collards gain exact three',()=>{
 assert.deepEqual(ids('wings'),[...oldWings,...newWings].sort());
 assert.deepEqual(ids('smokey-collards'),collards);
 const ledger=read('audits/pairing-expansion-2026-12-25-wings-collards.json');
 assert.equal(ledger.baselinePairings,802);assert.equal(ledger.addedPairings,8);assert.equal(ledger.activePairings,810);
 for(const row of ledger.additions){
  const entry=data.find(d=>d.id===row.drinkId),pair=entry.pairings.restaurant.find(p=>p.dishId===row.pair.dishId);
  assert.deepEqual(pair,row.pair);assert.equal(row.before,null);assert.equal(pair.conditional,true);
  assert.ok(entry.research.flavorCheck.evidenceUrls.includes(pair.editorialReview.drinkSourceUrl));
  assert.match(pair.editorialReview.scope,/not a tested pairing/i);
  if(pair.dishId==='wings')assert.match(pair.editorialReview.dishFacts,/Buffalo sauce.*blue cheese.*celery.*special.*not restat/i);
  else assert.match(pair.editorialReview.dishFacts,/regular.*pork.*special.*ham hock.*not specified/i);
 }
 const qba=data.find(d=>d.id==='thomas-schmitt').pairings.restaurant.find(p=>p.dishId==='wings');
 assert.match(qba.reason,/QbA.*confirm.*label/i);assert.match(qba.editorialReview.drinkFacts,/Dry.*Kabinett.*not established/i);
 const wine=data.find(d=>d.id==='thomas-schmitt');assert.match(pairingGuidance(wine,qba).join(' '),/Alcohol may intensify chile heat/i);
 const water=data.find(d=>d.id==='san-pellegrino');assert.doesNotMatch(pairingGuidance(water,water.pairings.restaurant.find(p=>p.dishId==='wings')).join(' '),/Alcohol may|Hop bitterness/i);
 assert.deepEqual(ids('red-beans-rice'),['mannequin','meiomi','san-pellegrino']);
 assert.equal(food.find(d=>d.id==='wings').components,'Buffalo sauce, blue cheese and celery');
 assert.ok(readFileSync(new URL('data/drinks.json',root)).equals(readFileSync(new URL('drinks.json',root))));
});
test('plate-specific wing suggestions now cover wine, beer, whiskey and a nonalcoholic option',()=>{
 const examples=pairingExamples(data,'wings');
 assert.equal(examples.length,5);
 assert.deepEqual(new Set(examples.map(x=>x.style)),new Set(['Wine','Beer / ready-to-drink','Whiskey / spirit','Non-alcoholic menu option']));
});
test('lunch chicken and collards share exact water reference without treating special as regular prep',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const s=ui.$('#tablePairingSelect');s.value='smokey-collards';s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'6 profiles');
  assert.deepEqual([...ui.win.document.querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId),['san-pellegrino']);
  assert.match(ui.$('#tablePairingCount').textContent,/1 reviewed profile/);
  assert.match(ui.$('#tablePairingProgram').textContent,/ordinary dish.*regular preparation/i);
  assert.match(ui.$('#tablePairingResults').textContent,/non-alcoholic/i);
 }finally{ui.close();}
});
