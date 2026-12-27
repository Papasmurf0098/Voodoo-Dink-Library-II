import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
const entries=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
test('ambiguous Old Fashioneds, Hurricanes and featured brands receive group price wording but no exact product price membership',()=>{
 const groups=[
 ['voodoo-smoked-old-fashioned','Voodoo Old Fashioneds','$6'],['house-old-fashioned','Voodoo Old Fashioneds','$6'],['blantons-private-barrel-old-fashioned','Voodoo Old Fashioneds','$6'],
 ['frozen-hurricane','Hurricanes','$6'],['planteray-3-stars','Featured spirits','$7.50 each'],['planteray-original-dark','Featured spirits','$7.50 each'],['planteray-stiggins-fancy-pineapple','Featured spirits','$7.50 each'],['old-forester-house-bourbon','Featured spirits','$7.50 each'],['svedka-vodka','Featured spirits','$7.50 each'],['corazon-tequila-blanco','Featured spirits','$7.50 each']];
 for(const [id,label,rate] of groups){
  const entry=get(id);assert.ok(entry,id);const note=catalog.getBeverageProgramContext(entry)[0];assert.ok(note.groupRate,id);assert.equal(note.groupRate.label,label);assert.equal(note.groupRate.rate,rate);assert.match(note.groupRate.checkedAt,/2026-12-2[67]/);assert.equal(note.groupRate.sourceUrl,'https://voodoobayou.com/menu/');
  assert.equal(catalog.getBeverageMenuSections(entry).includes('bourbon-bash-monday'),false);
  assert.equal(catalog.getPublishedCocktailProgramRate(entry,'bourbon-bash-monday'),null);
  assert.equal(catalog.matchingRegularDrinkPriceRates(entry,catalog.parseRegularDishPriceQuery(rate.replace(' each',''))).length,0);
 }
});
test('direct profile service context distinguishes the Tuesday group listing from actual Frozen Hurricane regular and Happy Hour prices',async()=>{
 const ui=await mount('?drink=frozen-hurricane');try{
  const scope=ui.$('#profileMenuSections');assert.match(scope.textContent,/Published group listing.*Hurricanes.*\$6.*not a price for this exact expression/is);
  assert.match(scope.textContent,/\$15\.99.*\$8\.50/s);assert.match(scope.textContent,/does not specify the frozen version/i);
  assert.equal(scope.querySelectorAll('[data-section="fat-tuesdays"]').length,0);
 }finally{ui.close();}
});
