import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import * as catalog from '../js/catalog.js';
const entries=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const entry=entries.find(x=>x.id==='high-noon-black-cherry');
test('High Noon bucket is a dated brand/package reference, not a price or Brunch membership for the specific black cherry product',()=>{
 const note=catalog.getBeverageProgramContext(entry)[0];assert.ok(note);
 assert.equal(note.groupRate.label,'High Noon buckets (5)');assert.equal(note.groupRate.rate,'$20');assert.match(note.groupRate.scope,/not bottomless.*flavors.*not specified/i);assert.equal(note.groupRate.checkedAt,'2026-12-27');
 assert.equal(catalog.getPublishedOtherMenuPrice(entry).rate,'$7 each');assert.deepEqual(catalog.getBeverageMenuSections(entry),[]);
 assert.equal(catalog.matchingRegularDrinkPriceRates(entry,catalog.parseRegularDishPriceQuery('$20')).length,0);
 assert.equal(catalog.getBeverageProgramContext({...entry,family:'Beer'}).length,0);assert.equal(catalog.getBeverageProgramContext({...entry,menu:{status:'not-found'}}).length,0);
});
test('High Noon profile separates $7 single menu listing from the $20 five-item group and its explicit exclusion',async()=>{
 const ui=await mount('?drink=high-noon-black-cherry');try{
  assert.match(ui.$('#profileMenuSections').textContent,/High Noon buckets \(5\).*\$20.*not bottomless.*flavors.*not specified/is);
  assert.match(ui.$('#profilePanel').textContent,/\$7 each/);assert.equal(ui.$('#profileMenuSections').querySelector('[data-section="brunch"]'),null);
 }finally{ui.close();}
});
