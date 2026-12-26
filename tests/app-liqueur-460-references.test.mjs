import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['aperol','January 30, 2025','11%',['Palate','Aroma','Finish'],/bittersweet.*salinity/i],
 ['grand-marnier-cordon-rouge','November 7, 2024','40%',['Texture / palate','Aroma','Finish'],/marmalade.*coffee/i],
 ['green-chartreuse','June 6, 2024','55%',['Palate','Aroma','Finish'],/mint.*anise/i],
 ['yellow-chartreuse','June 6, 2024','43%',['Palate','Aroma','Finish'],/honey.*mint/i],
 ['cynar-70-proof','2024','35%',['Texture / palate','Aroma','Finish'],/velvety.*herbal/i],
];
test('five exact separately reviewed aperitif and liqueur samples preserve stage and identity boundaries',()=>{
 for(const [id,date,abv,stages,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(abv),id);assert.deepEqual(r.rows.map(x=>x.stage),stages,id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' other expression'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-liqueur-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,161);assert.equal(ledger.total,166);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 assert.notEqual(getIndependentTastingReference(get('green-chartreuse')).sourceUrl,getIndependentTastingReference(get('yellow-chartreuse')).sourceUrl);
 assert.deepEqual(tastingMatchLines(get('cynar-70-proof'),'chicory','Additional palate / texture'),[]);
 assert.match(tastingMatchLines(get('cynar-70-proof'),'chicory','Additional aroma')[0].field,/Aroma/);
});
test('Cynar 70 chicory aroma opens only its exact dated independent source',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+aroma&q=chicory');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const card=ui.$('#catalogDeck .card-open[data-drink-id="cynar-70-proof"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/2024 IWSC.*70 Proof.*35%.*not confirmation/is);assert.match(ref.textContent,/Aroma.*chicory/is);assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.iwsc.net/results/detail/152207/cynar-70-proof-liqueur');
 }finally{ui.close();}
});
