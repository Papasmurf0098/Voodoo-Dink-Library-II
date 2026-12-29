import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const q='Which beers are cheapest and have citrus in the body?',target='Which beers are cheapest and have citrus on the palate?',both=q.slice(0,-1)+' and pair with Chicken and Biscuit and Famous Cornbread?';
test('shared two-dish extrema recovery retains the same placement criterion without implying any budget',async()=>{
 const u=await mount('?q='+encodeURIComponent(both));try{
  const origin=u.win.location.href,b=u.$('#pairingQuestionJump');assert.equal(b.hidden,false);assert.equal(b.dataset.count,'0');assert.equal(b.dataset.budget,q);u.click('#pairingQuestionJump');const middle=u.win.location.href;
  assert.equal(u.$('#dishSelect').value,'fried-chicken');assert.equal(u.$('#tablePairingSelect').value,'cornbread');const stage=u.$('#tableStrengthStagePalate');assert.equal(stage.hidden,false);assert.match(stage.textContent,/keep price comparison/i);u.click('#tableStrengthStagePalate');
  assert.equal(u.$('#searchInput').value,target);assert.match(u.$('#tablePairingResults').textContent,/Funky Buddha Floridian/);assert.equal(u.$('#drinkRegularPriceComparison').hidden,true);assert.match(u.$('#drinkPriceLookupSummary').textContent,/no comparable shared placement/i);assert.match(u.$('#drinkPriceLookupDetails').textContent,/no budget set/i);assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/original price comparison.*unchanged/i);assert.doesNotMatch(u.$('#strengthTastingRecoveryNotice').textContent,/price limit/i);
  u.click('#strengthTastingRecoveryReturn');await until(()=>u.win.location.href===middle);u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);
 }finally{u.close()}
});
test('collection and local comparison stage alternatives use the same explicit no-budget comparison label',async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{const selector='[data-action="change-price-tasting-stage"][data-stage="Palate"]';assert.match(u.$(selector).textContent,/keep price comparison \(2\)/i);u.click(selector);assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/original price comparison.*unchanged/i);}finally{u.close()}
 const v=await mount('?drink=funky-buddha-floridian');try{if(!v.$('#profileCompare').open)v.click('#profileCompare summary');const f=v.$('#compareSearch');f.value=q;f.dispatchEvent(new v.win.Event('input',{bubbles:true}));const b=v.$('[data-action="compare-price-stage"][data-stage="Palate"]');assert.ok(b);assert.match(b.textContent,/keep price comparison \(1\)/i);b.click();assert.equal(f.value,target);assert.match(v.$('#compareResults').textContent,/Voodoo Ranger/);v.click('#comparePriceStageReturn');assert.equal(f.value,q);}finally{v.close()}
});
test('existing price help teaches the new exact criterion without new example IDs or claiming global ranking',async()=>{
 const u=await mount();try{u.click('#searchQuestionHelp summary');const prices=u.$('#searchQuestionSubtopic3Title').parentElement;assert.match(prices.textContent,/Which beers are cheapest and have citrus on the palate\?/);assert.match(prices.textContent,/matching tasting references.*comparable placement.*no budget/is);assert.equal(u.$('#searchQuestionHelp').querySelectorAll('[data-action="search-question-example"]').length,74);}finally{u.close()}
});
