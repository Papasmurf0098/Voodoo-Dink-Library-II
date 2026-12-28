import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import{mount,until}from'./app-fixture.mjs';
import{SCENARIOS}from'./browser/layout-probe.mjs';
test('fixed public narrow QA scenario exercises both-dish price comparison without encoding private second dish',async()=>{
 const route=SCENARIOS['regular-extrema-table'];assert.ok(route);
 const url=new URL(route,'https://example.com/library/tests/browser/layout.html');
 assert.deepEqual([...url.searchParams.keys()].sort(),['dish','q']);
 assert.equal(url.searchParams.get('dish'),'burger');assert.equal(url.searchParams.get('q'),'Which soft drinks are cheapest?');
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');assert.match(html,/value="regular-extrema-table"/);assert.match(html,/layout-probe\.mjs\?v=56/);
 const u=await mount(url.search);
 try{
  const price=u.$('#drinkRegularPriceComparison');assert.match(price.textContent,/Lowest \$4\.60/);
  u.click('#tablePairingJump');await until(()=>u.$('#tablePairingSelect').querySelector('[value="gator"]'));
  const choose=u.$('#tablePairingSelect');choose.value='gator';choose.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  assert.match(price.textContent,/both.*Voodoo Smash Burger.*Gator Tail.*\$6\.50.*equal recorded amount.*3 profiles/is);
  assert.doesNotMatch(price.textContent,/\$4\.60/);
  assert.equal(new URL(u.win.location.href).searchParams.has('second'),false);
 }finally{u.close();}
});
test('existing guide distinguishes shared table price comparison from first-dish cards, not a new budget or menu',async()=>{
 const u=await mount();
 try{
  u.click('#searchQuestionHelp summary');
  const h=u.$('#searchQuestionHelp'),prices=u.$('#searchQuestionSubtopic3Title').parentElement;
  assert.match(prices.textContent,/two dishes.*both reviewed dishes.*library cards.*first dish/is);
  assert.match(prices.textContent,/no budget is set/i);
  assert.equal(h.querySelectorAll('[data-action="search-question-subtopic"]').length,8);
  assert.equal(h.querySelectorAll('[data-action="search-question-example"]').length,63);
 }finally{u.close();}
});
