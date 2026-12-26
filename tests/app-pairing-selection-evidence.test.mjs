import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,tastingMatchLines,ingredientMatchLines,trainingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const choose=async(ui,id)=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const select=ui.$('#tablePairingSelect');select.value=id;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const table=(ui,id)=>ui.$('.table-pairing-open[data-drink-id="'+id+'"]')?.closest('.table-pairing-card');
const example=(ui,id)=>ui.$('.dish-example-open[data-drink-id="'+id+'"]')?.closest('.dish-example');
const match='.pairing-selection-evidence';
const textRows=(node)=>[...node.querySelectorAll('li')].map(li=>li.textContent);
const stage='Additional palate / texture',wine='santa-margherita';
const wineRoute='?dish=raw-oysters&family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=white+pepper';
test('747 table suggestion displays exact selected independent sample before separately scoped primary preview and both reasons',async()=>{
 const ui=await mount(wineRoute);try{
  await choose(ui,'oysters-rockefeller');const row=table(ui,wine),entry=entries.find(e=>e.id===wine),review=getIndependentTastingReference(entry);
  const evidence=row.querySelector(match+' .card-tasting-match');assert.ok(evidence,'show selected independent sample in table card');
  assert.ok(evidence.textContent.includes(review.sourceName+' · '+review.dateLabel));
  assert.deepEqual(textRows(evidence),tastingMatchLines(entry,'white pepper',stage).slice(0,4).map(r=>r.field+': '+r.line));
  assert.match(evidence.textContent,/not confirmation of venue taste/i);
  assert.match(row.querySelector('.table-pairing-preview-scope').textContent,/Primary profile.*not the matched additional reference/);
  assert.ok(evidence.compareDocumentPosition(row.querySelector('.table-pairing-flavor'))&4);
  const reasons=[...row.querySelectorAll('.table-pairing-reason p:first-of-type')].filter(p=>!p.classList.contains('table-pairing-caution'));
  for(const dish of ['raw-oysters','oysters-rockefeller'])assert.ok(reasons.some(p=>p.textContent===entry.pairings.restaurant.find(x=>x.dishId===dish).reason));
  assert.equal(ui.$('#tablePairingCount').textContent,'1 reviewed profile for both dishes in this selection.');
 }finally{ui.close();}
});
test('748 opening a matched table result reaches the independent note and returns to the same table card and pair',async()=>{
 const ui=await mount(wineRoute);try{
  await choose(ui,'oysters-rockefeller');const route=ui.win.location.href,trigger=ui.$('.table-pairing-open[data-drink-id="'+wine+'"]');
  trigger.focus();trigger.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/white pepper/i);
  assert.ok(ui.$('#profileService .service-secondary-pairing'),'two-dish context retained');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$('.table-pairing-open[data-drink-id="'+wine+'"]'));
  assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');assert.equal(ui.win.location.href,route);
 }finally{ui.close();}
});
test('747 original training and recorded ingredient result evidence do not borrow from each other',async()=>{
 const entry=entries.find(e=>e.id==='black-magic-lemonade');
 for(const [route,selector,expected,destination] of [
  ['?dish=roast-chicken&family=Cocktail&ingredients=1&q=blackberries','.card-ingredient-match',ingredientMatchLines(entry,'blackberries').slice(0,4),'profileIngredients'],
  ['?dish=roast-chicken&family=Cocktail&training=1&q=lemon','.card-training-match',trainingMatchLines(entry,'lemon',3).map(r=>({ingredients:'Ingredients',build:'Build',ice:'Ice / method',presentation:'Glass / garnish'}[r.field])+': '+r.line),'profileTraining'],
 ]){
  const ui=await mount(route);try{
   await choose(ui,'pear');const row=table(ui,entry.id),block=row.querySelector(match+' '+selector);
   assert.ok(block);assert.deepEqual(textRows(block),expected);
   assert.match(row.querySelector('.table-pairing-preview-scope').textContent,/Primary profile.*not the matched/);
   ui.click('.table-pairing-open[data-drink-id="'+entry.id+'"]');await until(()=>ui.win.document.activeElement?.id===destination);
   assert.ok(ui.$('#profileService .service-secondary-pairing'));
  }finally{ui.close();}
 }
});
test('749 dish shortlist shows exact stage context and opens that source, preserving original shortlist and dish',async()=>{
 const ui=await mount('?dish=roast-chicken&tasting=1&tastingStage=Additional+palate+%2F+texture');
 try{
  await until(()=>!ui.$('#dishExamples').hidden);ui.click('#dishExamples summary');
  const id='1792-small-batch',row=example(ui,id),entry=entries.find(e=>e.id===id);assert.ok(row);
  const evidence=row.querySelector(match+' .card-tasting-match');assert.ok(evidence);
  assert.deepEqual(textRows(evidence),tastingMatchLines(entry,'',stage).slice(0,4).map(r=>r.field+': '+r.line));
  assert.match(row.querySelector('.table-pairing-preview-scope').textContent,/Primary profile.*not the matched additional reference/);
  const route=ui.win.location.href;ui.click('.dish-example-open[data-drink-id="'+id+'"]');
  await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');
  ui.click('.profile-back');await until(()=>ui.win.document.activeElement===ui.$('.dish-example-open[data-drink-id="'+id+'"]'));
  assert.equal(ui.win.location.href,route);assert.equal(ui.$('#dishExamples').open,true);
 }finally{ui.close();}
});
test('ordinary shared suggestions remain compact with no extra matched-source markup',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{
  await choose(ui,'oysters-rockefeller');assert.equal(table(ui,wine).querySelector(match),null);
 }finally{ui.close();}
});
test('750 broad contextual matching text and flavor themes retain the main-card qualifications',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine&q=finish+length&flavor=Fruit');try{
  await choose(ui,'oysters-rockefeller');const row=table(ui,wine);assert.ok(row);
  const main=ui.$('[data-card-id="'+wine+'"]');
  for(const cls of ['.card-search-context','.card-flavor-match']){
   const expected=main.querySelector(cls),actual=row.querySelector(match+' '+cls);
   assert.ok(expected,cls);assert.ok(actual,cls);assert.equal(actual.textContent,expected.textContent);
  }
  assert.match(row.querySelector('.card-search-context').textContent,/does not separately specify finish length/i);
 }finally{ui.close();}
});
test('751 table and dish shortlist show recorded proof for proof lookup, but not during ordinary browsing',async()=>{
 let ui=await mount('?dish=roast-chicken&family=Whiskey&q=93.7+proof');try{
  await choose(ui,'waffles');
  const id='1792-small-batch',row=table(ui,id),main=ui.$('[data-card-id="'+id+'"] .card-strength');
  assert.match(main.textContent,/46\.85% ABV.*93\.7 proof.*Reference ABV/is);
  assert.match(row.querySelector('.table-pairing-strength').textContent,/46\.85% ABV.*93\.7 proof.*Reference ABV/is);
  const input=ui.$('#searchInput');input.value='1792 Small Batch';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='1792 Small Batch');
  assert.doesNotMatch(table(ui,id).querySelector('.table-pairing-strength').textContent,/proof/i);
  assert.equal(ui.$('#tablePairingSelect').value,'waffles');
 }finally{ui.close();}
 ui=await mount('?dish=roast-chicken&family=Whiskey&q=80-120+proof');try{
  await until(()=>!ui.$('#dishExamples').hidden);ui.click('#dishExamples summary');
  for(const row of ui.win.document.querySelectorAll('#dishExamplesResults .dish-example')){
   const id=row.querySelector('.dish-example-open').dataset.drinkId,entry=entries.find(e=>e.id===id);
   const strength=row.querySelector('.dish-example-strength');assert.ok(strength,id);
   assert.ok(strength.textContent.includes(entry.strength.proof+' proof'));assert.match(strength.textContent,/Reference ABV/);
  }
 }finally{ui.close();}
});
