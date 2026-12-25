import {expectedQueryIds,expectedQueryCount,expectedReferenceCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,filterCatalog,tastingMatchLines} from '../js/catalog.js';
import {root,mount,until} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={query:'cinnamon',family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',tastingOnly:true,tastingStage:'Additional references'};
const ids=stage=>filterCatalog(entries,{...base,tastingStage:stage}).map(e=>e.id).sort();
test('additional tasting stages narrow positive evidence and exact excerpts to recorded fields',()=>{
 assert.deepEqual(ids('Additional references'),expectedQueryIds('cinnamon'));
 assert.deepEqual(ids('Additional aroma'),expectedQueryIds('cinnamon','Additional aroma'));
 assert.deepEqual(ids('Additional finish'),expectedQueryIds('cinnamon','Additional finish'));
 assert.deepEqual(ids('Additional palate / texture'),expectedQueryIds('cinnamon','Additional palate / texture'));
 const sample=entries.find(e=>e.id==='whistlepig-10-year');
 assert.deepEqual(tastingMatchLines(sample,'cinnamon','Additional aroma'),[]);
 assert.deepEqual(tastingMatchLines(sample,'cinnamon','Additional finish').map(x=>x.field),['Finish']);
 assert.equal(filterCatalog(entries,{...base,query:'full body',tastingStage:'Additional palate / texture'}).length,expectedQueryCount('full body'));
 assert.equal(filterCatalog(entries,{...base,query:'full body',tastingStage:'Additional finish'}).length,0);
});
test('existing selector counts review stages, preserving scope, source jump and return',async()=>{
 const ui=await mount('?q=cinnamon&tasting=1&tastingStage=Additional+references');
 try{
  const stage=ui.$('#tastingStageSelect');
  const options=Object.fromEntries([...stage.options].map(o=>[o.value,o.textContent]));
  assert.equal(options['Additional aroma'],'Additional aroma ('+expectedQueryCount('cinnamon','Additional aroma')+')');
  assert.equal(options['Additional finish'],'Additional finish ('+expectedQueryCount('cinnamon','Additional finish')+')');
  assert.equal(options['Additional palate / texture'],'Additional palate / texture ('+expectedQueryCount('cinnamon','Additional palate / texture')+')');
  stage.value='Additional finish';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,expectedQueryCount('cinnamon','Additional finish')+' profiles');
  assert.ok(ui.$('#additionalTastingOnly').checked);
  assert.equal(ui.$('[data-action="study-start"]').textContent,'Study additional finish ('+expectedQueryCount('cinnamon','Additional finish')+')');
  assert.ok([...ui.win.document.querySelectorAll('.card-tasting-match li b')].every(x=>x.textContent==='Finish:'));
  assert.equal(new URL(ui.win.location.href).searchParams.get('tastingStage'),'Additional finish');
  const trigger=ui.$('[data-drink-id="pikesville-straight-rye"]');trigger.focus();trigger.click();
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  ui.click('[data-action="close-profile"]');
  await until(()=>ui.win.document.activeElement?.dataset.drinkId==='pikesville-straight-rye');
  assert.equal(stage.value,'Additional finish');
  assert.equal(ui.$('#resultCount').textContent,expectedQueryCount('cinnamon','Additional finish')+' profiles');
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
  assert.match(ui.$(start).textContent,/Study additional finish \(1\)/);
  ui.click(start);assert.match(ui.$('#studyPanel').textContent,/Recall the separately documented finish/i);
  ui.click(reveal);
  const answer=ui.$('#studyAnswer').textContent;assert.match(answer,/Finish:.*ginseng/is);assert.doesNotMatch(answer,/Texture \/ palate:|Aroma:/);
  ui.click('[data-action="study-open-profile"]');
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/Aroma:.*cinnamon/is);
  ui.click('[data-action="close-profile"]');await until(()=>ui.win.document.activeElement?.dataset.action==='study-open-profile');
  assert.equal(ui.$('#studyAnswer').textContent,answer);
  ui.click(pause);assert.match(ui.$(start).textContent,/Resume additional finish/);
  const stage=ui.$('#tastingStageSelect');stage.value='Additional references';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$(start).textContent,/Study additional references \(1\)/);
  stage.value='Additional finish';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$(start).textContent,/Resume additional finish/);
  stored=Object.fromEntries(Array.from({length:ui.win.sessionStorage.length},(_,i)=>ui.win.sessionStorage.key(i)).map(k=>[k,ui.win.sessionStorage.getItem(k)]));
 }finally{ui.close();}
 const resumed=await mount(url,{sessionStorage:stored});
 try{
  assert.match(resumed.$('[data-action="study-start"]').textContent,/Resume additional finish/);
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

test('study action and heading name the selected independent stage before revealing, while all-reference label remains familiar',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+references');
 try{
  const start='[data-action="study-start"]';
  assert.equal(ui.$(start).textContent,'Study additional references ('+expectedReferenceCount('Additional references','Wine')+')');
  const select=ui.$('#tastingStageSelect');
  for(const [stage,count] of ['Additional aroma','Additional palate / texture','Additional finish'].map(stage=>[stage,expectedReferenceCount(stage,'Wine')])){
   select.value=stage;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
   assert.equal(ui.$(start).textContent,'Study '+stage.toLowerCase()+' ('+count+')');
   ui.click(start);assert.match(ui.$('#studyTitle').textContent,new RegExp(stage.slice('Additional '.length),'i'));ui.click('[data-action="study-end"]');
  }
 }finally{ui.close();}
});

