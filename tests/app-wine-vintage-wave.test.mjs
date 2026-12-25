import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,until,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const cases=[
 ['far-niente','Far Niente Chardonnay','2024 Napa Valley','September 1, 2026','14.3%','Tom R. Capo',/pineapple.*apricot/i,/acidity/i],
 ['chalk-hill','Chalk Hill Chardonnay','2023 Sonoma Coast','September 1, 2025','14.2%','Tom R. Capo',/green apple/i,/lemon pith/i],
 ['wither-hills','Wither Hills Sauvignon Blanc','2025 Marlborough','May 23','13%','Sammy Wilkinson',/pineapple.*chalk/i,/mineral/i],
 ['josh-cellars','Josh Cellars Cabernet Sauvignon','2022 Lodi','April 1, 2026','14%','Tonya Pitts',/boysenberry/i,/silky tannins/i],
 ['caymus','Caymus Napa Valley Cabernet Sauvignon','2023 Napa Valley','November 9, 2025','ABV not stated','Ken’s Wine Guide',/black cherry.*cedar/i,/fine tannins/i],
];
test('five new reviewed wine vintages keep exact source, vintage, stage and venue-strength separation',()=>{
 for(const [id,name,vintage,date,abv,author,palate,finish] of cases){
  const e=entries.find(x=>x.id===id),r=getIndependentTastingReference(e);
  assert.equal(e.name,name);assert.ok(r,id);assert.equal(r.family,'Wine');assert.equal(r.checkedAt,'2026-12-25');
  for(const s of [vintage,date,abv])assert.ok(r.dateLabel.includes(s),r.dateLabel);
  assert.ok(r.sourceName.includes(author),r.sourceName);
  assert.equal(r.rows.length,3);assert.equal(r.rows.filter(x=>x.stage==='Aroma').length,1);
  assert.match(r.rows.find(x=>['Palate','Texture / palate'].includes(x.stage)).line,palate);
  assert.match(r.rows.find(x=>x.stage==='Finish').line,finish);
  assert.equal(e.strength.confirmation,'vintage-dependent');assert.equal(e.strength.abv,undefined);
  assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl));
  assert.equal(getIndependentTastingReference({...e,name:name+' different cuvée'}),null);
  assert.equal(getIndependentTastingReference({...e,family:'Spirit'}),null);
 }
 assert.match(getIndependentTastingReference(entries.find(x=>x.id==='chalk-hill')).dateLabel,/venue bottling unconfirmed/);
 assert.match(getIndependentTastingReference(entries.find(x=>x.id==='wither-hills')).dateLabel,/review year not stated/);
});
test('Caymus 2023 panel is distinct from the 2022 producer reference; source ABV remains unreported',async()=>{
 const ui=await mount('?drink=caymus');
 try{
  await until(()=>ui.$('#profileIndependentTasting'));
  assert.match(ui.$('#profileIndependentTasting').textContent,/2023 Napa Valley.*ABV not stated/s);
  assert.match(ui.$('#profileIndependentTasting').textContent,/fine tannins.*not confirmation of the current venue bottle/is);
  assert.match(ui.$('.profile-hero__strength').textContent,/vintage|label/i);
  const e=entries.find(e=>e.id==='caymus');assert.ok(e.research.sources.some(s=>s.url.includes('2022-Caymus-Cab-50th')));
 }finally{ui.close();}
});
test('the new Sonoma Coast finish remains stage-specific rather than generalizing to every Chalk Hill cuvée',()=>{
 const base={query:'lemon pith',family:'Wine',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',tastingOnly:true};
 assert.ok(filterCatalog(entries,{...base,tastingStage:'Additional finish'}).some(e=>e.id==='chalk-hill'));
 assert.ok(!filterCatalog(entries,{...base,tastingStage:'Additional aroma'}).some(e=>e.id==='chalk-hill'));
});

test('Caymus full body and medium-plus acidity do not imply medium body in review lookup',()=>{
 const base={family:'Wine',category:'All',scope:'all',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true,tastingStage:'Additional references'};
 assert.ok(filterCatalog(entries,{...base,query:'full body'}).some(e=>e.id==='caymus'));
 assert.ok(!filterCatalog(entries,{...base,query:'medium body'}).some(e=>e.id==='caymus'));
});
