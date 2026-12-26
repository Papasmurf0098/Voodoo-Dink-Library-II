import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const refs=[
 ['george-t-stagg','136.1 proof','November 6, 2024','2024 release',['Texture / palate','Aroma','Finish']],
 ['stagg-formerly-stagg-jr','127.6 proof','October 9, 2024','Batch 24A',['Texture / palate','Aroma','Finish']],
 ['old-fitzgerald-9-year-bottled-in-bond','100 proof','June 9, 2025','Spring 2025',['Palate','Aroma','Finish']],
 ['old-fitzgerald-bottled-in-bond-19-year','50%','December 2022','Fall 2022',['Palate','Aroma','Finish']],
 ['tx-straight-bourbon','90 proof','June 7, 2019','standard',['Texture / palate','Aroma','Finish']],
 ['the-sexton','40%','March 1, 2019','blind review',['Texture / palate','Aroma','Finish']]
];
test('six whiskey samples retain exact identity, sample strength and stage provenance',()=>{
 for(const [id,strength,date,scope,stages] of refs){
  const entry=get(id),ref=getIndependentTastingReference(entry);
  assert.ok(ref,id);assert.equal(ref.name,entry.name);assert.equal(ref.family,'Whiskey');
  for(const term of [strength,date,scope])assert.ok(ref.dateLabel.includes(term),id+' '+term);
  assert.deepEqual(ref.rows.map(row=>row.stage),stages);
  assert.equal(getIndependentTastingReference({...entry,name:entry.name+' Variant'}),null);
  assert.equal(getIndependentTastingReference({...entry,duplicateOf:id}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-whiskey-758-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,247);assert.equal(ledger.total,253);assert.equal(ledger.samples.length,6);
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.equal(get('george-t-stagg').strength.abv,undefined);
 assert.equal(get('stagg-formerly-stagg-jr').strength.abv,undefined);
 assert.match(getIndependentTastingReference(get('stagg-formerly-stagg-jr')).dateLabel,/no age statement/);
});
test('new exact tasting-stage queries distinguish the two expressions and do not invent texture',()=>{
 const lines=(id,q,stage)=>tastingMatchLines(get(id),q,stage);
 assert.equal(lines('george-t-stagg','pear','Additional aroma').length,1);
 assert.equal(lines('george-t-stagg','pear','Additional finish').length,0);
 assert.equal(lines('stagg-formerly-stagg-jr','prune','Additional finish').length,1);
 assert.equal(lines('george-t-stagg','prune','Additional finish').length,0);
 assert.equal(lines('old-fitzgerald-9-year-bottled-in-bond','butterscotch','Additional palate / texture').length,1);
 assert.equal(lines('old-fitzgerald-bottled-in-bond-19-year','dried flowers','Additional palate / texture').length,1);
 for(const id of ['old-fitzgerald-9-year-bottled-in-bond','old-fitzgerald-bottled-in-bond-19-year'])
  for(const q of ['body','bodied','weight'])assert.equal(lines(id,q,'Additional references').length,0);
 assert.equal(lines('tx-straight-bourbon','mouthfeel','Additional palate / texture').length,1);
 assert.equal(lines('the-sexton','lemon peel','Additional finish').length,1);
});
test('Stagg prune finish opens precisely the batch-specific source and warns about venue scope',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+finish&q=prune');
 try{
  const card=ui.$('.card-open[data-drink-id="stagg-formerly-stagg-jr"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const note=ui.$('#profileIndependentTasting');
  assert.match(note.textContent,/Batch 24A.*127.6 proof/s);
  assert.match(note.textContent,/not confirmation of the current venue bottle/i);
  assert.match(note.querySelector('a').href,/stagg-bourbon-batch-24a$/);
 }finally{ui.close();}
});
