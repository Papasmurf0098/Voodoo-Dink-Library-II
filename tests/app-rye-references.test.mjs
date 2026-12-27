import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['belle-meade-sour-mash-straight-bourbon-whiskey','Belle Meade Sour Mash Straight Bourbon Whiskey','July 22, 2026 · 45.2% reference sample','90-4-Proof-08-02-2026.aspx',/medium-to-full/,/cornbread/],
 ['rittenhouse-rye-bottled-in-bond','Rittenhouse Rye Bottled-in-Bond','July 22, 2025 · 50% reference sample','100-Proof-08-04-2025.aspx',/full/i,/mocha/],
 ['whistlepig-piggyback-6-year-rye','WhistlePig PiggyBack 6 Year Rye','July 29, 2026 · 48.28% reference sample','96-56-Proof-08-04-2026.aspx',/full/i,/ginseng/],
 ['whistlepig-10-year','WhistlePig 10 Year','July 29, 2026 · 50% standard small-batch blended rye sample','100-Proof-08-04-2026.aspx',/medium-to-full/,/sassafras/],
 ['whistlepig-15-year-estate-oak-rye','WhistlePig 15 Year Estate Oak Rye','July 28, 2026 · 46% reference sample','92-Proof-08-04-2026.aspx',/medium-to-full/,/apricot/],
];
test('modern core rye sample references cover five exact profiles, excluding private barrel and alternate expressions',()=>{
 for(const [id,name,date,url,body,finish] of cases){
  const e=data.find(e=>e.id===id);assert.equal(e.name,name);assert.match(e.tasting.body,/not established/i);
  const ref=getIndependentTastingReference(e);assert.ok(ref,id);
  assert.equal(ref.dateLabel,date);assert.equal(ref.sourceName,'Beverage Testing Institute');assert.equal(ref.checkedAt,'2026-12-25');
  assert.ok(ref.sourceUrl.endsWith(url));assert.match(ref.rows.find(x=>x.stage==='Texture / palate').line,body);assert.match(ref.rows.find(x=>x.stage==='Finish').line,finish);
  assert.equal(getIndependentTastingReference({...e,name:name+' Private Barrel'}),null);
 }
 for(const id of ['whistlepig-12-year-private-barrel-old-world-style-rye-selection'])
  assert.equal(getIndependentTastingReference(data.find(e=>e.id===id)),null);
 // Belle Meade single barrel has its own 2026 independent reference, not the BTI core expression.
 const belle=getIndependentTastingReference(data.find(e=>e.id==='belle-meade-single-barrel-bourbon'));
 assert.equal(belle.sourceName,'Mark Pringle / The People’s Bourbon Review');
 assert.match(belle.dateLabel,/barrel 547185.*bottle 43.*121.74 proof/);
 // Later historical tastings have their own exact identities and must never inherit this modern BTI cohort.
 for(const [id,source,year,scope] of [
  ['whistlepig-18-year-double-malt-rye','WhiskyCast','2019',/18-year Double Malt 46%/],
  ['whistlepig-farmstock-rye','Kara Newman / Wine Enthusiast Buying Guide','2020',/Farmstock Rye Crop 003, 43%/]
 ]){
  const e=data.find(e=>e.id===id),ref=getIndependentTastingReference(e);
  assert.equal(ref.sourceName,source);assert.equal(ref.sampleYear,year);assert.match(ref.dateLabel,scope);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Alternate Expression'}),null);
 }
});
test('rye reference search and comparison remain exact, separate from standard body and venue strength',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+references&q=ginseng');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.match(ui.$('.card-tasting-match').textContent,/48.28%.*ginseng/is);
  ui.click('[data-drink-id="whistlepig-piggyback-6-year-rye"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const narrow=ui.$('#profileIndependentTasting');assert.match(narrow.textContent,/July 29, 2026.*48.28%.*not confirmation/is);
  ui.$('#profileCompare').open=true;const q=ui.$('#compareSearch');q.value='WhistlePig 10 Year';q.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="whistlepig-10-year"]');
  const compared=ui.$('#compareIndependentTasting');assert.match(compared.textContent,/48.28% reference sample.*50% standard small-batch blended rye sample/is);
  assert.match(compared.textContent,/sassafras/i);
  const rows=[...ui.$('#compareOutput').querySelectorAll('.compare-row')];
  assert.match(rows.find(r=>r.querySelector('h4')?.textContent==='Body').textContent,/Not established by source/);
 }finally{ui.close();}
});
