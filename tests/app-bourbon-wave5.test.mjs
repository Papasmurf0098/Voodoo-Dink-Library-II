import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const row=(r,stage)=>r.rows.find(x=>x.stage===stage)?.line;
const cases=[
 ['eagle-rare-10-year','2026','45%','International Wine & Spirit Competition',/chocolate/i,'Palate',/salted caramel/i,/astringen/i],
 ['wl-weller-antique-107','2025','53.5%','International Wine & Spirit Competition',/pine/i,'Palate',/menthol/i,/clove/i],
 ['heaven-hill-bottled-in-bond-7-year','July 16, 2025','50%','Beverage Testing Institute',/buttered corn/i,'Texture / palate',/full body/i,/cinnamon/i],
 ['larceny-small-batch','July 24, 2025','46%','Beverage Testing Institute',/apricot/i,'Texture / palate',/medium-to-full body/i,/cola/i],
 ['makers-mark-46','July 28, 2026','47%','Beverage Testing Institute',/wildflower/i,'Texture / palate',/medium-to-full body/i,/ice wine/i],
];
test('five exact bourbon reference expressions have reviewed palate, aroma and finish with sample strength only',()=>{
 for(const [id,date,abv,source,aroma,stage,palate,finish] of cases){
  const e=entries.find(x=>x.id===id),r=getIndependentTastingReference(e);
  assert.ok(r,id);assert.equal(r.sourceName,source);assert.ok(r.dateLabel.includes(date));assert.ok(r.dateLabel.includes(abv));assert.match(row(r,'Aroma'),aroma);assert.match(row(r,stage),palate);assert.match(row(r,'Finish'),finish);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Barrel Strength'}),null);
  assert.match(e.strength.note,/venue label has not been inspected/i);
 }
 // Round 515 adds a separate 90-proof Special Reserve source. The
 // earlier Antique 107 assessment must never appear as Special Reserve.
 const reserve=entries.find(x=>x.id==='wl-weller-special-reserve'),own=getIndependentTastingReference(reserve);
 assert.equal(own.sourceName,'Nick Beiter / Breaking Bourbon');
 assert.equal(own.sourceUrl,'https://www.breakingbourbon.com/review/weller-special-reserve-2020');
 assert.match(own.dateLabel,/Special Reserve 45%/);
 assert.notEqual(own.sourceUrl,getIndependentTastingReference(entries.find(x=>x.id==='wl-weller-antique-107')).sourceUrl);
 assert.equal(getIndependentTastingReference({...reserve,name:'W.L. Weller Antique 107'}),null);
});
test('Maker’s 46 ice-wine finish leads to exact 94 proof French-oaked sample, not Maker’s Mark standard',async()=>{
 const ui=await mount('?family=Whiskey&category=Bourbon&tasting=1&tastingStage=Additional+finish&q=ice+wine');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');ui.click('[data-drink-id="makers-mark-46"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/July 28, 2026.*47%.*ice wine.*not confirmation of the current venue bottle/is);
 }finally{ui.close();}
});
