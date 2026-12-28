import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const beer='Which beers under $8 have citrus on the palate?',cocktail='Which cocktails under $15 have lime on the palate?';
test('exact budget and stage answer is contiguous before the generic preview on every matching card',async()=>{
 for(const q of [beer,cocktail,'Which beers under $8 have citrus in the aroma?']){
  const u=await mount('?q='+encodeURIComponent(q));try{
   const cards=[...u.win.document.querySelectorAll('.catalog-card')];assert.ok(cards.length);
   for(const card of cards){
    const price=card.querySelector('.drink-price-match'),taste=card.querySelector('[data-price-tasting]'),preview=card.querySelector('.catalog-card__preview');
    assert.ok(price&&taste&&preview);
    assert.equal(price.nextElementSibling,taste,'matched price and exact stage should be adjacent');
    assert.ok(taste.compareDocumentPosition(preview)&u.win.Node.DOCUMENT_POSITION_FOLLOWING);
    assert.match(taste.textContent,/not verified venue taste/i);
    assert.ok(u.win.document.getElementById(price.id));assert.ok(card.querySelector('.card-open').getAttribute('aria-describedby').split(' ').includes(price.id));
   }
  }finally{u.close()}
 }
});
test('ordinary price result keeps its standard preview and does not invent exact tasting evidence',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which beers under $8?'));try{
  const card=u.$('.catalog-card');assert.ok(card?.querySelector('.drink-price-match'));assert.ok(card.querySelector('.catalog-card__preview'));assert.equal(card.querySelector('[data-price-tasting]'),null);
 }finally{u.close()}
});
