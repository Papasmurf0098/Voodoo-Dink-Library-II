import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until} from './app-fixture.mjs';
const button=(ui,scope)=>ui.$('#selectedDish [data-action="dish-note-food-program"][data-service="'+scope+'"]');
test('selected dish’s exact published special notes open their separately counted menu scope without changing drink filters or selected dish',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const detail=ui.$('#selectedDish .dish-service-evidence');assert.ok(detail);ui.click('#selectedDish .dish-service-evidence summary');
  const hh=button(ui,'program:happy-hour-oysters'),wed=button(ui,'program:wild-oyster-wednesday');assert.ok(hh);assert.ok(wed);assert.match(hh.textContent,/Happy Hour oysters.*\(4 menu dishes\)/);assert.match(wed.textContent,/Wild Oyster Wednesdays.*\(4 menu dishes\)/);
  const route=ui.win.location.href,count=ui.$('#resultCount').textContent;
  ui.click('#selectedDish [data-service="program:happy-hour-oysters"][data-action="dish-note-food-program"]');await until(()=>ui.$('#dishLookup').open);
  assert.equal(ui.$('#dishServiceSelect').value,'program:happy-hour-oysters');assert.match(ui.$('#dishLookupCount').textContent,/4 dishes/);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,route);assert.equal(ui.$('#resultCount').textContent,count);assert.equal(ui.win.document.activeElement.id,'dishServiceSelect');assert.equal(detail.open,true);
  const input=ui.$('#dishLookupInput');input.value='raw';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.match(hh.textContent,/Return to Happy Hour oysters lookup/);ui.click('#selectedDish [data-service="program:happy-hour-oysters"][data-action="dish-note-food-program"]');assert.equal(input.value,'raw');
  ui.click('#selectedDish [data-service="program:wild-oyster-wednesday"][data-action="dish-note-food-program"]');assert.equal(ui.$('#dishServiceSelect').value,'program:wild-oyster-wednesday');assert.equal(input.value,'');assert.equal(ui.win.location.href,route);
 }finally{ui.close();}
});
test('stale, tampered, or private selected note action cannot open a different program or broaden a collection',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  ui.click('#selectedDish .dish-service-evidence summary');const action=button(ui,'program:happy-hour-oysters');assert.ok(action);const route=ui.win.location.href;
  action.dataset.count='999';action.click();assert.equal(ui.$('#dishLookup').open,false);action.dataset.count='4';
  ui.$('#searchInput').value='cabernet';ui.$('#searchInput').dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(action.hidden,true);action.click();assert.equal(ui.$('#dishLookup').open,false);await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='cabernet');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.notEqual(ui.win.location.href,route);
 }finally{ui.close();}
 const saved=await mount('?scope=favorites&dish=raw-oysters');try{const a=button(saved,'program:happy-hour-oysters');assert.ok(!a||a.hidden);assert.equal(saved.$('#dishLookup').open,false);}finally{saved.close();}
});
test('active study hides the selected note action, pause restores it, and the source action remains a wrapping 44px target',async()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');const rule=css.match(/\.dish-service-evidence \[data-action="dish-note-food-program"\]\s*\{([^}]+)\}/)?.[1];assert.ok(rule);assert.match(rule,/min-height: 44px/);assert.match(rule,/max-width: 100%/);assert.match(rule,/overflow-wrap: anywhere/);
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  ui.click('#selectedDish .dish-service-evidence summary');const a=button(ui,'program:happy-hour-oysters');assert.equal(a.hidden,false);ui.click('[data-action="study-start"]');assert.equal(a.hidden,true);a.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$('#dishLookup').open,false);assert.equal(ui.$('#studyPanel').hidden,false);ui.click('[data-action="study-exit"]');assert.equal(button(ui,'program:happy-hour-oysters').hidden,false);
 }finally{ui.close();}
});
