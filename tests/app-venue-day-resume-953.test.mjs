import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
function setup(ui,initial){const Real=ui.win.Date;let now=initial;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};return value=>now=value;}
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
function resume(ui){ui.win.document.dispatchEvent(new ui.win.Event('visibilitychange'));}
test('returning to a visible tab after venue midnight refreshes both dated query choices without changing the route or focus',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const set=setup(ui,'2026-12-27T16:00:00Z');submit(ui,"Today's specials");const route=ui.win.location.href;const f=ui.$('#searchInput');f.focus();
  assert.match(ui.$('#foodProgramQueryJump').textContent,/Sunday/);assert.match(ui.$('#venueDayQueryJump').textContent,/Sunday/);set('2026-12-28T05:05:00Z');resume(ui);
  assert.match(ui.$('#foodProgramQueryJump').textContent,/Monday.*You Pick 2/);assert.match(ui.$('#venueDayQueryJump').textContent,/Monday.*Bourbon Bash/);assert.equal(ui.win.location.href,route);assert.equal(ui.win.document.activeElement,f);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{ui.close();}
});
test('resume refreshes explicit weekday pairing counts, never clears the search or selected dish',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const set=setup(ui,'2026-12-30T22:00:00Z');submit(ui,"Today's food specials");const route=ui.win.location.href;const clear='[data-action="clear-service-query-only"]';assert.equal(ui.$(clear).dataset.day,'Wednesday');
  set('2026-12-31T05:05:00Z');resume(ui);assert.match(ui.$('#foodProgramQueryJump').textContent,/Thursday.*Prime Rib/);assert.equal(ui.$(clear).dataset.day,undefined);assert.equal(ui.win.location.href,route);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{ui.close();}
});
test('ordinary local food weekday shortcut refreshes on returning to a visible tab, leaving entered search and service unmodified',async()=>{
 const ui=await mount();try{
  const set=setup(ui,'2026-12-27T16:00:00Z');ui.click('#dishLookupJump');assert.match(ui.$('#dishDayShortcut').textContent,/Sunday.*Brunch/);const f=ui.$('#dishLookupInput');f.focus();set('2026-12-28T05:05:00Z');resume(ui);
  assert.match(ui.$('#dishDayShortcut').textContent,/Monday.*You Pick 2/);assert.equal(f.value,'');assert.equal(ui.$('#dishServiceSelect').value,'');assert.equal(ui.win.document.activeElement,f);
 }finally{ui.close();}
});
test('persisted pageshow refreshes recorded day without committing new unsubmitted search text',async()=>{
 const ui=await mount();try{
  const set=setup(ui,'2026-12-27T16:00:00Z');submit(ui,"Today's specials");set('2026-12-28T05:05:00Z');ui.win.dispatchEvent(new ui.win.PageTransitionEvent('pageshow',{persisted:true}));
  assert.match(ui.$('#venueDayQueryJump').textContent,/Monday.*Bourbon Bash/);
  const f=ui.$('#searchInput');f.value='Cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));f.focus();const route=ui.win.location.href;set('2026-12-29T05:05:00Z');resume(ui);
  assert.equal(f.value,'Cabernet');assert.equal(ui.win.location.href,route);assert.equal(ui.win.document.activeElement,f);assert.equal(ui.$('#venueDayQueryJump').hidden,true);
 }finally{ui.close();}
});
