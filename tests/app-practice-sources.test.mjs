import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { root, pause, until, mount } from './app-fixture.mjs';
import { normalizeCatalog } from '../js/catalog.js';
import { getTermStudyCards } from '../js/build-sheets.js';
import {getIndependentTastingReference} from '../js/provenance.js';

const sourceAction='[data-action="study-open-training-line"]';
function revealDirtyDump(ui,skipStart=false){
  if(!skipStart)ui.click('[data-action="study-start-terms"]');
  assert.equal(ui.$(sourceAction),null);
  if(!/Dirty dump/i.test(ui.$('#studyQuestion').textContent))ui.click('[data-action="study-next"]');
  assert.match(ui.$('#studyQuestion').textContent,/Dirty dump/i);
  ui.click('[data-action="study-reveal"]');
}
test('revealed technique practice opens the exact original field line and returns to the same source button',async()=>{
  const ui=await mount('?q=DePeache+Mode');
  try{
    const originalRoute=ui.win.location.search,storage=JSON.stringify(ui.win.localStorage);
    revealDirtyDump(ui);
    const checkpoint=ui.win.sessionStorage.getItem('voodoo:study-session:v1');
    const progress=ui.$('#studyProgress').textContent,question=ui.$('#studyQuestion').textContent;
    assert.equal(ui.win.document.querySelectorAll(sourceAction).length,2);
    for(const [field,line] of [['ice','Dirty Dump'],['build','Wet Shake (1”x1”), Dirty Dump']]){
      const trigger=ui.$(sourceAction+'[data-study-training-field="'+field+'"]');
      assert.ok(trigger);assert.equal(trigger.dataset.studyTrainingLine,line);
      trigger.focus();trigger.click();
      await until(()=>ui.win.document.activeElement.matches('li[data-training-technique-line]'));
      assert.equal(ui.$('#profileTitle').textContent,'DePeache Mode');
      const active=ui.win.document.activeElement;
      assert.equal(active.textContent,line);
      assert.equal(active.closest('[data-training-field]').dataset.trainingField,field);
      assert.equal(ui.$('#profileTraining').open,true);
      assert.match(ui.$('.profile-back').textContent,/Back to practice/i);
      assert.equal(JSON.stringify(ui.win.localStorage),storage);
      ui.click('.profile-back');
      await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(sourceAction));
      assert.equal(ui.win.document.activeElement.dataset.studyTrainingField,field);
      assert.equal(ui.win.document.activeElement.dataset.studyTrainingLine,line);
      assert.equal(ui.win.location.search,originalRoute);
      assert.equal(ui.$('#studyProgress').textContent,progress);
      assert.equal(ui.$('#studyQuestion').textContent,question);
      assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),checkpoint);
    }
  }finally{ui.close();}
});

test('technique study rejects modified source targets and a stale source action after a pending search',async()=>{
  const ui=await mount('?q=DePeache+Mode');
  try{
    revealDirtyDump(ui);
    const source=ui.$(sourceAction+'[data-study-training-field="ice"]');
    assert.ok(source);
    for(const [key,value] of [['recipeId','pimp-chalice'],['studyTrainingField','presentation'],['studyTrainingLine','Not a recorded line']]){
      const original=source.dataset[key];source.dataset[key]=value;source.click();
      assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
      source.dataset[key]=original;
    }
    const input=ui.$('#searchInput');input.value='Campari';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    source.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    assert.equal(ui.$('#studyPanel').hidden,true);
  }finally{ui.close();}
});

test('losing a Saved technique practice selection during source inspection returns safely to results',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?scope=favorites',{storage:{[key]:['depeache-mode']}});
  try{
    revealDirtyDump(ui);
    ui.click(sourceAction+'[data-study-training-field="ice"]');
    await until(()=>ui.$('#profileTraining').open);
    ui.win.localStorage.setItem(key,'[]');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#studyPanel').hidden,true);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$('#resultCount'));
    assert.match(ui.$('.empty-state h2').textContent,/Nothing saved yet/);
    assert.equal(ui.win.localStorage.getItem('nightcap:v2:recent'),null);
  }finally{ui.close();}
});
const ingredientStudyAction='[data-action="study-open-ingredient-note"]';
test('named product practice opens exact menu-only or training-backed product note and returns to unchanged card',async()=>{
  for(const fixture of [
    {query:'?q=Endless+Bloody+Mary',name:'Endless Bloody Mary',source:/Recorded menu ingredient/,product:null},
    {query:'?q=Fortunate+Son',name:'Fortunate Son',source:/Original training page 15/,product:'angostura-aromatic-bitters'},
  ]){
    const ui=await mount(fixture.query);
    try{
      const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.search;
      ui.click('[data-action="study-start-products"]');assert.equal(ui.$(ingredientStudyAction),null);
      ui.click('[data-action="study-reveal"]');
      const question=ui.$('#studyQuestion').textContent,checkpoint=ui.win.sessionStorage.getItem('voodoo:study-session:v1');
      const source=ui.$(ingredientStudyAction);assert.ok(source);
      const product=source.dataset.studyNoteId;
      if(fixture.product)assert.equal(product,fixture.product);
      assert.equal(source.dataset.studyNoteType,'product');
      source.click();
      const note=ui.$('[data-product-note="'+product+'"]');
      await until(()=>ui.win.document.activeElement===note);
      assert.equal(ui.$('#profileTitle').textContent,fixture.name);
      assert.equal(ui.$('#profileIngredientNotes').open,true);
      assert.match(note.textContent,fixture.source);
      if(!fixture.product)assert.doesNotMatch(note.textContent,/Original training page/);
      assert.equal(JSON.stringify(ui.win.localStorage),before);
      ui.click('.profile-back');
      await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(ingredientStudyAction));
      assert.equal(ui.win.document.activeElement.dataset.studyNoteId,product);
      assert.equal(ui.$('#studyQuestion').textContent,question);assert.ok(ui.$('#studyAnswer'));
      assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),checkpoint);
      assert.equal(ui.win.location.search,route);
    }finally{ui.close();}
  }
});

