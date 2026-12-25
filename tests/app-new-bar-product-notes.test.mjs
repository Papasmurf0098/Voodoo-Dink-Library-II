import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getSupplementalIngredientNotes,getProductStudyCards,getBuildSheet} from '../js/build-sheets.js';
import {normalizeCatalog} from '../js/catalog.js';
import {mount,root,until} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))), byId=id=>entries.find(e=>e.id===id);
const samples=[
 ['black-magic-lemonade','benchmark-bourbon-reference','Benchmark Bourbon','1.5 oz Benchmark Bourbon',8,/Old No\. 8.*reference/i],
 ['bourbon-peach-tea','benchmark-bourbon-reference','Peach-infused Benchmark bourbon','2 oz Peach Infused Benchmark',5,/Old No\. 8.*reference/i],
 ['the-mixtress','chinola-reference','Chinola','0.50 oz Chinola',10,/Passion Fruit.*reference/i],
 ['espresso-old-fashioned','ferrand-cognac-reference','Pierre Ferrand Cognac','1 oz Pierre Ferrand Cognac',2,/1840 Original Formula.*reference/i],
];
test('four exact original ingredient lines link to brand-level conditional example notes without assigning a venue variant',()=>{
 for(const [id,key,catalogLine,trainingLine,page,scope] of samples){
  const e=byId(id);const row=getSupplementalIngredientNotes(e).find(n=>n.product.id===key);assert.ok(row,id);
  assert.equal(row.catalogLine,catalogLine);assert.equal(row.trainingLine,trainingLine);assert.equal(row.page,page);
  assert.equal(row.product.checkedAt,'2026-12-25');assert.equal(row.product.referenceOnly,true);
  assert.match(row.product.notes,scope);assert.match(row.product.menuContext,/not.*confirm|does not specify|unconfirmed/i);
  assert.ok(getBuildSheet(e).text.ingredients.includes(trainingLine));
  assert.equal(getSupplementalIngredientNotes({...e,ingredients:['Some other expression']}).find(n=>n.product.id===key).catalogLine,null);
 }
 assert.equal(getSupplementalIngredientNotes(byId('the-grinch')).length,0);
 assert.equal(getSupplementalIngredientNotes(byId('verdita'))[0].product.checkedAt,'2026-12-24');
 const cards=getProductStudyCards(entries);
 assert.equal(cards.length,22);
 const card=cards.find(x=>x.id==='product:benchmark-bourbon-reference');
 assert.equal(card.examples.length,2);assert.match(card.question,/example.*unconfirmed/i);
 assert.match(card.answer,/Old No\. 8.*reference/i);assert.equal(card.checkedAt,'2026-12-25');
 assert.equal(getProductStudyCards(entries,{trainingOnly:true}).length,19);
});
test('search for named Benchmark product opens exact brand note on the original line and supports both recording contexts',async()=>{
 const ui=await mount('?q=Benchmark+bourbon&ingredients=1');
 try{
  assert.match(ui.$('#resultCount').textContent,/2 profiles/);
  const target=ui.$('[data-drink-id="black-magic-lemonade"]');assert.ok(target);target.click();
  await until(()=>ui.$('#profileTitle'));
  const control=ui.$('#profileIngredients [data-profile-note="benchmark-bourbon-reference"]');assert.ok(control);
  control.click();const note=ui.$('[data-product-note="benchmark-bourbon-reference"]');
  assert.equal(ui.win.document.activeElement,note);
  assert.match(note.textContent,/Old No\. 8.*reference/is);
  assert.match(note.textContent,/2026-12-25/);
  assert.match(note.textContent,/1.5 oz Benchmark Bourbon/);
  assert.equal(ui.$('#profileTitle').textContent,'Black Magic Lemonade');
  ui.click('#profileTraining summary');
  const source=ui.$('#profileTraining [data-profile-note="benchmark-bourbon-reference"]');
  assert.equal(source.textContent,'1.5 oz Benchmark Bourbon');
  source.click();assert.equal(ui.win.document.activeElement,note);
 }finally{ui.close();}
});

test('conditional product lookup previews unconfirmed variant before opening the note, without marking exact products conditional',async()=>{
 const u=await mount('?q=Benchmark+bourbon&ingredients=1');
 try{
  const panel=u.$('#supplementalProductResults');assert.equal(panel.hidden,false);
  assert.match(panel.textContent,/1 product, 2 recipe references/i);
  assert.match(panel.querySelector('h3').textContent,/Benchmark Bourbon.*variant unconfirmed/i);
  assert.match(panel.textContent,/Original training page 5: 2 oz Peach Infused Benchmark/i);
  assert.match(panel.textContent,/Original training page 8: 1.5 oz Benchmark Bourbon/i);
 }finally{u.close();}
 const exact=await mount('?q=Caffè+Borghetti&ingredients=1');
 try{assert.doesNotMatch(exact.$('#supplementalProductResults').textContent,/variant unconfirmed/i);}finally{exact.close();}
});
