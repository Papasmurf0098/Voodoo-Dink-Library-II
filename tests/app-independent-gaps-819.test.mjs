import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference as ref} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {expectedReferenceIds,referenceIdsAfterCount} from './reference-expectations.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),get=id=>entries.find(e=>e.id===id);
const ledger=JSON.parse(readFileSync(new URL('audits/independent-conditional-819-2026-12-27.json',root),'utf8'));
const [jeff,nick,wheat,rye,eric]=ledger.samples.map(s=>s.id);
test('five bounded exact product samples preserve prior primary evidence and source scope',()=>{
 for(const {id,...sample} of ledger.samples){const e=get(id);assert.ok(e,id);const r=ref(e);assert.deepEqual(r,sample,id);assert.equal(ref({...e,name:e.name+' other'}),null);assert.equal(ref({...e,duplicateOf:'other'}),null);assert.ok(!e.research.sources.some(s=>s.url===sample.sourceUrl),id);assert.ok(expectedReferenceIds().includes(id));}
 assert.deepEqual(referenceIdsAfterCount(296).slice(0,5),ledger.samples.map(s=>s.id));assert.equal(ledger.total,301);assert.equal(ref(get('the-macallan-12-year')),null);assert.equal(ref(get('buffalo-trace-rye-expression')),null);assert.equal(ref(get('proverb')),null);assert.equal(ref(get('ghost-blanco-tequila')),null);
 assert.equal(get(nick).strength.abv,undefined);assert.equal(get(wheat).strength.abv,undefined);assert.equal(get(eric).strength.abv,undefined);
 assert.match(ref(get(jeff)).dateLabel,/batch 176.*bottle 2013 of 2400/);assert.notEqual(ref(get('jeffersons-reserve-very-small-batch')).sourceUrl,ref(get(jeff)).sourceUrl);
});
test('sample-specific sensory stages do not leak finish notes into aroma or venue strength',()=>{
 const rows=(id,q,s)=>tastingMatchLines(get(id),q,s);
 assert.equal(rows(jeff,'pepper','Additional finish').length,1);assert.equal(rows(jeff,'pepper','Additional aroma').length,0);
 assert.equal(rows(nick,'dill','Additional aroma').length,1);assert.equal(rows(nick,'dill','Additional finish').length,0);
 assert.equal(rows(wheat,'leather','Additional finish').length,1);assert.equal(rows(wheat,'leather','Additional palate / texture').length,0);
 assert.equal(rows(rye,'caraway','Additional aroma').length,1);assert.equal(rows(rye,'caraway','Additional finish').length,0);
 assert.equal(rows(eric,'medium body','Additional palate / texture').length,1);assert.equal(rows(eric,'cherry','Additional aroma').length,1);assert.equal(rows(eric,'cherry','Additional finish').length,0);
});
test('exact 2023 Vin de France medium body opens separately from the producer vintage reference',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=medium+body');try{
 const card=ui.$('.card-open[data-drink-id="eric-louis-pinot-noir"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const note=ui.$('#profileIndependentTasting');assert.match(note.textContent,/2023 Vin de France.*merchant sommelier tasting sheet/s);assert.match(note.textContent,/not confirmation of the current venue bottle/i);assert.match(get(eric).research.profileLevel,/2025/);assert.match(ui.$('#profileTasting').textContent,/Fresh raspberryStrawberry.*Light, rounded and elegant/);assert.equal(note.querySelector('a').href,ledger.samples[4].sourceUrl);ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId===eric);
 }finally{ui.close();}
});
