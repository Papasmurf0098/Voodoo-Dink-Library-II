import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
import {normalizeCatalog,filterCatalog,needsLabelCheck,STRENGTH_SCOPES} from '../js/catalog.js';
const rows=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),key='label-identity-needed';
const expected=['bardstown-bourbon-company-cabernet-finished-bourbon','barone-fini','buffalo-trace-rye-expression','buffalo-trace-wheated-bourbon-wheat-recipe-bourbon','chalk-hill','four-roses-private-selection','most-likely-hibiki-japanese-harmony-or-a-venue-shorthand-conflating-toki-and-harmony','the-macallan-12-year','thomas-schmitt','very-olde-st-nick-rye-expression'].sort();
const base={query:'',family:'All',category:'All',scope:'all',confidence:'All',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',menuSection:'',strengthScope:key};
const id=e=>e.id;
test('exact unresolved identity scope is the ten existing eligible entries only, predicts prospective counts and never includes flight or unrelated market checks',()=>{
 assert.ok(Object.hasOwn(STRENGTH_SCOPES,key));assert.deepEqual(filterCatalog(rows,base).map(id).sort(),expected);
 for(const [family,count] of [['Whiskey',7],['Wine',3],['Spirit',0],['Beer',0]]){
  const state={...base,family},nav={families:new Map(),categories:new Map(),dishes:new Map(),strengths:new Map()};
  assert.equal(filterCatalog(rows,state,{navigationCounts:nav}).length,count);assert.equal(nav.strengths.get(key)||0,count);
  assert.equal(nav.strengths.get('label-check-needed')||0,filterCatalog(rows,{...state,strengthScope:'label-check-needed'}).length);
 }
 assert.equal(rows.filter(needsLabelCheck).length,133);assert.ok(!expected.includes('pappy-flight'));assert.ok(!expected.includes('buffalo-trace-bourbon'));
});
test('one existing strength filter switch narrows the review from 133 checks to ten identities and exports only those entries without saving',async()=>{
 const u=await mount('?strength=label-check-needed');try{
  assert.equal(u.$('#resultCount').textContent,'133 profiles');u.click('[data-action="toggle-filters"]');const sel=u.$('#strengthScopeSelect'),opt=sel.querySelector('option[value="'+key+'"]');assert.match(opt.textContent,/10/);
  sel.value=key;sel.dispatchEvent(new u.win.Event('change',{bubbles:true}));await until(()=>u.$('#resultCount').textContent==='10 profiles');
  assert.deepEqual([...u.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId).sort(),expected);
  assert.match(u.$('#strengthSortNote').textContent,/exact identity.*unresolved/i);assert.match(u.$('[data-action="copy-label-checklist"]').textContent,/\(10\)/);u.click('[data-action="show-label-checklist"]');
  const text=u.$('#labelChecklistText').value;assert.equal((text.match(/Observed label/g)||[]).length,10);assert.match(text,/Four Roses Private Selection/);assert.doesNotMatch(text,/Pappy Flight|Stella Artois/);
  assert.equal(JSON.parse(u.win.localStorage.getItem('nightcap:v2:favorites')||'[]').length,0);
 }finally{u.close();}
});
test('identity filter offers exact individual save and reciprocal private-queue detour with unchanged family and filter',async()=>{
 const u=await mount('?family=Whiskey&strength='+key);try{
  const route=u.win.location.search;assert.equal(u.$('#resultCount').textContent,'7 profiles');
  const b=u.$('[data-label-check-id="four-roses-private-selection"]');assert.ok(b);u.click('[data-label-check-id="four-roses-private-selection"]');
  assert.equal(u.$('[data-label-check-id="four-roses-private-selection"]').getAttribute('aria-pressed'),'true');
  u.click('[data-action="review-label-candidates-queue"]');assert.match(u.$('[data-action="copy-label-checklist"]').textContent,/\(1\)/);
  u.click('[data-action="return-label-candidates"]');await until(()=>u.win.location.search===route);assert.equal(u.$('#resultCount').textContent,'7 profiles');assert.equal(u.$('#strengthScopeSelect').value,key);
  assert.equal(u.$('[data-label-check-id="four-roses-private-selection"]').getAttribute('aria-pressed'),'true');
 }finally{u.close();}
});