test('ingredient vocabulary practice opens the exact general ingredient note without substituting another product',async()=>{
  const ui=await mount('?q=Pimp+Chalice');
  try{
    const before=JSON.stringify(ui.win.localStorage);
    ui.click('[data-action="study-start-terms"]');
    for(let i=0;i<4&&!/Yuzu/i.test(ui.$('#studyQuestion').textContent);i++)ui.click('[data-action="study-next"]');
    assert.match(ui.$('#studyQuestion').textContent,/Yuzu/i);
    ui.click('[data-action="study-reveal"]');
    const source=ui.$(ingredientStudyAction);assert.ok(source);
    assert.equal(source.dataset.studyNoteId,'yuzu');assert.equal(source.dataset.studyNoteType,'ingredient');
    for(const [key,value] of [['studyNoteId','orgeat'],['studyNoteType','product'],['recipeId','fortunate-son']]){
      const original=source.dataset[key];source.dataset[key]=value;source.click();
      assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');source.dataset[key]=original;
    }
    source.click();
    const note=ui.$('[data-ingredient-term="yuzu"]');
    await until(()=>ui.win.document.activeElement===note);
    assert.equal(ui.$('#profileTitle').textContent,'Pimp Chalice');
    assert.match(note.textContent,/General ingredient term.*0.50 oz Yuzu Juice/is);
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(ingredientStudyAction));
    assert.equal(ui.win.document.activeElement.dataset.studyNoteId,'yuzu');
    assert.match(ui.$('#studyQuestion').textContent,/Yuzu/i);assert.ok(ui.$('#studyAnswer'));
  }finally{ui.close();}
});

test('supplemental-only multi-recipe practice restores the exact recipe example after nested note inspection',async()=>{
  const ui=await mount('?q=Caff%C3%A8+Borghetti');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.search;
    ui.click('[data-action="study-start-products"]');ui.click('[data-action="study-reveal"]');
    const choices=[...ui.win.document.querySelectorAll(ingredientStudyAction)];
    assert.deepEqual(new Set(choices.map(x=>x.dataset.recipeId)),new Set(['hooo-lawd','the-big-lebowski','turbo-lover-espresso-martini']));
    ui.click(ingredientStudyAction+'[data-recipe-id="the-big-lebowski"]');
    await until(()=>ui.win.document.activeElement===ui.$('[data-product-note="caffe-borghetti"]'));
    assert.match(ui.$('[data-product-note="caffe-borghetti"]').textContent,/1.5 oz Borghetti/);
    const related=ui.$('[data-product-note="caffe-borghetti"] [data-drink-id="hooo-lawd"]');
    assert.ok(related);related.click();
    await until(()=>ui.$('#profileTitle').textContent==='Hooo Lawd');
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='The Big Lebowski');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(ingredientStudyAction));
    assert.equal(ui.win.document.activeElement.dataset.recipeId,'the-big-lebowski');
    assert.equal(ui.win.location.search,route);
    assert.match(ui.$('#studyQuestion').textContent,/Caffè Borghetti/);
    assert.ok(ui.$('#studyAnswer'));
  }finally{ui.close();}
});

