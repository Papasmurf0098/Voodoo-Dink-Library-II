import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[
 ['jim-beam-black','Jim Beam Black','July 21, 2025 · 45% seven-year sample','90-Proof-08-02-2025.aspx',/medium-to-full/i,/cinnamon/],
 ['jameson-black-barrel','Jameson Black Barrel','May 29, 2026 · 40% reference sample','700-ml-07-02-2026.aspx',/full/i,/banana pudding/],
 ['yellow-spot-12-year','Yellow Spot 12 Year','June 17, 2026 · 46% reference sample','92-Proof-700-ml-07-02-2026.aspx',/medium-to-full/i,/saffron/],
 ['the-glenlivet-12-year','The Glenlivet 12 Year','May 29, 2025 · 40% Distillers’ sample','Scotland-07-03-2025.aspx',/medium-to-full/i,/rooibos/],
 ['the-glenlivet-18-year','The Glenlivet 18 Year','May 29, 2025 · 43% Distillers’ sample','86-Proof-07-03-2025.aspx',/medium-to-full/i,/cantaloupe/],
];
test('five standard reviewed samples add sourced body or finish without assigning them to another age or edition',()=>{
 for(const [id,name,date,url,body,finish] of cases){
  const e=data.find(e=>e.id===id);assert.ok(e);assert.equal(e.name,name);
  assert.match(id==='jim-beam-black'?e.tasting.finish:e.tasting.body,/not (?:separately |established)/i);
  const r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.dateLabel,date);assert.equal(r.checkedAt,'2026-12-25');assert.equal(r.sourceName,'Beverage Testing Institute');
  assert.ok(r.sourceUrl.endsWith(url));assert.match(r.rows.find(x=>x.stage==='Texture / palate').line,body);assert.match(r.rows.find(x=>x.stage==='Finish').line,finish);
  assert.equal(getIndependentTastingReference({...e,name:name+' Cask Strength'}),null);
 }
 // Round 767 added its own Cognac-finished blind review, not either
 // of the earlier age-stated BTI panel samples. Preserve that exclusion.
 const cognac=data.find(x=>x.id==='the-glenlivet-14-year-cognac-cask-selection'),cognacRef=getIndependentTastingReference(cognac);
 assert.equal(cognacRef.sourceName,'Kara Newman / Wine Enthusiast Buying Guide');
 assert.equal(cognacRef.sourceUrl,'https://www.wineenthusiast.com/buying-guide/the-glenlivet-14-years-old/');
 assert.match(cognacRef.dateLabel,/December 31, 2023.*Cognac.*14-year.*40%.*water-diluted/);
 assert.deepEqual(cognacRef.rows.map(r=>r.stage),['Palate','Aroma','Finish']);
 assert.match(cognacRef.rows.find(r=>r.stage==='Finish').line,/With water/);
 assert.equal(getIndependentTastingReference({...cognac,name:'The Glenlivet 14 Year Cask Strength'}),null);
 // Round 510 added a separate age-stated rye review. It must not inherit
 // any earlier world-whisky panel observation or support another rye edition.
 const knob=data.find(x=>x.id==='knob-creek-rye'),rye=getIndependentTastingReference(knob);
 assert.equal(rye.sourceName,'Scott Bernard Nelson / The Whiskey Wash');
 assert.equal(rye.sourceUrl,'https://thewhiskeywash.com/american-whiskey/whiskey-review-knob-creek-7-year-rye/');
 assert.match(rye.dateLabel,/specifically 7 Year Rye 50%/);
 assert.equal(getIndependentTastingReference({...knob,name:'Knob Creek Rye NAS'}),null);
 assert.equal(getIndependentTastingReference({...knob,name:'Knob Creek Single Barrel Rye'}),null);
 const stout=getIndependentTastingReference(data.find(x=>x.id==='jameson-caskmates-stout-edition'));assert.match(stout.dateLabel,/Stout Edition, 40% reference sample, not IPA Edition/);
});
test('the Glenlivet reference stages are searchable and comparable without blending age or sample proof',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+finish&q=rooibos');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.match(ui.$('.card-tasting-match').textContent,/40% Distillers’ sample.*rooibos/is);
  ui.click('[data-drink-id="the-glenlivet-12-year"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/not confirmation of the current venue bottle/);
  ui.$('#profileCompare').open=true;const q=ui.$('#compareSearch');q.value='The Glenlivet 18 Year';q.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="the-glenlivet-18-year"]');
  const rows=[...ui.$('#compareIndependentTasting').querySelectorAll('article')];
  assert.equal(rows[0].querySelector('p>strong').textContent,'Finish:');
  assert.equal(rows[1].querySelector('p>strong').textContent,'Finish:');
  assert.match(rows[0].textContent,/40% Distillers’ sample.*rooibos/is);assert.match(rows[1].textContent,/43% Distillers’ sample.*cantaloupe/is);
 }finally{ui.close();}
});
