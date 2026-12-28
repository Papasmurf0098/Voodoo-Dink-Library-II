import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {parseRegularDrinkPriceQuery,parseRegularDishPriceQuery} from '../js/catalog.js';

test('only explicit named drink-family/section cheapest or most expensive questions select all recorded regular placements',()=>{
 assert.deepEqual(parseRegularDrinkPriceQuery('What are the cheapest brunch cocktails?'),{kind:'overview',extreme:'lowest',family:'Cocktail',menuSection:'brunch'});
 assert.deepEqual(parseRegularDrinkPriceQuery('Which beers are most expensive?'),{kind:'overview',extreme:'highest',family:'Beer'});
 assert.deepEqual(parseRegularDrinkPriceQuery('Which non-alcoholic drinks cost the least?'),{kind:'overview',extreme:'lowest',nonalcoholic:true});
 for(const q of ['Which dishes are cheapest?','Which happy hour cocktails are cheapest?','What are the cheapest brunch specials?','cheapest for two','cheapest Bellini','Which drinks are cheapest for two?','Which beers cost under $8?']) {
  if(q.includes('$'))assert.equal(parseRegularDrinkPriceQuery(q).kind,'under');else assert.equal(parseRegularDrinkPriceQuery(q),null,q);
  assert.equal(parseRegularDishPriceQuery(q),null);
 }
});

test('cheapest Brunch question opens only comparable regular placement groups, not an overall rank or hidden budget',async()=>{
 const u=await mount('?q='+encodeURIComponent('What are the cheapest brunch cocktails?'));
 try{
  const d=u.$('#drinkRegularPriceComparison'),scope=u.$('#drinkRegularPriceComparisonScope');
  assert.equal(u.$('#resultCount').textContent,'7 profiles');
  assert.equal(u.$('#regularPriceScanToggle').hidden,true);
  assert.equal(d.hidden,false);assert.equal(d.open,true);
  assert.match(d.querySelector('summary').textContent,/Lowest recorded amounts by placement.*\(3\)/i);
  assert.match(scope.textContent,/same dated placement and unit.*not an overall rank/i);
  const rows=[...d.querySelectorAll('[data-regular-price-group]')];assert.equal(rows.length,3);
  assert.match(rows.find(r=>r.textContent.includes('Bubbles')).textContent,/Lowest \$11.*Bellini.*highest \$14.*Aperol Spritz/is);
  assert.match(rows.find(r=>r.textContent.includes('Bottomless')).textContent,/\$18 per person.*equal recorded amount.*2 profiles/i);
  assert.doesNotMatch(d.textContent,/\$80|\$17\.99|Boujie Mimosa/);
  assert.match(u.$('[data-card-id="boujie-mimosa"] .drink-price-match').textContent,/\$80.*unit not restated/i);
  assert.match(u.$('#drinkPriceLookupSummary').textContent,/Lowest.*comparable.*not an overall rank/i);
  const button=d.querySelector('[data-drink-id="bellini"]');button.closest('details').querySelector('summary').click();button.focus();button.click();
  await until(()=>u.$('#profileLayer').classList.contains('is-open'));
  u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  await until(()=>u.win.document.activeElement.matches('.regular-price-member-open'));
  assert.equal(u.win.document.activeElement.dataset.drinkId,'bellini');assert.equal(d.open,true);
 }finally{u.close();}
});
test('most expensive Brunch question puts the highest within each comparable placement first and ordinary budgets remain folded',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which brunch cocktails are most expensive?'));
 try{
  const d=u.$('#drinkRegularPriceComparison');
  assert.equal(d.open,true);
  assert.match(d.querySelector('summary').textContent,/Highest recorded amounts by placement/i);
  const row=[...d.querySelectorAll('[data-regular-price-group]')].find(x=>x.textContent.includes('Bubbles'));
  assert.match(row.textContent,/Highest \$14.*Aperol Spritz.*lowest \$11.*Bellini/is);
  const q=u.$('#searchInput');q.value='Which brunch cocktails under $15?';q.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  assert.equal(d.hidden,true);u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(d.hidden,false);assert.equal(d.open,false);assert.equal(u.$('#resultCount').textContent,'2 profiles');
 }finally{u.close();}
});

test('empty overview can clear and restore its exact family without claiming a budget was set',async()=>{
 const words='Which spirits are cheapest?',u=await mount('?q='+encodeURIComponent(words));
 try{
  const origin=u.win.location.href;
  assert.equal(u.$('#resultCount').textContent,'0 profiles');
  u.click('[data-action="clear-price-query-only"]');
  assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Spirit');
  assert.equal(u.$('#searchInput').value,'');
  const note=u.$('#collectionPriceRecoveryNotice');
  assert.match(note.textContent,/price comparison cleared.*unverified prices/i);
  assert.doesNotMatch(note.textContent,/limit|exceed|budget/i);
  u.click('#collectionPriceRecoveryReturn');await until(()=>u.win.location.href===origin);
  assert.equal(u.$('#searchInput').value,words);assert.equal(u.$('#resultCount').textContent,'0 profiles');
 }finally{u.close();}
});
