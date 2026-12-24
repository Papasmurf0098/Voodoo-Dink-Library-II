import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classifyLayoutBox,VIEWPORTS,SCENARIOS} from './browser/layout-probe.mjs';

test('narrow QA fixture exposes only fixed public-library routes and supported viewport sizes',()=>{
  assert.deepEqual(VIEWPORTS,[320,390,768]);
  assert.deepEqual(Object.keys(SCENARIOS),['library','cocktails','profile','long-profile','dish']);
  assert.ok(Object.values(SCENARIOS).every(route=>route.startsWith('../../')&&!route.includes('http')));
  const entries=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
  const food=JSON.parse(readFileSync(new URL('../data/food.json',import.meta.url),'utf8'));
  for(const route of Object.values(SCENARIOS)){
    const params=new URL(route,'https://example.com/library/tests/browser/layout.html').searchParams;
    if(params.has('drink'))assert.ok(entries.some(entry=>entry.id===params.get('drink')));
    if(params.has('dish'))assert.ok(food.dishes.some(dish=>dish.id===params.get('dish')));
  }
  const html=readFileSync(new URL('./browser/layout.html',import.meta.url),'utf8');
  assert.match(html,/id="viewportWidth"/);
  assert.match(html,/id="scenario"/);
  assert.match(html,/<iframe[^>]+title="Library test viewport"/);
  assert.match(html,/id="measureLayout"/);
  assert.doesNotMatch(html,/localStorage|sessionStorage|postMessage|https?:\/\//);
});

test('geometry probe flags clipped overrun and viewport escape without flagging intentional contained scrolling',()=>{
  const sample=(patch={})=>({left:0,right:320,clientWidth:320,scrollWidth:320,overflowX:'visible',...patch});
  assert.deepEqual(classifyLayoutBox(sample(),320),{exceedsViewport:false,contentOverrun:false,intentionalScroll:false,issue:false});
  assert.deepEqual(classifyLayoutBox(sample({scrollWidth:390,overflowX:'auto'}),320),{exceedsViewport:false,contentOverrun:true,intentionalScroll:true,issue:false});
  assert.equal(classifyLayoutBox(sample({scrollWidth:390,overflowX:'hidden'}),320).issue,true);
  assert.equal(classifyLayoutBox(sample({left:-5,right:315,overflowX:'auto'}),320).issue,true);
  assert.equal(classifyLayoutBox(sample({right:321,scrollWidth:321}),320).issue,false);
});

test('mobile profile strength stays shrinkable inside its hero and two narrow service controls have full touch height',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // The real 320 CSS-px browser regression was a 265px hero with a 288px
  // non-shrinking ABV/qualifier item, causing a horizontal reading scrollbar.
  assert.match(css,/@media \(max-width: 560px\)\s*\{[\s\S]*?\.profile-hero__strength\s*\{[^}]*max-width:\s*100%[^}]*min-width:\s*0[^}]*flex-shrink:\s*1[^}]*\}/);
  assert.match(css,/\.profile-hero__strength\s+(?:strong|small)[^{]*\{[^}]*min-width:\s*0/);
  assert.match(css,/\.pairing-finder\s+\.menu-link\s*\{[^}]*min-height:\s*44px/);
  assert.match(css,/\.build-sheet\s+summary\s*\{[^}]*min-height:\s*44px/);
});

test('smallest-phone long profile heading uses bounded relative type without reducing normal-width text size',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/@media \(max-width: 380px\)\s*\{[\s\S]*?\.profile-hero h1\s*\{[^}]*font-size:\s*clamp\(1\.875rem,\s*8\.5vw,\s*2\.25rem\)/);
});

test('a vertical reader with automatic overflow is not an intentional horizontal scroller',()=>{
  const box={left:0,right:320,clientWidth:305,scrollWidth:308,overflowX:'auto'};
  assert.deepEqual(classifyLayoutBox(box,320,{allowHorizontalScroll:false}),{exceedsViewport:false,contentOverrun:true,intentionalScroll:false,issue:true});
});
