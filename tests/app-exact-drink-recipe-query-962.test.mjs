import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='#recipeQuestionJump';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('exact named drink ingredient question opens recorded ingredient source, not an inferred current recipe',async()=>{
 const ui=await mount('?family=Cocktail');try{
  const words="What's in Black Magic Lemonade?";submit(ui,words);const route=ui.win.location.href;assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/Recorded ingredients.*Black Magic Lemonade/i);assert.equal(ui.win.document.activeElement.id,'recipeQuestionJump');
  ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profileIngredients');assert.equal(ui.$('#profileTitle').textContent,'Black Magic Lemonade');assert.match(ui.$('#profileIngredients').textContent,/Benchmark Bourbon.*blackberries.*lemon.*torched rosemary/i);assert.match(ui.$('#profileIngredientScope').textContent,/incomplete.*different versions.*Not allergen verification/i);assert.ok(ui.$('#profileTraining'));
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.location.href===route);await until(()=>ui.win.document.activeElement.id==='recipeQuestionJump');assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
test('explicit original build question opens original training ingredients as separate source',async()=>{
 const ui=await mount('?family=Cocktail');try{submit(ui,'Original training build for Black Magic Lemonade');assert.match(ui.$(jump).textContent,/Original training build.*Black Magic Lemonade/i);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='training-field-ingredients');assert.match(ui.$('#training-field-ingredients').textContent,/0\.75 oz Rosemary Syrup.*1\.5 oz Benchmark Bourbon/);assert.match(ui.$('#trainingFieldScope').textContent,/not a confirmed current house recipe/i);}finally{ui.close();}
});
test('unsupported drink identity, incompatible selection, private or allergy questions never imply a recipe',async()=>{
 for(const route of ['?q=What%20is%20in%20High%20Noon%20Black%20Cherry%20Vodka%20Seltzer','?q=What%20is%20in%20Black%20Magic','?q=What%20is%20in%20Black%20Magic%20Lemonade%20without%20allergens','?family=Wine&q=What%20is%20in%20Black%20Magic%20Lemonade','?scope=favorites&q=What%20is%20in%20Black%20Magic%20Lemonade']){
  const ui=await mount(route);try{assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}
 }
});
test('stale recorded-versus-training marker cannot change source or open while a new question is pending',async()=>{
 const ui=await mount('?family=Cocktail&q=What%20is%20in%20Black%20Magic%20Lemonade');try{
  const b=ui.$(jump);assert.equal(b.dataset.mode,'recorded');b.dataset.mode='training';ui.click(jump);assert.equal(ui.$('#profileLayer').classList.contains('is-open'),false);
  const f=ui.$('#searchInput');f.value='Margarita';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(b.hidden,true);b.click();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Margarita');assert.equal(ui.$('#profileLayer').classList.contains('is-open'),false);
 }finally{ui.close();}
});
