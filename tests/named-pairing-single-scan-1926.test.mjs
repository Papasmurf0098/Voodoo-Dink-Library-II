import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import * as catalog from '../js/catalog.js';import {FILTER_DEFAULTS} from '../js/route.js';
const entries=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')));
const scope={...FILTER_DEFAULTS,query:'',family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:''};
const ids=rows=>rows.map(e=>e.id),belongs=(e,id)=>Boolean(e.pairings?.restaurant?.some(p=>p.dishId===id));
test('one exact pre-restricted dish union scan reproduces historical named pairing results and separate eligible membership across scopes',()=>{
 assert.equal(typeof catalog.planNamedPairingRows,'function','a shared single-scan plan is required');
 const states=[scope,{...scope,family:'Beer',query:'under $8'},{...scope,family:'Wine',menu:'listed'},{...scope,family:'Whiskey',category:'Bourbon',query:'under 100 proof',menu:'listed'},{...scope,family:'Whiskey',category:'Bourbon',query:'"vanilla"',tastingOnly:true,tastingStage:'Palate',menu:'listed'},{...scope,family:'Whiskey',category:'Bourbon',query:'"vanilla"',tastingOnly:true,tastingStage:'Additional aroma',menu:'listed'},{...scope,family:'Whiskey',category:'Bourbon',query:'Which bourbons under 100 proof have vanilla on the palate?',menu:'listed'},{...scope,family:'Whiskey',category:'Bourbon',query:'Which bourbons have vanilla in the aroma and pepper on the palate?',menu:'listed'},{...scope,family:'Cocktail',menuSection:'brunch',query:'Which brunch cocktails list the exact phrase Champagne Brut?',menu:'listed'},{...scope,family:'Wine',flavor:'Fruit',menu:'listed'},{...scope,scope:'favorites',favorites:new Set(['santa-margherita','barone-fini'])}];
 const pairs=[['raw-oysters','roast-chicken'],['filet','roast-chicken'],['crab-benedict','roasted-peach-salad'],['roast-chicken','cornbread'],['roast-chicken','frenchmen-fried-oysters'],['filet','ribeye'],['raw-oysters','braised-green-beans']];
 for(const s of states)for(const [a,b] of pairs){
  const old=catalog.filterCatalog(entries,{...s,dish:a}).filter(e=>!e.duplicateOf&&belongs(e,a)&&belongs(e,b));
  const oldUnion=catalog.filterCatalog(entries,{...s,dish:''}).filter(e=>belongs(e,a)||belongs(e,b));
  let scans=0,input=0;const scan=(pool,filters)=>{scans++;input+=pool.length;return catalog.filterCatalog(pool,filters)};
  const p=catalog.planNamedPairingRows(entries,s,a,b,{scan});assert.equal(scans,1);assert.ok(input<=entries.length);
  assert.deepEqual(ids(p.matches),ids(old));assert.deepEqual(ids(p.eligible),ids(oldUnion));
 }
});
test('single dish retains exact original selection and one scan, not union semantics',()=>{
 assert.equal(typeof catalog.planNamedPairingRows,'function');let calls=0;
 const state={...scope,family:'Wine',menu:'listed'};const p=catalog.planNamedPairingRows(entries,state,'raw-oysters','',{scan:(pool,filters)=>{calls++;return catalog.filterCatalog(pool,filters)}});
 assert.equal(calls,1);assert.deepEqual(ids(p.matches),ids(catalog.filterCatalog(entries,{...state,dish:'raw-oysters'})));
});