const toggleExamples='[data-action="study-toggle-examples"]';
const checkpointKey='voodoo:study-session:v1';
function strainCheckpoint(){
  const catalog=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const pool=getTermStudyCards(catalog.filter(e=>e.family==='Cocktail'));
  const strain=pool.find(c=>c.id==='technique:strain');
  assert.equal(strain.examples.length,12);
  const fullKey=JSON.stringify(pool.map(c=>[c.id,c.examples.map(e=>e.recipeId).sort()]).sort())+':'+pool.map(c=>c.id).sort().join('|');
  const other=pool.filter(c=>c!==strain);
  return {strain,checkpoint:{version:1,rounds:{terms:{key:fullKey,cards:[strain.id,...other.slice(0,9).map(c=>c.id)],remaining:other.slice(9).map(c=>c.id),revisit:[],index:0,revealed:true,styleGuideOpen:false,termVersion:2}}}};
}
test('revealed source examples can expand beyond three and retain the exact later source detour and checkpoint',async()=>{
  const {strain,checkpoint}=strainCheckpoint();
  const ui=await mount('?family=Cocktail',{sessionStorage:{[checkpointKey]:JSON.stringify(checkpoint)}});
  let expandedCheckpoint;
  try{
    ui.click('[data-action="study-start-terms"]');
    assert.match(ui.$('#studyQuestion').textContent,/Strain/);
    const examples=()=>[...ui.$('#studyAnswer').querySelectorAll('.note-group')];
    assert.equal(examples().length,3);
    const toggle=ui.$(toggleExamples);assert.ok(toggle);assert.equal(toggle.getAttribute('aria-expanded'),'false');
    ui.click(toggleExamples);
    assert.equal(examples().length,12);
    assert.equal(ui.$(toggleExamples).getAttribute('aria-expanded'),'true');
    assert.equal(ui.win.document.activeElement,ui.$(toggleExamples));
    assert.equal(ui.$('#studyProgress').textContent,'1 of 10 · General vocabulary');
    expandedCheckpoint=ui.win.sessionStorage.getItem(checkpointKey);
    assert.equal(JSON.parse(expandedCheckpoint).rounds.terms.examplesExpanded,true);
    const later=strain.examples[3],ref=later.lines[0];
    const link=[...examples()[3].querySelectorAll('[data-action="study-open-training-line"]')].find(b=>b.dataset.studyTrainingLine===ref.line);
    assert.ok(link);link.click();
    await until(()=>ui.win.document.activeElement.matches('li[data-training-technique-line]'));
    assert.equal(ui.$('#profileTitle').textContent,later.recipeName);
    assert.equal(ui.win.document.activeElement.textContent,ref.line);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.dataset.recipeId===later.recipeId);
    assert.equal(examples().length,12);
    assert.equal(ui.win.sessionStorage.getItem(checkpointKey),expandedCheckpoint);
    ui.click(toggleExamples);
    assert.equal(examples().length,3);
    assert.equal(ui.$(toggleExamples).getAttribute('aria-expanded'),'false');
    assert.equal(JSON.parse(ui.win.sessionStorage.getItem(checkpointKey)).rounds.terms.examplesExpanded,undefined);
    // A disconnected old source cannot act; the current collapsed content remains unchanged.
    link.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
  }finally{ui.close();}
  const recovered=await mount('?family=Cocktail',{sessionStorage:{[checkpointKey]:expandedCheckpoint}});
  try{
    recovered.click('[data-action="study-start-terms"]');
    assert.equal(recovered.$(toggleExamples).getAttribute('aria-expanded'),'true');
    assert.equal(recovered.$('#studyAnswer').querySelectorAll('.note-group').length,12);
    recovered.click('[data-action="study-next"]');
    assert.equal(recovered.$('#studyAnswer'),null);
    assert.equal(JSON.parse(recovered.win.sessionStorage.getItem(checkpointKey)).rounds.terms.examplesExpanded,undefined);
  }finally{recovered.close();}
});

