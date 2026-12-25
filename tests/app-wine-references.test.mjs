import {expectedReferenceCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
const es=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['kim-crawford','Kim Crawford Sauvignon Blanc','2025',/2024 vintage.*September 11, 2025.*13.5%/,['Texture / palate','Aroma','Finish']],
 ['meiomi','Meiomi Pinot Noir',null,/2023 vintage.*December 31, 2025.*14.5%.*sample date not stated/,['Palate','Aroma','Finish']],
 ['perrier-jouet','Perrier-Jouet Grand Brut Champagne NV',null,/NV.*October 1, 2024.*12.5%.*sample date not stated/,['Texture / palate']],
 ['veuve-clicquot-yellow-label','Veuve Clicquot Yellow Label Brut Champagne NV',null,/NV.*December 1, 2024.*12.5%.*sample date not stated/,['Texture / palate','Aroma']],
 ['darioush','Darioush Signature Cabernet Sauvignon',null,/2021 vintage.*April 1, 2025.*15.4%.*sample date not stated/,['Texture / palate','Finish']],
];
test('five exact wine samples separate vintage from review date and preserve unavailable stages',()=>{
 for(const [id,name,year,label,stages] of cases){
 const e=es.find(x=>x.id===id);assert.equal(e.name,name);
 const r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.sampleYear,year);assert.match(r.dateLabel,label);assert.deepEqual(r.rows.map(x=>x.stage),stages);
 assert.equal(r.family,'Wine');assert.equal(r.checkedAt,'2026-12-25');
 assert.equal(getIndependentTastingReference({...e,name:name+' special edition'}),null);
 assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
 assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);
 }
 const normalized=normalizeCatalog({entries:es});
 const scope={family:'Wine',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true};
 for(const [stage,count] of ['Additional references','Additional aroma','Additional palate / texture','Additional finish'].map(stage=>[stage,expectedReferenceCount(stage,'Wine')]))assert.equal(filterCatalog(normalized,{...scope,tastingStage:stage}).length,count,stage);
 const p=normalized.find(e=>e.id==='perrier-jouet');assert.deepEqual(tastingMatchLines(p,'','Additional aroma'),[]);assert.deepEqual(tastingMatchLines(p,'','Additional finish'),[]);
});
test('wine-specific independent practice and comparison preserve exact vintage and missing finish',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+finish');
 try{
  assert.equal(ui.$('#resultCount').textContent,expectedReferenceCount('Additional finish','Wine')+' profiles');
  assert.equal(ui.$('[data-action="study-start"]').textContent,'Study additional finish ('+expectedReferenceCount('Additional finish','Wine')+')');
  ui.click('[data-drink-id="kim-crawford"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/2024 vintage.*September 11, 2025.*13.5%/s);
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  ui.$('#profileCompare').open=true;
  const input=ui.$('#compareSearch');input.value='Perrier';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="perrier-jouet"]');
  const note=ui.$('#compareIndependentTasting');
  assert.match(note.textContent,/Finish not separately recorded in this review/);
  assert.match(note.textContent,/October 1, 2024/);
  assert.match(note.textContent,/September 11, 2025/);
 }finally{ui.close();}
});
