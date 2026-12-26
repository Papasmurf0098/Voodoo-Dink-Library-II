import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
const es=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['abita-purple-haze','Abita Purple Haze',/May 23, 2025.*May 14, 2026.*4.2%.*sample date not stated/,['Texture / palate','Aroma','Finish']],
 ['voodoo-ranger','Voodoo Ranger Juicy Haze IPA',/October 23, 2024.*7.5%.*sample date not stated/,['Palate','Aroma']],
 ['bud-light','Bud Light',/May 12, 2026.*sample date and ABV not stated/,['Texture / palate','Finish']],
 ['corona-light','Corona Light',/May 12, 2026.*sample date and ABV not stated/,['Texture / palate']],
 ['michelob-ultra','Michelob ULTRA',/May 12, 2026.*sample date and ABV not stated/,['Texture / palate']],
];
test('five contemporary beer observations distinguish reformulation, exact packaged expression and unavailable stages',()=>{
 for(const [id,name,label,stages] of cases){
  const e=es.find(x=>x.id===id);assert.equal(e.name,name);
  const r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.equal(r.family,'Beer');assert.equal(r.sampleYear,null);assert.match(r.dateLabel,label);assert.deepEqual(r.rows.map(x=>x.stage),stages);
  assert.equal(getIndependentTastingReference({...e,name:name+' Citrus Edition'}),null);
  assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
 }
 assert.match(getIndependentTastingReference(es.find(x=>x.id==='abita-purple-haze')).rows[2].line,/dry.*pucker|pucker.*dry/i);
 assert.match(getIndependentTastingReference(es.find(x=>x.id==='voodoo-ranger')).rows[1].line,/banana/i);
 // Preserve the original five-reference cohort checks independently of later additions.
 const baselineIds=new Set(cases.map(([id])=>id));
 const normalized=normalizeCatalog({entries:es.filter(e=>baselineIds.has(e.id))});
 const scope={family:'Beer',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true};
 for(const [stage,count] of [['Additional references',5],['Additional aroma',2],['Additional palate / texture',5],['Additional finish',2]])assert.equal(filterCatalog(normalized,{...scope,tastingStage:stage}).length,count,stage);
 assert.deepEqual(tastingMatchLines(normalized.find(e=>e.id==='voodoo-ranger'),'','Additional finish'),[]);
});
test('beer comparison and study keep sample strength distinct from conflicting venue menu and unavailable finish',async()=>{
 const ui=await mount('?family=Beer&tasting=1&tastingStage=Additional+finish');
 try{
  assert.equal(ui.$('#resultCount').textContent,'5 profiles');
  assert.equal(ui.$('[data-action="study-start"]').textContent,'Study additional finish (5)');
  ui.click('[data-drink-id="bud-light"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/sample date and ABV not stated/);assert.match(ref.textContent,/not confirmation of the current venue bottle/i);
  assert.match(ui.$('#profileService').textContent,/menu/i);
  ui.$('#profileCompare').open=true;
  const input=ui.$('#compareSearch');input.value='Michelob';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.click('[data-compare-id="michelob-ultra"]');
  assert.match(ui.$('#compareIndependentTasting').textContent,/Finish not separately recorded in this review/);
 }finally{ui.close();}
});
