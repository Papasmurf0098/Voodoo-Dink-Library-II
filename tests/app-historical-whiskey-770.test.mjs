import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const samples=[
 ['high-west-bourye','92 proof','June 27, 2016','January 2015','Palate'],
 ['redemption-high-rye-bourbon','46%','November 28, 2022','Batch 127','Palate'],
 ['milam-greene-triple-cask-straight-bourbon-whiskey','94 proof','November 26, 2021','historical blend','Texture / palate'],
 ['hibiki-17-year','43%','May 2014','17 Year','Palate'],
 ['westland-garryana-american-single-malt','50%','November 2024','9th edition','Palate'],
 ['ichiros-malt-grain-world-blended-whisky','46.5%','May 2018','white-label','Palate']
];
test('six historical whisky samples pin age/edition, date, sample proof and stages',()=>{
 for(const [id,strength,date,scope,stage] of samples){
  const e=get(id),ref=getIndependentTastingReference(e);assert.ok(ref,id);
  assert.equal(ref.name,e.name);assert.equal(ref.family,'Whiskey');
  for(const term of [strength,date,scope])assert.ok(ref.dateLabel.includes(term),id+' '+term);
  assert.deepEqual(ref.rows.map(r=>r.stage),[stage,'Aroma','Finish']);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Variant'}),null);
  assert.equal(getIndependentTastingReference({...e,duplicateOf:id}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-whiskey-770-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,259);assert.equal(ledger.total,265);
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.equal(get('westland-garryana-american-single-malt').strength.abv,undefined);
 assert.equal(get('ichiros-malt-grain-world-blended-whisky').strength.abv,46);
 assert.match(getIndependentTastingReference(get('ichiros-malt-grain-world-blended-whisky')).dateLabel,/46.5%.*separate from.*46%/);
});
test('tasting-stage evidence is specific to reviewed preparation and does not invent body',()=>{
 const lines=(id,q,stage)=>tastingMatchLines(get(id),q,stage);
 assert.equal(lines('high-west-bourye','evergreen','Additional aroma').length,1);
 assert.equal(lines('high-west-bourye','evergreen','Additional palate / texture').length,0);
 assert.match(lines('redemption-high-rye-bourbon','cherry pie','Additional palate / texture')[0].line,/with water/i);
 assert.equal(lines('redemption-high-rye-bourbon','cherry pie','Additional finish').length,0);
 assert.match(lines('milam-greene-triple-cask-straight-bourbon-whiskey','mouthfeel','Additional palate / texture')[0].line,/light.*smooth/i);
 assert.equal(lines('milam-greene-triple-cask-straight-bourbon-whiskey','medium body','Additional references').length,0);
 assert.equal(lines('hibiki-17-year','coconut','Additional finish').length,1);
 assert.equal(lines('hibiki-17-year','coconut','Additional aroma').length,0);
 assert.equal(lines('westland-garryana-american-single-malt','peppermint','Additional palate / texture').length,1);
 assert.equal(lines('ichiros-malt-grain-world-blended-whisky','pineapple','Additional palate / texture').length,1);
 for(const id of samples.filter(r=>r[4]==='Palate').map(r=>r[0]))
  for(const q of ['body','bodied','weight'])assert.equal(lines(id,q,'Additional references').length,0);
});
test('Garryana peppermint search lands at the edition-specific review and restores the exact result',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=peppermint');
 try {
  const card=ui.$('.card-open[data-drink-id="westland-garryana-american-single-malt"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const note=ui.$('#profileIndependentTasting');
  assert.match(note.textContent,/9th edition.*50%/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);
  assert.match(note.querySelector('a').href,/westland-garryana-9th-edition\/$/);
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId==='westland-garryana-american-single-malt');
 }finally{ui.close();}
});
