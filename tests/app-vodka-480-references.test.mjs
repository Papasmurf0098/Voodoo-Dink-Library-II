import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['belvedere-organic-vodka','2025','40%',['Palate','Aroma','Finish'],/maple/i],
 ['chopin-potato-vodka','February 26, 2025','40%',['Texture / palate','Aroma','Finish'],/sourdough.*medium body/i],
 ['skyy-vodka','2021 refresh','40%',['Texture / palate','Aroma','Finish'],/grain.*soft/i],
 ['elit-vodka-by-stoli','March 28, 2026','40%',['Texture / palate','Aroma','Finish'],/anise.*chalk/i],
 ['wheatley-vodka','2017','41%',['Texture / palate','Aroma','Finish'],/caramel.*custard/i],
];
test('five vodka references preserve exact identity, independently observed source stages and unconfirmed venue strength',()=>{
 for(const [id,date,abv,stages,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(abv),id);assert.deepEqual(r.rows.map(x=>x.stage),stages,id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' flavored variant'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);assert.equal(getIndependentTastingReference({...e,family:'Whiskey'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-vodka-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,171);assert.equal(ledger.total,176);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 assert.equal(get('chopin-potato-vodka').strength.confirmation,'label-required');assert.equal(get('chopin-potato-vodka').strength.abv,undefined);
 assert.match(getIndependentTastingReference(get('skyy-vodka')).dateLabel,/review date.*unstated/i);
 assert.match(getIndependentTastingReference(get('elit-vodka-by-stoli')).dateLabel,/author.s own/i);
 assert.match(tastingMatchLines(get('belvedere-organic-vodka'),'maple','Additional palate / texture')[0].line,/maple/i);
 assert.deepEqual(tastingMatchLines(get('belvedere-organic-vodka'),'maple','Additional aroma'),[]);
});
test('vodka additional palate maple query opens exact Belvedere Organic judged sample',async()=>{
 const ui=await mount('?family=Spirit&category=Vodka&tasting=1&tastingStage=Additional+palate+%2F+texture&q=maple');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const card=ui.$('#catalogDeck .card-open[data-drink-id="belvedere-organic-vodka"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/2025 IWSC.*40%.*not confirmation/is);assert.match(ref.textContent,/Palate.*maple/is);assert.equal(ref.querySelector('a').getAttribute('href'),'https://iwsc.net/results/detail/163841/organic-vodka');
 }finally{ui.close();}
});
