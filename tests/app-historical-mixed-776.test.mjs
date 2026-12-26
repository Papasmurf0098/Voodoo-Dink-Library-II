import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const samples=[
 ['jim-beam-bonded','Whiskey','50%','July 1, 2015','four-year',['Texture / palate','Aroma']],
 ['duke-kentucky-straight-bourbon','Whiskey','44%','July 1, 2015','blind',['Texture / palate','Aroma','Finish']],
 ['horse-soldier-small-batch-bourbon-whiskey','Whiskey','47.5%','September 18, 2023','neat',['Texture / palate','Aroma','Finish']],
 ['milam-greene-straight-rye-whiskey','Whiskey','94 proof','February 28, 2020','Port',['Texture / palate','Aroma','Finish']],
 ['casa-san-matias-gran-reserva-extra-anejo','Spirit','40%','2025','36 months',['Texture / palate','Aroma','Finish']],
 ['terrazas','Wine','14%','August 1, 2012','2010',['Texture / palate','Aroma','Finish']]
];
test('six historical samples retain their individual expressions, date, strength and reported stages',()=>{
 for(const [id,family,strength,date,scope,stages] of samples){
  const e=get(id),ref=getIndependentTastingReference(e);assert.ok(ref,id);
  assert.equal(ref.name,e.name);assert.equal(ref.family,family);
  for(const term of [strength,date,scope])assert.ok(ref.dateLabel.includes(term),id+' '+term);
  assert.deepEqual(ref.rows.map(r=>r.stage),stages);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Variant'}),null);
  assert.equal(getIndependentTastingReference({...e,duplicateOf:id}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-mixed-776-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,265);assert.equal(ledger.total,271);
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.equal(get('casa-san-matias-gran-reserva-extra-anejo').strength.abv,undefined);
 assert.equal(get('terrazas').strength.abv,undefined);
});
test('new tasting matches remain stage-specific, with no invented finish or body',()=>{
 const lines=(id,q,stage)=>tastingMatchLines(get(id),q,stage);
 assert.equal(lines('jim-beam-bonded','apricot','Additional palate / texture').length,1);
 assert.equal(lines('jim-beam-bonded','caramel','Additional finish').length,0);
 assert.equal(lines('duke-kentucky-straight-bourbon','vanilla','Additional finish').length,0);
 assert.equal(lines('horse-soldier-small-batch-bourbon-whiskey','oily','Additional palate / texture').length,1);
 assert.equal(lines('horse-soldier-small-batch-bourbon-whiskey','white pepper','Additional aroma').length,1);
 assert.equal(lines('milam-greene-straight-rye-whiskey','pine','Additional aroma').length,1);
 assert.equal(lines('milam-greene-straight-rye-whiskey','apple','Additional references').length,0);
 assert.equal(lines('casa-san-matias-gran-reserva-extra-anejo','almond','Additional palate / texture').length,1);
 assert.equal(lines('casa-san-matias-gran-reserva-extra-anejo','banana','Additional references').length,0);
 assert.equal(lines('terrazas','licorice','Additional palate / texture').length,1);
 assert.equal(lines('terrazas','green','Additional finish').length,1);
 assert.equal(lines('terrazas','full body','Additional references').length,0);
});
test('vintage-specific Malbec palate lookup opens the dated source and restores focus',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=licorice');
 try {
  const card=ui.$('.card-open[data-drink-id="terrazas"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const note=ui.$('#profileIndependentTasting');
  assert.match(note.textContent,/2010.*14%/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);
  assert.match(note.querySelector('a').href,/terrazas-los-andes-2010-altos-plata-malbec-mendoza\/$/);
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId==='terrazas');
 }finally{ui.close();}
});
