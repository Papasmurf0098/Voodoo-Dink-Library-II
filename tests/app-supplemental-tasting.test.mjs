import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount} from './app-fixture.mjs';

const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['appleton-estate-12-year-old-rare-casks','Appleton Estate 12 Year Old Rare Casks','Beverage Testing Institute','2024',/January 19, 2024.*43%/,/medium-to-full/,/chicory/],
 ['st-george-terroir-gin','St. George Terroir Gin','Drinkhacker',null,/October 5, 2022.*45%.*sample date not stated/,/bay leaf/,/cardamom/],
 ['teremana-blanco','Teremana Blanco','Drinkhacker',null,/July 30, 2026.*40%.*sample date not stated/,/pepper/,/citrus/i],
 ['teremana-reposado','Teremana Reposado','Drinkhacker',null,/July 30, 2026.*40%.*sample date not stated/,/caramel/,/pepper/],
 ['espolon-blanco','Espolòn Blanco','Beverage Testing Institute','2024',/April 18, 2024.*40%/,/light-to-medium/,/turmeric/],
];
test('exact supplemental references distinguish tasting date, publication date and separately scoped strengths',()=>{
 for(const [id,name,source,year,label,palate,finish] of cases){
  const entry=catalog.find(e=>e.id===id);assert.equal(entry.name,name);
  const ref=getIndependentTastingReference(entry);assert.ok(ref,id);
  assert.equal(ref.sourceName,source);assert.equal(ref.sampleYear,year);assert.match(ref.dateLabel,label);
  assert.equal(ref.checkedAt,'2026-12-25');
  assert.match(ref.rows.find(r=>r.stage==='Palate'||r.stage==='Texture / palate').line,palate);
  assert.match(ref.rows.find(r=>r.stage==='Finish').line,finish);
  assert.equal(getIndependentTastingReference({...entry,name:name+' special edition'}),null);
  assert.equal(getIndependentTastingReference({...entry,duplicateOf:'old'}),null);
 }
 assert.match(getIndependentTastingReference(catalog.find(e=>e.id===cases[0][0])).sourceUrl,/Rare-Casks-12-Year-Old-Rum/);
 assert.equal(getIndependentTastingReference({...catalog.find(e=>e.id===cases[0][0]),name:'Appleton Estate 12 Year Old Rare Blend'}),null);
 const donJulio=catalog.find(e=>e.id==='don-julio-1942');
 assert.match(getIndependentTastingReference(donJulio).dateLabel,/Fall 2025.*sample date and proof not stated/);
 assert.equal(getIndependentTastingReference({...donJulio,name:'Don Julio 1942 special edition'}),null);
});
test('supplemental exact Teremana references keep primary notes and two comparison samples distinct',async()=>{
 const ui=await mount('?drink=teremana-blanco');
 try{
  const note=ui.$('#profileIndependentTasting');
  assert.ok(note);assert.match(note.textContent,/sample date not stated/);assert.match(note.textContent,/not confirmation of the current venue bottle/);
  assert.match(note.textContent,/lemon oil/);assert.match(ui.$('#profileService .service-taste').textContent,/bright citrus/i);
  assert.ok(ui.$('#profileService [data-profile-section="profileIndependentTasting"]'));
  ui.$('#profileCompare').open=true;
  const input=ui.$('#compareSearch');input.value='Teremana Reposado';
  input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.click('[data-compare-id="teremana-reposado"]');
  const articles=ui.$('#compareIndependentTasting').querySelectorAll('article');
  assert.equal(articles.length,2);assert.match(articles[0].textContent,/lemon oil/i);assert.match(articles[1].textContent,/caramel/i);
  assert.match([...ui.$('#compareOutput').querySelectorAll('.compare-row')].find(r=>r.querySelector('h4')?.textContent==='Body').textContent,/Not separately established/);
 }finally{ui.close();}
});
