import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,tastingMatchLines,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {mount,until,root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['la-fin-du-monde','La Fin du Monde',/August 31, 2019.*February 19, 2025.*9%.*sample date not stated/i,['Texture / palate','Aroma','Finish']],
 ['victory-golden-monkey','Victory Golden Monkey',/2015.*August 16, 2020.*9.5%.*sample date not stated/i,['Texture / palate','Aroma','Finish']],
 ['funky-buddha-hop-gun','Funky Buddha Hop Gun',/2016.*August 16, 2020.*7%.*sample date not stated/i,['Texture / palate','Aroma']],
 ['funky-buddha-floridian','Funky Buddha Floridian',/August 7, 2016.*5.2%.*sample date not stated/i,['Texture / palate','Aroma']],
 ['abita-andygator','Abita AndyGator',/March 19, 2015.*February 20, 2025.*8%.*sample date not stated/i,['Palate','Aroma','Finish']],
];
test('five independently reviewed historical beer samples identify exact expressions and dates without assigning a sample vintage',()=>{
 for(const [id,name,scope,stages] of cases){
  const e=get(id);assert.equal(e.name,name);
  const r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.family,'Beer');
  assert.equal(r.sampleYear,null);assert.match(r.dateLabel,scope);
  assert.equal(r.checkedAt,'2026-12-25');assert.deepEqual(r.rows.map(row=>row.stage),stages);
  assert.ok(!e.research.sources.some(s=>s.url===r.sourceUrl));
  assert.equal(getIndependentTastingReference({...e,name:name+' other variant'}),null);
  assert.equal(getIndependentTastingReference({...e,duplicateOf:'unrelated'}),null);
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-beer-2026-12-25.json',root),'utf8'));
 assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(c=>c[0]));
 for(const {id,...ref} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),ref);
 assert.equal(get('victory-golden-monkey').strength.abv,9.5);
 assert.match(get('victory-golden-monkey').strength.note,/menu lists 9.0%/);
});
test('explicit stage notes distinguish thin vs full texture, aroma vs finish, and missing original finishes',()=>{
 const hop=get('funky-buddha-hop-gun'),floridian=get('funky-buddha-floridian'),la=get('la-fin-du-monde'),gold=get('victory-golden-monkey');
 assert.ok(tastingMatchLines(hop,'thin','Additional palate / texture').length);
 assert.deepEqual(tastingMatchLines(hop,'','Additional finish'),[]);
 assert.ok(tastingMatchLines(hop,'plum','Additional aroma').length);
 assert.deepEqual(tastingMatchLines(hop,'plum','Additional palate / texture'),[]);
 assert.ok(tastingMatchLines(floridian,'banana','Additional palate / texture').length);
 assert.deepEqual(tastingMatchLines(floridian,'banana','Additional aroma'),[]);
 assert.deepEqual(tastingMatchLines(floridian,'','Additional finish'),[]);
 assert.ok(tastingMatchLines(la,'full body','Additional palate / texture').length);
 assert.ok(tastingMatchLines(la,'dry','Additional finish').length);
 assert.ok(tastingMatchLines(gold,'bitterness','Additional finish').length);
 assert.deepEqual(tastingMatchLines(gold,'dry','Additional finish'),[]);
 const scope={family:'Beer',category:'All',scope:'all',query:'',favorites:new Set(),recent:[],confidence:'All',dish:'',flavor:'',menu:'',tastingOnly:true};
 for(const [stage,count] of [['Additional references',10],['Additional aroma',7],['Additional palate / texture',10],['Additional finish',5]])assert.equal(filterCatalog(entries,{...scope,tastingStage:stage}).length,count,stage);
});
test('beer-specific finish lookup opens the exact judge source without conflating historical reference and current venue bottle',async()=>{
 const ui=await mount('?family=Beer&tasting=1&tastingStage=Additional+finish&q=pepper');
 try{
  assert.ok(ui.$('#catalogDeck [data-drink-id="la-fin-du-monde"]'));
  ui.click('#catalogDeck [data-drink-id="la-fin-du-monde"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const section=ui.$('#profileIndependentTasting');
  assert.match(section.textContent,/August 31, 2019.*February 19, 2025.*not confirmation/is);
  assert.match(section.textContent,/finish first.*pepper/is);
  assert.equal(section.querySelector('a').getAttribute('href'),'https://beerconnoisseur.com/beer/la-fin-du-monde/');
 }finally{ui.close();}
});
