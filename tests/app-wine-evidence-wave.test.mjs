import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines,filterCatalog} from '../js/catalog.js';
import {mount,until,root} from './app-fixture.mjs';
import {expectedReferenceIds} from './reference-expectations.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['opera-prima','Opera Prima Brut Sparkling Wine',/2026.*non-vintage.*ABV.*not stated/i,null,['Texture / palate','Aroma','Finish']],
 ['silver-oak','Silver Oak Alexander Valley Cabernet Sauvignon',/2022 Alexander Valley.*mid-2026.*ABV.*not stated/i,'2026',['Texture / palate','Aroma','Finish']],
 ['mannequin','Orin Swift Mannequin Chardonnay',/2023 California.*September 23, 2025.*ABV.*not stated/i,null,['Texture / palate']],
 ['beeker','The Seeker Pinot Noir',/2020 Vin de France.*November 1, 2022.*12.5%.*sample date not stated/i,null,['Texture / palate','Aroma']],
 ['barone-fini','Barone Fini Pinot Grigio',/Valdadige.*August 28, 2025.*12.5%.*vintage.*not stated.*venue.*unconfirmed/i,null,['Palate']],
];
test('five exact wine reference samples preserve vintage, named subregion, date and field boundaries',()=>{
 for(const [id,name,label,year,stages] of cases){
  const e=get(id);assert.equal(e.name,name);
  const r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.family,'Wine');
  assert.match(r.dateLabel,label);assert.equal(r.sampleYear,year);assert.equal(r.checkedAt,'2026-12-25');
  assert.deepEqual(r.rows.map(x=>x.stage),stages);
  assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl));
  assert.equal(getIndependentTastingReference({...e,name:name+' different appellation'}),null);
  assert.equal(e.strength.abv,undefined);
 }
 assert.match(get('barone-fini').research.flavorCheck.status,/identity-unresolved/);
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-wine-2026-12-25-final-five.json',root),'utf8'));
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.deepEqual(ledger.samples.map(x=>x.id),cases.map(x=>x[0]));
});
test('stage lookup respects explicitly stated aromas, palate and finish, with missing fields genuinely unavailable',()=>{
 const opera=get('opera-prima'),silver=get('silver-oak'),mannequin=get('mannequin'),seeker=get('beeker'),barone=get('barone-fini');
 assert.ok(tastingMatchLines(opera,'jasmine','Additional aroma').length);
 assert.deepEqual(tastingMatchLines(opera,'jasmine','Additional finish'),[]);
 assert.ok(tastingMatchLines(opera,'dry','Additional finish').length);
 assert.ok(tastingMatchLines(silver,'bay leaf','Additional finish').length);
 assert.deepEqual(tastingMatchLines(silver,'bay leaf','Additional aroma'),[]);
 assert.ok(tastingMatchLines(mannequin,'brioche','Additional palate / texture').length);
 assert.deepEqual(tastingMatchLines(mannequin,'','Additional aroma'),[]);
 assert.deepEqual(tastingMatchLines(mannequin,'','Additional finish'),[]);
 assert.ok(tastingMatchLines(seeker,'blueberry','Additional aroma').length);
 assert.deepEqual(tastingMatchLines(seeker,'blueberry','Additional palate / texture'),[]);
 assert.deepEqual(tastingMatchLines(seeker,'','Additional finish'),[]);
 assert.ok(tastingMatchLines(barone,'Asian pear','Additional palate / texture').length);
 assert.deepEqual(tastingMatchLines(barone,'','Additional finish'),[]);
 const scope={family:'Wine',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true};
 assert.deepEqual(filterCatalog(entries,{...scope,tastingStage:'Additional references'}).map(e=>e.id).sort(),expectedReferenceIds('Additional references','Wine'));
});
test('a separate Valdadige wine tasting card opens its precisely scoped reference without resolving current venue identity',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=Asian+pear');
 try{
  assert.ok(ui.$('#catalogDeck [data-drink-id="barone-fini"]'));
  ui.click('#catalogDeck [data-drink-id="barone-fini"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');
  assert.match(ref.textContent,/Valdadige.*August 28, 2025.*12.5%.*venue.*unconfirmed/is);
  assert.match(ref.textContent,/not confirmation of the current venue bottle/i);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.inquirer.com/food/barone-fini-pinot-grigio-review-20250828.html');
 }finally{ui.close();}
});
