import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until} from './app-fixture.mjs';import {SCENARIOS,measureLayout} from './browser/layout-probe.mjs';
const scenarios=[
 ['meal-listing-brunch','Is Avocado Toast on the brunch menu?',/recorded Brunch listing/is,'#dishDetailsStudyStart'],
 ['meal-wording-brunch','Does Avocado Toast list bacon at brunch?',/optional bacon.*not.*allergen/is,'#dishDetailsStudyStart'],
 ['meal-price-pair','Compare prices of Filet at dinner and Avocado Toast at brunch',/Filet.*\$49\.99.*Avocado Toast.*\$20/is,'#dishPriceStudyStart'],
 ['meal-price-same-dish','Compare prices of Raw Oysters at lunch and Raw Oysters at dinner',/\$15\.99.*\$16\.99/is,'#dishPriceStudyStart'],
 ['meal-serving-overlap','Compare portion sizes of Filet and Filet at dinner',/Dinner already included.*8 oz/is,'']
];
test('five fixed narrow public meal scenarios reproduce the exact source, eligible study action and retained drink selection',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');assert.match(html,/layout-probe\.mjs\?v=81/);
 for(const [id,q,expected,study] of scenarios){
  assert.ok(html.includes('value="'+id+'"'));assert.ok(SCENARIOS[id]);const route=new URL(SCENARIOS[id],'https://example.com/library/tests/browser/layout.html');assert.equal(route.searchParams.get('q'),q);assert.equal(route.searchParams.get('family'),'Wine');assert.equal(route.searchParams.get('dish'),'raw-oysters');
  const u=await mount(route.search);try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const panel=u.$('#dishNamedPriceReference'),host=u.$('#dishNamedPracticeActions');assert.match(panel.textContent,expected,id);
   assert.equal(host.hidden,!study);if(study){const action=u.$(study);assert.equal(action.parentElement,host);assert.equal(u.win.document.querySelectorAll(study).length,1);assert.match(action.textContent,id.includes('price')?/\(2\)/:/\(1\)/);}
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');assert.equal(u.$('#studyPanel').hidden,true);
  }finally{u.close();}
 }
});
test('numeric meal practice measurement sees source adjacency and target geometry without collecting labels, prices or query text',async()=>{
 const u=await mount(new URL(SCENARIOS['meal-price-pair'],'https://example.com/library/tests/browser/layout.html').search);try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const doc=u.win.document,source=u.$('#dishNamedPriceReference'),button=u.$('#dishPriceStudyStart'),host=u.$('#dishNamedPracticeActions');
  const rect=(top,height)=>({top,bottom:top+height,left:10,right:310,width:300,height,x:10,y:top});
  for(const [el,r] of [[source,rect(20,120)],[host,rect(146,60)],[button,rect(146,60)]]){el.getClientRects=()=>[r];el.getBoundingClientRect=()=>r;}
  doc.elementFromPoint=()=>button;
  const m=measureLayout({contentDocument:doc,contentWindow:u.win});assert.equal(m.namedMealStudyActionAccess.count,1);assert.equal(m.namedMealStudyActionAccess.shortCount,0);assert.equal(m.namedMealStudyActionAccess.first.height,60);assert.equal(m.namedMealStudyAfterSource,true);assert.equal(m.namedMealStudyGap,6);
  assert.doesNotMatch(JSON.stringify([m.namedMealStudyActionAccess,m.namedMealStudyAfterSource,m.namedMealStudyGap]),/Avocado|Filet|\$49|raw-oysters|Compare prices/);
  host.hidden=true;const hidden=measureLayout({contentDocument:doc,contentWindow:u.win});assert.equal(hidden.namedMealStudyActionAccess.count,0);assert.equal(hidden.namedMealStudyAfterSource,null);assert.equal(hidden.namedMealStudyGap,null);
 }finally{u.close();}
});
