import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
test('Bourbon Bash collection context exposes the sourced group discount without adding bottle membership',async()=>{
 const ui=await mount('?family=Whiskey&category=Bourbon');try{
  assert.match(ui.$('#stageSummary').textContent,/Bourbon Bash Mondays.*group.*Half off.*confirm bottle eligibility/is);
  assert.match(ui.$('#stageSummary').textContent,new RegExp(catalog.DAILY_DRINK_GROUP_RATES.bourbons.checkedAt));
  assert.equal([...ui.$('#menuSectionSelect').options].some(o=>o.value==='bourbon-bash-monday'),false);
 }finally{ui.close();}
});
test('Fat Tuesday food lookup exposes its separate beverage wording, not an exact paired product or practice clue',async()=>{
 const ui=await mount('?dish=raw-oysters');try{
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');const s=ui.$('#dishServiceSelect');s.value='program:fat-tuesdays';s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  const panel=ui.$('#dishProgramDrinkContext');assert.ok(panel);assert.equal(panel.hidden,false);
  assert.match(panel.textContent,/Hurricanes.*\$6.*dine-in.*frozen version not specified/is);assert.match(panel.textContent,/not an exact product price or pairing/i);
  assert.equal(panel.querySelector('a').href,catalog.DAILY_DRINK_GROUP_RATES.hurricanes.sourceUrl);assert.match(panel.textContent,new RegExp(catalog.DAILY_DRINK_GROUP_RATES.hurricanes.checkedAt));
  const ids=[...ui.$('#dishLookupResults').querySelectorAll('[data-dish]')].map(e=>e.dataset.dish);
  assert.ok(ids.includes('wings'));assert.ok(!ids.includes('frozen-hurricane'));assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  ui.click('#dishPriceStudyStart');assert.equal(panel.hidden,true);ui.click('[data-action="study-exit"]');assert.equal(panel.hidden,false);
  ui.click('[data-action="dish-kids-menu"]');assert.equal(panel.hidden,true);s.value='Lunch';s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(panel.hidden,true);
 }finally{ui.close();}
});
