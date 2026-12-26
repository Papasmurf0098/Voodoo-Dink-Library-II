import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const row=(r,stage)=>r.rows.find(x=>x.stage===stage)?.line;
const cases=[
 ['chivas-regal-12-year','June 18, 2026','40%','Beverage Testing Institute',/soda bread/i,'Texture / palate',/medium body/i,/cappuccino/i],
 ['redbreast-15-year','June 23, 2026','46%','Beverage Testing Institute',/buckwheat/i,'Texture / palate',/medium body/i,/cocoa.*mint/i],
 ['jameson-caskmates-ipa-edition','May 29, 2026','40%','Beverage Testing Institute',/ginger/i,'Texture / palate',/medium-to-full body/i,/mango/i],
 ['monkey-shoulder','2025','40%','International Wine & Spirit Competition',/pineapple/i,'Palate',/fruit/i,/creamy.*malt/i],
 ['lagavulin-16-year','2026','43%','International Wine & Spirit Competition',/black tea/i,'Palate',/bacon/i,/brown sugar/i],
];
test('five additional separate international whisky references preserve exact observed stages and sample identities',()=>{
 for(const [id,date,strength,source,aroma,stage,palate,finish] of cases){
  const e=entries.find(x=>x.id===id),r=getIndependentTastingReference(e);
  assert.ok(r,id);assert.equal(r.sourceName,source);assert.equal(r.checkedAt,'2026-12-25');
  assert.ok(r.dateLabel.includes(date));assert.ok(r.dateLabel.includes(strength));assert.match(row(r,'Aroma'),aroma);assert.match(row(r,stage),palate);assert.match(row(r,'Finish'),finish);
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Limited Edition'}),null);
 }
 const ipa=getIndependentTastingReference(entries.find(x=>x.id==='jameson-caskmates-ipa-edition'));
 const stout=getIndependentTastingReference(entries.find(x=>x.id==='jameson-caskmates-stout-edition'));
 assert.notEqual(ipa.sourceUrl,stout.sourceUrl);assert.match(ipa.dateLabel,/not Stout/);assert.match(stout.dateLabel,/not IPA/);
 // A later separately researched exact 43% core release now has a reference.
 // Retain strict expression isolation rather than treating every Islay note as interchangeable.
 const laphroaig=entries.find(x=>x.id==='laphroaig-10-year'),laphroaigRef=getIndependentTastingReference(laphroaig);
 assert.equal(laphroaigRef.sourceName,'The Whiskey Reviewer · Richard Thomas');
 assert.equal(laphroaigRef.sourceUrl,'https://whiskeyreviewer.com/2026/02/laphroaig-10-year-old-scotch-review-020526/');
 assert.match(laphroaigRef.dateLabel,/February 2026.*original 10 Year.*43%/);
 assert.equal(getIndependentTastingReference({...laphroaig,name:laphroaig.name+' Cask Strength'}),null);
 assert.equal(getIndependentTastingReference({...laphroaig,name:laphroaig.name+' Sherry Oak Finish'}),null);
 assert.notEqual(laphroaigRef.sourceUrl,getIndependentTastingReference(entries.find(x=>x.id==='lagavulin-16-year')).sourceUrl);
});
test('selected Lagavulin aroma opens exact separate review without substituting primary evidence',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+aroma&q=toasted+oats');
 try {
  assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.match(ui.$('.card-tasting-match').textContent,/2026.*43%.*toasted oats/is);
  ui.click('[data-drink-id="lagavulin-16-year"]');await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/2026.*43%.*not confirmation of the current venue bottle/is);
 }finally{ui.close();}
});
