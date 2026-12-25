import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={family:'All',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:false,ingredientsOnly:false,trainingOnly:false};
const nav=()=>({families:new Map(),categories:new Map(),dishes:new Map(),tastingStages:new Map(),strengths:new Map(),menuSections:new Map(),flavors:new Map()});
test('prospective additional reference count predicts the checkbox action without changing ordinary results',()=>{
 for(const state of [{...base,family:'Beer'}, {...base,family:'Wine',query:'dark fruit'},{...base,family:'Beer',query:'raspberry',trainingOnly:true},{...base,family:'Beer',query:'hop',ingredientsOnly:true},{...base,dish:'eggs',query:'harsh'},{...base,scope:'favorites',favorites:new Set(['kim-crawford','pikesville-straight-rye','bud-light']),query:'malt'}]){
  const counts=nav();const actual=filterCatalog(entries,state,{navigationCounts:counts});
  assert.deepEqual(actual.map(e=>e.id),filterCatalog(entries,state).map(e=>e.id));
  assert.equal(counts.additionalReferenceCount,filterCatalog(entries,{...state,tastingOnly:true,tastingStage:'Additional references',trainingOnly:false,ingredientsOnly:false}).length);
 }
 const members=new Set(['bud-light','kim-crawford']);const state={...base,scope:'favorites',favorites:new Set(['bud-light','kim-crawford','darioush'])};
 const groupCounts=nav();filterCatalog(entries,state,{navigationCounts:groupCounts,members});
 assert.equal(groupCounts.additionalReferenceCount,2);
});
test('Refine predicts additional reference matches before switching, retains current family and query on action',async()=>{
 const ui=await mount('?family=Beer&q=raspberry');
 try{
  const toggle=ui.$('#additionalTastingOnly');assert.equal(toggle.labels[0].textContent.trim(),'Additional tasting references (1)');
  const before=ui.$('#resultCount').textContent;
  assert.equal(toggle.checked,false);toggle.click();
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.equal(ui.$('#searchInput').value,'raspberry');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Beer');
  assert.equal(new URL(ui.win.location.href).searchParams.get('tastingStage'),'Additional references');
  assert.equal(toggle.labels[0].textContent.trim(),'Additional tasting references');
  toggle.click();assert.equal(ui.$('#resultCount').textContent,before);
  assert.equal(toggle.labels[0].textContent.trim(),'Additional tasting references (1)');
 }finally{ui.close();}
});
test('search field explicitly identifies the independent corpus and exact stage when selected',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+finish');
 try{
  const input=ui.$('#searchInput');assert.equal(input.getAttribute('aria-label'),'Search additional finish notes');assert.equal(input.placeholder,'Additional finish words…');
  const select=ui.$('#tastingStageSelect');select.value='Additional references';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(input.getAttribute('aria-label'),'Search additional tasting references');assert.equal(input.placeholder,'Independent tasting words…');
  select.value='Palate';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(input.getAttribute('aria-label'),'Search recorded tasting notes');assert.equal(input.placeholder,'Recorded tasting words…');
 }finally{ui.close();}
});

test('typing removes the old prospective count until the new exact search is settled',async()=>{
 const ui=await mount('?family=Beer');
 try{
  assert.equal(ui.$('#additionalTastingLabel').textContent,'Additional tasting references (10)');
  const input=ui.$('#searchInput');input.value='raspberry';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$('#additionalTastingLabel').textContent,'Additional tasting references');
  await until(()=>ui.$('#additionalTastingLabel').textContent==='Additional tasting references (1)');
  assert.equal(input.value,'raspberry');
 }finally{ui.close();}
});

test('prospective original training count predicts exact switch while preserving other filters and existing results',()=>{
 for(const state of [{...base,family:'Cocktail',query:'orgeat'}, {...base,family:'Cocktail',query:'lime',tastingOnly:true,tastingStage:'Palate'}, {...base,family:'Cocktail',query:'orgeat',ingredientsOnly:true}, {...base,family:'Whiskey',query:'malt'}, {...base,scope:'favorites',favorites:new Set(['fortunate-son','blanche-devereaux-vol-3']),query:'orgeat'}]){
  const counts=nav();const actual=filterCatalog(entries,state,{navigationCounts:counts});
  assert.deepEqual(actual.map(e=>e.id),filterCatalog(entries,state).map(e=>e.id));
  assert.equal(counts.trainingReferenceCount,filterCatalog(entries,{...state,tastingOnly:false,tastingStage:'',trainingOnly:true,trainingField:'',ingredientsOnly:false}).length);
 }
});
test('training shortcut predicts orgeat two, clears stale count during debounce, then matches new exact query',async()=>{
 const ui=await mount('?family=Cocktail&q=orgeat');
 try{
  const button=ui.$('[data-action="training-mode"]');
  assert.match(button.textContent,/Training \(2\)/);
  const input=ui.$('#searchInput');input.value='nonexistent';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.doesNotMatch(button.textContent,/\(2\)/);
  await until(()=>button.textContent.includes('Training (0)'));
  input.value='orgeat';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>button.textContent.includes('Training (2)'));
  ui.click('[data-action="training-mode"]');assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.equal(button.getAttribute('aria-pressed'),'true');assert.doesNotMatch(button.textContent,/\(2\)/);
 }finally{ui.close();}
});
