import assert from 'node:assert/strict';
import test from 'node:test';
import {mount,until} from './app-fixture.mjs';
test('recorded reverse links expose distinct exact and name-level scopes and focus the precise catalog ingredient',async()=>{
 const ui=await mount('?drink=grey-goose-vodka');
 try{
  const source=ui.$('#recipeReferences [data-drink-id="shakeys-cajun-bloody-mary"]');
  const label=source.getAttribute('aria-label');
  assert.match(label,/Recorded ingredient: Exact name/);
  assert.match(label,/Original training: Name-level reference/);
  ui.click('#recipeReferences [data-drink-id="shakeys-cajun-bloody-mary"]');
  assert.equal(ui.$('#profileTitle').textContent,"Shakey's Cajun Bloody Mary");
  await until(()=>ui.win.document.activeElement.dataset.referenceSource==='catalog');
  assert.equal(ui.win.document.activeElement.dataset.drinkId,'grey-goose-vodka');
  assert.equal(ui.win.document.activeElement.querySelector('strong').textContent,'Grey Goose Vodka');
  assert.equal(ui.$('#profileTraining').open,false,'do not force the training disclosure when a recorded ingredient is the source');
  ui.click('[data-action="previous-profile"]');
  await until(()=>ui.$('#profileTitle').textContent==='Grey Goose Vodka');
  await until(()=>ui.win.document.activeElement.dataset.drinkId==='shakeys-cajun-bloody-mary');
  assert.equal(ui.win.document.activeElement.dataset.referenceSource,'reverse');
 }finally{ui.close();}
});
test('a name-level reverse reference focuses literal recorded ingredient and does not imply exact bottle',async()=>{
 const ui=await mount('?drink=licor-43-original');
 try{
  const ref=ui.$('#recipeReferences [data-drink-id="frozen-bourbon-milk-punch"]');
  assert.match(ref.getAttribute('aria-label'),/Recorded ingredient: Name-level reference/);
  ui.click('#recipeReferences [data-drink-id="frozen-bourbon-milk-punch"]');
  await until(()=>ui.win.document.activeElement.dataset.referenceSource==='catalog');
  assert.equal(ui.win.document.activeElement.dataset.drinkId,'licor-43-original');
  assert.equal(ui.win.document.activeElement.querySelector('strong').textContent,'Licor 43');
  assert.match(ui.win.document.activeElement.textContent,/Name-level reference/);
  assert.match(ui.$('#profileIngredientScope').textContent,/not a confirmation of the current recipe or bottle/);
 }finally{ui.close();}
});
