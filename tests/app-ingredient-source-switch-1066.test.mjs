import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
test('recorded and original ingredient sections provide direct reciprocal navigation without changing source or route',async()=>{
 const q='Does Black Magic Lemonade list rosemary syrup?',u=await mount('?q='+encodeURIComponent(q));
 try{
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement?.dataset.componentSourceHit==='true');
  const url=u.win.location.href,storage=JSON.stringify(u.win.localStorage);
  const exact=u.$('#training-field-ingredients li[data-component-source-hit]');
  assert.equal(exact.textContent,'0.75 oz Rosemary Syrup');
  u.click('#training-field-ingredients [data-ingredient-source-switch="recorded"]');
  assert.equal(u.win.document.activeElement.id,'profileIngredients');assert.match(u.$('#profileIngredients').textContent,/torched rosemary/);
  assert.doesNotMatch(u.$('#profileIngredients').textContent,/0\.75 oz Rosemary Syrup/);
  u.$('#profileTraining').open=false;
  u.click('#profileIngredients [data-ingredient-source-switch="original"]');
  assert.equal(u.$('#profileTraining').open,true);assert.equal(u.win.document.activeElement.id,'training-field-ingredients');
  assert.equal(exact.textContent,'0.75 oz Rosemary Syrup');assert.equal(u.win.location.href,url);assert.equal(JSON.stringify(u.win.localStorage),storage);
 }finally{u.close();}
});
test('direct ingredient source switches absent when no original or recorded reference exists',async()=>{
 const u=await mount('?drink=monkey-shoulder');try{assert.equal(u.$('[data-ingredient-source-switch]'),null)}finally{u.close();}
 const v=await mount('?drink=bellini');try{assert.equal(v.$('[data-ingredient-source-switch]'),null)}finally{v.close();}
});
