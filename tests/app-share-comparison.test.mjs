import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {normalizeCatalog} from '../js/catalog.js';
import * as route from '../js/route.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const left='lagavulin-16-year',right='laphroaig-10-year';
test('public comparison links contain only two distinct catalog identities and validate legacy aliases',()=>{
 const url=route.comparisonUrl('https://example.com/library/?scope=favorites&q=secret&dish=eggs#private',left,right);
 assert.equal(url,'https://example.com/library/?drink='+left+'&compare='+right);
 assert.equal(route.readRoute(new URL(url).search,entries,[]).sharedCompareId,right);
 for(const search of ['?compare='+right,'?drink='+left+'&compare='+left,'?drink='+left+'&compare=invalid'])assert.equal(route.readRoute(search,entries,[]).sharedCompareId,null);
 const e=entries.find(x=>x.legacyIds.length&&x.id!==left);assert.equal(route.readRoute('?drink='+left+'&compare='+e.legacyIds[0],entries,[]).sharedCompareId,e.id);
});
test('shared pair opens the existing comparison, no saved scope, and return from second profile keeps pair',async()=>{
 const ui=await mount('?drink='+left+'&compare='+right);
 try{
  assert.equal(ui.$('#profileTitle').textContent,'Lagavulin 16 Year');assert.equal(ui.$('#profileCompare').open,true);
  assert.equal(ui.$('#compareOutput').dataset.compareId,right);
  assert.match(ui.$('#compareOutput').textContent,/Laphroaig 10 Year/);
  await until(()=>ui.win.document.activeElement.id==='compareHeading');
  ui.click('[data-action="compare-open-profile"]');assert.equal(ui.$('#profileTitle').textContent,'Laphroaig 10 Year');
  ui.click('[data-action="previous-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Lagavulin 16 Year');
  assert.equal(ui.$('#compareOutput').dataset.compareId,right);
  ui.click('[data-action="compare-clear"]');assert.equal(ui.$('#compareOutput').hidden,true);
  assert.equal(new URL(ui.win.location.href).searchParams.has('compare'),false);
 }finally{ui.close();}
});
test('comparison share fallback strips private scope and can still share the original profile separately',async()=>{
 const ui=await mount('?drink='+left+'&scope=favorites&q=private&compare='+right);
 try{
  ui.click('[data-action="share-comparison"]');await until(()=>!ui.$('#shareLink').hidden);
  assert.equal(ui.$('#profileLink').value,'https://example.com/library/?drink='+left+'&compare='+right);
  assert.equal(ui.win.document.activeElement,ui.$('#profileLink'));
  assert.equal(ui.$('#shareLink label').textContent,'Comparison link');
  ui.click('[data-action="share-profile"]');await until(()=>ui.$('#profileLink').value==='https://example.com/library/?drink='+left);
  assert.equal(ui.$('#shareLink label').textContent,'Profile link');
 }finally{ui.close();}
});
test('shared comparison normalizes to a regular profile checkpoint that restores on reload; invalid pair never opens',async()=>{
 const first=await mount('?drink='+left+'&compare='+right);
 let saved,search;
 try {
  await until(()=>first.win.document.activeElement.id==='compareHeading');
  first.win.dispatchEvent(new first.win.Event('pagehide'));
  saved=first.win.history.state;search=first.win.location.search;
  assert.equal(search,'?drink='+left);
  assert.equal(saved.voodoo.compareId,right);
 }finally{first.close();}
 const reload=await mount(search,{initialHistory:saved});
 try{assert.equal(reload.$('#profileCompare').open,true);assert.equal(reload.$('#compareOutput').dataset.compareId,right);}
 finally{reload.close();}
 const invalid=await mount('?drink='+left+'&compare=missing');
 try{assert.equal(invalid.$('#profileTitle').textContent,'Lagavulin 16 Year');assert.equal(invalid.$('#profileCompare').open,false);assert.equal(invalid.win.location.search,'?drink='+left);}
 finally{invalid.close();}
});
test('late share failure cannot copy an old pair after comparison is cleared',async()=>{
 const ui=await mount('?drink='+left+'&compare='+right);
 try {
  let reject;const copied=[];
  Object.defineProperty(ui.win.navigator,'share',{value:()=>new Promise((_,r)=>{reject=r;}),configurable:true});
  Object.defineProperty(ui.win.navigator,'clipboard',{value:{writeText:async value=>copied.push(value)},configurable:true});
  ui.click('[data-action="share-comparison"]');ui.click('[data-action="compare-clear"]');
  reject(new Error('share unavailable'));await new Promise(r=>setTimeout(r,50));
  assert.deepEqual(copied,[]);assert.equal(ui.$('#shareLink').hidden,true);
 }finally{ui.close();}
});
test('an unavailable shared second identity resets a prior comparison and explains the recovery',async()=>{
 const prior=await mount('?drink='+left+'&compare='+right);let saved;
 try{await until(()=>prior.win.document.activeElement.id==='compareHeading');prior.win.dispatchEvent(new prior.win.Event('pagehide'));saved=prior.win.history.state;}
 finally{prior.close();}
 const ui=await mount('?drink='+left+'&compare=missing-second',{initialHistory:saved});
 try{
  assert.equal(ui.$('#profileTitle').textContent,'Lagavulin 16 Year');
  assert.equal(ui.$('#profileCompare').open,false);assert.equal(ui.$('#compareOutput').hidden,true);
  assert.match(ui.$('#toast').textContent,/comparison.*unavailable.*first profile/i);
  assert.equal(ui.win.location.search,'?drink='+left);
 }finally{ui.close();}
});
