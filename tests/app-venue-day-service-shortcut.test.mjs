import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const scopes=['program:you-pick-2','program:fat-tuesdays','program:wild-oyster-wednesday','program:prime-rib-thursday','program:you-pick-2','Brunch','Brunch'];
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
test('venue calendar weekday uses New York including UTC midnight and DST',()=>{
 assert.equal(typeof cat.getVenueDishDayShortcut,'function');
 for(let i=0;i<7;i++){
  const ref=cat.getVenueDishDayShortcut(new Date(Date.UTC(2026,11,21+i,15)));
  assert.equal(ref.day,days[i]);assert.equal(ref.service,scopes[i]);
 }
 for(const [iso,day,scope] of [
  ['2026-12-23T04:59:59Z','Tuesday',scopes[1]],['2026-12-23T05:00:00Z','Wednesday',scopes[2]],
  ['2026-07-08T03:59:59Z','Tuesday',scopes[1]],['2026-07-08T04:00:00Z','Wednesday',scopes[2]],
  ['2026-11-01T05:30:00Z','Sunday','Brunch'],['2026-11-01T06:30:00Z','Sunday','Brunch']
 ]){const ref=cat.getVenueDishDayShortcut(new Date(iso));assert.equal(ref.day,day);assert.equal(ref.service,scope);}
 assert.equal(cat.getVenueDishDayShortcut(new Date(NaN)),null);
});
const set=(ui,id,value)=>{const n=ui.$(id);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const button=ui=>ui.$('#dishDayShortcut');
test('one optional weekday shortcut uses the existing exact service and prospective count without changing the drink selection',async()=>{
 const ui=await mount('?family=Beer');try{
  const Original=ui.win.Date;
  ui.win.Date=class extends Original{constructor(...args){super(...(args.length?args:['2026-12-23T17:00:00Z']));}};
  ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open&&button(ui)?.dataset.day==='Wednesday');
  assert.equal(button(ui).hidden,false);assert.match(button(ui).textContent,/Wednesday.*Wild Oyster Wednesdays.*\(4\)/i);
  const url=ui.win.location.href,old=ui.$('#resultCount').textContent;
  ui.click('#dishDayShortcut');
  assert.equal(ui.$('#dishServiceSelect').value,scopes[2]);assert.equal(ui.win.document.activeElement,ui.$('#dishServiceSelect'));
  assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);assert.equal(ui.$('#dishDayShortcutWrap').hidden,true);
  assert.equal(ui.$('#resultCount').textContent,old);assert.equal(ui.win.location.href,url);
  assert.match(ui.$('[data-dish="raw-oysters"] .dish-program-rate').textContent,/\$1\.55 each/);
  set(ui,'#dishServiceSelect','');assert.equal(ui.$('#dishDayShortcutWrap').hidden,false);
  const field=ui.$('#dishLookupInput');field.value='oysters';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$('#dishDayShortcutWrap').hidden,true);
 }finally{ui.close();}
});
test('stale venue weekday shortcut refreshes instead of opening the wrong program after midnight',async()=>{
 const ui=await mount();try{
  const Original=ui.win.Date;let now='2026-12-23T04:59:59Z';
  ui.win.Date=class extends Original{constructor(...args){super(...(args.length?args:[now]));}};
  ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open&&button(ui)?.dataset.day==='Tuesday');
  assert.match(button(ui).textContent,/Tuesday.*Fat Tuesdays/);
  now='2026-12-23T05:00:00Z';ui.click('#dishDayShortcut');
  assert.equal(ui.$('#dishServiceSelect').value,'');assert.equal(button(ui).dataset.day,'Wednesday');
  assert.match(button(ui).textContent,/Wednesday.*Wild Oyster/);
  ui.click('#dishDayShortcut');assert.equal(ui.$('#dishServiceSelect').value,scopes[2]);
 }finally{ui.close();}
});
