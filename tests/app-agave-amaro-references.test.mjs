import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['del-maguey-chichicapa','Del Maguey Chichicapa','May 29, 2026 · 48% reference sample','96-Proof-06-20-2026.aspx',/weighty/i,/lemon curd/i],
 ['del-maguey-vida','Del Maguey Vida','May 20, 2026 · 42% Clásico sample, venue variant unconfirmed','84-Proof-06-20-2026.aspx',/full/i,/melon rind/i],
 ['casamigos-reposado','Casamigos Reposado','April 29, 2025 · 40% reference sample','06-17-2025.aspx',/medium/i,/cinnamon/i],
 ['casamigos-anejo','Casamigos Añejo','May 22, 2025 · 40% reference sample','06-17-2025.aspx',/medium/i,/popcorn/i],
 ['fernet-branca','Fernet-Branca','July 24, 2025 · 39% reference sample','08-15-2025.aspx',/medium-to-full/i,/buckwheat honey/i],
];
test('five new agave and amaro samples preserve exact identity, variant and producer-versus-review scope',()=>{
 for(const [id,name,date,url,body,finish] of cases){
  const e=data.find(x=>x.id===id);assert.equal(e.family,'Spirit');assert.equal(e.name,name);
  const r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.sourceName,'Beverage Testing Institute');assert.equal(r.checkedAt,'2026-12-25');assert.equal(r.dateLabel,date);assert.ok(r.sourceUrl.endsWith(url));
  assert.match(r.rows.find(x=>x.stage==='Texture / palate').line,body);assert.match(r.rows.find(x=>x.stage==='Finish').line,finish);
  assert.equal(getIndependentTastingReference({...e,name:name+' different expression'}),null);
 }
 const vida=data.find(x=>x.id==='del-maguey-vida');assert.equal(vida.strength.abv,undefined);
 assert.match(vida.research.ambiguityStatus,/variant.*not inspected/i);
 assert.equal(getIndependentTastingReference({...vida,name:'Del Maguey Vida Puebla'}),null);
 assert.match(data.find(x=>x.id==='casamigos-reposado').tasting.finish,/medium to long/i);
 assert.match(data.find(x=>x.id==='fernet-branca').tasting.body,/not separately established/i);
 const pineapple=data.find(x=>x.id==='planteray-stiggins-fancy-pineapple');
 const pineappleRef=getIndependentTastingReference(pineapple);
 assert.equal(pineappleRef.sourceName,'World Rum Awards · 2025 tasting panel','supplement uses a different panel from the BTI source already included in the primary profile');
 assert.match(pineappleRef.sourceUrl,/worldrumawards\.com/);
 assert.equal(pineappleRef.rows.some(row=>row.stage==='Finish'),false);
});
test('the existing conditional Vida profile has a separate exact Clásico sample, searchable by finish',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+finish&q=melon+rind');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.match(ui.$('.card-tasting-match').textContent,/42% Clásico sample, venue variant unconfirmed.*melon rind/is);
  ui.click('[data-drink-id="del-maguey-vida"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/i);
  assert.match(ui.$('#profileService').textContent,/check bottle label/i);
 }finally{ui.close();}
});
