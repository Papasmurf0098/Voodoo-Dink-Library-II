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
 for(const family of ['All','Whiskey','Spirit','Wine','Beer'])for(const stage of ['Additional references','Additional aroma','Additional palate / texture','Additional finish']){
  assert.deepEqual(filterCatalog(entries,{...base,family,tastingStage:stage}).map(e=>e.id).sort(),expectedReferenceIds(stage,family),family+' / '+stage);
 }
});
test('reviewed query and dish intersections preserve exact IDs rather than counts alone',()=>{
 for(const [query,family,tastingStage,ids] of EXPECTED_QUERIES){
  assert.deepEqual(filterCatalog(entries,{...base,query,family,tastingStage}).map(e=>e.id).sort(),ids,JSON.stringify([query,family,tastingStage]));
 }
 for(const [dish,ids] of EXPECTED_DISH_FINISH)assert.deepEqual(filterCatalog(entries,{...base,dish,tastingStage:'Additional finish'}).map(e=>e.id).sort(),ids,dish);
});
