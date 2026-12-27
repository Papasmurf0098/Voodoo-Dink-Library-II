import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';import {getBuildSheet} from '../js/build-sheets.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const ids=['the-big-lebowski','turbo-lover-espresso-martini'],sheets=ids.map(id=>getBuildSheet(entries.find(e=>e.id===id)));
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
for(const [phrase,field] of [['ingredients','ingredients'],['build method','build'],['ice and method','ice'],['glass and garnish','presentation']])test('exact original '+phrase+' question lands on requested field and retains all source lines',async()=>{
 const u=await mount();try{const b=submit(u,'Compare original '+phrase+' for The Big Lebowski and Turbo Lover Espresso Martini');
  assert.equal(b.hidden,false);assert.equal(b.dataset.unit,'build-compare-'+field);assert.match(b.textContent,/Original training only · not confirmed current house recipes/i);
  for(const sheet of sheets){assert.ok(b.textContent.includes('page '+sheet.page));if(sheet.text[field].length)assert.ok(b.textContent.includes(sheet.text[field][0]));}
  b.click();await until(()=>u.win.document.activeElement.id==='compare-build-heading-'+field);assert.equal(u.$('#compareTraining').open,true);
  const block=u.$('#compareTraining [data-build-field="'+field+'"]');assert.deepEqual([...block.querySelectorAll('.compare-columns > div')].map(col=>[...col.querySelectorAll('li .compare-source-line')].map(n=>n.textContent)),sheets.map(s=>s.text[field]));
  assert.equal(u.$('#compareTraining').querySelectorAll('a[href$=".pdf"]').length,2);assert.equal(u.$('#compareTraining').querySelectorAll('[data-build-field]').length,4);await until(()=>u.win.history.state.voodoo.compareFocus==='recipe-field-heading-'+field);
 }finally{u.close();}
});
test('missing original source gives explicit gap; available separate original lands on the requested field',async()=>{
 const u=await mount();try{const b=submit(u,'Compare original glass and garnish for Bellini and The Big Lebowski');assert.equal(b.dataset.unit,'build-compare-presentation');assert.match(b.textContent,/Bellini · no exact original training page/i);assert.match(b.textContent,/No two-source original comparison/i);
 b.click();await until(()=>u.win.document.activeElement.id==='compareBuildGapTitle');assert.equal(u.$('#compareTraining'),null);u.click('[data-action="compare-open-single-build"]');await until(()=>u.win.document.activeElement.id==='training-field-presentation');assert.equal(u.$('#profileTraining').open,true);
 }finally{u.close();}
});
test('left available original opens exact field; recorded ingredients remains distinct and no exact pair is invented',async()=>{
 const u=await mount();try{let b=submit(u,'Compare original ice for The Big Lebowski and Bellini');b.click();await until(()=>u.win.document.activeElement.id==='compareBuildGapTitle');u.click('[data-action="compare-open-single-build"]');await until(()=>u.win.document.activeElement.id==='training-field-ice');
 u.click('[data-action="close-profile"]');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));b=submit(u,'Compare recorded ingredients for The Big Lebowski and Bellini');assert.equal(b.dataset.unit,'ingredient-compare');assert.doesNotMatch(b.textContent,/Original training only/);
 b=submit(u,'Compare original ice for The Big Lebowski and made-up cocktail');assert.equal(b.hidden,true);
 }finally{u.close();}
});
