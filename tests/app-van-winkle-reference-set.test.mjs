import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const link='https://breakingbourbon.com/article/tasting-pappy-does-it-live-up-to-the-hype';
const cases=[
 ['old-rip-van-winkle-10-year','2018 release',/sealed/i,'Palate',/nutmeg/i],
 ['van-winkle-special-reserve-12-year-lot-b','2013 release',/open.*under one.third/i,'Palate',/apricot/i],
 ['van-winkle-family-reserve-rye-13-year','2014 release',/open.*over two.thirds/i,'Palate',/black pepper/],
 ['pappy-van-winkle-family-reserve-15-year','2014 release',/open.*over two.thirds/i,'Texture / palate',/oily/],
 ['pappy-van-winkle-family-reserve-20-year','2016 release',/open.*over half/i,'Texture / palate',/buttery/],
 ['pappy-van-winkle-family-reserve-23-year','2016 release',/open.*half full/i,'Palate',/candy corn/i],
];
test('six historical Van Winkle expressions retain their individual release and bottle state and exact observation stages',()=>{
 for(const [id,year,state,stage,term] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.equal(r.family,'Whiskey');assert.equal(r.sampleYear,null);assert.equal(r.sourceUrl,link);assert.equal(r.sourceName,'Eric Hasman / Breaking Bourbon');assert.match(r.dateLabel,/November 22, 2018 published/);assert.ok(r.dateLabel.includes(year));assert.match(r.dateLabel,state);assert.deepEqual(r.rows.map(x=>x.stage),[stage,'Aroma','Finish']);assert.match(r.rows[0].line,term);assert.ok(!e.research.sources.some(s=>s.url===link));assert.equal(getIndependentTastingReference({...e,name:e.name+' variant'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'different'}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-van-winkle-691-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.baselineTotal,201);assert.equal(ledger.total,207);assert.equal(ledger.added,6);
 assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(x=>x[0]));for(const {id,...r} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),r,id);
 assert.match(tastingMatchLines(get('pappy-van-winkle-family-reserve-23-year'),'walnut','Additional finish')[0].line,/walnut/);
 assert.deepEqual(tastingMatchLines(get('pappy-van-winkle-family-reserve-23-year'),'walnut','Additional palate / texture'),[]);
});
test('historical 20 and 23-year comparison shows independent references with distinct bottle conditions instead of replacing primary tasting',async()=>{
 const ui=await mount('?drink=pappy-van-winkle-family-reserve-20-year&compare=pappy-van-winkle-family-reserve-23-year');try{
  await until(()=>ui.$('#compareIndependentTasting'));
  const card=ui.$('#compareIndependentTasting');assert.match(card.textContent,/2016 release.*over half.*2016 release.*half full/s);assert.match(card.textContent,/buttery/i);assert.match(card.textContent,/candy corn/i);assert.equal([...card.querySelectorAll('a')].filter(a=>a.getAttribute('href')===link).length,2);assert.match(card.textContent,/not confirmation|venue bottle/i);
  assert.ok(ui.$('#compareOutput .compare-row'));assert.equal(ui.$('#compareOutput .compare-row h4').textContent,'Palate');
 }finally{ui.close();}
});
