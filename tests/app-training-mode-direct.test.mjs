import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const mode='[data-action="training-mode"]';
test('original training can be selected and left from the existing search-mode row without opening Refine',async()=>{
 const ui=await mount('?family=Cocktail&q=orgeat');
 try{
  const button=ui.$(mode);assert.ok(button&&!button.hidden);assert.equal(button.getAttribute('aria-pressed'),'false');
  ui.click(mode);assert.equal(ui.$('#trainingOnly').checked,true);assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.equal(ui.$(mode).getAttribute('aria-pressed'),'true');assert.equal(ui.$('#ingredientSearchControl').hidden,false);
  const field=ui.$('#trainingFieldSelect');field.value='ingredients';field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.win.location.search,/trainingField=ingredients/);ui.click(mode);assert.equal(field.value,'ingredients');
  ui.click('[data-action="broad-search"]');assert.equal(ui.$('#trainingOnly').checked,false);
  assert.equal(ui.$('#searchInput').value,'orgeat');assert.match(ui.win.location.search,/family=Cocktail/);assert.doesNotMatch(ui.win.location.search,/training=|trainingField=/);
  ui.click(mode);ui.click('[data-action="ingredient-search"]');assert.equal(ui.$('#trainingOnly').checked,false);assert.match(ui.win.location.search,/ingredients=1/);
  ui.click(mode);ui.click('[data-action="tasting-search"]');assert.equal(ui.$('#trainingOnly').checked,false);assert.match(ui.win.location.search,/tasting=1/);
 }finally{ui.close();}
});
