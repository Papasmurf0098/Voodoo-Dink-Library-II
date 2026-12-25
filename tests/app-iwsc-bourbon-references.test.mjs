import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['1792-small-batch','2026','46.85%',['Texture / palate','Aroma','Finish'],/dark fruit.*cocoa/i,/full body/i],
 ['colonel-eh-taylor-jr-small-batch','2023','50%',['Palate','Aroma','Finish'],/pineapple/i,/chile-like warmth/i],
 ['colonel-eh-taylor-jr-single-barrel','2023','50%',['Recorded flavor context','Aroma'],/earthy/i,/vanilla.*citrus.*toasted oak/i],
 ['elijah-craig-toasted-barrel','2023','47%',['Texture / palate','Aroma','Recorded length context'],/date.*raisin/i,/velvety.*butterscotch/i],
 ['wild-turkey-rare-breed','2023','58.4%',['Palate','Aroma'],/vanilla.*caramel/i,/dark chocolate/i],
];
test('five distinct judged bourbon samples add scoped tasting notes without inheriting missing stages or alternate expressions',()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-bourbon-iwsc-2026-12-25.json',root),'utf8'));
 assert.deepEqual(ledger.samples.map(r=>r.id),cases.map(row=>row[0]));
 for(const [id,year,abv,stages,nose,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);
  const {id:ledgerId,...recorded}=ledger.samples.find(row=>row.id===id);assert.equal(ledgerId,id);assert.deepEqual(r,recorded);
  assert.equal(r.sourceName,'International Wine & Spirit Competition');assert.equal(r.sampleYear,year);assert.ok(r.dateLabel.includes(abv));assert.match(r.dateLabel,/750 mL.*unstated/i);
  assert.deepEqual(r.rows.map(x=>x.stage),stages);assert.match(r.rows.find(x=>x.stage==='Aroma').line,nose);assert.match(r.rows[0].line,leading);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' other expression'}),null);
  assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),'separate from primary audit');
 }
 const single=get('colonel-eh-taylor-jr-single-barrel');
 assert.match(tastingMatchLines(single,'vanilla','Additional references')[0].field,/Recorded flavor context/);
 assert.deepEqual(tastingMatchLines(single,'vanilla','Additional palate / texture'),[]);
 assert.deepEqual(tastingMatchLines(single,'','Additional finish'),[]);
 assert.deepEqual(tastingMatchLines(get('elijah-craig-toasted-barrel'),'','Additional finish'),[]);
 assert.deepEqual(tastingMatchLines(get('wild-turkey-rare-breed'),'','Additional finish'),[]);
});
test('exact 1792 review aroma and dated finish are discoverable without transferring notes to primary reference',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+aroma&q=rose+nutmeg');
 try{
  const cards=[...ui.win.document.querySelectorAll('#catalogDeck .card-open')].map(x=>x.dataset.drinkId);
  assert.ok(cards.includes('1792-small-batch'));
  ui.click('#catalogDeck .card-open[data-drink-id="1792-small-batch"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');
  assert.match(ref.textContent,/2026 IWSC.*46\.85%.*750 mL.*not confirmation/is);
  assert.match(ref.textContent,/aroma first.*rose-like floral/is);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.iwsc.net/results/detail/175364/1792-small-batch-kentucky-straight-bourbon-whiskey');
 }finally{ui.close();}
});
