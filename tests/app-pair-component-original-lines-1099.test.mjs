import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';import {getBuildSheet} from '../js/build-sheets.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('exact paired wording opens the full original ingredient field in one tap with only the matching source line marked, and returns to scoped wording',async()=>{
 const u=await mount();try{submit(u,'Do Black Magic Lemonade and The Big Lebowski list rosemary syrup?').click();await until(()=>u.win.document.activeElement.id==='compareComponentHeading');
 const jump=u.$('#compareComponentReference [data-action="compare-jump-build"]');assert.ok(jump);assert.match(jump.textContent,/original ingredient lines/i);jump.click();await until(()=>u.win.document.activeElement.id==='compare-build-heading-ingredients');assert.equal(u.$('#compareTraining').open,true);
 const field=u.$('#compareTraining [data-build-field=ingredients]'),marks=[...field.querySelectorAll('[data-component-source-hit=true]')];assert.deepEqual(marks.map(n=>n.textContent),['0.75 oz Rosemary Syrup']);
 const lists=[...field.querySelectorAll('.compare-columns > div')].map(x=>[...x.querySelectorAll('li .compare-source-line')].map(n=>n.textContent));assert.deepEqual(lists,['black-magic-lemonade','the-big-lebowski'].map(id=>getBuildSheet(entries.find(e=>e.id===id)).text.ingredients));
 assert.equal(u.$('#compareTraining').querySelectorAll('[data-component-source-hit=true]').length,1);u.click('[data-action="compare-component-return"]');assert.equal(u.win.document.activeElement.id,'compareComponentHeading');
 }finally{u.close();}
});
test('recorded matches remain marked only in their own complete lists, no inferred original source or stale marks after changed second drink',async()=>{
 const u=await mount();try{submit(u,'Do Black Magic Lemonade and The Big Lebowski list blackberries?').click();await until(()=>u.win.document.activeElement.id==='compareComponentHeading');const markers=[...u.$('#compareIngredientRow').querySelectorAll(':scope > .compare-columns [data-component-source-hit=true]')];assert.deepEqual(markers.map(n=>n.textContent),['blackberries']);
 const search=u.$('#compareSearch');search.value='Bellini';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));await until(()=>u.$('[data-compare-id="bellini"]'));u.click('[data-compare-id="bellini"]');assert.equal(u.$('#compareComponentReference'),null);assert.equal(u.$('#compareComponentReference [data-action="compare-jump-build"]'),null);assert.equal(u.$('#compareOutput').querySelectorAll('[data-component-source-hit=true]').length,0);
 }finally{u.close();}
});

test('same-entry reload keeps exact source marks and source-field focus; return cannot use a stale comparison',async()=>{
 const u=await mount();let route,saved;try{submit(u,'Do Black Magic Lemonade and The Big Lebowski list rosemary syrup?').click();await until(()=>u.win.document.activeElement.id==='compareComponentHeading');u.click('#compareComponentReference [data-action="compare-jump-build"]');route=u.win.location.search;saved=structuredClone(u.win.history.state);assert.equal(saved.voodoo.compareTrainingOpen,true);assert.equal(saved.voodoo.compareFocus,'recipe-field-heading-ingredients');}finally{u.close();}
 const v=await mount(route,{initialHistory:saved});try{await until(()=>v.win.document.activeElement.id==='compare-build-heading-ingredients');assert.deepEqual([...v.$('#compareTraining').querySelectorAll('[data-component-source-hit=true]')].map(n=>n.textContent),['0.75 oz Rosemary Syrup']);v.click('[data-action="compare-component-return"]');assert.equal(v.win.document.activeElement.id,'compareComponentHeading');}finally{v.close();}
});
