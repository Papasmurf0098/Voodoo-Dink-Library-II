import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
import {normalizeCatalog,sortCatalog,needsLabelCheck,recordedStrengthConflict,SORT_OPTIONS,DEFAULT_SORT} from '../js/catalog.js';
import {getAlternateStrengthReference} from '../js/provenance.js';
const rows=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),key='label-check-priority';
const rank=e=>!needsLabelCheck(e)?4:/unresolved/i.test(e.research?.flavorCheck?.status||'')?0:recordedStrengthConflict(e)?1:getAlternateStrengthReference(e)?2:3;
test('explicit label review ordering uses precise existing evidence and stable alphabetical ties, preserving every input ID',()=>{
 assert.ok(SORT_OPTIONS.includes(key));assert.equal(DEFAULT_SORT,'relevance');
 const result=sortCatalog(rows,key);assert.deepEqual(result.map(e=>e.id).sort(),rows.map(e=>e.id).sort());
 const buckets=[0,1,2,3,4].map(n=>result.filter(e=>rank(e)===n).length);assert.deepEqual(buckets.slice(0,4),[10,4,17,102]);
 for(let i=1;i<result.length;i++){assert.ok(rank(result[i-1])<=rank(result[i]));if(rank(result[i-1])===rank(result[i]))assert.ok(result[i-1].name.localeCompare(result[i].name)<=0);}
 const label=rows.filter(needsLabelCheck);assert.deepEqual(sortCatalog(label,key).map(e=>e.id),result.filter(needsLabelCheck).map(e=>e.id));
 assert.deepEqual(sortCatalog(rows,DEFAULT_SORT,'').map(e=>e.id),sortCatalog(rows,'name').map(e=>e.id));
});
test('existing sort control and shared route expose the review order without changing selection, auto-saving, or treating it as risk ranking',async()=>{
 const u=await mount('?family=Whiskey&strength=label-check-needed');try{
  const count=u.$('#resultCount').textContent,before=JSON.stringify(u.win.localStorage);
  u.click('[data-action="toggle-filters"]');const sort=u.$('#sortSelect');assert.ok(sort.querySelector('option[value="'+key+'"]'));
  sort.value=key;sort.dispatchEvent(new u.win.Event('change',{bubbles:true}));await until(()=>new URL(u.win.location.href).searchParams.get('sort')===key);
  assert.equal(u.$('#resultCount').textContent,count);
  const actual=[...u.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId),expect=sortCatalog(rows.filter(e=>e.family==='Whiskey'&&needsLabelCheck(e)),key).map(e=>e.id);
  assert.deepEqual(actual,expect.slice(0,actual.length));assert.equal(u.$('#strengthScopeSelect').value,'label-check-needed');assert.equal(u.$('#familySelect')?.value??'Whiskey','Whiskey');
  assert.match(u.$('#strengthSortNote').textContent,/identity.*menu.*alternate.*other label checks.*not.*(risk|quality|stock)/is);
  assert.equal(u.win.localStorage.getItem('nightcap:v2:favorites'),null);assert.equal(u.win.localStorage.getItem('nightcap:v2:saved-groups'),null);
  const href=u.win.location.search,v=await mount(href);try{assert.equal(v.$('#sortSelect').value,key);assert.deepEqual([...v.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId),actual);}finally{v.close();}
 }finally{u.close();}
});
