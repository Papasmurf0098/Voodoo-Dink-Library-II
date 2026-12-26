import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['old-forester-1870-original-batch','January 6, 2015','90 proof',/fruit.*caramel.*oak/i,/company-supplied/],
 ['old-forester-1897-bottled-in-bond','July 4, 2015','100 proof',/dark fruit.*caramel.*vanilla/i,/company-supplied/],
 ['mellow-corn','September 5, 2016','100 proof',/corn.*vanilla.*banana/i,/company-supplied/],
 ['russells-reserve-10-year-old-bourbon','June 2, 2006','45%',/corn.*butterscotch.*maple/i,/blind.*historical|historical.*blind/i],
 ['widow-jane-10-year','July 22, 2026','45.5%',/fig.*caramel.*maple/i,/batch unstated/],
];
test('five independent exact whiskey samples have dated source and scope with stages kept separate',()=>{
 for(const [id,date,strength,leading,scope] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(strength),id);assert.match(r.dateLabel,scope,id);
  assert.deepEqual(r.rows.map(x=>x.stage),['Texture / palate','Aroma','Finish'],id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' variant'}),null);
  assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);
  assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
  assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl),id);
  assert.equal(e.strength.confirmation,'reference-bottling');
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-five-whiskeys-656-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,196);assert.equal(ledger.total,201);assert.equal(ledger.added,5);
 assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(x=>x[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 assert.match(tastingMatchLines(get('mellow-corn'),'banana','Additional palate / texture')[0].line,/banana/i);
 assert.deepEqual(tastingMatchLines(get('old-forester-1870-original-batch'),'nutmeg','Additional palate / texture'),[]);
 assert.match(tastingMatchLines(get('old-forester-1870-original-batch'),'nutmeg','Additional finish')[0].line,/nutmeg/i);
});
test('additional-only search for plantain in Mellow Corn aroma opens original scoped independent card',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+aroma&q=plantain');
 try{
  const card=ui.$('#catalogDeck .card-open[data-drink-id="mellow-corn"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/September 5, 2016.*100 proof.*not confirmation/is);assert.match(ref.textContent,/Aroma.*plantain/i);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.breakingbourbon.com/review/mellow-corn-whiskey');
 }finally{ui.close();}
});
