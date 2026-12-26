import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['angels-envy-kentucky-straight-bourbon-finished-in-port-wine-barrels','November 17, 2020','43.3%','Texture / palate',/vanilla.*leather.*green peppercorn.*raisin/i],
 ['four-roses-bourbon-formerly-yellow-label','September 28, 2022','40%','Palate',/floral.*apricot.*peach/i],
 ['wl-weller-special-reserve','November 19, 2020','45%','Palate',/honey.*caramel.*vanilla.*fruit/i],
 ['knob-creek-bourbon','November 12, 2020','50%','Texture / palate',/oak.*green peppercorn.*vanilla.*caramel/i],
 ['michters-us1-small-batch-bourbon','November 29, 2025','45.7%','Texture / palate',/honey.*spice.*oak.*vanilla.*caramel/i],
];
test('five distinct core bourbon samples retain precise identity, source, stage, and disclosure',()=>{
 for(const [id,date,strength,stage,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(strength),id);assert.deepEqual(r.rows.map(x=>x.stage),[stage,'Aroma','Finish'],id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' other variant'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);assert.equal(e.strength.confirmation,'reference-bottling');
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-core-bourbon-511-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,186);assert.equal(ledger.total,191);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 assert.match(getIndependentTastingReference(get('wl-weller-special-reserve')).dateLabel,/purchase.*supplied.*unclear/);
 assert.match(getIndependentTastingReference(get('knob-creek-bourbon')).dateLabel,/specifically 9 Year/);
 assert.match(getIndependentTastingReference(get('michters-us1-small-batch-bourbon')).dateLabel,/700 mL/);
 assert.match(tastingMatchLines(get('four-roses-bourbon-formerly-yellow-label'),'lavender','Additional aroma')[0].line,/lavender/i);
 assert.deepEqual(tastingMatchLines(get('four-roses-bourbon-formerly-yellow-label'),'lavender','Additional palate / texture'),[]);
});
test('Bourbon additional aroma lavender opens only the 80-proof Four Roses core sample',async()=>{
 const ui=await mount('?family=Whiskey&category=Bourbon&tasting=1&tastingStage=Additional+aroma&q=lavender');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const card=ui.$('#catalogDeck .card-open[data-drink-id="four-roses-bourbon-formerly-yellow-label"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/40%.*producer-supplied.*not confirmation/is);assert.match(ref.textContent,/Aroma.*lavender/is);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://breakingbourbon.com/review/four-roses-bourbon');
 }finally{ui.close();}
});
