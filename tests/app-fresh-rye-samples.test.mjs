import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,until,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))), byId=id=>entries.find(x=>x.id===id);
const cases=[
 ['bulleit-95-rye','Bulleit 95 Rye','The Whiskey Wash · Phil Dwyer',/September 26, 2026.*proof.*not stated/,/briny.*salty/,45],
 ['elijah-craig-straight-rye','Elijah Craig Straight Rye','Beverage Testing Institute',/July 22, 2025.*47%/,/Full body.*cola/,47],
 ['michters-us1-single-barrel-straight-rye',"Michter's US*1 Single Barrel Straight Rye",/Falstaff/,/November 29, 2025.*42.4%.*barrel not stated/,/Full body.*toffee/,42.4],
 ['sazerac-18-year-rye','Sazerac 18 Year Rye','Breaking Bourbon · Nick Beiter',/November 28, 2025.*October 2025.*90 proof.*producer-provided/,/plum.*apricot/,45],
 ['thomas-h-handy-sazerac-rye','Thomas H. Handy Sazerac Rye','Breaking Bourbon · Nick Beiter',/November 28, 2025.*129.8 proof.*venue release unconfirmed/,/peppery oak.*raisin/,null],
];
test('five additional rye samples retain dates, primary strength and exact identity, including separate annual releases',()=>{
 for(const [id,name,source,date,palate,abv] of cases){
  const e=byId(id);assert.equal(e.name,name);const ref=getIndependentTastingReference(e);assert.ok(ref,id);
  if(typeof source==='string')assert.equal(ref.sourceName,source);else assert.match(ref.sourceName,source);
  assert.match(ref.dateLabel,date);assert.equal(ref.checkedAt,'2026-12-25');
  assert.match(ref.rows[0].line,palate);assert.equal((e.strength.abv??null),abv);
  assert.deepEqual(new Set(ref.rows.map(x=>x.stage)),new Set([ref.rows[0].stage,'Aroma','Finish']));
  assert.equal(getIndependentTastingReference({...e,name:name+' Limited Release'}),null);
  assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
  assert.equal(e.research.sources.some(s=>s.url===ref.sourceUrl),false);
 }
 assert.equal(getIndependentTastingReference(byId('bulleit-95-rye')).sampleYear,null);
 assert.match(byId('sazerac-18-year-rye').research.profileLevel,/2020/);
 assert.equal(byId('thomas-h-handy-sazerac-rye').strength.confirmation,'label-required');
 assert.match(byId('thomas-h-handy-sazerac-rye').research.profileLevel,/2023.*124.9/);
});
test('independent rye stages are separately searchable and do not assign unstated body',()=>{
 const state={family:'Whiskey',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',query:'jalapeño',tastingOnly:true,tastingStage:'Additional finish'};
 assert.deepEqual(filterCatalog(entries,state).map(e=>e.id),['bulleit-95-rye']);
 assert.deepEqual(filterCatalog(entries,{...state,tastingStage:'Additional aroma'}),[]);
 const body=filterCatalog(entries,{...state,query:'full body',tastingStage:'Additional palate / texture'}).map(e=>e.id);
 assert.ok(body.includes('elijah-craig-straight-rye'));assert.ok(body.includes('michters-us1-single-barrel-straight-rye'));assert.ok(!body.includes('sazerac-18-year-rye'));assert.ok(!body.includes('thomas-h-handy-sazerac-rye'));
});
test('2025 Thomas Handy supplemental source stays distinct from 2023 and does not assign primary strength',async()=>{
 const ui=await mount('?drink=thomas-h-handy-sazerac-rye');
 try{
  assert.match(ui.$('#profileIndependentTasting').textContent,/2025.*129.8 proof.*venue release unconfirmed/is);
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  assert.match(ui.$('#profileTasting').textContent,/2023 reference/i);
  assert.match(ui.$('#profileService').textContent,/Check bottle label/i);
 }finally{ui.close();}
});
