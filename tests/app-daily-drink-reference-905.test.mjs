import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
test('exact service queries resolve separate group-level rows and do not turn ordinary name or price searches into promotions',()=>{
 assert.deepEqual(catalog.getDailyDrinkSpecialRows('daily drink specials').map(x=>x.label),['All bourbons','Voodoo Old Fashioneds','Black Magic Lemonades','Hurricanes','Bottomless Mimosas or Endless Bloody Marys','Monthly whiskey flight features']);
 assert.deepEqual(catalog.getDailyDrinkSpecialRows('fat tuesday drinks').map(x=>[x.label,x.rate]),[['Hurricanes','$6']]);
 const flight=catalog.getDailyDrinkSpecialRows('monthly whiskey flights')[0];assert.equal(flight.rate,'$35');assert.match(flight.scope,/contents.*not specified/i);
 const brunch=catalog.getDailyDrinkSpecialRows('brunch drink special')[0];assert.match(brunch.rate,/\$17\.99.*unit not restated/i);
 assert.deepEqual(catalog.getDailyDrinkSpecialRows('high noon buckets'),[catalog.BRUNCH_BUCKET_REFERENCE]);
 for(const value of ['hurricane','whiskey flights','brunch toast','$6','constructor','fat tuesday wings'])assert.deepEqual(catalog.getDailyDrinkSpecialRows(value),[],value);
});
test('direct all-text daily drink query shows exact program above ordinary drink results without changing private or public selection',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=fat%20tuesday%20drinks');try{
  const panel=ui.$('#dailyDrinkReference');assert.ok(panel);assert.equal(panel.hidden,false);
  assert.match(panel.textContent,/Hurricanes.*\$6.*dine-in.*frozen version not specified/is);assert.doesNotMatch(panel.textContent,/Old Fashioneds|\$17\.99/);
  assert.match(panel.textContent,/not.*exact product price/i);assert.equal(panel.querySelector('a').href,'https://voodoobayou.com/menu/');assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  assert.equal(ui.$('#searchInput').value,'fat tuesday drinks');assert.match(ui.$('#resultCount').textContent,/0 profiles/);
  const search=ui.$('#searchInput');search.value='cabernet';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(panel.hidden,true);await until(()=>!ui.$('#dishLookupJump').disabled);assert.equal(panel.hidden,true);
 }finally{ui.close();}
});
test('regular corpus and scoped Saved searches never surface program reference as a drink result',async()=>{
 for(const query of ['?scope=favorites&q=daily%20drink%20specials','?training=1&q=daily%20drink%20specials','?q=%246']){
  const ui=await mount(query);try{const panel=ui.$('#dailyDrinkReference');assert.equal(panel.hidden,true,query);}finally{ui.close();}
 }
});
