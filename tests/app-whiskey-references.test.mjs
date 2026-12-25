import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['evan-williams-bottled-in-bond-100-proof','Evan Williams Bottled-in-Bond 100 Proof','July 22, 2026','50%','100-Proof-08-02-2026.aspx',/full/i,/chestnut/i],
 ['evan-williams-1783-small-batch','Evan Williams 1783 Small Batch','June 25, 2026','45%','90-Proof-08-02-2026.aspx',/medium/i,/limestone/i],
 ['evan-williams-black-label','Evan Williams Black Label','July 21, 2026','43%','86-Proof-08-02-2026.aspx',/full/i,/pecan/i],
 ['bernheim-original-wheat-whiskey','Bernheim Original Wheat Whiskey','July 22, 2026','45%','90-Proof-08-01-2026.aspx',/full/i,/apricot/i],
 ['pikesville-straight-rye','Pikesville Straight Rye','July 11, 2024','55%','110-Proof-08-01-2024.aspx',/medium/i,/ginger/i],
];
test('five exact whiskey sample references fill body and finish gaps without borrowing other expressions or changing prior spirit guards',()=>{
 for(const [id,name,date,abv,url,body,finish] of cases){
  const entry=entries.find(e=>e.id===id);assert.equal(entry.family,'Whiskey');assert.equal(entry.name,name);
  assert.match(entry.tasting.body,/not (?:separately |established)/i);
  const r=getIndependentTastingReference(entry);assert.ok(r,id);
  assert.equal(r.sourceName,'Beverage Testing Institute');assert.equal(r.dateLabel,date+' · '+abv+' reference sample');assert.equal(r.checkedAt,'2026-12-25');
  assert.equal(r.sampleYear,date.slice(-4));assert.ok(r.sourceUrl.endsWith(url));
  assert.match(r.rows.find(x=>x.stage==='Texture / palate').line,body);
  assert.match(r.rows.find(x=>x.stage==='Finish').line,finish);
  for(const patch of [{family:'Spirit'},{name:name+' Barrel Proof'},{duplicateOf:'old'}])assert.equal(getIndependentTastingReference({...entry,...patch}),null);
 }
 const gin=entries.find(e=>e.id==='beefeater-london-dry-gin');
 assert.ok(getIndependentTastingReference(gin));
 assert.equal(getIndependentTastingReference({...gin,family:'Whiskey'}),null);
});
test('the whiskey reference scope supports exact search and compare without replacing original tasting or strength',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+references&q=limestone');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.match(ui.$('.card-tasting-match').textContent,/June 25, 2026.*limestone/is);
  ui.click('[data-drink-id="evan-williams-1783-small-batch"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/45% reference sample/);
  ui.$('#profileCompare').open=true;
  const field=ui.$('#compareSearch');field.value='Evan Williams Black Label';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="evan-williams-black-label"]');
  assert.match(ui.$('#compareIndependentTasting').textContent,/June 25, 2026.*July 21, 2026/is);
  const body=[...ui.$('#compareOutput').querySelectorAll('.compare-row')].find(row=>row.querySelector('h4')?.textContent==='Body');
  assert.match(body.textContent,/not separately stated/i);
  const strength=[...ui.$('#compareOutput').querySelectorAll('.compare-row')].find(row=>row.querySelector('h4')?.textContent==='Strength reference');
  assert.match(strength.textContent,/venue label has not been inspected/i);
 }finally{ui.close();}
});
