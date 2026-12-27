import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
const q=(ui,value)=>{const i=ui.$('#dishLookupInput');i.value=value;i.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('exact kids ordering queries identify printed choices without inventing food or broadening adult scope',()=>{
 assert.deepEqual(catalog.kidsMenuQueryMatch('kids mac').items,['Mac & Cheese']);
 assert.deepEqual(catalog.kidsMenuQueryMatch('kids menu mac').items,['Mac & Cheese']);
 assert.deepEqual(catalog.kidsMenuQueryMatch('kids constructor').groupIds,[]);
 assert.deepEqual(catalog.kidsMenuQueryMatch('kids chicken').items,['Fried Chicken strips','Grilled Chicken Breast']);
 assert.deepEqual(catalog.kidsMenuQueryMatch('kids sides').groupIds,['sides']);
 assert.deepEqual(catalog.kidsMenuQueryMatch("children's desserts").groupIds,['desserts']);
 assert.equal(catalog.kidsMenuQueryMatch('kids menu').specific,false);
 assert.equal(catalog.kidsMenuQueryMatch('kids pizza').specific,true);
 assert.deepEqual(catalog.kidsMenuQueryMatch('kids pizza').items,[]);
 assert.equal(catalog.kidsMenuQueryMatch('Tasso mac'),null);
});
test('named kids choices and group queries surface the exact answer first, retaining all source-listed choices',async()=>{
 const ui=await mount('?dish=raw-oysters');try{
 ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');q(ui,'kids mac');
 const summary=ui.$('#dishKidsMatch');assert.match(summary.textContent,/Matched.*Mac & Cheese/i);assert.equal(ui.$('#dishKidsMenu .kids-menu-match').textContent,'Mac & Cheese');assert.equal(ui.$('#dishKidsMenu').querySelectorAll('li').length,13);
 q(ui,'kids sides');assert.match(summary.textContent,/Sides.*5 listed choices/i);assert.equal(ui.$('#dishKidsMenu h4').textContent,'Sides');
 q(ui,'kids chicken');assert.match(summary.textContent,/Fried Chicken strips.*Grilled Chicken Breast/i);assert.equal(ui.$('#dishKidsMenu .kids-menu-match').textContent,'Fried Chicken strips');
 q(ui,'kids pizza');assert.match(summary.textContent,/No exact listed Kids Menu choice/i);assert.equal(ui.$('#dishKidsMenu').querySelectorAll('li').length,13);assert.doesNotMatch(ui.$('#dishKidsMenu').textContent,/pepperoni/i);
 q(ui,'kids menu');assert.equal(summary.hidden,true);assert.equal(ui.$('#dishKidsMenu h4').textContent,'Entrées');
 q(ui,'Tasso mac');assert.equal(ui.$('#dishKidsMenu').hidden,true);assert.equal(ui.$('#dishLookupResults [data-dish="tasso-ham-mac-cheese"]').hidden,false);
 }finally{ui.close();}
});
