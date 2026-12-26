import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const samples=[
 ['four-roses-single-barrel','100 proof','March 3, 2025','OBSV','Palate'],
 ['bookers-bourbon','124.5 proof','May 1, 2024','2024-01','Palate'],
 ['heaven-hill-heritage-collection-20-year-bourbon','115 proof','March 20, 2023','straight corn whiskey','Texture / palate'],
 ['the-glenlivet-14-year-cognac-cask-selection','40%','December 31, 2023','Cognac','Palate'],
 ['jeffersons-ocean-aged-at-sea','90 proof','March 6, 2018','Voyage 12','Palate'],
 ['rock-hill-farms-single-barrel-bourbon','100 proof','November 8, 2017','single barrel','Palate']
];
test('six new whiskey samples pin source, release, date, recorded stages and identity',()=>{
 for(const [id,strength,date,scope,stage] of samples){
  const entry=get(id),ref=getIndependentTastingReference(entry);
  assert.ok(ref,id);assert.equal(ref.name,entry.name);assert.equal(ref.family,'Whiskey');
  for(const term of [strength,date,scope])assert.ok(ref.dateLabel.includes(term),id+' '+term);
  assert.deepEqual(ref.rows.map(r=>r.stage),[stage,'Aroma','Finish']);
  assert.equal(getIndependentTastingReference({...entry,name:entry.name+' Variant'}),null);
  assert.equal(getIndependentTastingReference({...entry,duplicateOf:id}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-whiskey-764-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,253);assert.equal(ledger.total,259);
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.equal(get('bookers-bourbon').strength.abv,undefined);
 assert.equal(get('heaven-hill-heritage-collection-20-year-bourbon').category,'American whiskey');
 assert.match(getIndependentTastingReference(get('four-roses-single-barrel')).dateLabel,/no age statement/);
 assert.match(getIndependentTastingReference(get('rock-hill-farms-single-barrel-bourbon')).dateLabel,/food-altered observations excluded/);
});
test('new whiskey tasting searches retain actual stages and preparation scope',()=>{
 const lines=(id,q,stage)=>tastingMatchLines(get(id),q,stage);
 assert.equal(lines('four-roses-single-barrel','golden raisin','Additional palate / texture').length,1);
 assert.equal(lines('four-roses-single-barrel','golden raisin','Additional aroma').length,0);
 assert.equal(lines('bookers-bourbon','cinnamon','Additional finish').length,1);
 assert.equal(lines('heaven-hill-heritage-collection-20-year-bourbon','banana cream pie','Additional palate / texture').length,1);
 assert.equal(lines('heaven-hill-heritage-collection-20-year-bourbon','banana cream pie','Additional finish').length,0);
 assert.match(lines('the-glenlivet-14-year-cognac-cask-selection','smoke','Additional finish')[0].line,/with water/i);
 assert.equal(lines('the-glenlivet-14-year-cognac-cask-selection','pear','Additional palate / texture').length,1);
 assert.equal(lines('jeffersons-ocean-aged-at-sea','hibiscus','Additional palate / texture').length,1);
 assert.equal(lines('jeffersons-ocean-aged-at-sea','hibiscus','Additional finish').length,0);
 for(const q of ['cranberry','pecan','citrus'])assert.equal(lines('rock-hill-farms-single-barrel-bourbon',q,'Additional references').length,0);
 for(const id of samples.filter(r=>r[4]==='Palate').map(r=>r[0]))
  for(const q of ['body','bodied','weight'])assert.equal(lines(id,q,'Additional references').length,0);
});
test('Voyage 12 hibiscus result opens the exact sample, returns to matching card',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=hibiscus');
 try{
  const card=ui.$('.card-open[data-drink-id="jeffersons-ocean-aged-at-sea"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const note=ui.$('#profileIndependentTasting');
  assert.match(note.textContent,/Voyage 12.*90 proof/s);
  assert.match(note.textContent,/not confirmation of the current venue bottle/i);
  assert.match(note.querySelector('a').href,/jeffersons-ocean-aged-at-sea-voyage-12$/);
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId==='jeffersons-ocean-aged-at-sea');
 }finally{ui.close();}
});
