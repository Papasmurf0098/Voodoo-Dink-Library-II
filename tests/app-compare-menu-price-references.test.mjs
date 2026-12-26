import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function compare(ui,query,id){
 ui.$('#profileCompare').open=true;
 const input=ui.$('#compareSearch');input.value=query;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
 ui.click('[data-compare-id="'+id+'"]');
}
const section=ui=>ui.$('#compareMenuPriceReference');
const cols=ui=>[...section(ui).querySelectorAll('.compare-columns > div')];
test('compare includes exact regular and special prices separately, retaining the existing strengths and comparison context',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');try{
  compare(ui,'Frozen Hurricane','frozen-hurricane');assert.ok(section(ui));const [a,b]=cols(ui);
  assert.match(a.textContent,/\$13\.99.*Cocktails/is);
  assert.match(a.textContent,/\$8\.50 each.*Happy Hour.*bar only/is);
  assert.match(a.textContent,/\$5.*Bourbon Bash Monday.*dine-in only/is);
  assert.match(b.textContent,/\$15\.99.*Frozen cocktails/is);
  assert.match(b.textContent,/\$8\.50 each.*Happy Hour/is);
  assert.equal(section(ui).querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
  assert.match(section(ui).textContent,/2026-12-26.*confirm/i);
  assert.equal([...ui.$('#compareOutput').querySelectorAll('.compare-row')][4].querySelector('h4').textContent,'Strength reference');
  const original=section(ui).textContent;
  ui.click('[data-action="compare-open-profile"]');await until(()=>ui.$('#profileTitle').textContent.includes('Frozen Hurricane'));
  ui.click('[data-action="previous-profile"]');await until(()=>section(ui));assert.equal(section(ui).textContent,original);
 }finally{ui.close();}
});
test('compare preserves both bottomless price units and window without selecting a winner',async()=>{
 const ui=await mount('?drink=bottomless-mimosa');try{
  compare(ui,'Bellini','bellini');assert.ok(section(ui));const [a,b]=cols(ui);
  assert.match(a.textContent,/\$18 per person.*Bottomless.*2-hour limit/is);
  assert.match(a.textContent,/\$17\.99 \(unit not restated\).*Daily Specials.*Dine-in only/is);
  assert.match(a.textContent,/Different published rates.*confirm.*charging unit/i);
  assert.match(b.textContent,/\$11.*Bubbles/is);
 }finally{ui.close();}
});
test('compare never treats matching group rates as the same package or fabricates an unknown price',async()=>{
 const ui=await mount('?drink=bud-light');try{
  compare(ui,'Stella','stella');assert.ok(section(ui));let [a,b]=cols(ui);
  assert.match(a.textContent,/\$7 each.*Bottles & Cans/i);assert.match(b.textContent,/\$7 each.*Drafts/i);
  assert.doesNotMatch(b.textContent,/\$5.*Happy Hour/i);
  compare(ui,'The Macallan 12 Year','the-macallan-12-year');[a,b]=cols(ui);
  assert.match(a.textContent,/\$7 each/);assert.match(b.textContent,/No exact published price recorded/i);
 }finally{ui.close();}
 const ui2=await mount('?drink=makers-mark');try{
  compare(ui2,'The Macallan 12 Year','the-macallan-12-year');assert.equal(section(ui2),null);
 }finally{ui2.close();}
});
