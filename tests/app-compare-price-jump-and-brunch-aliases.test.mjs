import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import * as cat from '../js/catalog.js';
function compare(ui,query,id){
 ui.$('#profileCompare').open=true;
 const input=ui.$('#compareSearch');input.value=query;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
 ui.click('[data-compare-id="'+id+'"]');
}
test('price comparison has a direct focus jump and exact reciprocal return, without changing comparison state',async()=>{
 const calls=[];const ui=await mount('?drink=black-magic-lemonade',{onScrollIntoView:id=>calls.push(id)});try{
  compare(ui,'Frozen Hurricane','frozen-hurricane');
  const jump=ui.$('[data-action="compare-jump-price"]'),heading=ui.$('#compareMenuPriceHeading');
  assert.ok(jump);assert.ok(heading);
  const href=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage),copy=ui.$('#compareMenuPriceReference').textContent;
  jump.click();assert.equal(ui.win.document.activeElement,heading);assert.equal(calls.at(-1),'compareMenuPriceHeading');
  ui.click('[data-action="compare-return-price"]');assert.equal(ui.win.document.activeElement,jump);
  assert.equal(ui.win.location.href,href);assert.equal(JSON.stringify(ui.win.localStorage),storage);assert.equal(ui.$('#compareMenuPriceReference').textContent,copy);
  ui.click('[data-action="compare-clear"]');assert.equal(ui.$('[data-action="compare-jump-price"]'),null);
  jump.click();assert.notEqual(ui.win.document.activeElement,heading);
 }finally{ui.close();}
 const no=await mount('?drink=makers-mark');try{
  compare(no,'The Macallan 12 Year','the-macallan-12-year');assert.equal(no.$('[data-action="compare-jump-price"]'),null);
 }finally{no.close();}
});
test('published brunch name aliases resolve exact existing profiles without rewriting their names',async()=>{
 for(const [q,id,name] of [
  ['Bottomless Mimosa','bottomless-mimosa','Mimosa'],['Bottomless Mimosas','bottomless-mimosa','Mimosa'],
  ['Boujie Bottomless','boujie-mimosa','Boujie Mimosa'],['Endless Bloody Marys','endless-bloody-mary','Endless Bloody Mary']
 ]){
  const ui=await mount('?q='+encodeURIComponent(q));try{
   const first=ui.$('#catalogDeck [data-card-id]');
   assert.equal(first?.dataset.cardId,id,q);
   assert.equal(first.querySelector('.card-open').textContent,name);
  }finally{ui.close();}
 }
});

test('brunch navigation aliases retain exact source versus singular search spelling and original evidence',()=>{
 const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
 const entries=cat.normalizeCatalog(payload);
 const rows=JSON.parse(readFileSync(new URL('audits/brunch-menu-aliases-2026-12-26.json',root),'utf8')).aliases;
 for(const {id,canonicalName,publishedName,searchAliases} of rows){
  const entry=entries.find(e=>e.id===id),original=payload.entries.find(e=>e.id===id);
  assert.equal(entry.name,canonicalName);
  assert.deepEqual(entry.research,original.research);assert.deepEqual(entry.strength,original.strength);
  assert.equal(cat.searchComparison(entries,'no-profile',publishedName)[0].id,id);
  for(const query of searchAliases){
   const result=cat.searchMatchExcerpts(entry,query)[0];assert.equal(result.line,query);
   assert.equal(result.field,query==='Bottomless Mimosa'?'Menu name · singular search alias':'Menu spelling');
  }
 }
});
