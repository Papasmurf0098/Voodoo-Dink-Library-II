import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount} from './app-fixture.mjs';
import {SCENARIOS} from './browser/layout-probe.mjs';
const question='What are the cheapest brunch cocktails?';
test('existing Prices guide explains grouped superlatives and retains earlier runnable example indices',async()=>{
 const u=await mount('');
 try{
  u.click('#searchQuestionHelp summary');
  const h=u.$('#searchQuestionHelp'),prices=u.$('#searchQuestionSubtopic3Title').parentElement;
  assert.match(prices.textContent,/cheapest.*most expensive.*comparable placement.*not an overall rank.*no budget/is);
  const buttons=[...h.querySelectorAll('[data-action="search-question-example"]')],ex=buttons.find(b=>b.textContent===question);
  assert.ok(ex);assert.equal(ex.dataset.example,'62');
  assert.equal(buttons.find(b=>b.textContent==='Which brunch cocktails cost under $20?').dataset.example,'60');
  assert.equal(buttons.find(b=>b.textContent==='Which has higher proof Don Julio 70 Cristalino or Don Julio 1942?').dataset.example,'61');
  assert.equal(new Set(buttons.map(b=>b.dataset.example)).size,74);
  ex.click();assert.equal(h.open,false);
  assert.equal(u.$('#drinkRegularPriceComparison').open,true);
  assert.match(u.$('#drinkRegularPriceComparison summary').textContent,/Lowest recorded amounts by placement.*3/);
 }finally{u.close();}
});
test('public mobile fixture includes a fixed scoped price superlative route and opens the same 3 comparison groups',async()=>{
 const route=SCENARIOS['regular-extrema-brunch'];assert.ok(route);
 const url=new URL(route,'https://example.com/library/tests/browser/layout.html');assert.equal(url.searchParams.get('q'),question);
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');assert.match(html,/value="regular-extrema-brunch"/);assert.match(html,/layout-probe\.mjs\?v=77/);
 const u=await mount(url.search);
 try{
  const detail=u.$('#drinkRegularPriceComparison');assert.equal(detail.open,true);
  assert.equal(detail.querySelectorAll('[data-regular-price-group]').length,3);
  assert.doesNotMatch(detail.textContent,/\$80|\$17\.99/);
 }finally{u.close();}
});
