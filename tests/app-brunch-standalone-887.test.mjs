import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const q=(ui,value)=>{const i=ui.$('#dishLookupInput');i.value=value;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const service=(ui,value)=>{const s=ui.$('#dishServiceSelect');s.value=value;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const rows=ui=>[...ui.$('#dishBrunchStandalone').querySelectorAll('li')].map(x=>x.textContent.trim());
test('exact regular brunch standalone side prices use inclusive currency scope, never substitutions or extras',()=>{
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('brunch sides','').map(x=>[x.name,x.rate]),[['Cheddar Waffle','$10'],['Multi-grain Toast','$6'],['Bacon','$8'],['Sausage','$9'],['Breakfast Potatoes','$9']]);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('$9','Brunch').map(x=>x.name),['Sausage','Breakfast Potatoes']);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('$8-9','').map(x=>x.name),['Bacon','Sausage','Breakfast Potatoes']);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('$9-8','Brunch'),[]);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('$9','Dinner'),[]);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('bacon',''),[]);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('brunch bacon','').map(x=>x.rate),['$8']);
 assert.deepEqual(cat.searchBrunchStandaloneOrdering('avocado toast bacon','Brunch'),[]);
});
test('standalone prices are immediately visible separately from pairing dish results and persist privately',async()=>{
 const ui=await mount('?family=Wine&dish=crab-benedict');try{
 const href=ui.win.location.href;ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
 ui.click('[data-action="dish-brunch-standalone"]');assert.deepEqual(rows(ui),['Cheddar Waffle · $10','Multi-grain Toast · $6','Bacon · $8','Sausage · $9','Breakfast Potatoes · $9']);assert.equal(ui.$('#dishBrunchStandalone').hidden,false);
 assert.match(ui.$('#dishBrunchStandalone').textContent,/standalone.*not.*add-on/is);assert.equal(ui.$('#dishBrunchStandalone a').href,'https://voodoobayou.com/menu/');
 assert.equal(ui.$('#dishSelect').value,'crab-benedict');assert.equal(ui.win.location.href,href);assert.equal(ui.$('#dishLookupResults').querySelector('[data-dish="brunch-bacon"]'),null);
 service(ui,'Brunch');q(ui,'$9');assert.deepEqual(rows(ui),['Sausage · $9','Breakfast Potatoes · $9']);assert.equal(ui.$('#dishLookupResults').children.length,0);assert.equal(ui.$('#dishLookupEmpty').hidden,true);
 service(ui,'Dinner');assert.equal(ui.$('#dishBrunchStandalone').hidden,true);assert.equal(ui.$('#dishSelect').value,'crab-benedict');
 q(ui,'kids menu');assert.equal(ui.$('#dishKidsMenu').hidden,false);assert.equal(ui.$('#dishBrunchStandalone').hidden,true);
 }finally{ui.close();}
});
