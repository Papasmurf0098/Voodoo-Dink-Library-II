import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const clear='[data-action="clear-service-query-only"]';
function clock(ui,date){const Real=ui.win.Date;let now=date;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};return value=>now=value;}
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('explicit dish choice from generic weekday food source resolves ambiguity and offers counted clear-only pairing recovery',async()=>{
 const ui=await mount('?family=Cocktail&dish=crab-benedict');try{
  clock(ui,'2026-12-27T17:00:00Z');submit(ui,"Today's specials");assert.equal(ui.$(clear).dataset.count,undefined);
  ui.click('#foodProgramQueryJump');ui.click('#dishLookupResults [data-dish="crab-benedict"]');
  assert.match(ui.$(clear).textContent,/Show \d+ matching drinks/);assert.equal(ui.$(clear).dataset.day,'Sunday');const count=Number(ui.$(clear).dataset.count);assert.ok(count>0);
  assert.match(ui.$('.service-query-empty').textContent,/recorded Sunday.*Brunch/i);ui.click(clear);assert.equal(parseInt(ui.$('#resultCount').textContent),count);assert.equal(ui.$('#dishSelect').value,'crab-benedict');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Cocktail');assert.equal(ui.$('#searchInput').value,'');
 }finally{ui.close();}
});
test('explicit generic food selection loses its dated recovery at midnight rather than clearing stale query',async()=>{
 const ui=await mount('?family=Cocktail');try{
  const set=clock(ui,'2026-12-27T17:00:00Z');submit(ui,"Today's specials");ui.click('#foodProgramQueryJump');ui.click('#dishLookupResults [data-dish="crab-benedict"]');assert.equal(ui.$(clear).dataset.day,'Sunday');
  set('2026-12-28T05:05:00Z');ui.win.document.dispatchEvent(new ui.win.Event('visibilitychange'));assert.equal(ui.$(clear).dataset.day,undefined);assert.equal(ui.$('#searchInput').value,"Today's specials");assert.equal(ui.$('#dishSelect').value,'crab-benedict');assert.match(ui.$('#foodProgramQueryJump').textContent,/Recorded Monday.*You Pick 2/);
 }finally{ui.close();}
});
test('same-entry reload restores only exact selected generic day source context, not a shared route or changed day',async()=>{
 let snapshot,route;
 const original=await mount('?family=Cocktail');try{clock(original,'2026-12-27T17:00:00Z');submit(original,"Today's specials");original.click('#foodProgramQueryJump');original.click('#dishLookupResults [data-dish="crab-benedict"]');assert.equal(original.$(clear).dataset.count,'4');snapshot=structuredClone(original.win.history.state);route=original.win.location.search;assert.equal(snapshot.voodoo.selectedGenericDayFoodContext.day,'Sunday');}finally{original.close();}
 const config=date=>({configureSessionStorage:win=>{const Real=win.Date;win.Date=class extends Real{constructor(...args){super(...(args.length?args:[date]));}};}});
 const same=await mount(route,{...config('2026-12-27T17:00:00Z'),initialHistory:snapshot});try{assert.equal(same.$(clear).dataset.count,'4');}finally{same.close();}
 const shared=await mount(route,config('2026-12-27T17:00:00Z'));try{assert.equal(shared.$(clear).dataset.count,undefined);}finally{shared.close();}
 const stale=await mount(route,{...config('2026-12-28T05:05:00Z'),initialHistory:snapshot});try{assert.equal(stale.$(clear).dataset.count,undefined);}finally{stale.close();}
});
