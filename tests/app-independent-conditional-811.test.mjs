import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference as ref} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {expectedReferenceIds,referenceIdsAfterCount} from './reference-expectations.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['kavalan-solist-bourbon-cask-strength','2026','56.3%','cask number unstated'],
 ['kavalan-ex-bourbon-oak-ex-bourbon-matured-expression','2019','2013 bottling','46%','2021 publication'],
 ['westland-american-single-malt','2021','American Oak','46%','conditional historical'],
 ['very-olde-st-nick-summer-rye','2019','118.9 proof','uncorking'],
 ['jeffersons-reserve-very-small-batch','2018','90.2 proof','Very Old Reserve']
];
test('five exact independently dated whiskey sample references retain identity, strength and release boundaries',()=>{
 for(const [id,year,...terms] of cases){const e=get(id),r=ref(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.equal(r.family,e.family);assert.equal(r.sampleYear,year);for(const term of terms)assert.ok(r.dateLabel.includes(term),id+' '+term);assert.equal(ref({...e,name:e.name+' other release'}),null);assert.equal(ref({...e,duplicateOf:'other'}),null);assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl),id);}
 assert.equal(get(cases[0][0]).strength.abv,undefined);assert.equal(get(cases[2][0]).strength.abv,undefined);assert.equal(get(cases[3][0]).strength.abv,undefined);assert.notEqual(ref(get('jeffersons-reserve-very-old-very-small-batch-style-bottling')).sourceUrl,ref(get(cases[4][0])).sourceUrl);assert.match(ref(get('jeffersons-reserve-very-old-very-small-batch-style-bottling')).dateLabel,/batch 176.*2013 of 2400/);
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-conditional-811-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,286);assert.equal(ledger.total,291);for(const {id,...sample} of ledger.samples)assert.deepEqual(ref(get(id)),sample);
 assert.deepEqual(referenceIdsAfterCount(286).slice(0,5).sort(),cases.map(x=>x[0]).sort());for(const [id] of cases)assert.ok(expectedReferenceIds().includes(id));
});
test('exact source stage and range search does not assign context-only cocoa to palate or infer venue strength and ingredients',()=>{
 const lines=(i,q,s)=>tastingMatchLines(get(cases[i][0]),q,s);
 assert.equal(lines(0,'medium body','Additional palate / texture').length,1);assert.equal(lines(0,'full body','Additional palate / texture').length,1);assert.equal(lines(0,'medium body','Additional finish').length,0);assert.equal(lines(0,'mango','Additional palate / texture').length,1);assert.equal(lines(0,'mango','Additional finish').length,0);
 assert.equal(lines(1,'marzipan','Additional finish').length,1);assert.equal(lines(1,'marzipan','Additional aroma').length,0);assert.equal(lines(1,'light body','Additional references').length,0);
 assert.equal(lines(2,'cocoa','Additional references').length,1);assert.equal(lines(2,'cocoa','Additional aroma').length,0);assert.equal(lines(2,'cocoa','Additional palate / texture').length,0);assert.equal(lines(2,'lemon','Additional finish').length,1);
 assert.equal(lines(3,'mint','Additional finish').length,1);assert.equal(lines(3,'mint','Additional aroma').length,0);assert.match(ref(get(cases[3][0])).dateLabel,/not ingredient or allergy evidence/);
 assert.equal(lines(4,'white pepper','Additional finish').length,1);assert.equal(lines(4,'white pepper','Additional aroma').length,0);
});
test('historical Ex-Bourbon Oak marzipan finish opens exact source and returns without conflating Solist cask',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+finish&q=marzipan');try{const card=ui.$('.card-open[data-drink-id="kavalan-ex-bourbon-oak-ex-bourbon-matured-expression"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const n=ui.$('#profileIndependentTasting');assert.match(n.textContent,/2013 bottling.*46%.*2021 publication/s);assert.match(n.textContent,/not confirmation of the current venue bottle/i);assert.equal(n.querySelector('a').href,'https://thewhiskyviking.com/index.php/2021/12/26/kavalan-ex-bourbon-oak-bottled-2013-46/');ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset?.drinkId===cases[1][0]);}finally{ui.close();}
});
