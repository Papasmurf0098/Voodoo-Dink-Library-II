import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {root} from './app-fixture.mjs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {REFERENCE_ROSTER,EXPECTED_QUERIES,EXPECTED_DISH_FINISH,expectedReferenceIds} from './reference-expectations.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',query:'',tastingOnly:true,tastingStage:'Additional references'};
test('independent reference roster matches every reviewed identity, family and recorded stage exactly',()=>{
 const actual=entries.flatMap(entry=>{
  const reference=getIndependentTastingReference(entry);
  return reference?[[entry.id,entry.family,...new Set(reference.rows.map(r=>r.stage).sort())]]:[];
 }).sort((a,b)=>a[0].localeCompare(b[0]));
 assert.deepEqual(actual,REFERENCE_ROSTER);
 for(const family of ['All','Whiskey','Spirit','Wine','Beer','RTD'])for(const stage of ['Additional references','Additional aroma','Additional palate / texture','Additional finish']){
  assert.deepEqual(filterCatalog(entries,{...base,family,tastingStage:stage}).map(e=>e.id).sort(),expectedReferenceIds(stage,family),family+' / '+stage);
 }
});
test('reviewed query and dish intersections preserve exact IDs rather than counts alone',()=>{
 for(const [query,family,tastingStage,ids] of EXPECTED_QUERIES){
  assert.deepEqual(filterCatalog(entries,{...base,query,family,tastingStage}).map(e=>e.id).sort(),ids,JSON.stringify([query,family,tastingStage]));
 }
 for(const [dish,ids] of EXPECTED_DISH_FINISH)assert.deepEqual(filterCatalog(entries,{...base,dish,tastingStage:'Additional finish'}).map(e=>e.id).sort(),ids,dish);
});

test('historical reference waves are explicit, unique and cover the whole additive ledger',async()=>{
 const {ADDITIVE_REFERENCE_WAVES,referenceIdsAfterCount,EXPECTED_REFERENCE_TOTAL}=await import('./reference-expectations.mjs');
 assert.deepEqual(ADDITIVE_REFERENCE_WAVES.slice(0,15).map(([before])=>before),[43,48,53,58,63,68,73,79,85,90,95,100,105,110,115]);
 let previous=43;
 const all=new Set(expectedReferenceIds());
 const added=referenceIdsAfterCount(43);
 assert.equal(added.length,EXPECTED_REFERENCE_TOTAL-43);assert.equal(new Set(added).size,added.length);
 for(const [count,ids] of ADDITIVE_REFERENCE_WAVES){assert.equal(count,previous);assert.ok(ids.length);assert.ok(ids.every(id=>all.has(id)));previous+=ids.length;}
 assert.equal(previous,EXPECTED_REFERENCE_TOTAL);
 assert.deepEqual(referenceIdsAfterCount(115).slice(0,5),['fortaleza-blanco','fortaleza-reposado','fortaleza-anejo','siete-leguas-blanco','siete-leguas-anejo']);
 assert.throws(()=>referenceIdsAfterCount(42),/Unknown historical cohort/);
});

test('supplemental review source does not duplicate any primary source under a host alias',()=>{
 const canonical=url=>{const parsed=new URL(url);return parsed.hostname.toLowerCase().replace(/^www\./,'')+parsed.pathname.replace(/\/$/,'');};
 const checked=entries.flatMap(entry=>{
  const reference=getIndependentTastingReference(entry);
  if(!reference)return [];
  assert.ok(!(entry.research?.sources||[]).some(source=>canonical(source.url)===canonical(reference.sourceUrl)),entry.id+' repeats primary source');
  return [entry.id];
 });
 assert.deepEqual(checked.sort(),expectedReferenceIds());
});
