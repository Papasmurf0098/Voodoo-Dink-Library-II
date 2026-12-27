import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const shortcut='#programReferenceDay';
test('venue calendar suggests exact documented beverage program, not current hours or product eligibility, across DST and midnight',()=>{
 assert.equal(typeof cat.getVenueBeverageDayShortcut,'function');
 for(const [iso,day,q,n] of [
  ['2026-12-21T17:00:00Z','Monday','bourbon bash drinks',3],
  ['2026-12-22T17:00:00Z','Tuesday','fat tuesday drinks',1],
  ['2026-12-23T04:59:59Z','Tuesday','fat tuesday drinks',1],
  ['2026-12-23T05:00:00Z','Wednesday','happy hour menu',6],
  ['2026-12-24T17:00:00Z','Thursday','happy hour menu',6],
  ['2026-12-25T17:00:00Z','Friday','happy hour menu',6],
  ['2026-12-26T17:00:00Z','Saturday','brunch drink special',1],
  ['2026-12-27T17:00:00Z','Sunday','brunch drink special',1],
  ['2026-07-08T03:59:59Z','Tuesday','fat tuesday drinks',1],
  ['2026-07-08T04:00:00Z','Wednesday','happy hour menu',6],
  ['2026-11-01T05:30:00Z','Sunday','brunch drink special',1],
  ['2026-11-01T06:30:00Z','Sunday','brunch drink special',1]
 ]){const ref=cat.getVenueBeverageDayShortcut(new Date(iso));assert.deepEqual([ref.day,ref.query,ref.count],[day,q,n]);}
 assert.equal(cat.getVenueBeverageDayShortcut(new Date(NaN)),null);
});
test('venue day shortcut opens the existing exact reference and preserves all other drink filters; stale midnight click refreshes rather than opening the wrong program',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters&q=riesling');try{
  let now='2026-12-23T04:59:59Z';const Real=ui.win.Date;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};
  ui.click('#filterToggle');ui.click('#programReferenceChooser summary');const button=ui.$(shortcut);assert.ok(button);assert.equal(button.hidden,false);assert.match(button.textContent,/Tuesday.*Fat Tuesdays.*\(1 source row\)/i);assert.match(ui.$('#programReferenceDayNote').textContent,/not confirmation of current service/i);
  const original=ui.win.location.href;now='2026-12-23T05:00:00Z';ui.click(shortcut);assert.equal(ui.win.location.href,original);assert.match(button.textContent,/Wednesday.*Happy Hour.*\(6 source rows\)/i);
  ui.click(shortcut);assert.equal(ui.$('#searchInput').value,'happy hour menu');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,6);
  ui.win.history.back();await until(()=>ui.win.location.href===original);assert.equal(ui.$('#searchInput').value,'riesling');
 }finally{ui.close();}
});
test('day shortcut avoids duplicate current program, hides for narrower search scope and cannot be activated while a group round is active',async()=>{
 const ui=await mount('?q=happy%20hour%20menu');try{
  const Real=ui.win.Date;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:['2026-12-23T17:00:00Z']));}};
  ui.click('#filterToggle');ui.click('#programReferenceChooser summary');assert.equal(ui.$(shortcut).hidden,true);
  ui.$('#trainingOnly').click();assert.equal(ui.$('#programReferenceChooser').hidden,true);ui.$('#trainingOnly').click();
  ui.click('#filterToggle');ui.click('[data-action="study-start-price"]');assert.equal(ui.$('#programReferenceChooser').hidden,true);ui.$(shortcut).click();assert.equal(ui.$('#searchInput').value,'happy hour menu');
  ui.click('[data-action="study-exit"]');assert.equal(ui.$('#programReferenceChooser').hidden,false);assert.equal(ui.$(shortcut).hidden,true);
 }finally{ui.close();}
});
