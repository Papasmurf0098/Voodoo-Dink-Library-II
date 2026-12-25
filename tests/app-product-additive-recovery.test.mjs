import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root} from './app-fixture.mjs';
import {normalizeCatalog} from '../js/catalog.js';
import {getProductStudyCards} from '../js/build-sheets.js';
const key='voodoo:study-session:v1',start='[data-action="study-start-products"]';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const newIds=new Set(['product:benchmark-bourbon-reference','product:chinola-reference','product:ferrand-cognac-reference']);
// Exact pre-addition identity: existing public product IDs and example recipe IDs.
// The old key had no stored source text, answers, dates or performance.
function historicalCheckpoint(training=false,field=''){
 const pool=getProductStudyCards(entries,{trainingOnly:training,trainingField:field}).filter(c=>!newIds.has(c.id));
 const ids=pool.map(c=>c.id).sort();
 const scope=JSON.stringify([training,pool.map(c=>[c.id,c.examples.map(e=>e.recipeId).sort()]).sort(),...(training&&field?[field]:[])])+':';
 return {pool,snapshot:{key:scope+ids.join('|'),cards:ids.slice(0,10),remaining:ids.slice(10),revisit:[],index:0,revealed:true,styleGuideOpen:false}};
}
test('existing all-product 19-card checkpoint appends exactly three new reference cards, preserves revealed answer and queue',async()=>{
 const {pool,snapshot}=historicalCheckpoint();assert.equal(pool.length,19);
 const stored=JSON.stringify({version:1,rounds:{products:snapshot}});
 const ui=await mount('?family=Cocktail',{sessionStorage:{[key]:stored}});
 try{
  assert.match(ui.$(start).textContent,/Resume products/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.products;
  assert.deepEqual(n.cards,snapshot.cards);assert.deepEqual(n.remaining.slice(0,snapshot.remaining.length),snapshot.remaining);
  assert.deepEqual(new Set(n.remaining.slice(snapshot.remaining.length)),newIds);
  assert.equal(n.revealed,true);assert.equal(n.index,0);
  ui.click(start);assert.match(ui.$('#studyAnswer').textContent,new RegExp(pool.find(c=>c.id===snapshot.cards[0]).term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'));
 }finally{ui.close();}
});
test('training-only old product checkpoint migrates only under its exact historical scope, never after a changed query',async()=>{
 const {pool,snapshot}=historicalCheckpoint(true);assert.equal(pool.length,16);
 const stored=JSON.stringify({version:1,rounds:{products:snapshot}});
 const wrong=await mount('?training=1&q=regans',{sessionStorage:{[key]:stored}});
 try{
  assert.doesNotMatch(wrong.$(start).textContent,/Resume products/);
  assert.equal(wrong.win.sessionStorage.getItem(key),stored);
 }finally{wrong.close();}
 const ui=await mount('?training=1',{sessionStorage:{[key]:stored}});
 try{
  assert.match(ui.$(start).textContent,/Resume products/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.products;
  assert.deepEqual(n.cards,snapshot.cards);assert.deepEqual(n.remaining.slice(0,snapshot.remaining.length),snapshot.remaining);
  assert.deepEqual(new Set(n.remaining.slice(snapshot.remaining.length)),newIds);
 }finally{ui.close();}
});
