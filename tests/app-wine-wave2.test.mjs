import {expectedReferenceCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
const es=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['veuve-clicquot-rose','Veuve Clicquot Rose Brut Champagne NV',/NV.*February 1, 2026.*12.5%/,['Palate','Aroma','Finish']],
 ['moet-chandon','Moet & Chandon Imperial Brut Champagne NV',/NV.*December 1, 2024.*12%/,['Texture / palate','Aroma']],
 ['belle-glos-clark-telephone','Belle Glos Clark & Telephone Pinot Noir',/2023 vintage.*December 31, 2024.*14.9%/,['Texture / palate','Aroma']],
 ['abstract','Orin Swift Abstract',/2024 vintage.*July 1, 2026.*15.3%/,['Texture / palate','Aroma','Finish']],
 ['8-years-in-the-desert','Orin Swift 8 Years in the Desert',/2023 vintage.*December 31, 2025.*15.6%/,['Texture / palate','Aroma']],
];
test('five new exact dated wine references retain the distinct observed stages and do not imply venue vintage',()=>{
 for(const [id,name,label,stages] of cases){
 const e=es.find(x=>x.id===id);assert.equal(e.name,name);
 const r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.sampleYear,null);assert.match(r.dateLabel,label);assert.match(r.dateLabel,/sample date not stated/);assert.deepEqual(r.rows.map(x=>x.stage),stages);
 assert.equal(r.family,'Wine');assert.equal(r.checkedAt,'2026-12-25');
 assert.equal(getIndependentTastingReference({...e,name:name+' special edition'}),null);
 assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
 assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);
 }
 const normalized=normalizeCatalog({entries:es});
 const scope={family:'Wine',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true};
 for(const [stage,count] of ['Additional references','Additional aroma','Additional palate / texture','Additional finish'].map(stage=>[stage,expectedReferenceCount(stage,'Wine')]))assert.equal(filterCatalog(normalized,{...scope,tastingStage:stage}).length,count,stage);
 for(const id of ['moet-chandon','belle-glos-clark-telephone','8-years-in-the-desert'])assert.deepEqual(tastingMatchLines(normalized.find(e=>e.id===id),'','Additional finish'),[],id);
});
test('new Veuve Rosé finish is searchable with exact sample scope and does not fill missing Moët finish',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+finish&q=white+tea');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  ui.click('[data-drink-id="veuve-clicquot-rose"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/February 1, 2026.*12.5%/s);
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  ui.$('#profileCompare').open=true;
  const input=ui.$('#compareSearch');input.value='Moet';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="moet-chandon"]');
  assert.match(ui.$('#compareIndependentTasting').textContent,/Finish not separately recorded in this review/);
 }finally{ui.close();}
});
