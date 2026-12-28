import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{mount}from'./app-fixture.mjs';
test('existing Prices guide teaches comparable placement limits and offers one exact runnable example',async()=>{
 const u=await mount();
 try{
  u.click('#searchQuestionHelp summary');
  const help=u.$('#searchQuestionHelp'),prices=u.$('#searchQuestionSubtopic3Title').parentElement;
  assert.match(prices.textContent,/Compare recorded amounts by placement.*same.*unit.*not.*overall rank/i);
  const buttons=[...help.querySelectorAll('[data-action="search-question-example"]')];
  const b=buttons.find(x=>x.textContent==='Which brunch cocktails cost under $20?');assert.ok(b);assert.equal(b.dataset.example,'60');
  assert.equal(buttons.find(x=>x.textContent==='Which cocktails under $15 list orgeat?').dataset.example,'58');
  assert.equal(buttons.find(x=>x.textContent==='Which brunch cocktails under $20 pair with Crabcake Benedict and Chicken and Waffles?').dataset.example,'59');
  assert.equal(new Set(buttons.map(x=>x.dataset.example)).size,63);
  b.click();assert.equal(help.open,false);assert.equal(u.$('#resultCount').textContent,'6 profiles');
  const d=u.$('#drinkRegularPriceComparison');assert.equal(d.hidden,false);assert.equal(d.open,false);assert.match(d.querySelector('summary').textContent,/\(3\)/);
 }finally{u.close();}
 const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');assert.match(readme,/Compare recorded amounts by placement.*same.*unit/i);
});
