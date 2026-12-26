import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['thomas-schmitt','2016','February 1, 2018',['Texture / palate']],
 ['sterling-vintners','2018','December 1, 2020',['Texture / palate']],
 ['boneshaker','2018','December 15, 2020',['Texture / palate','Aroma']],
 ['branca-menta','28%','October 24, 2025',['Texture / palate','Aroma','Finish']],
 ['clase-azul-tequila-plata','40%','October 18, 2024',['Palate','Aroma','Finish']],
];
test('five sample-specific references distinguish historical vintages, stage omissions and sample strengths',()=>{
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-wine-spirit-730-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,232);assert.equal(ledger.total,237);assert.deepEqual(ledger.samples.map(r=>r.id),cases.map(x=>x[0]));
 for(const [id,identity,date,stages] of cases){const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.ok(r.dateLabel.includes(identity));assert.ok(r.dateLabel.includes(date));assert.deepEqual(r.rows.map(x=>x.stage),stages);const {id:_,...record}=ledger.samples.find(x=>x.id===id);assert.deepEqual(r,record);}
 assert.equal(tastingMatchLines(get('thomas-schmitt'),'peach','Additional aroma').length,0);
 assert.equal(tastingMatchLines(get('boneshaker'),'cassis','Additional finish').length,0);
 assert.match(getIndependentTastingReference(get('thomas-schmitt')).dateLabel,/Qualitätswein.*not Dry or Kabinett/i);
});
test('exact vintage palate search opens dated Boneshaker panel with source rather than inferring venue vintage',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=smoky+black+cherry');try{
  const card=ui.$('.card-open[data-drink-id="boneshaker"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const note=ui.$('#profileIndependentTasting');assert.match(note.textContent,/2018.*December 15, 2020.*15%/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);assert.match(note.querySelector('a').getAttribute('href'),/45082\/$/);
 }finally{ui.close();}
});
