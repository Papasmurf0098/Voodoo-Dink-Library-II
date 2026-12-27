import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const q=(ui,value)=>{const i=ui.$('#dishLookupInput');i.value=value;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const lookupIds=ui=>[...ui.$('#dishLookupResults').querySelectorAll('[data-dish]')].map(x=>x.dataset.dish);
test('Kids Menu is a grouped reference, not adult dishes, pairing records or inferred prices',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
 const href=ui.win.location.href;ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
 ui.click('[data-action="dish-kids-menu"]');const panel=ui.$('#dishKidsMenu');assert.equal(panel.hidden,false);assert.match(ui.$('#dishLookupCount').textContent,/Kids Menu reference · 13 listed choices/);assert.equal(ui.$('[data-action="dish-kids-menu"]').getAttribute('aria-controls'),'dishKidsMenu');assert.equal(ui.win.document.activeElement.id,'dishKidsMenuTitle');
 assert.equal(panel.querySelectorAll('li').length,13);assert.match(panel.textContent,/Kids 12 & Under/i);assert.match(panel.textContent,/one side and soft drink/i);
 assert.match(panel.textContent,/Mac & Cheese/);assert.match(panel.textContent,/Seasonal Veggies/);assert.match(panel.textContent,/Ice Cream Scoop/);
 assert.match(panel.textContent,/Prices.*not stated/is);assert.match(panel.textContent,/Dessert.*not stated as included/is);
 assert.equal(panel.querySelector('a').href,'https://voodoobayou.com/menu/');assert.doesNotMatch(panel.textContent,/\$\d|Tasso|pair with/i);
 assert.deepEqual(lookupIds(ui),[]);assert.equal(ui.$('#dishLookupEmpty').hidden,true);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,href);
 q(ui,'kids mac');assert.equal(panel.hidden,false);assert.deepEqual(lookupIds(ui),[]);
 q(ui,'kids sides');assert.equal(panel.hidden,false);assert.equal(panel.querySelectorAll('li').length,13);
 q(ui,'Tasso mac');assert.equal(panel.hidden,true);assert.deepEqual(lookupIds(ui),['tasso-ham-mac-cheese']);
 }finally{ui.close();}
});
test('Kids reference restores in the same-tab lookup and never populates a real dish pairing or price study',async()=>{
 let ui=await mount('?dish=raw-oysters');let saved;
 try{ui.click('#dishLookup summary');q(ui,'Kids Menu');assert.equal(ui.$('#dishKidsMenu').hidden,false);assert.equal(ui.$('#dishPriceStudyStart').hidden,true);assert.equal(ui.$('#dishDetailsStudyStart').hidden,false);assert.match(ui.$('#dishDetailsStudyStart').textContent,/Study Kids Menu ordering/);saved=structuredClone(ui.win.history.state);}finally{ui.close();}
 ui=await mount('?dish=raw-oysters',{initialHistory:saved});try{assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.$('#dishKidsMenu').hidden,false);assert.equal(ui.$('#dishSelect').value,'raw-oysters');q(ui,'$15.99');assert.equal(ui.$('#dishKidsMenu').hidden,true);}finally{ui.close();}
 const food=JSON.parse(readFileSync(new URL('data/food.json',root)));assert.ok(!JSON.stringify(food).includes('"Kids Menu"'));
});
