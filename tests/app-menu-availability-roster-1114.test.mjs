import test from 'node:test';import assert from 'node:assert/strict';import {mount,root,until} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import * as catalog from '../js/catalog.js';import {getWhiskeyMenuAvailabilityQualifier} from '../js/provenance.js';
const entries=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const all=entries.filter(e=>getWhiskeyMenuAvailabilityQualifier(e)),limited=all.filter(e=>getWhiskeyMenuAvailabilityQualifier(e).kind==='limited'),stash=all.filter(e=>getWhiskeyMenuAvailabilityQualifier(e).kind==='supplies-last');
const route=q=>'?q='+encodeURIComponent(q),ids=rows=>rows.map(e=>e.id).sort(),base={query:'',family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[]};
test('exact menu availability collection scopes use only dated qualifiers and do not infer absence from unmarked entries',()=>{
 assert.equal(typeof catalog.parseMenuAvailabilityQuery,'function');
 for(const [q,kind,expected] of [['Menu limited availability','limited',limited],['Menu while supplies last','supplies-last',stash],['Menu availability qualifiers','all',all],['Which whiskeys have limited availability?','limited',limited]]){
  assert.equal(catalog.parseMenuAvailabilityQuery(q),kind);assert.deepEqual(ids(catalog.filterCatalog(entries,{...base,query:q})),ids(expected));
 }
 for(const q of ['in stock','available','not limited','limited edition','"Menu limited availability"','Is Eagle Rare 10 Year available?'])assert.equal(catalog.parseMenuAvailabilityQuery(q),null,q);
 assert.deepEqual(catalog.filterCatalog(entries,{...base,query:'Menu availability qualifiers',family:'Wine'}),[]);
 assert.deepEqual(catalog.filterCatalog(entries,{...base,query:'Menu availability qualifiers',menu:'not-found'}),[]);
 assert.deepEqual(ids(catalog.filterCatalog(entries,{...base,query:'Menu availability qualifiers',scope:'favorites',favorites:new Set(['eagle-rare-10-year','monkey-shoulder'])})),['eagle-rare-10-year']);
});
test('collection renders exactly 25 limited, eight supplies-last, and 33 total; scope and source clear as query changes',async()=>{
 const u=await mount(route('Menu limited availability'));try{
  const cardIds=()=>[...u.$('#catalogDeck').querySelectorAll('[data-card-id]')].map(x=>x.dataset.cardId).sort();
  const note=u.$('#drinkAvailabilityLookupScope');
  assert.equal(note.hidden,false);assert.match(note.textContent,/2026-12-27/);assert.match(note.textContent,/not (?:current stock|a stock guarantee)/i);assert.match(note.textContent,/25 profiles/i);assert.equal(note.querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');assert.deepEqual(cardIds(),ids(limited));
  const submit=q=>{const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));};
  submit('Menu while supplies last');assert.deepEqual(cardIds(),ids(stash));assert.match(note.textContent,/8 profiles/i);submit('Menu availability qualifiers');assert.deepEqual(cardIds(),ids(all));assert.match(note.textContent,/33 profiles/i);
  submit('Monkey Shoulder');assert.equal(note.hidden,true);assert.ok(cardIds().includes('monkey-shoulder'));
 }finally{u.close();}
});
test('existing family filters remain intact; zero matches are evidence gaps, not availability determinations',async()=>{
 const u=await mount(route('Menu limited availability')+'&family=Wine');try{assert.equal(u.$('#drinkAvailabilityLookupScope').hidden,false);assert.match(u.$('#drinkAvailabilityLookupScope').textContent,/0 profiles.*not (?:current stock|a stock guarantee)/is);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');assert.equal(u.$('#catalogDeck').querySelector('[data-card-id]'),null);}finally{u.close();}
});
test('old availability counts and source action disappear immediately on unsubmitted edits',async()=>{
 const u=await mount(route('Menu availability qualifiers'));try{const note=u.$('#drinkAvailabilityLookupScope'),f=u.$('#searchInput');assert.equal(note.hidden,false);f.value='Monkey Shoulder';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(note.hidden,true);await until(()=>u.$('#catalogDeck [data-card-id="monkey-shoulder"]'));assert.equal(note.hidden,true);}finally{u.close();}
});
