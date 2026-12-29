import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
const q='Which beers under $8 have honey in the aroma?',scope='[data-action="compare-library-scope"]',row='#comparePriceTastingContext';
test('exact aroma result cards say Reference aroma, while ordinary palate preview is preserved',async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{
  for(const card of u.win.document.querySelectorAll('.catalog-card')){const exact=card.querySelector('[data-price-tasting]');assert.match(exact.textContent,/Reference aroma · exact Aroma phrase.*Aroma: honey/is);assert.doesNotMatch(exact.textContent,/Reference palate/i);assert.match(card.querySelector('.catalog-card__preview').textContent,/Reference palate/i);}
  assert.equal(u.$('#resultCount').textContent,'2 profiles');
 }finally{u.close()}
});
test('candidate and selected exact answer name the matched stage, preserving recipe expectations',async()=>{
 for(const [url,id,label,phrase] of [['?drink=la-fin-du-monde&q='+encodeURIComponent(q),'corona-light','Reference aroma','honey'],['?drink=verdita&q='+encodeURIComponent('Which cocktails under $30 have lime in the aroma?'),'gris-gris-rita','Expected aroma','lime']]){
  const u=await mount(url);try{
   if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);const candidate=u.$('#compareResults [data-compare-id="'+id+'"]');assert.ok(candidate);
   const expected=new RegExp(label+'.*Aroma:.*'+phrase,'is');assert.match(candidate.querySelector('.compare-tasting-match').textContent,expected);assert.doesNotMatch(candidate.querySelector('.compare-tasting-match').textContent,/Reference palate|Expected palate/i);
   candidate.click();const answer=u.$(row).querySelector('.compare-price-taste-matches');assert.match(answer.textContent,expected);assert.doesNotMatch(answer.textContent,/Reference palate|Expected palate/i);assert.match(u.$(row).textContent,/not verified venue taste/i);
  }finally{u.close()}
 }
});
