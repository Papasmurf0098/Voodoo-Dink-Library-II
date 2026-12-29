import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount} from './app-fixture.mjs';
const scope='[data-action="compare-library-scope"]',row='#comparePriceTastingContext';
test('a selected exact answer leads with the price and requested tasting rows together, before dated source details',async()=>{
 const u=await mount('?drink=funky-buddha-floridian&q='+encodeURIComponent('Which beers under $8 have citrus on the palate?'));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="voodoo-ranger"]');
  const panel=u.$(row),answer=panel.querySelector('.compare-price-taste-matches'),source=panel.querySelector('.compare-price-taste-sources');assert.ok(answer&&source);
  assert.match(answer.textContent,/\$7 each.*Drafts regular.*Palate: citrus/is);assert.doesNotMatch(answer.textContent,/2026-12-26|Price source/);
  assert.match(source.textContent,/2026-12-26/);assert.match(source.querySelector('a').getAttribute('aria-label'),/dated.*regular.*price source.*opens in a new tab/i);assert.equal(source.querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');
  assert.ok(answer.compareDocumentPosition(source)&u.win.Node.DOCUMENT_POSITION_FOLLOWING);assert.match(panel.textContent,/not verified venue taste/i);assert.match(panel.textContent,/Origin not evaluated/i);assert.equal(u.win.document.activeElement.id,'comparePriceTastingTitle');
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');assert.match(css,/\.compare-price-taste-matches[^}]*overflow-wrap:\s*anywhere/);assert.match(css,/\.compare-price-taste-matches ul[^}]*margin:\s*0/);
 }finally{u.close()}
});
test('the compact answer keeps recipe expectations labeled and does not invent new tasting or price data',async()=>{
 const u=await mount('?drink=verdita&q='+encodeURIComponent('Which cocktails under $15 have lime on the palate?'));try{
  if(!u.$('#profileCompare').open)u.click('#profileCompare summary');u.click(scope);u.click('#compareResults [data-compare-id="gris-gris-rita"]');
  const panel=u.$(row),answer=panel.querySelector('.compare-price-taste-matches');assert.ok(answer);assert.match(answer.textContent,/\$13\.99.*Cocktails regular.*Expected palate.*Palate:.*lime/is);assert.equal(panel.querySelectorAll('.compare-price-taste-sources a').length,1);assert.match(panel.textContent,/not verified venue taste/);
 }finally{u.close()}
});
