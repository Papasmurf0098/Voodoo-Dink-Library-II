import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const row=(r,stage)=>r.rows.find(x=>x.stage===stage)?.line;
const cases=[
 ['fortaleza-blanco','December 13, 2025','Brad Buskirk','blanco',/lime/i,/cinnamon candy/i],
 ['fortaleza-reposado','September 14, 2026','Christine Hansen','reposado',/cooked agave/i,/brown sugar/i],
 ['fortaleza-anejo','November 11, 2026','Lauren Castano','anejo',/leather/i,/allspice/i],
 ['siete-leguas-blanco','December 23, 2025','Jay Baer','blanco',/lemongrass/i,null],
 ['siete-leguas-anejo','June 17, 2026','Mike Barad','anejo',/grapefruit/i,/quickly/i],
];
test('five separately scoped craft tequila reviews preserve actual aroma, palate and only stated finish',()=>{
 for(const [id,date,reviewer,slug,aroma,finish] of cases){
  const e=entries.find(x=>x.id===id),r=getIndependentTastingReference(e);
  assert.ok(r,id);assert.match(r.sourceName,new RegExp(reviewer));assert.ok(r.sourceUrl.endsWith(slug+'-tequila-review'));assert.ok(r.dateLabel.includes(date));assert.ok(r.dateLabel.includes('40%'));assert.equal(r.checkedAt,'2026-12-25');
  assert.match(row(r,'Aroma'),aroma);assert.ok(row(r,'Palate')||row(r,'Texture / palate'));
  if(finish)assert.match(row(r,'Finish'),finish);else assert.equal(row(r,'Finish'),undefined);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Still Strength'}),null);
 }
 const a=getIndependentTastingReference(entries.find(x=>x.id==='fortaleza-anejo'));
 assert.match(a.dateLabel,/Lote 59-A/);assert.match(a.dateLabel,/producer visit/i);
 assert.match(getIndependentTastingReference(entries.find(x=>x.id==='fortaleza-reposado')).dateLabel,/not Winter Blend/);
 // Reposado gained its own historical sample in revision710; never inherit the Blanco or Añejo review.
 const reposado=entries.find(x=>x.id==='siete-leguas-reposado');
 const separate=getIndependentTastingReference(reposado);
 assert.equal(separate.sourceUrl,'https://www.diffordsguide.com/beer-wine-spirits/1324/7-siete-leguas-reposado');
 assert.match(separate.dateLabel,/November 19, 2011 historical tasting/);
 assert.equal(getIndependentTastingReference({...reposado,name:'Siete Leguas Blanco'}),null);
});
test('Fortaleza lot-specific allspice finish opens its own independent reference',async()=>{
 const ui=await mount('?family=Spirit&category=Tequila&tasting=1&tastingStage=Additional+finish&q=allspice');
 try{
  const card=ui.$('[data-drink-id="fortaleza-anejo"]');assert.ok(card);ui.click('[data-drink-id="fortaleza-anejo"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/Lote 59-A.*allspice.*not confirmation of the current venue bottle/is);
 }finally{ui.close();}
});
