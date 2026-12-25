import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={query:'cinnamon',family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',tastingOnly:true,tastingStage:'Additional references'};
const ids=stage=>filterCatalog(entries,{...base,tastingStage:stage}).map(e=>e.id).sort();
test('additional tasting stages narrow positive evidence and exact excerpts to recorded fields',()=>{
 assert.equal(ids('Additional references').length,14);
 assert.deepEqual(ids('Additional aroma'),['belle-meade-sour-mash-straight-bourbon-whiskey','whistlepig-15-year-estate-oak-rye','whistlepig-piggyback-6-year-rye','widow-jane-decadence','don-julio-1942'].sort());
 assert.deepEqual(ids('Additional finish'),['pikesville-straight-rye','rittenhouse-rye-bottled-in-bond','sipsmith-london-dry-gin','whistlepig-10-year','jim-beam-black','the-glenlivet-18-year','casamigos-reposado'].sort());
 assert.deepEqual(ids('Additional palate / texture'),['amaro-di-angostura','belle-glos-clark-telephone']);
 const sample=entries.find(e=>e.id==='whistlepig-10-year');
 assert.deepEqual(tastingMatchLines(sample,'cinnamon','Additional aroma'),[]);
 assert.deepEqual(tastingMatchLines(sample,'cinnamon','Additional finish').map(x=>x.field),['Finish']);
 assert.equal(filterCatalog(entries,{...base,query:'full body',tastingStage:'Additional palate / texture'}).length,28);
 assert.equal(filterCatalog(entries,{...base,query:'full body',tastingStage:'Additional finish'}).length,0);
});
test('existing selector counts review stages, preserving scope, source jump and return',async()=>{
 const ui=await mount('?q=cinnamon&tasting=1&tastingStage=Additional+references');
 try{
  const stage=ui.$('#tastingStageSelect');
  const options=Object.fromEntries([...stage.options].map(o=>[o.value,o.textContent]));
  assert.equal(options['Additional aroma'],'Additional aroma (5)');
  assert.equal(options['Additional finish'],'Additional finish (7)');
  assert.equal(options['Additional palate / texture'],'Additional palate / texture (2)');
  stage.value='Additional finish';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'7 profiles');
  assert.ok(ui.$('#additionalTastingOnly').checked);
  assert.match(ui.$('[data-action="study-start"]').textContent,/Study additional references \(7\)/);
  assert.ok([...ui.win.document.querySelectorAll('.card-tasting-match li b')].every(x=>x.textContent==='Finish:'));
  assert.equal(new URL(ui.win.location.href).searchParams.get('tastingStage'),'Additional finish');
  const trigger=ui.$('[data-drink-id="pikesville-straight-rye"]');trigger.focus();trigger.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  ui.click('[data-action="close-profile"]');
  await until(()=>ui.win.document.activeElement?.dataset.drinkId==='pikesville-straight-rye');
  assert.equal(stage.value,'Additional finish');
  assert.equal(ui.$('#resultCount').textContent,'7 profiles');
 }finally{ui.close();}
});
test('no matching independent stage can widen to all review stages without losing words, family or primary flavor filter',async()=>{
 const ui=await mount('?q=ginseng&family=Whiskey&flavor=Spice&tasting=1&tastingStage=Additional+aroma');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const action=ui.$('[data-action="switch-tasting-corpus"]');assert.ok(action);
  assert.equal(action.dataset.tastingScope,'Additional references');
  assert.match(action.textContent,/all review stages.*1 match/i);
  ui.click('[data-action="switch-tasting-corpus"]');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  const p=new URL(ui.win.location.href).searchParams;
  assert.equal(p.get('q'),'ginseng');assert.equal(p.get('family'),'Whiskey');assert.equal(p.get('flavor'),'Spice');assert.equal(p.get('tastingStage'),'Additional references');
  assert.ok(ui.$('#additionalTastingOnly').checked);
  assert.match(ui.$('#sensoryScopeNotice').textContent,/primary profile tasting notes/);
  assert.equal(ui.win.document.activeElement?.id,'resultCount');
 }finally{ui.close();}
});
test('stage-selected recall reveals only that stage and does not resume a different-stage round with identical IDs',async()=>{
 const url='?q=ginseng&family=Whiskey&tasting=1&tastingStage=Additional+finish';
 const ui=await mount(url);let stored;
 try{
  const start='[data-action="study-start"]',reveal='[data-action="study-reveal"]',pause='[data-action="study-exit"]';
  assert.match(ui.$(start).textContent,/Study additional references \(1\)/);
  ui.click(start);assert.match(ui.$('#studyPanel').textContent,/Recall the separately documented finish/i);
  ui.click(reveal);
  const answer=ui.$('#studyAnswer').textContent;assert.match(answer,/Finish:.*ginseng/is);assert.doesNotMatch(answer,/Texture \/ palate:|Aroma:/);
  ui.click('[data-action="study-open-profile"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/Aroma:.*cinnamon/is);
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset.action==='study-open-profile');
  assert.equal(ui.$('#studyAnswer').textContent,answer);
  ui.click(pause);assert.match(ui.$(start).textContent,/Resume additional references/);
  const stage=ui.$('#tastingStageSelect');stage.value='Additional references';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$(start).textContent,/Study additional references \(1\)/);
  stage.value='Additional finish';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$(start).textContent,/Resume additional references/);
  stored=Object.fromEntries(Array.from({length:ui.win.sessionStorage.length},(_,i)=>ui.win.sessionStorage.key(i)).map(k=>[k,ui.win.sessionStorage.getItem(k)]));
 }finally{ui.close();}
 const resumed=await mount(url,{sessionStorage:stored});
 try{
  assert.match(resumed.$('[data-action="study-start"]').textContent,/Resume additional references/);
  resumed.click('[data-action="study-start"]');
  assert.match(resumed.$('#studyAnswer').textContent,/Finish:.*ginseng/is);
  assert.doesNotMatch(resumed.$('#studyAnswer').textContent,/Texture \/ palate:|Aroma:/);
 }finally{resumed.close();}
});
test('a scoped comparison prioritizes the chosen stage on both sample references while retaining every other source note',async()=>{
 const ui=await mount('?q=ginseng&family=Whiskey&tasting=1&tastingStage=Additional+finish');
 try{
  ui.click('[data-drink-id="whistlepig-piggyback-6-year-rye"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  ui.$('#profileCompare').open=true;const q=ui.$('#compareSearch');q.value='WhistlePig 10 Year';q.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="whistlepig-10-year"]');
  const section=ui.$('#compareIndependentTasting');
  assert.match(section.textContent,/Finish shown first; all recorded review notes follow/i);
  const articles=[...section.querySelectorAll('article')];
  assert.equal(articles.length,2);
  for(const card of articles){
   const stages=[...card.querySelectorAll('p > strong')].map(e=>e.textContent);
   assert.equal(stages[0],'Finish:');assert.deepEqual(new Set(stages),new Set(['Finish:','Texture / palate:','Aroma:']));
   assert.ok(card.querySelector('a[href*="tastings.com"]'));
  }
  assert.match(articles[0].textContent,/48.28% reference sample/);
  assert.match(articles[1].textContent,/50% standard small-batch blended rye sample/);
 }finally{ui.close();}
});
test('opening a stage-specific reference puts the sought field first in the full profile without deleting other stages',async()=>{
 const ui=await mount('?q=rooibos&family=Whiskey&tasting=1&tastingStage=Additional+finish');
 try{
  const trigger=ui.$('[data-drink-id="the-glenlivet-12-year"]');trigger.focus();trigger.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  const note=ui.$('#profileIndependentTasting');
  assert.match(note.querySelector('h3').textContent,/finish first/i);
  assert.deepEqual([...note.querySelectorAll('p>strong')].map(x=>x.textContent),['Finish:','Texture / palate:','Aroma:']);
  assert.match(note.textContent,/rooibos/);assert.match(note.textContent,/40% Distillers’ sample/);
  assert.equal(note.querySelector('a').href,'https://www.tastings.com/Spirits-Review/The-Glenlivet-12-Year-Distillers-Speyside-Single-Malt-Scotch-Whisky-Scotland-07-03-2025.aspx');
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset.drinkId==='the-glenlivet-12-year');
  assert.equal(ui.$('#searchInput').value,'rooibos');assert.equal(ui.$('#tastingStageSelect').value,'Additional finish');
 }finally{ui.close();}
 const direct=await mount('?drink=the-glenlivet-12-year');
 try{
  const note=direct.$('#profileIndependentTasting');
  assert.equal(note.querySelector('h3').textContent,'Additional independent tasting');
  assert.equal(note.querySelector('p>strong').textContent,'Texture / palate:');
 }finally{direct.close();}
});
