import assert from 'node:assert/strict';
import test from 'node:test';
import {mount,until} from './app-fixture.mjs';
test('reverse recipe list prioritizes menu-listed records and identifies status and source scope before opening',async()=>{
 const ui=await mount('?drink=grey-goose-vodka');
 try{
  const refs=[...ui.$('#recipeReferences').querySelectorAll('[data-drink-id]')];
  assert.deepEqual(refs.map(n=>n.dataset.drinkId),['shakeys-cajun-bloody-mary','pimp-chalice']);
  assert.match(refs[0].getAttribute('aria-label'),/Menu listed/);
  assert.match(refs[1].getAttribute('aria-label'),/Historical reference/);
  assert.match(refs[0].getAttribute('aria-label'),/Exact name|Name-level reference/);
  assert.match(refs[0].textContent,/Original training page.*2 oz Grey Goose/s);
  assert.match(refs[1].textContent,/Original training page.*0.50 oz Grey Goose/s);
 }finally{ui.close();}
});
test('training-only reverse recipe opens and focuses the exact linked source line then restores reverse selection',async()=>{
 const ui=await mount('?drink=corazon-tequila-blanco');
 try{
  const ref=ui.$('#recipeReferences [data-drink-id="snake-oil-saloon"]');
  assert.match(ref.getAttribute('aria-label'),/Original training only/);
  ui.click('#recipeReferences [data-drink-id="snake-oil-saloon"]');
  assert.equal(ui.$('#profileTraining').open,true);
  await until(()=>ui.win.document.activeElement.dataset.referenceSource==='training');
  assert.equal(ui.win.document.activeElement.textContent,'1.0 oz Corazon Blanco');
  assert.equal(ui.win.document.activeElement.dataset.drinkId,'corazon-tequila-blanco');
  assert.equal(ui.$('#profileIngredients [data-drink-id="corazon-tequila-blanco"]'),null);
  ui.click('[data-action="previous-profile"]');
  await until(()=>ui.$('#profileTitle').textContent==='Corazón Tequila Blanco');
  await until(()=>ui.win.document.activeElement.dataset.drinkId==='snake-oil-saloon');
  assert.equal(ui.win.document.activeElement.dataset.referenceSource,'reverse');
 }finally{ui.close();}
});
test('conditional named-product buttons declare unconfirmed variants without altering exact source text',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');
 try{
  const recorded=ui.$('#profileIngredients [data-profile-note="benchmark-bourbon-reference"]');
  assert.match(recorded.getAttribute('aria-label'),/variant unconfirmed/i);
  assert.match(recorded.textContent,/Variant unconfirmed/);
  ui.$('#profileTraining').open=true;
  const training=ui.$('#profileTraining [data-profile-note="benchmark-bourbon-reference"]');
  assert.equal(training.textContent,'1.5 oz Benchmark Bourbon');
  assert.match(training.getAttribute('aria-label'),/variant unconfirmed/i);
  ui.click('#profileIngredients [data-profile-note="benchmark-bourbon-reference"]');
  const article=ui.$('[data-product-note="benchmark-bourbon-reference"]');
  assert.match(article.getAttribute('aria-label'),/variant unconfirmed/i);
  const related=article.querySelector('[data-drink-id="bourbon-peach-tea"]');
  assert.match(related.getAttribute('aria-label'),/variant unconfirmed/i);
 }finally{ui.close();}
 const exact=await mount('?drink=espresso-old-fashioned');
 try{
  exact.$('#profileTraining').open=true;
  const b=exact.$('#profileTraining [data-profile-note="hoodoo-chicory"]');
  assert.ok(b);assert.doesNotMatch(b.getAttribute('aria-label'),/variant unconfirmed/i);
  assert.match(b.textContent,/Hoodoo Chicory Liqueur/);
 }finally{exact.close();}
});
