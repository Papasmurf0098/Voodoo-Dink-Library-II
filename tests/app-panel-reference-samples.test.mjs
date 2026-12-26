import {expectedReferenceCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines,filterCatalog} from '../js/catalog.js';
const es=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const byId=id=>es.find(e=>e.id===id);
const cases=[
 ['few-straight-bourbon','FEW Straight Bourbon','Beverage Testing Institute',/July 16, 2025.*46.5%/,['Texture / palate','Finish','Aroma']],
 ['patron-silver','PATRÓN Silver','Bon Appétit tasting panel',/May 16, 2025.*proof not stated/,['Texture / palate','Finish']],
 ['grey-goose-vodka','Grey Goose Vodka','Bon Appétit tasting panel',/May 2024.*December 8, 2026.*chilled/,['Texture / palate','Aroma']],
 ['svedka-vodka','SVEDKA Vodka','Bon Appétit tasting panel',/May 2024.*chilled.*formulation unconfirmed/,['Texture / palate','Aroma']],
 ['ketel-one-vodka','Ketel One Vodka','Bon Appétit tasting panel',/May 2024.*December 8, 2026.*chilled/,['Palate','Finish']],
];
test('five new exact independent references preserve chilled panel and edition scope without inventing unstated stages',()=>{
 for(const [id,name,source,date,stages] of cases){
  const e=byId(id);assert.equal(e.name,name);const r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.equal(r.sourceName,source);assert.match(r.dateLabel,date);assert.equal(r.checkedAt,'2026-12-25');
  assert.deepEqual(r.rows.map(x=>x.stage),stages);
  assert.equal(getIndependentTastingReference({...e,name:name+' flavored variant'}),null);
  if(source==='Bon Appétit tasting panel')assert.equal(r.sampleYear,null,'publication date is not a sample date');
 }
 assert.match(getIndependentTastingReference(byId('few-straight-bourbon')).rows[0].line,/medium-to-full body/i);
 assert.match(getIndependentTastingReference(byId('patron-silver')).rows[0].line,/velvety/i);
 assert.match(getIndependentTastingReference(byId('svedka-vodka')).rows[0].line,/full body/i);
 assert.match(getIndependentTastingReference(byId('ketel-one-vodka')).rows[1].line,/long.*harsh/i);
 // These now have separately identified exact reviews, never the ambiguous Bon Appétit panel.
 const elit=byId('elit-vodka-by-stoli'),belvedere=byId('belvedere-organic-vodka');
 const elitReference=getIndependentTastingReference(elit),belvedereReference=getIndependentTastingReference(belvedere);
 assert.equal(elitReference.sourceName,'Joseph V. Micallef / Forbes','Stoli panel not applied to elit');
 assert.match(elitReference.dateLabel,/March 28, 2026.*author.s own/);
 assert.equal(getIndependentTastingReference({...elit,name:'Stolichnaya Premium Vodka'}),null);
 assert.equal(belvedereReference.sourceUrl,'https://iwsc.net/results/detail/163841/organic-vodka','unspecified Belvedere panel not applied to Organic');
 assert.match(belvedereReference.dateLabel,/2025 IWSC.*Belvedere Organic Vodka/);
 assert.equal(getIndependentTastingReference({...belvedere,name:'Belvedere 10 Organic Vodka'}),null);
 assert.match(byId('patron-silver').tasting.body,/not separately established/i);
 assert.match(byId('few-straight-bourbon').tasting.body,/not separately described/i);
 const normalized=normalizeCatalog({entries:es}),grey=normalized.find(x=>x.id==='grey-goose-vodka');
 const state={family:'All',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true};
 for(const [stage,count] of ['Additional references','Additional aroma','Additional palate / texture','Additional finish'].map(stage=>[stage,expectedReferenceCount(stage)]))assert.equal(filterCatalog(normalized,{...state,tastingStage:stage}).length,count);
 assert.deepEqual(tastingMatchLines(grey,'','Additional finish'),[]);
 assert.ok(tastingMatchLines(grey,'melon','Additional palate / texture').length);
 assert.deepEqual(tastingMatchLines(grey,'melon','Additional aroma'),[]);
});
test('chilled panel note opens from positive exact review match with scope and separate primary profile',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+palate+%2F+texture&q=melon-like+sake');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  ui.click('[data-drink-id="grey-goose-vodka"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const n=ui.$('#profileIndependentTasting');
  assert.match(n.textContent,/chilled.*proof not stated/is);assert.match(n.textContent,/not confirmation of the current venue bottle/i);
  assert.match(n.textContent,/melon-like sake/i);assert.doesNotMatch(n.textContent,/Finish:/);
  ui.click('[data-action="close-profile"]');assert.equal(ui.$('#searchInput').value,'melon-like sake');
 }finally{ui.close();}
});

test('finish-scoped comparison identifies a missing finish in a partial reference without suppressing its recorded notes',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+finish&q=harsh');
 try{
  ui.click('[data-drink-id="ketel-one-vodka"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  ui.$('#profileCompare').open=true;
  const q=ui.$('#compareSearch');q.value='Grey Goose';q.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="grey-goose-vodka"]');
  const compare=ui.$('#compareIndependentTasting'),articles=[...compare.querySelectorAll('article')];
  assert.match(compare.textContent,/Finish shown first where recorded/i);
  assert.equal(articles[0].querySelector('p>strong').textContent,'Finish:');
  assert.match(articles[1].textContent,/Finish not separately recorded in this review/i);
  assert.match(articles[1].textContent,/Texture \/ palate:.*melon-like sake/is);
  assert.doesNotMatch(articles[1].textContent,/Finish:/);
  assert.equal(articles[1].querySelectorAll('a').length,1);
 }finally{ui.close();}
});
