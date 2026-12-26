import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog} from '../js/catalog.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const cases=[
 ['don-julio-blanco','August 9, 2026','Jay Baer','40%',/rubber-like/i,'Texture / palate'],
 ['don-julio-reposado','April 13, 2026','Elizabeth','40%',/cacao/i,'Palate'],
 ['tapatio-reposado','June 17, 2026','Nick Goodnow','40%',/baking spice/i,'Texture / palate'],
 ['clase-azul-tequila-reposado','January 19, 2026','Brad Niccum','40%',/cake-batter/i,'Palate'],
 ['don-julio-70-cristalino','October 18, 2024','Falstaff','35%',/vanilla/i,'Texture / palate'],
];
test('five distinct exact tequila samples preserve subjective source, stage, date and primary strength separately',()=>{
 for(const [id,date,reviewer,abv,palate,stage] of cases){
  const e=entries.find(x=>x.id===id),ref=getIndependentTastingReference(e);
  assert.ok(ref,id);assert.ok(ref.dateLabel.includes(date));assert.ok(ref.dateLabel.includes(abv));
  assert.ok(ref.sourceName.includes(reviewer));assert.equal(ref.checkedAt,'2026-12-25');
  assert.deepEqual(new Set(ref.rows.map(r=>r.stage)),new Set([stage,'Aroma','Finish']));
  assert.match(ref.rows.find(r=>r.stage===stage).line,palate);
  assert.equal(e.strength.abv,40);assert.equal(e.strength.confirmation,'reference-bottling');
  assert.equal(getIndependentTastingReference({...e,name:e.name+' Special Release'}),null);
  assert.equal(getIndependentTastingReference({...e,family:'Wine'}),null);
  assert.doesNotMatch(ref.rows.map(x=>x.line).join(' '),/contains additives|artificial additives|contains rubber|not 100% agave/i);
 }
 const historic=getIndependentTastingReference(entries.find(e=>e.id==='don-julio-70-cristalino'));
 assert.match(historic.dateLabel,/35% historical 700 mL.*not the 40% primary reference/i);
 assert.equal(historic.sampleYear,'2024');
 // Plata gained a separate historical sample; it must not inherit the Reposado review.
 const plata=entries.find(e=>e.id==='clase-azul-tequila-plata'),plataRef=getIndependentTastingReference(plata);
 assert.equal(plataRef.sourceName,'Falstaff');assert.equal(plataRef.sampleYear,'2024');
 assert.match(plataRef.dateLabel,/October 18, 2024.*Plata blanco 40%/);
 assert.equal(plataRef.sourceUrl,'https://www.falstaff.com/nordics/spirits/clase-azul-clase-azul-tequila-plata');
 assert.equal(getIndependentTastingReference({...plata,name:'Clase Azul Tequila Reposado'}),null);
 // Reposado gained its own historical sample in revision710; never inherit the Blanco or Añejo review.
 const reposado=entries.find(e=>e.id==='siete-leguas-reposado');
 const separate=getIndependentTastingReference(reposado);
 assert.equal(separate.sourceUrl,'https://www.diffordsguide.com/beer-wine-spirits/1324/7-siete-leguas-reposado');
 assert.match(separate.dateLabel,/November 19, 2011 historical tasting/);
 assert.equal(getIndependentTastingReference({...reposado,name:'Siete Leguas Blanco'}),null);
});
test('distinct additional finish remains separately searchable and its exact sample opens in the profile',async()=>{
 const state={family:'Spirit',category:'Tequila',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',query:'charred rubber',tastingOnly:true,tastingStage:'Additional finish'};
 assert.deepEqual(filterCatalog(entries,state).map(e=>e.id),['don-julio-blanco']);
 assert.deepEqual(filterCatalog(entries,{...state,tastingStage:'Additional aroma'}),[]);
 const ui=await mount('?family=Spirit&category=Tequila&tasting=1&tastingStage=Additional+finish&q=charred+rubber');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');ui.click('[data-drink-id="don-julio-blanco"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/August 9, 2026.*40%.*charred rubber-like.*not confirmation of the current venue bottle/is);
 }finally{ui.close();}
});
test('historical 35% Don Julio 70 sample notes never replace the primary 40% reference',async()=>{
 const ui=await mount('?drink=don-julio-70-cristalino');
 try{
  assert.match(ui.$('.profile-hero__strength').textContent,/40\.0%/);
  assert.match(ui.$('#profileIndependentTasting').textContent,/October 18, 2024.*35% historical 700 mL.*not the 40% primary reference.*not confirmation of the current venue bottle/is);
 }finally{ui.close();}
});
