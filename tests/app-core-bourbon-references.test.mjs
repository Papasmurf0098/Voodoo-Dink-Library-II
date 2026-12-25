import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,until,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const cases=[
 ['basil-hayden','Basil Hayden','January 3, 2025',40,/thin.*peach/i],
 ['woodford-reserve-kentucky-straight-bourbon-whiskey','Woodford Reserve Kentucky Straight Bourbon Whiskey','March 21, 2025',45.2,/watery.*orange/i],
 ['makers-mark',"Maker's Mark",'September 18, 2024',45,/dark cherry/i],
 ['buffalo-trace-bourbon','Buffalo Trace Bourbon','July 24, 2024',45,/summer fruit/i],
 ['four-roses-small-batch','Four Roses Small Batch','April 20, 2025',45,/soft.*silk/i],
 ['elijah-craig-small-batch','Elijah Craig Small Batch','July 21, 2025',47,/full.*butter/i],
];
test('six distinct core bourbon references retain exact source dates, stage boundaries and original reference strength',()=>{
 for(const [id,name,date,abv,palate] of cases){
  const e=entries.find(x=>x.id===id);
  assert.equal(e.name,name);assert.equal(e.strength.abv,abv);
  const ref=getIndependentTastingReference(e);assert.ok(ref,id);
  assert.ok(ref.dateLabel.includes(date));assert.equal(ref.checkedAt,'2026-12-25');
  assert.deepEqual(new Set(ref.rows.map(r=>r.stage)),new Set(['Aroma','Texture / palate','Finish']));
  assert.match(ref.rows.find(r=>r.stage==='Texture / palate').line,palate);
  assert.equal(getIndependentTastingReference({...e,name:name+' Limited Release'}),null);
  assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
  assert.match(ref.sourceUrl,/^https:\/\/(www\.breakingbourbon\.com|thewhiskeywash\.com|www\.tastings\.com)\//);
 }
 const woodford=getIndependentTastingReference(entries.find(e=>e.id===cases[1][0]));
 assert.match(woodford.dateLabel,/6469.*0208/);assert.match(woodford.dateLabel,/sample date not stated/i);
 const ec=getIndependentTastingReference(entries.find(e=>e.id==='elijah-craig-small-batch'));
 assert.match(ec.dateLabel,/duration/i);assert.doesNotMatch(ec.rows.find(r=>r.stage==='Finish').line,/long|short|medium/i);
});
test('a distinct review aroma is searchable without rewriting producer tasting and exact stage remains separate',()=>{
 const state={family:'Whiskey',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',query:'squash',tastingOnly:true,tastingStage:'Additional aroma'};
 assert.deepEqual(filterCatalog(entries,state).map(e=>e.id),['basil-hayden']);
 assert.deepEqual(filterCatalog(entries,{...state,tastingStage:'Additional palate / texture'}),[]);
 const e=entries.find(x=>x.id==='basil-hayden');
 assert.equal(e.tasting.body,'Not established by cited source');
});
test('Woodford reviewer texture and producer body remain distinct in the actual profile',async()=>{
 const ui=await mount('?drink=woodford-reserve-kentucky-straight-bourbon-whiskey');
 try{
  assert.match(ui.$('#profileIndependentTasting').textContent,/watery.*orange/i);
  assert.match(ui.$('#profileIndependentTasting').textContent,/6469.*0208/);
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  assert.match(ui.$('#profileTasting').textContent,/Chewy, rounded producer reference/i);
 }finally{ui.close();}
});
