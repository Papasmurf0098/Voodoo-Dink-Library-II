import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,filterCatalog,STRENGTH_SCOPES,strengthScope} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),expected=JSON.parse(readFileSync(new URL('tests/label-check-eligibility-822.json',root),'utf8')),key='label-check-needed';
const base={query:'',family:'All',category:'All',scope:'all',confidence:'All',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',menuSection:'',strengthScope:''};
const ids=es=>es.map(e=>e.id).sort();
const eligible=es=>es.filter(e=>expected.includes(e.id));
test('one exact label-evidence scope matches the established profile queue eligibility and all existing filters',()=>{
 assert.ok(Object.hasOwn(STRENGTH_SCOPES,key));assert.equal(expected.length,118);assert.deepEqual(ids(filterCatalog(entries,{...base,strengthScope:key})),expected);assert.equal(eligible(entries).filter(e=>strengthScope(e.strength)==='reference').length,30);
 for(const [family,count] of [['Whiskey',61],['Spirit',17],['Wine',36],['Beer',4],['Cocktail',0],['Water',0]]){const state={...base,family};const nav={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map()};filterCatalog(entries,state,{navigationCounts:nav});assert.equal(nav.strengths.get(key)||0,count);assert.deepEqual(ids(filterCatalog(entries,{...state,strengthScope:key})),ids(eligible(filterCatalog(entries,state))));}
 for(const state of [{...base,query:'rye',family:'Whiskey'},{...base,dish:'roast-chicken'},{...base,family:'Wine',tastingOnly:true,tastingStage:'Additional palate / texture',query:'medium body'}]){const nav={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map(),tastingStages:new Map()};const expectedIds=ids(eligible(filterCatalog(entries,state)));filterCatalog(entries,state,{navigationCounts:nav});assert.equal(nav.strengths.get(key)||0,expectedIds.length);assert.deepEqual(ids(filterCatalog(entries,{...state,strengthScope:key})),expectedIds);}
});
test('Beer label checks show all four exact conflicts without automatically saving, and route/return is stable',async()=>{
 const fav='nightcap:v2:favorites',groups='nightcap:v2:saved-groups',ui=await mount('?family=Beer');try{
  ui.click('[data-action="toggle-filters"]');const select=ui.$('#strengthScopeSelect'),o=select.querySelector('option[value="'+key+'"]');assert.ok(o);assert.match(o.textContent,/\(4\)/);
  select.value=key;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$('#resultCount').textContent,'4 profiles');assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId).sort(),['bud-light','corona-light','stella','victory-golden-monkey']);assert.match(ui.$('#strengthSortNote').textContent,/not.*saved|not.*save/i);assert.equal(new URL(ui.win.location.href).searchParams.get('strength'),key);
  assert.equal(JSON.parse(ui.win.localStorage.getItem(fav)||'[]').length,0);assert.equal(JSON.parse(ui.win.localStorage.getItem(groups)||'[]').length,0);
  ui.click('.card-open[data-drink-id="stella"]');await until(()=>ui.$('[data-action="label-check-queue"]'));assert.equal(ui.$('[data-action="label-check-queue"]').getAttribute('aria-pressed'),'false');ui.click('[data-action="label-check-queue"]');assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'Label checks',ids:['stella']}]);
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId==='stella');assert.equal(select.value,key);assert.equal(ui.$('#resultCount').textContent,'4 profiles');ui.click('[data-filter="strengthScope"]');assert.equal(select.value,'');assert.equal(ui.$('#resultCount').textContent,'13 profiles');
 }finally{ui.close();}
 const reload=await mount('?family=Beer&strength='+key);try{assert.equal(reload.$('#strengthScopeSelect').value,key);assert.equal(reload.$('#resultCount').textContent,'4 profiles');assert.equal(JSON.parse(reload.win.localStorage.getItem(groups)||'[]').length,0);}finally{reload.close();}
});
