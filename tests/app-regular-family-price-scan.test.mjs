import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const scan=ui=>ui.$('#regularPriceScanToggle');
const rates=ui=>[...ui.win.document.querySelectorAll('#catalogDeck .card-regular-rate')];
const family=(ui,name)=>ui.click('.family-tab[data-family="'+name+'"]');
const query=(ui,value)=>{const n=ui.$('#searchInput');n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('explicit noncocktail families expose only their exact dated regular price placements',async()=>{
 for(const [name,count,id,pattern] of [
  ['Beer',13,'bud-light',/\$7 each.*Bottles & Cans/i],
  ['RTD',1,'high-noon-black-cherry',/\$7 each.*Bottles & Cans/i],
  ['Mocktail',2,'blackberry-lemonade',/\$12 each.*Mocktails/i],
  ['Soft Drink',7,'iced-tea',/\$4\.60.*Non-Alcoholic/i],
  ['Water',2,'san-pellegrino',/\$6\.50.*Non-Alcoholic/i],
 ]){
  const ui=await mount('?family='+encodeURIComponent(name));try{
   assert.equal(scan(ui).hidden,false,name);assert.match(scan(ui).textContent,new RegExp('Show regular prices \\('+count+'\\)'));
   assert.equal(rates(ui).length,0);const url=ui.win.location.href;
   ui.click('#regularPriceScanToggle');assert.equal(rates(ui).length,count,name);
   const card=ui.$('[data-card-id="'+id+'"]');assert.match(card.querySelector('.card-regular-rate').textContent,pattern);
   assert.match(card.querySelector('.card-open').getAttribute('aria-describedby'),/drinkRegularPriceScope/);
   if(name==='Beer')assert.match(ui.$('[data-card-id="stella"] .card-regular-rate').textContent,/\$7 each.*Drafts/i);
   assert.equal(ui.$('#drinkRegularPriceScope').querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
   assert.match(ui.$('#drinkRegularPriceScope').textContent,/regular menu prices.*2026-12-26.*confirm/i);
   assert.equal(ui.$('#drinkProgramPriceScope').hidden,true);assert.equal(ui.win.location.href,url);
  }finally{ui.close();}
 }
});
test('family opt-in survives empty search and profile detour, but never leaks to another family or an unscoped result',async()=>{
 const ui=await mount('?family=Beer');try{
  ui.click('#regularPriceScanToggle');assert.equal(rates(ui).length,13);
  query(ui,'no-such-beer-615');await until(()=>ui.$('#resultCount').textContent==='0 profiles');
  assert.equal(scan(ui).hidden,true);assert.equal(ui.$('#drinkRegularPriceScope').hidden,true);
  query(ui,'');await until(()=>rates(ui).length===13);assert.equal(scan(ui).getAttribute('aria-pressed'),'true');
  ui.click('[data-card-id="bud-light"] .card-open');assert.match(ui.$('.profile-other-price').textContent,/\$7 each.*Bottles & Cans/i);
  ui.click('.profile-back');await until(()=>!ui.$('#profilePanel').classList.contains('is-open'));assert.equal(rates(ui).length,13);
  family(ui,'RTD');assert.equal(rates(ui).length,0);assert.equal(scan(ui).getAttribute('aria-pressed'),'false');
  ui.click('#regularPriceScanToggle');assert.equal(rates(ui).length,1);
  family(ui,'All');assert.equal(scan(ui).hidden,true);assert.equal(rates(ui).length,0);
  family(ui,'Whiskey');assert.equal(scan(ui).hidden,true);assert.equal(rates(ui).length,0);
  family(ui,'Beer');assert.equal(scan(ui).getAttribute('aria-pressed'),'false');assert.equal(rates(ui).length,0);
 }finally{ui.close();}
});
