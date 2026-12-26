import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const samples=[
 ['brugal-anejo','38%','08/04/2013',['Palate','Aroma','Finish']],
 ['wray-nephew-white-overproof-rum','63%','2024',['Texture / palate','Aroma','Finish']],
 ['los-vecinos-del-campo-espadin','45%','2024',['Texture / palate']],
 ['luxardo-amaretto-di-saschira','28%','February 1, 2017',['Texture / palate','Aroma','Finish']],
 ['pernod-absinthe-superieure','68%','March 1, 2015',['Palate','Aroma']]
];
test('five distinctly sourced spirits preserve sample identities, proof context and only observed stages',()=>{
 for(const [id,strength,date,stages] of samples){
  const e=get(id),r=getIndependentTastingReference(e);
  assert.ok(r,id);assert.equal(r.name,e.name);assert.equal(r.family,'Spirit');assert.ok(r.dateLabel.includes(strength));assert.ok(r.dateLabel.includes(date));
  assert.deepEqual(r.rows.map(x=>x.stage),stages);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Alternate'}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-spirit-735-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,237);assert.equal(ledger.total,242);
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.equal(tastingMatchLines(get('los-vecinos-del-campo-espadin'),'tamarind','Additional aroma').length,0);
 assert.equal(tastingMatchLines(get('los-vecinos-del-campo-espadin'),'tamarind','Additional finish').length,0);
 assert.match(getIndependentTastingReference(get('pernod-absinthe-superieure')).rows[0].line,/dilut/i);
});
test('additional palate lookup opens exact Los Vecinos judged sample without claiming venue confirmation',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+palate+%2F+texture&q=tamarind');
 try{
  const card=ui.$('.card-open[data-drink-id="los-vecinos-del-campo-espadin"]');assert.ok(card);card.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const section=ui.$('#profileIndependentTasting');
  assert.match(section.textContent,/2024.*45%/s);assert.match(section.textContent,/not confirmation of the current venue bottle/i);
  assert.match(section.querySelector('a').href,/silver-50957-world-mezcal-awards-2024/);
 }finally{ui.close();}
});
