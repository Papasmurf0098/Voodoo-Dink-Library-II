import test from 'node:test';
import assert from 'node:assert/strict';
import{mount,until}from'./app-fixture.mjs';
const detail='#tableSecondRegularPrices details',primary='#tablePrimaryPriceContext';
const choose=(ui,id)=>{const s=ui.$('#tablePairingSelect');s.value=id;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const q=(ui,value)=>{const i=ui.$('#tablePairingSearch');i.value=value;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('both selected regular prices can be read in one disclosure, with distinct names, portions and no table total',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
 ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);q(ui,'under $12');choose(ui,'gumbo');
 assert.equal(ui.$(detail).open,false);ui.click(detail+' summary');await until(()=>ui.$(detail).open);
 const p=ui.$(primary);assert.ok(p);assert.match(p.textContent,/Primary dish.*Raw Oysters/is);assert.match(p.textContent,/Lunch.*\$15\.99 half dozen.*\$24\.99 dozen/s);assert.match(p.textContent,/Dinner/s);
 assert.equal(p.querySelectorAll('.dish-selected-price-match').length,0);assert.match(ui.$(detail+' .dish-selected-price-match').textContent,/\$11\.99 small/);assert.match(ui.$(detail).textContent,/not.*calculated table total/i);
 assert.equal(p.querySelector('a').href,'https://voodoobayou.com/menu/');assert.match(p.querySelector('a').getAttribute('aria-label'),/Raw Oysters/);
 assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 q(ui,'$20');assert.equal(ui.$(detail).open,true);assert.match(ui.$(primary).textContent,/Raw Oysters/);assert.equal(ui.$(detail+' .dish-selected-price-match'),null);
 ui.click('[data-action="table-pairing-swap"]');assert.equal(ui.$('#dishSelect').value,'gumbo');assert.match(ui.$(primary).textContent,/Gumbo/);assert.equal(ui.$(detail).open,false);
 }finally{ui.close();}
});
test('when the primary is a special with no verified regular rate, no individual combination price is invented',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);choose(ui,'caesar');ui.click(detail+' summary');assert.match(ui.$(primary).textContent,/Primary dish.*regular price not verified/is);assert.doesNotMatch(ui.$(primary).textContent,/\$\d/);assert.match(ui.$('#tablePairingPriceScope').textContent,/standard combination/i);}finally{ui.close();}
});
