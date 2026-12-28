import test from 'node:test';import assert from 'node:assert/strict';import{mount}from'./app-fixture.mjs';
test('existing Prices question guide offers runnable exact scoped budget while preserving older example IDs',async()=>{const u=await mount();try{
 u.click('#searchQuestionHelp summary');const help=u.$('#searchQuestionHelp'),prices=u.$('#searchQuestionSubtopic3Title').parentElement;
 const buttons=[...help.querySelectorAll('[data-action="search-question-example"]')],b=[...prices.querySelectorAll('button')].find(x=>x.textContent==='Which non-alcoholic drinks under $7?');assert.ok(b);assert.equal(b.dataset.example,'57');assert.equal(buttons.find(x=>x.textContent==='Which non-alcoholic drinks pair with Raw Oysters and Filet?').dataset.example,'56');assert.equal(buttons.length,58);
 assert.match(prices.textContent,/menu designation.*not verified alcohol content/i);b.click();assert.equal(help.open,false);assert.equal(u.$('#resultCount').textContent,'9 profiles');assert.match(u.$('#drinkPriceLookupScope').textContent,/menu designation.*not independently verified alcohol content/i);
}finally{u.close();}});
