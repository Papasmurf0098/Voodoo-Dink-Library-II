import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const clear='[data-action="clear-service-query-only"]';
function clock(ui,value){const Real=ui.win.Date;let now=value;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};return value=>now=value;}
function search(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('explicit day-food search offers counted selected-dish pairing recovery for the recorded weekday only',async()=>{
 const ui=await mount('?family=Wine');try{
  clock(ui,'2026-12-28T17:00:00Z');search(ui,"What are today's food specials?");ui.click('#foodProgramQueryJump');ui.click('#dishLookupResults [data-dish="fried-oyster-po-boy"]');
  assert.equal(ui.$('#dishSelect').value,'fried-oyster-po-boy');assert.match(ui.$(clear).textContent,/Show 2 matching drinks/);assert.match(ui.$('.service-query-empty').textContent,/recorded Monday.*You Pick 2/i);assert.equal(ui.$(clear).dataset.day,'Monday');
  ui.click(clear);assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(ui.$('#dishSelect').value,'fried-oyster-po-boy');assert.equal(ui.$('#searchInput').value,'');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});
test('midnight invalidates a stale weekday recovery instead of clearing the user query',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const set=clock(ui,'2026-12-30T22:00:00Z');search(ui,"Today's food specials");assert.match(ui.$(clear).textContent,/Show 3 matching drinks/);assert.equal(ui.$(clear).dataset.day,'Wednesday');
  set('2026-12-31T05:05:00Z');ui.click(clear);assert.equal(ui.$('#searchInput').value,"Today's food specials");assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.match(ui.$('#foodProgramQueryJump').textContent,/Recorded Thursday.*Prime Rib/);assert.equal(ui.$(clear).dataset.day,undefined);
 }finally{ui.close();}
});
test('generic today specials never assumes the food intent for a selected dish',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{clock(ui,'2026-12-30T22:00:00Z');search(ui,"Today's specials");assert.equal(ui.$(clear).dataset.count,undefined);assert.equal(ui.$('#foodProgramQueryJump').hidden,false);assert.equal(ui.$('#venueDayQueryJump').hidden,false);}finally{ui.close();}
});
