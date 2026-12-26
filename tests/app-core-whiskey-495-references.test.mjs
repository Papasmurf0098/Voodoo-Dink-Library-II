import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['jack-daniels-old-no-7-tennessee-whiskey','May 12, 2025','40%',['Texture / palate','Aroma','Finish'],/banana.*dried fruit.*milk.chocolate/i],
 ['jack-daniels-single-barrel-select','October 24, 2025','47%',['Texture / palate','Aroma','Finish'],/graham cracker.*medium body/i],
 ['crown-royal-deluxe','January 10, 2025','40%',['Texture / palate','Aroma','Finish'],/caramel.*vanilla.*red.berry/i],
 ['tullamore-dew-original','2024 TAG','40%',['Texture / palate','Aroma','Finish'],/maple.*walnut.*medium body/i],
 ['proper-no-twelve','June 3, 2023','40%',['Palate','Aroma','Finish'],/apricot.*apple.*pepper/i],
];
test('five core whiskey refs attach only to exact sample identity and preserve existing venue strength scope',()=>{
 for(const [id,date,abv,stages,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(abv),id);assert.deepEqual(r.rows.map(x=>x.stage),stages,id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' different expression'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);assert.equal(e.strength.confirmation,'reference-bottling');
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-core-whiskey-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,176);assert.equal(ledger.total,181);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 const single=getIndependentTastingReference(get('jack-daniels-single-barrel-select'));assert.match(single.dateLabel,/24-04154.*3-07.*May 2, 2024.*producer-supplied/);
 assert.match(tastingMatchLines(get('jack-daniels-single-barrel-select'),'graham cracker','Additional palate / texture')[0].line,/graham cracker/);
 assert.deepEqual(tastingMatchLines(get('jack-daniels-single-barrel-select'),'graham cracker','Additional aroma'),[]);
 assert.deepEqual(tastingMatchLines(get('tullamore-dew-original'),'walnut','Additional finish'),[]);
});
test('Tennessee whiskey additional palate graham cracker opens the exact barrel sample, not Old No. 7',async()=>{
 const ui=await mount('?family=Whiskey&category=Tennessee+whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=graham+cracker');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const card=ui.$('#catalogDeck .card-open[data-drink-id="jack-daniels-single-barrel-select"]');assert.ok(card);
  card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/24-04154.*producer-supplied.*not confirmation/is);assert.match(ref.textContent,/Texture.*graham cracker/is);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.breakingbourbon.com/review/jack-daniels-single-barrel-select-2025');
 }finally{ui.close();}
});
