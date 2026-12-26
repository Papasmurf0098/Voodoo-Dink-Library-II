import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['garrison-brothers-cowboy-bourbon','4142','2024-12-03',['Palate','Aroma','Finish']],
 ['garrison-brothers-small-batch-bourbon','66323','2022-06-01',['Texture / palate','Aroma','Finish']],
 ['garrison-brothers-honeydew-bourbon','40%','July 1, 2022',['Palate','Aroma']],
 ['horse-soldier-straight-bourbon-whiskey','87 proof','August 20, 2019',['Palate','Aroma','Finish']],
 ['horse-soldier-barrel-strength-bourbon-whiskey','111 proof','May 8, 2019',['Palate','Aroma','Recorded length context']],
];
test('five regional references retain separately reported stages and exact historical scope',()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-regional-718-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,222);assert.equal(ledger.total,227);assert.deepEqual(ledger.samples.map(r=>r.id),cases.map(r=>r[0]));
 for(const [id,identity,date,stages] of cases){const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.ok(r.dateLabel.includes(identity));assert.ok(r.dateLabel.includes(date));assert.deepEqual(r.rows.map(x=>x.stage),stages);const {id:_,...record}=ledger.samples.find(x=>x.id===id);assert.deepEqual(r,record);}
 assert.equal(tastingMatchLines(get('garrison-brothers-honeydew-bourbon'),'honey','Additional finish').length,0);
 assert.equal(tastingMatchLines(get('horse-soldier-barrel-strength-bourbon-whiskey'),'molasses','Additional finish').length,0);
 assert.match(getIndependentTastingReference(get('horse-soldier-barrel-strength-bourbon-whiskey')).rows[0].line,/with a little water/i);
});
test('an exact 2024 Cowboy palate note opens the historical reviewed bottle without claiming venue proof',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=brandy+soaked+raisins');try{
  const card=ui.$('.card-open[data-drink-id="garrison-brothers-cowboy-bourbon"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const note=ui.$('#profileIndependentTasting');assert.match(note.textContent,/2024.*4142.*140.2 proof/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);assert.match(note.querySelector('a').getAttribute('href'),/cowboy-bourbon-2024$/);
 }finally{ui.close();}
});
