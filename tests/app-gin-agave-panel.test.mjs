import {expectedReferenceCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
const es=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const byId=id=>es.find(e=>e.id===id);
const cases=[
 ['don-julio-1942','Don Julio 1942','NY International Spirits Competition trade panel',/Fall 2025.*proof not stated/,['Texture / palate','Aroma','Finish']],
 ['del-maguey-tobala','Del Maguey Tobalá','NY International Spirits Competition trade panel',/Fall 2025.*proof not stated/,['Texture / palate','Aroma','Finish']],
 ['plymouth-gin','Plymouth Gin','Bon Appétit tasting panel',/May 12, 2026.*neat.*proof not stated/,['Palate']],
 ['hendricks-gin',"Hendrick's Gin",'Bon Appétit tasting panel',/May 12, 2026.*neat.*proof not stated/,['Palate']],
 ['the-botanist-islay-dry-gin','The Botanist Islay Dry Gin','Bon Appétit tasting panel',/May 12, 2026.*neat.*proof not stated/,['Palate']],
];
test('five new exact trade and gin panel references keep stage and sample identity boundaries',()=>{
 for(const [id,name,source,date,stages] of cases){
  const e=byId(id);assert.equal(e.name,name);
  const r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.sourceName,source);
  assert.match(r.dateLabel,date);assert.equal(r.checkedAt,'2026-12-25');assert.equal(r.sampleYear,null);
  assert.deepEqual(r.rows.map(x=>x.stage),stages);
  assert.equal(getIndependentTastingReference({...e,name:name+' special edition'}),null);
 }
 assert.match(getIndependentTastingReference(byId('don-julio-1942')).rows[0].line,/velvety.*dark cocoa/i);
 assert.match(getIndependentTastingReference(byId('del-maguey-tobala')).rows[2].line,/long.*smoky/i);
 assert.match(getIndependentTastingReference(byId('plymouth-gin')).rows[0].line,/citrus peel.*mineral/i);
 assert.match(getIndependentTastingReference(byId('hendricks-gin')).rows[0].line,/orange candy/i);
 assert.match(getIndependentTastingReference(byId('the-botanist-islay-dry-gin')).rows[0].line,/astringency/i);
 // Round 525 adds a separately tasted sloe liqueur; do not transplant
 // Plymouth Gin's unrelated panel observation onto that variant.
 const sloe=byId('plymouth-sloe-gin'),sloeRef=getIndependentTastingReference(sloe);
 assert.equal(sloeRef.sourceName,'Simon Difford / Difford’s Guide');
 assert.equal(sloeRef.sourceUrl,'https://www.diffordsguide.com/beer-wine-spirits/197/plymouth-sloe-gin-liqueur');
 assert.match(sloeRef.dateLabel,/sloe gin liqueur 26%/);
 assert.notEqual(sloeRef.sourceUrl,getIndependentTastingReference(byId('plymouth-gin')).sourceUrl);
 assert.equal(getIndependentTastingReference({...sloe,name:byId('plymouth-gin').name}),null);
 assert.equal(getIndependentTastingReference(byId('aviation-american-gin')).sourceName,'Beverage Testing Institute');
 assert.match(byId('don-julio-1942').tasting.body,/not separately established/i);
 const normalized=normalizeCatalog({entries:es});
 const state={family:'All',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true};
 for(const [stage,count] of ['Additional references','Additional aroma','Additional palate / texture','Additional finish'].map(stage=>[stage,expectedReferenceCount(stage)]))assert.equal(filterCatalog(normalized,{...state,tastingStage:stage}).length,count,stage);
 const plymouth=normalized.find(x=>x.id==='plymouth-gin');assert.deepEqual(tastingMatchLines(plymouth,'','Additional aroma'),[]);
 assert.deepEqual(tastingMatchLines(plymouth,'','Additional finish'),[]);
});
test('palate-only gin panel is discoverable with exact wording, source, and no inferred aroma or finish',async()=>{
 const ui=await mount('?category=Gin&family=Spirit&tasting=1&tastingStage=Additional+palate+%2F+texture&q=orange+candy');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  ui.click('[data-drink-id="hendricks-gin"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const n=ui.$('#profileIndependentTasting');
  assert.match(n.textContent,/May 12, 2026.*not confirmation/is);assert.match(n.textContent,/orange candy/i);
  assert.doesNotMatch(n.textContent,/Aroma:|Finish:/);
  ui.click('[data-action="close-profile"]');assert.equal(ui.$('#searchInput').value,'orange candy');
 }finally{ui.close();}
});
