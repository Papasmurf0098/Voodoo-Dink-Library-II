import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const q=(ui,value)=>{const input=ui.$('#dishLookupInput');input.value=value;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const service=(ui,value)=>{const select=ui.$('#dishServiceSelect');select.value=value;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('Dessert browse and exact ice cream ordering lookup expose only the additional scoop scope and five printed flavors',async()=>{
 const ui=await mount('?dish=raw-oysters');try{
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  service(ui,'Dessert');const panel=ui.$('#dishDessertScoopReference');assert.ok(panel,'missing separate dessert scoop reference');assert.equal(panel.hidden,false);
  assert.deepEqual([...panel.querySelectorAll('li')].map(x=>x.textContent),['Cookies & Cream','Coffee','Butter Pecan','Vanilla','Chocolate']);
  assert.match(panel.textContent,/\$3 per additional scoop/i);assert.match(panel.textContent,/not.*standalone.*Kids Menu/is);
  assert.equal(panel.querySelector('a').href,'https://voodoobayou.com/menu/');assert.match(panel.textContent,/2026-12-27/);
  assert.equal(ui.$('#dishLookupResults').querySelectorAll('[data-dish]').length,5);
  q(ui,'ice cream');assert.equal(panel.hidden,false);assert.ok(ui.$('#dishLookupResults').children.length>0);
  q(ui,'$3');assert.equal(panel.hidden,true);assert.equal(ui.$('#dishLookupResults').children.length,0);
  q(ui,'ice cream flavors');service(ui,'Brunch');assert.equal(panel.hidden,true);
  service(ui,'');assert.equal(panel.hidden,false);
  q(ui,'Kids ice cream');assert.equal(panel.hidden,true);assert.equal(ui.$('#dishKidsMenu').hidden,false);
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{ui.close();}
});
test('exact ice cream flavor request from global search lands on the dessert ordering reference without changing drink query or route',async()=>{
 const ui=await mount('?family=RTD&dish=raw-oysters&q=ice%20cream%20flavors');try{
  const link=ui.$('.empty-state [data-action="open-menu-ordering-reference"]');assert.ok(link);assert.match(link.textContent,/ice cream/i);const href=ui.win.location.href;ui.click('.empty-state [data-action="open-menu-ordering-reference"]');
  await until(()=>!ui.$('#dishDessertScoopReference').hidden);assert.equal(ui.win.document.activeElement.id,'dishDessertScoopTitle');assert.equal(ui.$('#dishServiceSelect').value,'Dessert');assert.equal(ui.$('#searchInput').value,'ice cream flavors');assert.equal(ui.win.location.href,href);
 }finally{ui.close();}
});
