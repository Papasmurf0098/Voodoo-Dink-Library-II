import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const cases=[
 ['amaro-montenegro','June 12, 2006','23%','Palate',/sweet.*bitter.*mandarin/i],
 ['cointreau-lunique','October 18, 2024','40%','Texture / palate',/dense.*orange.*sweet/i],
 ['plymouth-sloe-gin','August 8, 2012','26%','Palate',/dry.*cherry.*raspberry.*pepper/i],
 ['gray-whale-gin','August 1, 2019','43%','Texture / palate',/viscous.*lemon.*saline/i],
 ['st-george-botanivore','April 1, 2012','45%','Palate',/sweet/i],
];
test('five distinct spirit samples retain exact source, stage and date qualifiers',()=>{
 for(const [id,date,strength,stage,leading] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.ok(r.dateLabel.includes(date),id);assert.ok(r.dateLabel.includes(strength),id);assert.deepEqual(r.rows.map(x=>x.stage),[stage,'Aroma','Finish'],id);assert.match(r.rows[0].line,leading,id);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' other variant'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);assert.equal(getIndependentTastingReference({...e,family:'Whiskey'}),null);
  assert.ok(!e.research.flavorCheck.evidenceUrls.includes(r.sourceUrl),id);assert.equal(e.strength.confirmation,'reference-bottling');
 }
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-gin-liqueur-521-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,191);assert.equal(ledger.total,196);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(s=>s.id),cases.map(s=>s[0]));
 for(const {id,...sample} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),sample);
 assert.match(getIndependentTastingReference(get('plymouth-sloe-gin')).dateLabel,/sloe gin liqueur 26%/);
 assert.match(getIndependentTastingReference(get('gray-whale-gin')).dateLabel,/Buying Guide issue.*blind/);
 assert.match(tastingMatchLines(get('amaro-montenegro'),'pekoe','Additional aroma')[0].line,/pekoe/i);
 assert.deepEqual(tastingMatchLines(get('amaro-montenegro'),'pekoe','Additional palate / texture'),[]);
});
test('Additional aroma pekoe opens exact historical Montenegro, not other amari',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+aroma&q=pekoe');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');const card=ui.$('#catalogDeck .card-open[data-drink-id="amaro-montenegro"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const ref=ui.$('#profileIndependentTasting');assert.match(ref.textContent,/June 12, 2006.*23%.*not confirmation/is);assert.match(ref.textContent,/Aroma.*pekoe/i);
  assert.equal(ref.querySelector('a').getAttribute('href'),'https://www.wineenthusiast.com/buying-guide/montenegro-amaro/');
 }finally{ui.close();}
});
