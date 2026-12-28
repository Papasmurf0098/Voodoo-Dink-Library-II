import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{mount}from'./app-fixture.mjs';
import * as probe from './browser/layout-probe.mjs';

test('regular-price layout probe reports only comparison geometry, visible groups, and scope association',()=>{
 assert.equal(typeof probe.measureRegularPriceComparisonGeometry,'function');
 const make=(rect,desc='')=>({getBoundingClientRect:()=>rect,getAttribute:()=>desc});
 const s=make({height:85,top:30,bottom:115},'drinkRegularPriceComparisonScope'),r=make({height:201,top:140,bottom:341}),c=make({height:500,top:29,bottom:529}),t=make({height:50,top:0,bottom:50});
 c.open=true;c.querySelectorAll=()=>[r];
 const nodes={'#drinkRegularPriceComparison':c,'#drinkRegularPriceComparison > summary':s,'#regularPriceScanToggle':t};const doc={querySelector:x=>nodes[x]};
 assert.deepEqual(probe.measureRegularPriceComparisonGeometry(doc,()=>true),{open:true,height:500,summaryHeight:85,scanToSummaryGap:-20,visibleGroupCount:1,groupHeights:[201],summaryDescribesScope:true});
 c.open=false;assert.deepEqual(probe.measureRegularPriceComparisonGeometry(doc,x=>x!==r),{open:false,height:500,summaryHeight:85,scanToSummaryGap:-20,visibleGroupCount:0,groupHeights:[],summaryDescribesScope:true});
 assert.equal(probe.measureRegularPriceComparisonGeometry(doc,x=>x!==c),null);
});
test('fixed public layout scenario reaches the opt-in Brunch comparison without search or private state',async()=>{
 const url=probe.SCENARIOS['regular-placement-brunch'];assert.equal(url,'../../?family=Cocktail&menuSection=brunch');
 const u=await mount(new URL(url,'https://example.com/library/tests/browser/layout.html').search);
 try{
  u.click('#regularPriceScanToggle');u.click('#drinkRegularPriceComparison summary');
  assert.equal(u.$('#drinkRegularPriceComparison').open,true);assert.equal(u.$('#drinkRegularPriceComparisonGroups').children.length,3);
  const fixture=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');assert.match(fixture,/value="regular-placement-brunch"/);assert.match(fixture,/layout-probe\.mjs\?v=59/);
 }finally{u.close();}
});
