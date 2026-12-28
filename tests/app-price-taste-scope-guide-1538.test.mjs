import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {mount,until} from './app-fixture.mjs';
const prefix='Which beers have citrus on the palate under $8?',query=dish=>prefix.slice(0,-1)+' and pair with '+dish+'?',group='#menuPriceNameChoices',title='#menuPriceNameChoiceTitle';
test('both partial-dish choice steps visibly and accessibly retain the exact regular budget and tasting scope',async()=>{
 const u=await mount('?q='+encodeURIComponent(query('oysters and roasted peach')));try{
  await until(()=>!u.$(group).hidden);const first=u.$(group).querySelector('[data-choice-id="frenchmen-fried-oysters"]');assert.ok(first);assert.match(u.$(title).textContent,/first exact dish.*then.*second/i);assert.match(u.$(title).textContent,/citrus on the palate under \$8.*separate recorded regular price and tasting references/i);assert.equal(first.getAttribute('aria-describedby'),'menuPriceNameChoiceTitle');first.click();
  const second=u.$(group).querySelector('[data-choice-id="roasted-peach-salad"]');assert.ok(second);assert.match(u.$(title).textContent,/Frenchmen Fried Oysters is fixed/i);assert.match(u.$(title).textContent,/citrus on the palate under \$8.*separate recorded regular price and tasting references/i);assert.equal(second.getAttribute('aria-describedby'),'menuPriceNameChoiceTitle');second.click();assert.equal(u.$('#pairingQuestionJump').dataset.budget,prefix);
 }finally{u.close()}
});
test('existing price and pairing help teaches natural reversed wording and partial dish choices with every example identity unchanged',async()=>{
 const u=await mount();try{u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),prices=u.$('#searchQuestionSubtopic3Title').parentElement,pair=[...h.querySelectorAll('.search-question-group')][1],buttons=[...h.querySelectorAll('[data-action="search-question-example"]')].map(b=>[Number(b.dataset.example),b.textContent]).sort((a,b)=>a[0]-b[0]);
  assert.equal(buttons.length,74);assert.equal(createHash('sha256').update(JSON.stringify(buttons.slice(0,73))).digest('hex'),'c514a2831578592b8ae50a17d3000f70941b74337f010ba160e369c5ab2863fa');assert.equal(buttons[73][1],'Which beers under $8 have citrus on the palate and pair with Chicken and Biscuit and Famous Cornbread?');assert.match(prices.textContent,/Which beers have citrus on the palate under \$8\?/);assert.match(prices.textContent,/same exact stage and budget/i);assert.match(pair.textContent,/partial dish name.*exact dish.*same price and tasting question/i);
 }finally{u.close()}
});