test('independent finish and full review remain separate paused rounds with the same exact profile ID',async()=>{
 const url='?q=ginseng&family=Whiskey&tasting=1&tastingStage=Additional+finish';
 const start='[data-action="study-start"]',reveal='[data-action="study-reveal"]',pause='[data-action="study-exit"]',key='voodoo:study-session:v1';
 const select=(ui,value)=>{let stage=ui.$('#tastingStageSelect');stage.value=value;stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
 let stored,finish,all;
 const ui=await mount(url);
 try{
  ui.click(start);ui.click(reveal);finish=ui.$('#studyAnswer').textContent;ui.click(pause);
  select(ui,'Additional references');ui.click(start);ui.click(reveal);all=ui.$('#studyAnswer').textContent;assert.notEqual(finish,all);ui.click(pause);
  select(ui,'Additional finish');assert.match(ui.$(start).textContent,/Resume additional finish/);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,finish);ui.click(pause);
  stored=ui.win.sessionStorage.getItem(key);
 }finally{ui.close();}
 const next=await mount(url,{sessionStorage:{[key]:stored}});
 try{
  assert.match(next.$(start).textContent,/Resume additional finish/);next.click(start);assert.equal(next.$('#studyAnswer').textContent,finish);
  next.click('[data-action="study-end"]');select(next,'Additional references');
  assert.match(next.$(start).textContent,/Resume additional references/);next.click(start);assert.equal(next.$('#studyAnswer').textContent,all);
 }finally{next.close();}
});

test('old ambiguous independent-stage checkpoint is preserved until its exact scope proves recovery',async()=>{
 const finishUrl='?q=ginseng&family=Whiskey&tasting=1&tastingStage=Additional+finish',allUrl=finishUrl.replace('Additional+finish','Additional+references');
 const start='[data-action="study-start"]',reveal='[data-action="study-reveal"]',pause='[data-action="study-exit"]',key='voodoo:study-session:v1';let stored,answer;
 const old=await mount(finishUrl);
 try{old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  const oldFormat=JSON.parse(old.win.sessionStorage.getItem(key));
  oldFormat.rounds.reference=oldFormat.rounds['reference:Finish'];delete oldFormat.rounds['reference:Finish'];delete oldFormat.rounds.reference.referenceStage;stored=JSON.stringify(oldFormat);
 }finally{old.close();}
 const ui=await mount(allUrl,{sessionStorage:{[key]:stored}});
 try{
  assert.match(ui.$(start).textContent,/Study additional references/);assert.equal(ui.win.sessionStorage.getItem(key),stored);
  ui.click(start);ui.click(reveal);const full=ui.$('#studyAnswer').textContent;assert.notEqual(full,answer);ui.click(pause);
  const stage=ui.$('#tastingStageSelect');stage.value='Additional finish';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$(start).textContent,/Resume additional finish/);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);ui.click(pause);
  const next=JSON.parse(ui.win.sessionStorage.getItem(key));assert.ok(next.rounds.reference);assert.ok(next.rounds['reference:Finish']);assert.equal(next.rounds['reference:legacy'],undefined);
 }finally{ui.close();}
});

test('all eight tasting-stage checkpoint slots remain bounded and private even on the full catalog',async()=>{
 const url='?tasting=1&tastingStage=Palate',key='voodoo:study-session:v1',start='[data-action="study-start"]',pause='[data-action="study-exit"]';
 const stages=['Palate','Aroma','Body','Finish','Additional references','Additional aroma','Additional palate / texture','Additional finish'];
 const select=(ui,value)=>{const el=ui.$('#tastingStageSelect');el.value=value;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
 let saved;
 const ui=await mount(url);
 try{
  const local=JSON.stringify(ui.win.localStorage);
  for(const stage of stages){
   select(ui,stage);assert.ok(!ui.$(start).disabled,stage);ui.click(start);ui.click('[data-action="study-reveal"]');ui.click(pause);
  }
  saved=ui.win.sessionStorage.getItem(key);const slots=Object.keys(JSON.parse(saved).rounds).sort();
  assert.deepEqual(slots,['reference','reference:Aroma','reference:Finish','reference:PalateTexture','tasting','tasting:Aroma','tasting:Body','tasting:Finish']);
  assert.ok(saved.length<256*1024);assert.doesNotMatch(saved,/https?:\/\/|Reference palate|Source-backed reference cards/);assert.equal(JSON.stringify(ui.win.localStorage),local);
 }finally{ui.close();}
 const resumed=await mount(url,{sessionStorage:{[key]:saved}});
 try{for(const stage of stages){select(resumed,stage);assert.match(resumed.$(start).textContent,/^Resume /,stage);}}
 finally{resumed.close();}
});
