import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['auchentoshan-12-year','2026','40%',['Palate','Aroma','Finish'],/olive brine/i],
 ['auchentoshan-18-year','2024','43%',['Palate','Aroma','Finish'],/fruity.*bitterness/i],
 ['hakushu-12-year','2026','43%',['Texture / palate','Aroma','Recorded flavor context','Finish'],/caramel.*lemon/i],
 ['nikka-coffey-grain-whisky','2025','45%',['Texture / palate','Aroma'],/coconut/i],
 ['laphroaig-10-year',null,'43%',['Texture / palate','Aroma','Finish'],/honey.*caramel.*salt/i],
];
test('five additional exact world whisky samples retain their reported source stages and strength scope',()=>{
 for(const [id,year,abv,stages,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.equal(r.sampleYear,year,id);assert.ok(r.dateLabel.includes(abv),id);assert.deepEqual(r.rows.map(x=>x.stage),stages,id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' unrelated edition'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-world-whisky-2026-12-26.json',root),'utf8'));
 assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 assert.equal(ledger.baselineTotal,156);assert.equal(ledger.total,161);assert.equal(ledger.added,5);
 assert.deepEqual(tastingMatchLines(get('nikka-coffey-grain-whisky'),'','Additional finish'),[]);
 assert.deepEqual(tastingMatchLines(get('hakushu-12-year'),'grassy','Additional palate / texture'),[]);
 assert.match(tastingMatchLines(get('hakushu-12-year'),'grassy','Additional references')[0].field,/Recorded flavor context/);
});
test('stage-specific search opens the exact independent sample while keeping primary profile separate',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=olive+brine');
 try{
  const cards=[...ui.win.document.querySelectorAll('#catalogDeck .card-open')].map(x=>x.dataset.drinkId);assert.ok(cards.includes('auchentoshan-12-year'));
  ui.click('#catalogDeck .card-open[data-drink-id="auchentoshan-12-year"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/2026 IWSC.*40%.*700 mL.*not confirmation/is);assert.match(ref.textContent,/palate.*olive brine/is);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://iwsc.net/results/detail/171615/double-cask-12-yo-single-malt-scotch-whisky');
 }finally{ui.close();}
});
