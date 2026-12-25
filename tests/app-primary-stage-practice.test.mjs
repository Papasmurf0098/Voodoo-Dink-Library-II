import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
const fav={'nightcap:v2:favorites':['kim-crawford']}, start='[data-action="study-start"]', reveal='[data-action="study-reveal"]', pause='[data-action="study-exit"]';
const key='voodoo:study-session:v1';
const select=(ui,value)=>{const el=ui.$('#tastingStageSelect');el.value=value;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('primary aroma-stage practice reveals only recorded aroma with exact source and preserves profile detour',async()=>{
 const ui=await mount('?scope=favorites&family=Wine&tasting=1&tastingStage=Aroma',{storage:fav});
 try{
  assert.match(ui.$(start).textContent,/Study aroma/);
  const storage=JSON.stringify(ui.win.localStorage);
  ui.click(start);assert.match(ui.$('#studyPanel').textContent,/documented aroma/i);
  ui.click(reveal);assert.equal(ui.$('#studyAnswer h4').textContent,'Reference aroma');
  const answer=ui.$('#studyAnswer p').textContent;
  assert.match(answer,/crushed herbs/i);assert.doesNotMatch(answer,/melon/i);
  assert.ok(ui.$('#studyAnswer .source-links a'));
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.win.document.activeElement?.id==='profileTasting');
  assert.equal(ui.$('#profileTasting [data-primary-tasting-stage]').dataset.primaryTastingStage,'Aroma');
  ui.click('.profile-back');await until(()=>ui.win.document.activeElement?.dataset.action==='study-open-profile');
  assert.equal(ui.$('#studyAnswer p').textContent,answer);assert.equal(JSON.stringify(ui.win.localStorage),storage);
 }finally{ui.close();}
});
test('exact same primary IDs cannot resume a different-stage round; returning to the original stage preserves the revealed answer',async()=>{
 const ui=await mount('?scope=favorites&family=Wine&tasting=1&tastingStage=Aroma',{storage:fav});
 try{
  ui.click(start);ui.click(reveal);const answer=ui.$('#studyAnswer p').textContent;ui.click(pause);
  const old=ui.win.sessionStorage.getItem(key);
  select(ui,'Palate');assert.doesNotMatch(ui.$(start).textContent,/Resume/);
  assert.equal(ui.win.sessionStorage.getItem(key),old);
  select(ui,'Aroma');assert.match(ui.$(start).textContent,/Resume aroma/);ui.click(start);
  assert.equal(ui.$('#studyAnswer p').textContent,answer);
 }finally{ui.close();}
});
test('unscoped legacy palate practice still resumes in its exact original selection',async()=>{
 const ui=await mount('?scope=favorites&family=Wine',{storage:fav});
 try{ui.click(start);ui.click(reveal);const answer=ui.$('#studyAnswer p').textContent;ui.click(pause);
  assert.match(answer,/melon/i);
  const snap=JSON.parse(ui.win.sessionStorage.getItem(key));assert.equal(snap.rounds.tasting.key,'kim-crawford');
  ui.click(start);assert.equal(ui.$('#studyAnswer p').textContent,answer);
 }finally{ui.close();}
});

test('an aroma checkpoint cannot resume against changed exact source text for the same profile ID',async()=>{
 const url='?scope=favorites&family=Wine&tasting=1&tastingStage=Aroma';
 const old=await mount(url,{storage:fav});let saved;
 try{old.click(start);old.click(reveal);old.click(pause);saved=old.win.sessionStorage.getItem(key);}finally{old.close();}
 const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
 payload.entries.find(e=>e.id==='kim-crawford').tasting.aroma=['Synthetic test aroma'];
 const fetchChanged=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'));
 const ui=await mount(url,{storage:fav,sessionStorage:{[key]:saved},fetch:fetchChanged});
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.doesNotMatch(ui.$(start).textContent,/Resume/);
  assert.equal(ui.win.sessionStorage.getItem(key),saved,'do not rewrite incompatible snapshot during rendering');
 }finally{ui.close();}
});
test('primary cocktail finish cards retain ingredient-based expectations and conditional wording',async()=>{
 const ui=await mount('?scope=favorites&family=Cocktail&tasting=1&tastingStage=Finish',{storage:{'nightcap:v2:favorites':['verdita']}});
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');ui.click(start);
  assert.match(ui.$('#studyPanel').textContent,/expected finish.*recipe reference/i);
  ui.click(reveal);assert.equal(ui.$('#studyAnswer h4').textContent,'Expected finish');
  assert.match(ui.$('#studyAnswer p').textContent,/Herbal and citrus.*conditional/i);
  assert.ok(ui.$('#studyAnswer .source-links a'));
 }finally{ui.close();}
});

test('starting a second primary stage preserves the previous stage checkpoint and both resume after reload',async()=>{
 const url='?scope=favorites&family=Wine&tasting=1&tastingStage=Aroma';let saved,aroma,finish;
 const ui=await mount(url,{storage:fav});
 try{
  ui.click(start);ui.click(reveal);aroma=ui.$('#studyAnswer p').textContent;ui.click(pause);
  select(ui,'Finish');assert.match(ui.$(start).textContent,/Study finish/);ui.click(start);ui.click(reveal);finish=ui.$('#studyAnswer p').textContent;
  assert.notEqual(finish,aroma);ui.click(pause);
  select(ui,'Aroma');assert.match(ui.$(start).textContent,/Resume aroma/);
  ui.click(start);assert.equal(ui.$('#studyAnswer p').textContent,aroma);ui.click(pause);
  saved=ui.win.sessionStorage.getItem(key);
 }finally{ui.close();}
 const next=await mount(url,{storage:fav,sessionStorage:{[key]:saved}});
 try{
  assert.match(next.$(start).textContent,/Resume aroma/);next.click(start);assert.equal(next.$('#studyAnswer p').textContent,aroma);
  next.click(pause);select(next,'Finish');assert.match(next.$(start).textContent,/Resume finish/);next.click(start);assert.equal(next.$('#studyAnswer p').textContent,finish);
  next.click('[data-action="study-end"]');select(next,'Aroma');assert.match(next.$(start).textContent,/Resume aroma/);
 }finally{next.close();}
});

test('old 208–209 focused checkpoint in tasting slot recovers when starting separate ordinary palate practice',async()=>{
 const url='?scope=favorites&family=Wine&tasting=1&tastingStage=Aroma';let old,aroma;
 const ui=await mount(url,{storage:fav});
 try{ui.click(start);ui.click(reveal);aroma=ui.$('#studyAnswer p').textContent;ui.click(pause);
  old=JSON.parse(ui.win.sessionStorage.getItem(key));
  old.rounds.tasting=old.rounds['tasting:Aroma'];delete old.rounds['tasting:Aroma'];
 }finally{ui.close();}
 const next=await mount(url,{storage:fav,sessionStorage:{[key]:JSON.stringify(old)}});
 try{
  select(next,'Palate');next.click(start);next.click(reveal);const palate=next.$('#studyAnswer p').textContent;assert.match(palate,/melon/i);next.click(pause);
  select(next,'Aroma');assert.match(next.$(start).textContent,/Resume aroma/);next.click(start);assert.equal(next.$('#studyAnswer p').textContent,aroma);next.click(pause);
  select(next,'Palate');assert.match(next.$(start).textContent,/Resume palate/);next.click(start);assert.equal(next.$('#studyAnswer p').textContent,palate);
 }finally{next.close();}
});
