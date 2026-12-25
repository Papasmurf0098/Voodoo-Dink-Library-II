import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))), byId=id=>entries.find(e=>e.id===id);
const cases=[
 ['old-forester-house-bourbon','Old Forester House Bourbon',/September 10, 2025.*86 proof.*venue variant and proof unconfirmed/,/green peppercorn/,null],
 ['old-forester-1910-old-fine-whisky','Old Forester 1910 Old Fine Whisky',/March 11, 2022.*93 proof.*tasting date not stated/,/banana/,46.5],
 ['old-forester-1920-prohibition-style','Old Forester 1920 Prohibition Style',/March 11, 2022.*115 proof.*tasting date not stated/,/cherry candy/,57.5],
 ['corazon-tequila-blanco','Corazón Tequila Blanco',/April 3, 2024.*NOM 1103.*40%/,/pineapple/,40],
 ['titos-handmade-vodka',"Tito's Handmade Vodka",/August 16, 2023.*40%/,/Full body, creamy texture/,40],
];
test('five additional samples retain exact identity, source and primary strength',()=>{
 for(const [id,name,date,palate,abv] of cases){
  const e=byId(id);assert.equal(e.name,name);const r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.match(r.dateLabel,date);assert.match(r.rows[0].line,palate);assert.equal(r.sampleYear,null);assert.equal(r.checkedAt,'2026-12-25');
  assert.equal(e.strength.abv??null,abv);
  assert.deepEqual(new Set(r.rows.map(x=>x.stage)),new Set([r.rows[0].stage,'Aroma','Finish']));
  assert.equal(getIndependentTastingReference({...e,name:name+' Limited Release'}),null);
  assert.equal(getIndependentTastingReference({...e,family:'Beer'}),null);
  assert.equal(e.research.sources.some(s=>s.url===r.sourceUrl),false);
 }
 assert.equal(byId('old-forester-house-bourbon').strength.confirmation,'label-required');
});
test('Corazón aroma and Tito texture are searchable only in matching independent stages',()=>{
 const s={family:'Spirit',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',query:'zucchini',tastingOnly:true,tastingStage:'Additional aroma'};
 assert.deepEqual(filterCatalog(entries,s).map(e=>e.id),['corazon-tequila-blanco']);
 assert.deepEqual(filterCatalog(entries,{...s,tastingStage:'Additional palate / texture'}),[]);
 assert.ok(filterCatalog(entries,{...s,query:'full body',tastingStage:'Additional palate / texture'}).some(e=>e.id==='titos-handmade-vodka'));
});
test('house Old Forester review cannot turn conditional sample proof into venue strength',async()=>{
 const ui=await mount('?drink=old-forester-house-bourbon');
 try{
  assert.match(ui.$('#profileIndependentTasting').textContent,/86 proof.*venue variant and proof unconfirmed/is);
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  assert.match(ui.$('#profileService').textContent,/Check bottle label/i);
 }finally{ui.close();}
});
