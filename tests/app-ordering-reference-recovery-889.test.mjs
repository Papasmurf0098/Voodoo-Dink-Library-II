import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='.empty-state [data-action="open-menu-ordering-reference"]';
test('a global kids query with no matching drinks offers a direct reference without clearing the drink selection',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=kids%20mac');try{
 assert.match(ui.$(jump).textContent,/Kids Menu/);const url=ui.win.location.href;
 ui.click(jump);await until(()=>ui.$('#dishLookup').open&&ui.$('#dishKidsMenu').hidden===false);
 assert.equal(ui.$('#dishLookupInput').value,'kids mac');assert.equal(ui.$('#searchInput').value,'kids mac');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,url);
 assert.match(ui.$('#dishKidsMenu').textContent,/Mac & Cheese/);assert.equal(ui.win.document.activeElement.id,'dishKidsMenuTitle');assert.equal(ui.$('#dishLookupResults').children.length,0);
 }finally{ui.close();}
});
test('a standalone brunch named query opens the dated ordering reference, not an inferred drink pairing',async()=>{
 const ui=await mount('?family=Wine&q=brunch%20sides');try{
 assert.match(ui.$(jump).textContent,/Brunch sides/i);const url=ui.win.location.href;ui.click(jump);
 await until(()=>!ui.$('#dishBrunchStandalone').hidden);assert.equal(ui.$('#dishServiceSelect').value,'Brunch');assert.equal(ui.$('#dishBrunchStandaloneRows').children.length,5);assert.equal(ui.win.location.href,url);
 }finally{ui.close();}
});
test('unrelated, ordinary dish or invalid price queries never get a misleading ordering shortcut',async()=>{
 for(const query of ['Tasso mac','unmatchedxyz','$8-7','brunch steak']){const ui=await mount('?family=Wine&q='+encodeURIComponent(query));try{assert.equal(ui.$(jump),null,query);}finally{ui.close();}}
});
