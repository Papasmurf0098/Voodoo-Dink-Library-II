import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,pause,until} from './app-fixture.mjs';
const choose=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const query=(ui,value)=>{const n=ui.$('#searchInput');n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const scan=ui=>ui.$('#regularPriceScanToggle');
const rates=ui=>[...ui.win.document.querySelectorAll('#catalogDeck .card-regular-rate')];
test('one explicit regular price scan exposes all 12 exact cocktail prices, without changing membership or ordinary cards',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=cocktails');try{
  const original=ui.win.location.href;
  assert.equal(ui.$('#resultCount').textContent,'12 profiles');
  const ids=[...ui.win.document.querySelectorAll('[data-card-id]')].map(e=>e.dataset.cardId);
  assert.ok(scan(ui)&&!scan(ui).hidden);assert.match(scan(ui).textContent,/Show regular prices \(12\)/);
  assert.equal(scan(ui).getAttribute('aria-pressed'),'false');assert.equal(rates(ui).length,0);
  assert.equal(ui.$('#drinkRegularPriceScope').hidden,true);
  ui.click('#regularPriceScanToggle');assert.equal(scan(ui).getAttribute('aria-pressed'),'true');assert.equal(rates(ui).length,12);
  assert.deepEqual([...ui.win.document.querySelectorAll('[data-card-id]')].map(e=>e.dataset.cardId),ids);
  const black=ui.$('[data-card-id="black-magic-lemonade"]');assert.match(black.querySelector('.card-regular-rate').textContent,/\$13\.99.*regular/i);
  assert.match(black.querySelector('.card-open').getAttribute('aria-describedby'),/drinkRegularPriceScope/);
  const scope=ui.$('#drinkRegularPriceScope');assert.match(scope.textContent,/Cocktails.*regular.*2026-12-26.*confirm/i);assert.equal(scope.querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
  assert.equal(ui.$('#drinkProgramPriceScope').hidden,true);assert.equal(ui.win.location.href,original);
  ui.click('[data-card-id="black-magic-lemonade"] .card-open');assert.match(ui.$('.profile-regular-price').textContent,/\$13\.99/);
  ui.click('.profile-back');await until(()=>!ui.$('#profilePanel').classList.contains('is-open'));
  assert.equal(scan(ui).getAttribute('aria-pressed'),'true');assert.equal(rates(ui).length,12);
  ui.click('#regularPriceScanToggle');assert.equal(rates(ui).length,0);assert.equal(ui.$('#drinkRegularPriceScope').hidden,true);
 }finally{ui.close();}
});
test('same-profile changes between regular and special clear the opt-in without stale price or source',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=cocktails&q=Black%20Magic%20Lemonade');try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  ui.click('#regularPriceScanToggle');assert.match(rates(ui)[0].textContent,/\$13\.99/);
  ui.click('#filterToggle');choose(ui,'#menuSectionSelect','happy-hour');assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.equal(scan(ui).hidden,true);assert.equal(rates(ui).length,0);assert.equal(ui.$('#drinkRegularPriceScope').hidden,true);assert.match(ui.$('.card-program-rate').textContent,/\$8\.50/);
  choose(ui,'#menuSectionSelect','cocktails');assert.equal(scan(ui).hidden,false);assert.equal(scan(ui).getAttribute('aria-pressed'),'false');assert.equal(rates(ui).length,0);
  ui.click('#regularPriceScanToggle');choose(ui,'#menuSectionSelect','');assert.equal(scan(ui).hidden,true);assert.equal(rates(ui).length,0);assert.equal(ui.$('.card-program-rate'),null);
 }finally{ui.close();}
});
test('eligible scoped scan respects empty search, resets on distinct section, and requires a separate brunch opt-in',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=frozen');try{
  assert.match(scan(ui).textContent,/\(2\)/);ui.click('#regularPriceScanToggle');assert.equal(rates(ui).length,2);assert.ok(rates(ui).every(e=>e.textContent.includes('$15.99')));
  query(ui,'no-such-drink-585');await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(scan(ui).hidden,true);assert.equal(ui.$('#drinkRegularPriceScope').hidden,true);
  query(ui,'');await until(()=>ui.$('#resultCount').textContent==='2 profiles');assert.equal(scan(ui).getAttribute('aria-pressed'),'true');assert.equal(rates(ui).length,2);
  ui.click('#filterToggle');choose(ui,'#menuSectionSelect','after-dinner');assert.equal(scan(ui).getAttribute('aria-pressed'),'false');assert.match(scan(ui).textContent,/\(5\)/);ui.click('#regularPriceScanToggle');assert.equal(rates(ui).length,5);
  choose(ui,'#menuSectionSelect','brunch');assert.equal(scan(ui).hidden,false);assert.equal(scan(ui).getAttribute('aria-pressed'),'false');assert.equal(scan(ui).textContent,'Show brunch prices (7)');assert.equal(rates(ui).length,0);assert.equal(ui.$('#drinkRegularPriceScope').hidden,true);
  choose(ui,'#menuSectionSelect','spirit-forward');assert.match(scan(ui).textContent,/\(4\)/);assert.equal(scan(ui).getAttribute('aria-pressed'),'false');
 }finally{ui.close();}
});
