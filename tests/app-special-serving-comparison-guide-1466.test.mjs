import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {SCENARIOS} from './browser/layout-probe.mjs';
const cases=[
 ['special-serving-gap','How many ounces is Thursday Tomahawk?',/cut size.*not restated/is],
 ['serving-pair-regular-special','Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk',/38 oz.*cut size.*not restated/is],
 ['serving-pair-combination','Compare portion sizes of Chicken and Biscuit and Two-piece Fried Chicken (You Pick 2)',/4 pieces.*2 pieces.*You Pick 2/is]
];
test('existing menu-and-dishes guide teaches explicit regular versus special portion comparison and confirms a gap is not a shared portion',async()=>{
 const u=await mount();try{
  u.click('#searchQuestionHelp summary');const guide=u.$('#searchQuestionHelp');const group=guide.querySelectorAll('.search-question-group')[0];
  assert.match(group.textContent,/How many ounces is Thursday Tomahawk\?.*size (?:was )?not restated.*Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk.*separate recorded.*no.*serving equivalence/is);
  assert.equal(guide.querySelectorAll('[data-action="search-question-example"]').length,67);
 }finally{u.close();}
});
test('fixed responsive scope scenarios preserve two distinct references and exact reciprocal navigation',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8'),probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(html,/layout-probe\.mjs\?v=74/);assert.match(probe,/servingComparisonGeometry/);
 for(const [id,q,evidence] of cases){
  assert.ok(SCENARIOS[id]);assert.ok(html.includes('value="'+id+'"'));const route=new URL(SCENARIOS[id],'https://example.com/library/tests/browser/layout.html');
  assert.equal(route.searchParams.get('q'),q);assert.equal(route.searchParams.get('dish'),'raw-oysters');assert.equal(route.searchParams.get('family'),'Wine');
  const u=await mount(route.search);try{await until(()=>!u.$('#foodProgramQueryJump').hidden);const before=u.win.location.href;u.click('#foodProgramQueryJump');
   const reader=u.$('#dishNamedPriceReference');assert.match(reader.textContent,evidence);assert.equal(u.win.document.activeElement,reader);assert.equal(reader.querySelectorAll('.serving-comparison-card').length,id.startsWith('serving-pair')?2:0);
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,before);u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});
test('serving comparison geometry is strictly numeric and shows capacity-based column count, no labels or values',async()=>{
 const {measureServingComparisonGeometry}=await import('./browser/layout-probe.mjs');
 const box=(left,top,width,height)=>({getBoundingClientRect:()=>({left,top,width,height,right:left+width,bottom:top+height})});
 const grid=box(0,10,280,320),a=box(0,10,280,150),b=box(0,170,280,160),scope=box(0,340,280,60);
 grid.querySelectorAll=()=>[a,b];
 const doc={querySelector:s=>s==='.serving-comparison-grid'?grid:s==='.serving-comparison-scope'?scope:null};
 assert.deepEqual(measureServingComparisonGeometry(doc,()=>true),{height:320,cardCount:2,columns:1,cardWidths:[280,280],cardHeights:[150,160],scopeHeight:60,scopeGap:10});
 assert.equal(measureServingComparisonGeometry(doc,()=>false),null);
});
