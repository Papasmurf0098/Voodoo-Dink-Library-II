import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';import {getBuildSheet} from '../js/build-sheets.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const ids=['the-big-lebowski','turbo-lover-espresso-martini'],sheets=ids.map(id=>getBuildSheet(entries.find(e=>e.id===id)));
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('named original-build comparison exposes exact pages, opens both original sources and jumps to source scope without implying a current recipe',async()=>{
 const u=await mount('?family=Cocktail');try{
  const q='Compare original training builds for The Big Lebowski and Turbo Lover Espresso Martini';const b=submit(u,q),origin=u.win.location.href;
  assert.equal(b.hidden,false);assert.equal(b.dataset.unit,'build-compare');assert.match(b.textContent,/Original training only · not confirmed current house recipes/i);
  for(const sheet of sheets)assert.match(b.textContent,new RegExp('page '+sheet.page+'\\b','i'));
  b.click();await until(()=>u.win.document.activeElement.id==='compareBuildFieldScope');assert.equal(u.$('#compareTraining').open,true);
  const field=u.$('#compareTraining [data-build-field="ingredients"]');const lines=[...field.querySelectorAll('.compare-columns > div')].map(column=>[...column.querySelectorAll('li .compare-source-line')].map(e=>e.textContent));
  assert.deepEqual(lines,sheets.map(x=>x.text.ingredients));assert.equal(u.$('#compareTraining').querySelectorAll('a[href$=".pdf"]').length,2);
  u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id==='drinkQuestionJump');
 }finally{u.close();}
});
test('a missing original source is shown as an evidence gap, not a measured recipe; comparison does not open unbacked build fields',async()=>{
 const u=await mount();try{
  const b=submit(u,'Compare original builds for The Big Lebowski and Bellini');assert.equal(b.hidden,false);assert.match(b.textContent,/Bellini · no exact original training page/i);assert.match(b.textContent,/No two-source original comparison/i);
  b.click();await until(()=>u.win.document.activeElement.id==='compareBuildGapTitle');assert.equal(u.$('#compareTraining'),null);assert.match(u.$('#compareBuildGap').textContent,/Bellini · no exact original training page/);assert.ok(u.$('#compareIngredientRow'));
 }finally{u.close();}
});
test('same-entry original comparison retains exact scope focus and respects a user-closed training disclosure',async()=>{
 const q='Compare original training builds for The Big Lebowski and Turbo Lover Espresso Martini';const u=await mount('?q='+encodeURIComponent(q));let route,open,closed;
 try{
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='compareBuildFieldScope');route=u.win.location.search;open=structuredClone(u.win.history.state);
  assert.equal(open.voodoo.compareTrainingOpen,true);assert.equal(open.voodoo.compareFocus,'recipe-field-scope');
  u.click('#compareTraining > summary');await until(()=>!u.$('#compareTraining').open&&u.win.history.state.voodoo.compareTrainingOpen===false);closed=structuredClone(u.win.history.state);assert.equal(closed.voodoo.compareTrainingOpen,false);
 }finally{u.close();}
 const v=await mount(route,{initialHistory:open});try{assert.equal(v.$('#compareTraining').open,true);await until(()=>v.win.document.activeElement.id==='compareBuildFieldScope');}finally{v.close();}
 const w=await mount(route,{initialHistory:closed});try{assert.equal(w.$('#compareTraining').open,false);}finally{w.close();}
});
