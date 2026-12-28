import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const clear='[data-action="clear-price-query-only"]',back='#collectionPriceRecoveryReturn',note='#collectionPriceRecoveryNotice';
test('price-cleared collection displays a concise scope note, associates it with Return, and hides it as soon as the scope changes',async()=>{const u=await mount('?family=Water&q='+encodeURIComponent('Which non-alcoholic drinks under $1?'));try{
 assert.ok(u.$(note));assert.equal(u.$(note).hidden,true);u.click(clear);assert.equal(u.$(note).hidden,false);assert.match(u.$(note).textContent,/price limit removed.*may exceed.*unverified/i);assert.equal(u.$(back).getAttribute('aria-describedby'),'collectionPriceRecoveryNotice');assert.equal(u.$('#drinkPriceLookupScope').hidden,true);assert.equal(u.$('#strengthSortNote').hidden,false);
 u.click(back);await until(()=>u.$(clear));assert.equal(u.$(note).hidden,true);u.click(clear);const input=u.$('#searchInput');input.value='Acqua';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(note).hidden,true);assert.equal(u.$(back).hidden,true);
}finally{u.close();}});
