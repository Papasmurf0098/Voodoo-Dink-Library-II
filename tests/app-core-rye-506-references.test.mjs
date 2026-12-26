import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['angels-envy-finished-rye','August 16, 2024','50%',/molasses.*gingerbread.*graham cracker/i],
 ['knob-creek-rye','July 19, 2023','50%',/cinnamon.*apple.*cookie/i],
 ['woodford-reserve-rye','March 1, 2022','45.2%',/roasted coffee.*bitter cocoa.*clove/i],
 ['basil-hayden-dark-rye','September 22, 2021','40%',/maraschino.*currants.*plum/i],
 ['redemption-rye','August 29, 2024','46%',/honey.*apple.*peach.*mint/i],
];
test('five rye references keep exact identity and source stage with batch and age scopes',()=>{
 for(const [id,date,strength,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(strength),id);assert.deepEqual(r.rows.map(x=>x.stage),['Palate','Aroma','Finish'],id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' other variant'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);assert.equal(e.strength.confirmation,'reference-bottling');
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-core-rye-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,181);assert.equal(ledger.total,186);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 assert.match(getIndependentTastingReference(get('angels-envy-finished-rye')).dateLabel,/21R.*1334.*producer-supplied/);
 assert.match(getIndependentTastingReference(get('knob-creek-rye')).dateLabel,/specifically 7 Year Rye/);
 assert.match(getIndependentTastingReference(get('redemption-rye')).dateLabel,/batch271.*pre-2026/);
 assert.match(tastingMatchLines(get('basil-hayden-dark-rye'),'maraschino','Additional palate / texture')[0].line,/maraschino/i);
 assert.deepEqual(tastingMatchLines(get('basil-hayden-dark-rye'),'maraschino','Additional aroma'),[]);
});
test('rye maraschino additional palate query opens only the reviewed Dark Rye blend sample',async()=>{
 const ui=await mount('?family=Whiskey&category=Rye+whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=maraschino');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const card=ui.$('#catalogDeck .card-open[data-drink-id="basil-hayden-dark-rye"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/2021 Dark Rye 40%.*port-containing.*not confirmation/is);assert.match(ref.textContent,/Palate.*maraschino/is);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.breakingbourbon.com/review/basil-hayden-dark-rye');
 }finally{ui.close();}
});
