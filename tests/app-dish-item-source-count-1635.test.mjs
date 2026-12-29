import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from './app-fixture.mjs';import{readFileSync}from'node:fs';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
function counts(id,selected=rows){const p=selected.filter(e=>!e.duplicateOf).flatMap(e=>e.pairings.restaurant.filter(x=>x.dishId===id));return [p.filter(x=>x.editorialReview).length,p.length];}
const mark='#dishItemSourceCount';
function label([sources,total]){return 'Individual source notes: '+sources+' of '+total+' matching suggestions.';}
test('selected dish shows exact item-specific evidence count from the active selection, not other dishes or overall source profiles',async()=>{
 const u=await mount('?dish=gator');try{const note=u.$(mark);assert.ok(note);assert.equal(note.hidden,false);assert.equal(note.textContent,label(counts('gator')));assert.equal(note.textContent,'Individual source notes: 27 of 27 matching suggestions.');
 const search=u.$('#searchInput');search.value='red bull';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(note.hidden,true,'do not expose stale prospective count during debounce');await until(()=>!note.hidden);assert.equal(note.textContent,label(counts('gator',rows.filter(e=>['red-bull','sugar-free-red-bull','red-bull-watermelon'].includes(e.id)))));
 assert.equal(u.$(mark),note,'same dish does not recreate existing details');search.value='nothingwillmatchxyz';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));await until(()=>u.$('#resultCount').textContent==='0 profiles');assert.equal(note.hidden,true);
 }finally{u.close();}
});
test('mixed and legacy evidence totals are exact and current scope is preserved across ordinary query and clear',async()=>{
 const u=await mount('?dish=roast-chicken');try{let note=u.$(mark);assert.equal(note.textContent,label(counts('roast-chicken')));const search=u.$('#searchInput');search.value='maker';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));await until(()=>note.textContent===label(counts('roast-chicken',rows.filter(e=>['makers-mark','makers-mark-46'].includes(e.id)))));assert.equal(note.textContent,'Individual source notes: 1 of 2 matching suggestions.');u.click('[data-action="remove-filter"][data-filter="dish"]');await until(()=>u.$('#selectedDish').hidden);assert.equal(u.$(mark),null);}finally{u.close();}
});
