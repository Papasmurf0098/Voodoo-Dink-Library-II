import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))), byId=id=>entries.find(x=>x.id===id);
const cases=[
 ['laurent-perrier-brut-champagne','Laurent-Perrier La Cuvee Brut Champagne NV',null,/October 4, 2024.*Brut NV.*12%/,/subtle acidity/,['Palate','Aroma','Finish']],
 ['laurent-perrier-rose-brut','Laurent-Perrier Cuvee Rose Brut Champagne NV',null,/June 12, 2026.*Rosé Brut NV.*12% listed/,/Silky.*red-berry/,['Texture / palate','Aroma','Finish']],
 ['taittinger','Taittinger Brut Reserve Champagne NV',null,/September 30, 2022.*Réserve NV.*12.5%/,/Medium body/,['Texture / palate','Aroma','Finish']],
 ['santa-margherita','Santa Margherita Pinot Grigio','2024',/June 2026.*2024 Valdadige.*1.5 L listing.*12.5%/,/medium body.*white pepper/,['Texture / palate']],
 ['martin-ray','Martin Ray Cabernet Sauvignon','2023',/September 1, 2026 issue.*2023 Napa Valley.*14.5%/,/Ample flavor.*tannins/,['Palate','Aroma','Finish']],
];
test('five exact wine samples retain NV, vintage, source and available stage distinctions without assigning venue strength',()=>{
 for(const [id,name,year,date,palate,stages] of cases){
  const e=byId(id),r=getIndependentTastingReference(e);
  assert.equal(e.name,name);assert.ok(r,id);assert.equal(r.sampleYear,year);assert.match(r.dateLabel,date);
  assert.equal(r.checkedAt,'2026-12-25');assert.match(r.rows[0].line,palate);assert.deepEqual(r.rows.map(x=>x.stage),stages);
  assert.equal(e.strength.confirmation,'vintage-dependent');assert.equal(e.strength.abv??null,null);
  assert.equal(getIndependentTastingReference({...e,name:name+' Reserve'}),null);
  assert.equal(e.research.sources.some(s=>s.url===r.sourceUrl),false);
 }
});
test('new wine sample fields are searchable only in documented stages without invented aroma or finish',()=>{
 const s={family:'Wine',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',query:'lime blossom',tastingOnly:true,tastingStage:'Additional aroma'};
 assert.deepEqual(filterCatalog(entries,s).map(e=>e.id),['taittinger']);
 assert.deepEqual(filterCatalog(entries,{...s,tastingStage:'Additional palate / texture'}),[]);
 assert.deepEqual(filterCatalog(entries,{...s,query:'gunmetal'}).map(e=>e.id),['martin-ray']);
 assert.deepEqual(filterCatalog(entries,{...s,query:'white pepper',tastingStage:'Additional palate / texture'}).map(e=>e.id),['santa-margherita']);
 assert.equal(filterCatalog(entries,{...s,query:'white pepper',tastingStage:'Additional aroma'}).some(e=>e.id==='santa-margherita'),false);
});
test('2023 Napa Valley Martin Ray independent issue stays distinct from current venue vintage and label',async()=>{
 const ui=await mount('?drink=martin-ray');
 try{
  assert.match(ui.$('#profileIndependentTasting').textContent,/September 1, 2026 issue.*2023 Napa Valley.*14.5%/s);
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  assert.match(ui.$('#profileService').textContent,/Check bottle vintage \/ label/i);
 }finally{ui.close();}
});
