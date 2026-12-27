import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const note='[data-action="dish-note-food-program"][data-service="program:happy-hour-oysters"]',back='#foodProgramNoteReturn';
test('explicit selected-dish note detour returns focus to the originating exact note without clearing the local lookup or changing route',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  ui.click('#selectedDish .dish-service-evidence summary');assert.equal(ui.$(back).hidden,true);ui.click(note);await until(()=>ui.$('#dishLookup').open);
  const route=ui.win.location.href,len=ui.win.history.length;const input=ui.$('#dishLookupInput');input.value='raw';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(back).hidden,false);assert.match(ui.$(back).textContent,/Raw Oysters.*Happy Hour oysters/);
  ui.$('#selectedDish .dish-service-evidence').open=false;ui.click(back);assert.equal(ui.$('#selectedDish .dish-service-evidence').open,true);assert.equal(ui.win.document.activeElement,ui.$(note));assert.equal(input.value,'raw');assert.equal(ui.$('#dishLookup').open,true);assert.equal(ui.win.location.href,route);assert.equal(ui.win.history.length,len);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{ui.close();}
});
test('changing or closing the local scope invalidates the note origin, while the existing global-search return is never duplicated',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  ui.click('#selectedDish .dish-service-evidence summary');ui.click(note);assert.equal(ui.$(back).hidden,false);
  const service=ui.$('#dishServiceSelect');service.value='Dinner';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(back).hidden,true);service.value='program:happy-hour-oysters';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(back).hidden,true);ui.click(note);assert.equal(ui.$(back).hidden,false);
  ui.$('#dishLookup').open=false;ui.$('#dishLookup').dispatchEvent(new ui.win.Event('toggle'));assert.equal(ui.$(back).hidden,true);ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open);assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
 const typed=await mount('?family=Wine&dish=raw-oysters&q=happy%20hour%20oysters');try{
  typed.click('#selectedDish .dish-service-evidence summary');typed.click(note);assert.equal(typed.$('#foodProgramQueryReturn').hidden,false);assert.equal(typed.$(back).hidden,true);
 }finally{typed.close();}
});
test('practice hides the explicit note return and pause safely restores it; changed global words cannot resurrect it',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  ui.click('#selectedDish .dish-service-evidence summary');ui.click(note);assert.equal(ui.$(back).hidden,false);ui.click('[data-action="study-start"]');assert.equal(ui.$(back).hidden,true);ui.click('[data-action="study-exit"]');assert.equal(ui.$(back).hidden,false);
  const f=ui.$('#searchInput');f.value='cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(back).hidden,true);await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='cabernet');assert.equal(ui.$(back).hidden,true);
  f.value='';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>!new URL(ui.win.location.href).searchParams.has('q'));assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
