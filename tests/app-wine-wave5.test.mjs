import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const row=(r,stage)=>r.rows.find(x=>x.stage===stage)?.line;
const cases=[
 ['whispering-angel','2025','June 12, 2026','13%','Falstaff',/melon/i,/dry/i,/sal(t|ine)/i],
 ['3-finger-jack','2023','April 1, 2026','15%','Tonya Pitts',/boysenberry/i,/mulberry/i,/dry/i],
 ['mise-en-place','2022','April 1, 2026','13.9%','Elaine Chukan Brown',null,/tannins/i,null],
 ['cave-de-lugny-les-charmes','2024','December 1, 2026','12.5%','Anna-Christina Cabrales',/yellow apple/i,/green fruit/i,/river stone/i],
 ['fleurs-de-prairie','2025','May 1, 2026','12.5%','Matt Kettmann',/guava/i,/bubblegum/i,null],
];
test('five new dated wine references preserve exact vintages and only reviewed stage observations',()=>{
 for(const [id,vintage,date,abv,source,aroma,palate,finish] of cases){
  const e=entries.find(x=>x.id===id),r=getIndependentTastingReference(e);
  assert.ok(r,id);assert.equal(r.sampleYear,vintage);assert.ok(r.dateLabel.includes(date));assert.ok(r.dateLabel.includes(abv));assert.match(r.sourceName,new RegExp(source));
  assert.equal(e.strength.abv,undefined);assert.equal(e.strength.confirmation,'vintage-dependent');
  if(aroma)assert.match(row(r,'Aroma'),aroma);else assert.equal(row(r,'Aroma'),undefined);
  assert.match(row(r,'Palate')||row(r,'Texture / palate'),palate);
  if(finish)assert.match(row(r,'Finish'),finish);else assert.equal(row(r,'Finish'),undefined);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Reserve'}),null);
 }
});
test('Cave de Lugny river-stone finish opens dated 2024 sample without assuming venue vintage',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+finish&q=river+stone');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');ui.click('[data-drink-id="cave-de-lugny-les-charmes"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/2024.*12.5%.*river stone.*not confirmation of the current venue bottle/is);
  assert.match(ui.$('#profileOverview').textContent,/Check bottle vintage/);
 }finally{ui.close();}
});