const agaveReviewedCases=[
  ['casamigos-blanco','Casamigos Blanco','2025','May 20, 2025','Casamigos-Blanco-Tequila-Mexico-06-17-2025.aspx?Id=WS',/medium-full/i,/lime yogurt/i],
  ['casamigos-mezcal-joven','Casamigos Mezcal Joven','2025','May 29, 2025','Casamigos-Joven-Blanco-Mezcal-Mexico-06-20-2025.aspx',/medium body/i,/eucalyptus/i],
  ['don-fulano-blanco','Don Fulano Blanco','2026','March 25, 2026','Don-Fulano-Blanco-Tequila-Mexico-06-17-2026.aspx',/medium-to-full/i,/white pepper/i],
  ['don-fulano-reposado','Don Fulano Reposado','2026','May 28, 2026','Don-Fulano-Reposado-Tequila-Mexico-06-17-2026.aspx',/full body/i,/coconut/i],
  ['don-fulano-anejo','Don Fulano Añejo','2026','May 18, 2026','Don-Fulano-Anejo-Tequila-Mexico-06-17-2026.aspx',/medium-to-full/i,/cedar/i],
];
test('five exact agave expressions have independently dated body and finish references without conflating variants',()=>{
  const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  for(const [id,name,year,date,page,texture,finish] of agaveReviewedCases){
    const entry=entries.find(e=>e.id===id); assert.equal(entry.name,name);
    const ref=getIndependentTastingReference(entry);
    assert.ok(ref,id);assert.equal(ref.sourceName,'Beverage Testing Institute');
    assert.equal(ref.sampleYear,year);assert.equal(ref.dateLabel,date+' · 40% reference sample');
    assert.equal(ref.sourceUrl,'https://www.tastings.com/Spirits-Review/'+page);
    assert.match(ref.rows.find(r=>r.stage==='Texture / palate').line,texture);
    assert.match(ref.rows.find(r=>r.stage==='Finish').line,finish);
    assert.equal(getIndependentTastingReference({...entry,name:name+' Fuerte'}),null);
    assert.equal(getIndependentTastingReference({...entry,duplicateOf:'x'}),null);
  }
});
test('new agave comparison includes separate dated reviewed samples while primary strength rows stay unchanged',async()=>{
  const ui=await mount('?drink=don-fulano-reposado');
  try{
    const ref=ui.$('[data-independent-tasting]');
    assert.ok(ref);assert.match(ref.textContent,/May 28, 2026.*40% reference sample/is);
    assert.match(ref.textContent,/full body.*cocoa.*coconut/is);
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Don Fulano Blanco';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="don-fulano-blanco"]');
    const compare=ui.$('#compareIndependentTasting');
    assert.match(compare.textContent,/Don Fulano Reposado.*May 28, 2026.*Don Fulano Blanco.*March 25, 2026/is);
    assert.equal(compare.querySelectorAll('a').length,2);
    const rows=[...ui.$('#compareOutput').querySelectorAll('.compare-row')];
    assert.deepEqual(rows.slice(0,5).map(row=>row.querySelector('h4').textContent),['Palate','Aroma','Body','Finish','Strength reference']);
    assert.match(rows[2].textContent,/Not separately established/);
  }finally{ui.close();}
});

test('revealed vocabulary actions precede optional long source examples without duplication or changing study round semantics',async()=>{
  const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const pool=getTermStudyCards(entries.filter(e=>e.family==='Cocktail'));
  const strain=pool.find(c=>c.id==='technique:strain'),other=pool.filter(c=>c!==strain);
  const key=JSON.stringify(pool.map(c=>[c.id,c.examples.map(e=>e.recipeId).sort()]).sort())+':'+pool.map(c=>c.id).sort().join('|');
  const checkpoint={version:1,rounds:{terms:{key,cards:[strain.id,...other.slice(0,9).map(c=>c.id)],remaining:other.slice(9).map(c=>c.id),revisit:[],index:0,revealed:true,styleGuideOpen:false,termVersion:2}}};
  const ui=await mount('?family=Cocktail',{sessionStorage:{'voodoo:study-session:v1':JSON.stringify(checkpoint)}});
  try{
    ui.click('[data-action="study-start-terms"]');
    const assertOrder=()=>{
      const next=ui.$('[data-action="study-next"]'),review=ui.$('[data-action="study-mark"]'),examples=ui.$('#studyExamples');
      assert.ok(next&&review&&examples);
      assert.equal(ui.win.document.querySelectorAll('[data-action="study-next"]').length,1);
      assert.equal(ui.win.document.querySelectorAll('[data-action="study-mark"]').length,1);
      assert.ok(next.compareDocumentPosition(examples)&ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
      assert.ok(review.compareDocumentPosition(examples)&ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
      assert.ok(ui.$('#studyAnswer > .service-scope').compareDocumentPosition(next)&ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
    };
    assertOrder();ui.click('[data-action="study-toggle-examples"]');
    assert.equal(ui.$('#studyExamples').querySelectorAll('.note-group').length,12);assertOrder();
    ui.click('[data-action="study-mark"]');
    assert.equal(ui.$('#studyAnswer'),null);
    assert.equal(ui.$('[data-action="study-next"]').textContent,'Skip card');
    assert.equal(ui.win.document.querySelectorAll('[data-action="study-next"]').length,1);
    const saved=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds.terms;
    assert.equal(saved.index,1);assert.deepEqual(saved.revisit,[strain.id]);assert.equal(saved.examplesExpanded,undefined);
  }finally{ui.close();}
  const product=await mount('?q=Caff%C3%A8+Borghetti');
  try{
    product.click('[data-action="study-start-products"]');product.click('[data-action="study-reveal"]');
    assert.ok(product.$('[data-action="study-next"]').compareDocumentPosition(product.$('#studyExamples'))&product.win.Node.DOCUMENT_POSITION_FOLLOWING);
    assert.equal(product.win.document.querySelectorAll('[data-action="study-next"]').length,1);
    assert.equal(product.$('[data-action="study-next"]').textContent,'Finish');
  }finally{product.close();}
});
