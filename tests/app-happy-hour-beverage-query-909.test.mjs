import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
test('explicit Happy Hour beverage queries reuse exact canonical beverage rates, bar-only window and source',()=>{
 const rows=catalog.getDailyDrinkSpecialRows('happy hour menu');
 assert.deepEqual(rows.map(x=>[x.label,x.rate]),catalog.HAPPY_HOUR_RATE_REFERENCE.rows.filter(([label])=>label!=='Standard bar bites').map(x=>[...x]));
 assert.equal(rows.length,6);assert.ok(rows.every(row=>row.checkedAt===catalog.HAPPY_HOUR_RATE_REFERENCE.checkedAt&&row.sourceUrl===catalog.HAPPY_HOUR_RATE_REFERENCE.sourceUrl&&row.window===catalog.HAPPY_HOUR_RATE_REFERENCE.window));
 assert.match(rows[0].scope,/Old Forester.*Svedka.*Planteray.*Corazon.*not specified/i);
 assert.deepEqual(catalog.getDailyDrinkSpecialRows('happy hour margarita'),[]);assert.deepEqual(catalog.getDailyDrinkSpecialRows('$7.50'),[]);
});
test('global Happy Hour query surfaces the exact bar-only hours once and category rates, not product prices or food deals',async()=>{
 const ui=await mount('?family=Wine&q=happy%20hour');try{
  const panel=ui.$('#dailyDrinkReference');assert.equal(panel.hidden,false);assert.equal(panel.querySelectorAll('#dailyDrinkReferenceRows li').length,6);
  assert.equal(ui.$('#dailyDrinkReferenceWindow').textContent,catalog.HAPPY_HOUR_RATE_REFERENCE.window);assert.equal(ui.$('#dailyDrinkReferenceWindow').hidden,false);
  assert.match(panel.textContent,/Draft beers.*\$5.*House wines.*\$7/is);assert.doesNotMatch(panel.textContent,/Standard bar bites|\$1\.55/);
  assert.match(panel.querySelector('a').textContent,/2026-12-26/);assert.match(panel.textContent,/not an exact product price/i);
  const f=ui.$('#searchInput');f.value='fat tuesday drinks';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>!panel.hidden&&panel.textContent.includes('Hurricanes'));
  assert.equal(ui.$('#dailyDrinkReferenceWindow').hidden,true);assert.match(panel.querySelector('a').textContent,/2026-12-27/);
 }finally{ui.close();}
});
