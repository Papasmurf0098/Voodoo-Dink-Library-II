import test from 'node:test';
import assert from 'node:assert/strict';
import { mount,until } from './app-fixture.mjs';

const select=(ui,query,id)=>{
  ui.$('#profileCompare').open=true;
  const input=ui.$('#compareSearch');input.value=query;
  input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="'+id+'"]');
};
const jump='[data-action="compare-jump-recipe"]';
const toIngredients='[data-action="compare-jump-recorded"]';
const toBuild='[data-action="compare-jump-build"]';
const returnTop='[data-action="compare-return-recipe"]';

test('one tap opens both exact original builds and returns to the overview without changing the comparison',async()=>{
  const scroll=[];
  const ui=await mount('?drink=fortunate-son',{onScrollIntoView:id=>scroll.push(id)});
  try{
    select(ui,'Snake Oil Salesman','snake-oil-saloon');
    const output=ui.$('#compareOutput'),training=ui.$('#compareTraining'),recorded=ui.$('#compareIngredientRow');
    const route=ui.win.location.href,stored=JSON.stringify(ui.win.localStorage);
    const exactSource=training.querySelector('.compare-build-sources').textContent;
    const exactFields=[...training.querySelectorAll('[data-build-field] .compare-source-line')].map(node=>node.textContent);
    assert.equal(training.open,false);
    assert.equal(ui.$(jump).getAttribute('aria-controls'),'compareTraining');
    assert.match(ui.$(jump).textContent,/original training builds/i);
    ui.click(jump);
    assert.equal(training.open,true);
    assert.equal(ui.win.document.activeElement,training.querySelector('summary'));
    assert.match(exactSource,/Original training page 15/);assert.match(exactSource,/Original training page 11/);
    assert.ok(exactFields.includes('0.75 oz Almond Orgeat'));
    assert.ok(exactFields.includes('1.0 oz Corazon Blanco'));
    assert.match(training.textContent,/not confirmed current house recipes/);
    assert.deepEqual([...training.querySelectorAll('[data-build-field] .compare-source-line')].map(node=>node.textContent),exactFields);
    ui.click('#compareTraining '+returnTop);
    assert.equal(ui.win.document.activeElement,ui.$(jump));
    assert.equal(training.open,true);
    assert.equal(output.dataset.compareId,'snake-oil-saloon');
    assert.equal(ui.$('#compareSearch').value,'Snake Oil Salesman');
    assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),stored);
    assert.ok(recorded);assert.ok(scroll.length>=2);
  }finally{ui.close();}
});
test('cross-navigation separates recorded ingredients from original training and keeps both exact source lists',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    select(ui,'Snake Oil Salesman','snake-oil-saloon');
    ui.click(jump);const training=ui.$('#compareTraining'),recorded=ui.$('#compareIngredientRow');
    const before=recorded.querySelector('.compare-columns').textContent;
    ui.click('#compareTraining '+toIngredients);
    assert.equal(ui.win.document.activeElement,recorded.querySelector('h4'));
    assert.match(recorded.textContent,/Recorded lists may be incomplete/);
    assert.equal(recorded.querySelector('.compare-columns').textContent,before);
    assert.equal(training.open,true);
    ui.click('#compareIngredientRow '+toBuild);
    assert.equal(ui.win.document.activeElement,training.querySelector('summary'));
    assert.equal(training.open,true);
    ui.click('#compareTraining '+toIngredients);
    ui.click('#compareIngredientRow '+returnTop);
    assert.equal(ui.win.document.activeElement,ui.$(jump));
  }finally{ui.close();}
});
test('one recorded ingredient list gets an explicit recorded-only shortcut without implying two source pages',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    select(ui,'Makers Mark','makers-mark');
    const recorded=ui.$('#compareIngredientRow');
    assert.ok(recorded);
    assert.equal(ui.$('#compareTraining'),null);
    assert.equal(ui.$(jump).getAttribute('aria-controls'),'compareIngredientRow');
    assert.match(ui.$(jump).textContent,/recorded ingredients/i);
    assert.doesNotMatch(ui.$(jump).textContent,/original training/i);
    assert.equal(ui.$(toBuild),null);
    assert.equal(ui.$(toIngredients),null);
    ui.click(jump);
    assert.equal(ui.win.document.activeElement,recorded.querySelector('h4'));
    assert.match(recorded.textContent,/No ingredient list recorded/);
    ui.click('#compareIngredientRow '+returnTop);
    assert.equal(ui.win.document.activeElement,ui.$(jump));
    select(ui,'Snake Oil Salesman','snake-oil-saloon');
    assert.equal(ui.$('#compareTraining').open,false);
    assert.equal(ui.$(jump).getAttribute('aria-controls'),'compareTraining');
    ui.click(jump);
    assert.equal(ui.$('#compareTraining').open,true);
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Snake Oil Salesman');
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#compareTraining')?.open);
    assert.equal(ui.$('#compareOutput').dataset.compareId,'snake-oil-saloon');
    assert.equal(ui.$('#compareSearch').value,'Snake Oil Salesman');
    ui.click('#compareTraining '+returnTop);
    assert.equal(ui.win.document.activeElement,ui.$(jump));
  }finally{ui.close();}
});
test('comparisons without recorded ingredients or two exact training pages never show recipe jump',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    select(ui,'Woodford Reserve Rye','woodford-reserve-rye');
    assert.equal(ui.$('#compareIngredientRow'),null);
    assert.equal(ui.$('#compareTraining'),null);
    assert.equal(ui.$(jump),null);
    assert.equal(ui.$(returnTop),null);
  }finally{ui.close();}
});
test('after reading the last exact training field, return to overview without scrolling back through the source',async()=>{
 const ui=await mount('?drink=fortunate-son&compare=snake-oil-saloon');
 try{
  await until(()=>ui.$('#compareTraining'));
  const training=ui.$('#compareTraining'),route=ui.win.location.href;
  ui.click(jump);
  const final=training.querySelector('[data-build-field="presentation"]');
  const back=training.lastElementChild;
  assert.equal(back.dataset.action,'compare-return-recipe');
  assert.equal(final.nextElementSibling,back);
  assert.equal(back.getAttribute('aria-controls'),'compareHeading');
  back.focus();back.click();
  assert.equal(ui.win.document.activeElement,ui.$(jump));
  assert.equal(training.open,true);
  assert.equal(ui.$('#compareOutput').dataset.compareId,'snake-oil-saloon');
  assert.equal(ui.win.location.href,route);
 }finally{ui.close();}
});
