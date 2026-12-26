import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['high-west-double-rye','January 19, 2021','46%',['Palate','Aroma','Finish'],/honey.*rye spice/i],
 ['high-west-rendezvous-rye','June 23, 2021','46%',['Palate','Aroma','Finish'],/cranberry.*graham/i],
 ['high-west-campfire','February 6, 2024','22G01',['Palate','Aroma','Finish'],/white pepper.*smoke/i],
 ['old-forester-rye','February 7, 2019','50%',['Palate','Aroma','Finish'],/banana.*cocoa/i],
 ['high-west-american-prairie','2021','46%',['Recorded flavor context','Aroma','Finish'],/nutty.*fruit/i],
];
test('five exact release-scoped American whiskey observations are independent and retain recorded stages',()=>{
 for(const [id,date,scope,stages,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(scope),id);assert.deepEqual(r.rows.map(x=>x.stage),stages,id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' private selection'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-american-whisky-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,166);assert.equal(ledger.total,171);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 const prairie=get('high-west-american-prairie');assert.deepEqual(tastingMatchLines(prairie,'nutty','Additional palate / texture'),[]);assert.equal(tastingMatchLines(prairie,'nutty','Additional references')[0].field,'Recorded flavor context');
 assert.match(tastingMatchLines(get('high-west-double-rye'),'dill','Additional aroma')[0].line,/dill/i);
 assert.deepEqual(tastingMatchLines(get('high-west-double-rye'),'dill','Additional palate / texture'),[]);
});
test('additional whiskey palate query opens exact 2021 Rendezvous release, not another blend',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=cranberry');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const card=ui.$('#catalogDeck .card-open[data-drink-id="high-west-rendezvous-rye"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/2021 release.*46%.*not confirmation/is);assert.match(ref.textContent,/Palate.*cranberry/is);assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.breakingbourbon.com/review/high-west-rendezvous-rye-2021-release');
 }finally{ui.close();}
});
