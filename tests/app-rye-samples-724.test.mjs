import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['james-e-pepper-1776-rye-finished-in-sherry-casks','PXI','2018-04-05',['Palate','Aroma','Finish']],
 ['james-e-pepper-1776-barrel-proof-rye','114.6 proof','2017-02-08',['Texture / palate','Aroma','Finish']],
 ['james-e-pepper-1776-straight-rye','100 proof','May 20, 2018',['Palate','Aroma']],
 ['whistlepig-18-year-double-malt-rye','46%','September 2019',['Texture / palate','Aroma','Finish']],
 ['whistlepig-farmstock-rye','Crop 003','March 1, 2020',['Texture / palate','Finish']],
];
test('five rye samples retain exact stated release, dates and observed stages, no invented notes',()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-rye-724-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,227);assert.equal(ledger.total,232);assert.deepEqual(ledger.samples.map(r=>r.id),cases.map(x=>x[0]));
 for(const [id,identity,date,stages] of cases){const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.ok(r.dateLabel.includes(identity));assert.ok(r.dateLabel.includes(date));assert.deepEqual(r.rows.map(x=>x.stage),stages);const {id:_,...record}=ledger.samples.find(x=>x.id===id);assert.deepEqual(r,record);}
 assert.equal(tastingMatchLines(get('james-e-pepper-1776-straight-rye'),'honey','Additional finish').length,0);
 assert.equal(tastingMatchLines(get('whistlepig-farmstock-rye'),'coconut','Additional aroma').length,0);
 assert.match(getIndependentTastingReference(get('whistlepig-farmstock-rye')).rows[0].line,/water/i);
});
test('exact sherry-finished sample search retains PXI and historical proof separate from primary',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+finish&q=brown+paper+bag');try{
  const card=ui.$('.card-open[data-drink-id="james-e-pepper-1776-rye-finished-in-sherry-casks"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const note=ui.$('#profileIndependentTasting');assert.match(note.textContent,/PXI.*92 proof/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);assert.match(note.querySelector('a').getAttribute('href'),/sherry-finished-rye\/$/);
 }finally{ui.close();}
});
