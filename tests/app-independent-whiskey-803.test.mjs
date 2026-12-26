import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['breckenridge-bourbon-whiskey','86 proof','August 26, 2026','complimentary'],
 ['russells-reserve-single-barrel-bourbon','110 proof','April 28, 2023','non-private'],
 ['akashi-white-oak-blended-whisky','40%','December 11, 2018','Advent'],
 ['iron-smoke-straight-bourbon-whiskey','88 proof','2019','historical'],
 ['james-e-pepper-1776-bourbon','100 proof','July 16, 2018','purchased']
];
test('five independently tasted named whiskey samples retain release-specific date, strength and exact identity',()=>{
 for(const [id,...terms] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);
  assert.equal(r.name,e.name);assert.equal(r.family,'Whiskey');
  for(const term of terms)assert.ok(r.dateLabel.includes(term),id+' '+term);
  assert.deepEqual(r.rows.map(x=>x.stage),['Texture / palate','Aroma','Finish']);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Variant'}),null);
  assert.equal(getIndependentTastingReference({...e,duplicateOf:'different'}),null);
  assert.ok(!e.research?.sources?.some(s=>s.url===r.sourceUrl),id+' must be an independent URL');
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-whiskey-803-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,271);assert.equal(ledger.total,276);
 assert.ok(entries.filter(e=>getIndependentTastingReference(e)).length>=276);
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
});
test('additional sensory notes preserve stage and do not transplant a reviewed sample across expressions',()=>{
 const lines=(id,q,stage)=>tastingMatchLines(get(id),q,stage);
 assert.equal(lines('breckenridge-bourbon-whiskey','pear','Additional palate / texture').length,1);
 assert.equal(lines('breckenridge-bourbon-whiskey','pear','Additional finish').length,0);
 assert.equal(lines('russells-reserve-single-barrel-bourbon','cola','Additional finish').length,1);
 assert.equal(lines('russells-reserve-single-barrel-bourbon','cola','Additional aroma').length,0);
 assert.equal(lines('akashi-white-oak-blended-whisky','apple','Additional palate / texture').length,1);
 assert.equal(lines('akashi-white-oak-blended-whisky','apple','Additional finish').length,0);
 assert.equal(lines('iron-smoke-straight-bourbon-whiskey','lavender','Additional finish').length,1);
 assert.equal(lines('iron-smoke-straight-bourbon-whiskey','lavender','Additional palate / texture').length,0);
 assert.equal(lines('james-e-pepper-1776-bourbon','cocoa','Additional finish').length,1);
 assert.equal(lines('james-e-pepper-1776-bourbon','mint','Additional finish').length,0);
});
test('historical Iron Smoke proof remains scoped to independent note and exact source with return focus',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+finish&q=lavender');
 try {
  const card=ui.$('.card-open[data-drink-id="iron-smoke-straight-bourbon-whiskey"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const note=ui.$('#profileIndependentTasting');
  assert.match(note.textContent,/2019.*88 proof/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);
  assert.match(note.querySelector('a').href,/thefiftybest\.com\/spirits_archive\/best_bourbon_2019_pt_1\/$/);
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId==='iron-smoke-straight-bourbon-whiskey');
 }finally{ui.close();}
});
