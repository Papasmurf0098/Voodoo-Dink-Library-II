import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';import {getBuildSheet} from '../js/build-sheets.js';
const data=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),entry=data.find(x=>x.id==='black-magic-lemonade'),original=getBuildSheet(entry).text.ingredients;
test('unique exact original ingredient match keeps reciprocal control immediately after that source line without rewriting or duplicating any original row',async()=>{
 const q='Does Black Magic Lemonade list rosemary syrup?',u=await mount('?q='+encodeURIComponent(q));let snapshot,route;
 try{
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement?.dataset.componentSourceHit==='true');const field=u.$('#training-field-ingredients'),line=field.querySelector('[data-component-source-hit]'),control=field.querySelector('[data-ingredient-source-switch="recorded"]');
  assert.equal(line.textContent,'0.75 oz Rosemary Syrup');assert.equal(line.nextElementSibling,null);assert.equal(line.parentElement.nextElementSibling,control);
  assert.deepEqual([...field.querySelectorAll('li')].map(x=>x.textContent),original);assert.equal(field.querySelectorAll('[data-ingredient-source-switch="recorded"]').length,1);
  const before=u.win.location.href;control.click();assert.equal(u.win.document.activeElement.id,'profileIngredients');assert.equal(u.win.location.href,before);
  u.click('#profileIngredients [data-ingredient-source-switch="original"]');await until(()=>u.win.document.activeElement.id==='training-field-ingredients');route=u.win.location.search;snapshot=structuredClone(u.win.history.state);
 }finally{u.close();}
 const v=await mount(route,{initialHistory:snapshot});try{const line=v.$('#training-field-ingredients [data-component-source-hit]');assert.equal(line.parentElement.nextElementSibling.getAttribute('data-ingredient-source-switch'),'recorded');assert.deepEqual([...v.$('#training-field-ingredients').querySelectorAll('li')].map(x=>x.textContent),original);}finally{v.close();}
});
test('ordinary original source has the same original unsplit list and one existing source switch',async()=>{
 const u=await mount('?drink=black-magic-lemonade');try{const field=u.$('#training-field-ingredients');assert.equal(field.querySelectorAll('ul').length,1);assert.equal(field.querySelectorAll('[data-ingredient-source-switch="recorded"]').length,1);assert.deepEqual([...field.querySelectorAll('li')].map(x=>x.textContent),original);}finally{u.close();}
});
