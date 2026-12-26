import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const samples=[
 ['balcones-texas-pot-still-bourbon','46%','April 2019',['Texture / palate','Aroma','Finish']],
 ['yellowstone-select','46.5%','September 14, 2023',['Texture / palate','Aroma','Finish']],
 ['wild-turkey-longbranch','43%','July 1, 2021',['Palate','Aroma']],
 ['smooth-ambler-contradiction-bourbon','100 proof','August 2, 2016',['Palate','Aroma','Finish']],
 ['sazerac-rye-6-year','45%','March 1, 2020',['Palate','Aroma','Finish']]
];
test('five distinct American whiskey tastings preserve dates, exact expressions and unstated fields',()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-american-whiskey-740-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,242);assert.equal(ledger.total,247);
 for(const [id,proof,date,stages] of samples){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.equal(r.family,'Whiskey');
  assert.ok(r.dateLabel.includes(proof));assert.ok(r.dateLabel.includes(date));assert.deepEqual(r.rows.map(x=>x.stage),stages);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Variant'}),null);
  const {id:_,...record}=ledger.samples.find(x=>x.id===id);assert.deepEqual(r,record);
 }
 assert.match(getIndependentTastingReference(get('smooth-ambler-contradiction-bourbon')).dateLabel,/Batch 6.*company-provided/);
 assert.match(getIndependentTastingReference(get('sazerac-rye-6-year')).dateLabel,/age not stated/);
 assert.equal(tastingMatchLines(get('wild-turkey-longbranch'),'cookie dough','Additional finish').length,0);
 assert.match(getIndependentTastingReference(get('wild-turkey-longbranch')).rows[0].line,/water/i);
 const balcones=get('balcones-texas-pot-still-bourbon');
 assert.match(getIndependentTastingReference(balcones).rows[0].line,/Thick, oily mouthfeel/);
 for(const term of ['body','bodied','weight'])assert.equal(tastingMatchLines(balcones,term,'Additional references').length,0,'source did not specify body or weight');
});
test('the historical Contradiction palate search opens the batch-specific review and keeps source context',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=bubble+gum');
 try{
  const card=ui.$('.card-open[data-drink-id="smooth-ambler-contradiction-bourbon"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const note=ui.$('#profileIndependentTasting');
  assert.match(note.textContent,/Batch 6.*100 proof/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);
  assert.match(note.querySelector('a').href,/smooth-ambler-contradiction$/);
 }finally{ui.close();}
});
