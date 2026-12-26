import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const select=(ui,value)=>{const n=ui.$('#menuSectionSelect');n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const prices=ui=>[...ui.win.document.querySelectorAll('.card-brunch-rate')];
test('brunch opt-in shows all nine exact printed price placements across seven profiles with distinct units',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=brunch');try{
  const toggle=ui.$('#regularPriceScanToggle'),scope=ui.$('#drinkRegularPriceScope');
  assert.equal(ui.$('#resultCount').textContent,'7 profiles');
  assert.equal(toggle.hidden,false);assert.equal(toggle.textContent,'Show brunch prices (7)');assert.equal(prices(ui).length,0);
  ui.click('#regularPriceScanToggle');assert.equal(toggle.textContent,'Hide brunch prices (7)');assert.equal(prices(ui).length,9);
  for(const [id,patterns] of [
   ['bottomless-mimosa',[/\$18 per person.*Bottomless/i,/\$17\.99 \(unit not restated\).*Daily Specials/i]],
   ['endless-bloody-mary',[/\$18 per person.*Bottomless/i,/\$17\.99 \(unit not restated\).*Daily Specials/i]],
   ['boujie-mimosa',[/\$80 \(unit not restated\).*Bottomless/i]],
   ['bellini',[/\$11.*Bubbles/i]],['aperol-spritz',[/\$14.*Bubbles/i]],
   ['shakeys-cajun-bloody-mary',[/\$15.*Brunch cocktails/i]],['breakfast-old-fashioned',[/\$16.*Brunch cocktails/i]]
  ]){
   const card=ui.$('[data-card-id="'+id+'"]'),rows=[...card.querySelectorAll('.card-brunch-rate')];
   assert.equal(rows.length,patterns.length,id);
   patterns.forEach((p,i)=>assert.match(rows[i].textContent,p,id));
   assert.match(card.querySelector('.card-open').getAttribute('aria-describedby'),/drinkRegularPriceScope/);
  }
  assert.match(scope.textContent,/Brunch.*Sat–Sun.*open–3 PM.*2-hour limit.*Daily Special.*dine-in only.*unit.*not restated.*2026-12-26.*confirm/is);
  assert.equal(scope.querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);assert.equal(ui.$('#drinkProgramPriceScope').hidden,true);
  ui.click('[data-card-id="bottomless-mimosa"] .card-open');assert.equal(ui.win.document.querySelectorAll('.profile-brunch-price').length,2);
  ui.click('.profile-back');await until(()=>!ui.$('#profilePanel').classList.contains('is-open'));assert.equal(prices(ui).length,9);
  ui.click('#filterToggle');select(ui,'frozen');assert.equal(prices(ui).length,0);assert.equal(toggle.getAttribute('aria-pressed'),'false');assert.equal(toggle.textContent,'Show regular prices (2)');
  select(ui,'brunch');assert.equal(toggle.getAttribute('aria-pressed'),'false');assert.equal(prices(ui).length,0);assert.equal(scope.hidden,true);
 }finally{ui.close();}
});
test('Brunch scan source notice follows the visible exact price contexts, never implies daily special for Bellini',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=brunch&q=Bellini');try{
  ui.click('#regularPriceScanToggle');
  const note=ui.$('#drinkRegularPriceScope');assert.match(note.textContent,/Published Brunch menu.*2026-12-26/);
  assert.doesNotMatch(note.textContent,/Daily Special|2-hour limit/);
  const field=ui.$('#searchInput');field.value='Bottomless Mimosa';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>ui.$("#resultCount").textContent==="2 profiles");
  assert.deepEqual([...ui.win.document.querySelectorAll("#catalogDeck [data-card-id]")].map(card=>card.dataset.cardId),["bottomless-mimosa","boujie-mimosa"]);assert.equal(prices(ui).length,3);
  assert.match(note.textContent,/2-hour limit.*Daily Special.*unit.*not restated/);
 }finally{ui.close();}
});
