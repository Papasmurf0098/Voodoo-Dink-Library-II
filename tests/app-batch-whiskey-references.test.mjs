import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['sagamore-spirit-rye-whiskey','Sagamore Spirit Rye Whiskey','June 24, 2025 · 46.5% Small Batch 2G sample','Batch-2G-USA-93-Proof-08-04-2025.aspx',/medium-to-full/i,/smoked peach tea/],
 ['sagamore-spirit-double-oak-rye','Sagamore Spirit Double Oak Rye','May 24, 2024 · 48.3% Double Oak batch 8AI sample','Batch-8AI-USA-96-6-Proof-08-01-2024.aspx',/medium-to-full/i,/walnut/],
 ['rabbit-hole-cavehill-bourbon','Rabbit Hole Cavehill Bourbon','March 20, 2025 · 47.5% four-grain sample','95-Proof-08-02-2025.aspx',/medium-to-full/i,/challah/],
 ['widow-jane-decadence','Widow Jane Decadence','July 23, 2025 · 45.5% maple-cask batch 2 sample','Batch-No2-USA-91-Proof-08-02-2025.aspx',/full/i,/hickory/],
 ['widow-jane-lucky-thirteen','Widow Jane Lucky Thirteen','July 21, 2025 · 46.5% blended sample, batch not stated','93-Proof-08-02-2025.aspx',/medium-to-full/i,/marzipan/],
];
test('five expression-specific samples add texture without implying a batch or venue pour match',()=>{
 for(const [id,name,date,url,body,finish] of cases){
  const e=data.find(x=>x.id===id);assert.equal(e.name,name);assert.match(e.tasting.body,/not (?:separately |established)/i);
  const ref=getIndependentTastingReference(e);assert.ok(ref,id);assert.equal(ref.dateLabel,date);assert.equal(ref.checkedAt,'2026-12-25');
  assert.equal(ref.sourceName,'Beverage Testing Institute');assert.ok(ref.sourceUrl.endsWith(url));assert.match(ref.rows.find(x=>x.stage==='Texture / palate').line,body);assert.match(ref.rows.find(x=>x.stage==='Finish').line,finish);
  assert.equal(getIndependentTastingReference({...e,name:name+' Private Barrel'}),null);
 }
 assert.equal(data.find(x=>x.id==='sagamore-spirit-rye-whiskey').strength.abv,41.5,'venue/reference listing unchanged');
});
test('batch scoped findings are directly searchable and comparable with no change to primary tasting',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+references&q=challah');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.match(ui.$('.card-tasting-match').textContent,/47.5% four-grain sample.*challah/is);
  ui.click('[data-drink-id="rabbit-hole-cavehill-bourbon"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  ui.$('#profileCompare').open=true;const q=ui.$('#compareSearch');q.value='Widow Jane Decadence';q.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="widow-jane-decadence"]');
  assert.match(ui.$('#compareIndependentTasting').textContent,/47.5% four-grain sample.*45.5% maple-cask batch 2 sample/is);
  const body=[...ui.$('#compareOutput').querySelectorAll('.compare-row')].find(r=>r.querySelector('h4')?.textContent==='Body');
  assert.match(body.textContent,/not separately established/i);
 }finally{ui.close();}
});
