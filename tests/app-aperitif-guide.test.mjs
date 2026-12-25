import test from 'node:test';
import assert from 'node:assert/strict';
import {getStyleGuides,getStyleStudyCards} from '../js/style-guides.js';
import {mount} from './app-fixture.mjs';
const key='voodoo:study-session:v1';
const scope='aperitifs-liqueurs';
test('aperitif and liqueur guide provides six point-specific sourced distinctions without inferring bottle composition',()=>{
 const [guide]=getStyleGuides('Spirit','Aperitif');assert.equal(guide.id,scope);
 assert.deepEqual(getStyleGuides('Spirit','Liqueur'),[guide]);
 assert.ok(!getStyleGuides('Spirit','Gin').some(g=>g.id===scope));
 assert.equal(guide.checkedAt,'2026-12-25');
 const cards=getStyleStudyCards('Spirit','Aperitif');assert.equal(cards.length,6);
 const answers=cards.map(c=>c.answer).join(' ');
 assert.match(answers,/before.*after.*not.*health/i);assert.match(answers,/2\.5%.*10%.*not.*sugar.free/i);
 assert.match(answers,/triple sec.*curaçao.*orange/i);assert.match(answers,/amaretto.*almond.*allergen/i);
 assert.match(answers,/sloe.*berries.*standard gin/i);assert.match(answers,/crème.*predominant.*dairy/i);
 for(const c of cards){assert.equal(c.checkedAt,'2026-12-25');assert.ok(c.sources.length);assert.equal(c.id.startsWith(scope+':'),true);}
 assert.ok(cards[0].sources.some(x=>x.url.includes('campari.com')));assert.ok(cards[0].sources.some(x=>x.url.includes('fernetbranca.com')));
 assert.ok(cards.slice(1).every(c=>c.sources.length===1&&c.sources[0].url.includes('section-5.150')));
});
test('aperitif category guide is optional, date-specific and practices without changing selection',async()=>{
 const ui=await mount('?family=Spirit&category=Aperitif');try{
  const guide=ui.$('#styleGuide');assert.equal(guide.hidden,false);assert.equal(guide.open,false);assert.match(guide.textContent,/Sources checked 2026-12-25/);
  assert.equal(ui.$('#resultCount').textContent,'18 profiles');const url=ui.win.location.href;
  guide.open=true;ui.click('[data-action="study-start-style"]');assert.match(ui.$('#studyProgress').textContent,/1 of 6/);
  ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/Guide sources checked 2026-12-25/);
  assert.ok(ui.$('#studyAnswer .source-links a'));assert.equal(ui.win.location.href,url);
  assert.equal(ui.$('#resultCount').textContent,'18 profiles');
 }finally{ui.close();}
});
test('existing Spirit All style checkpoint retains revealed answer and queues only the six new cards',async()=>{
 const current=getStyleStudyCards('Spirit');const old=current.filter(c=>!c.id.startsWith(scope+':'));
 assert.equal(old.length,10);const oldIds=old.map(c=>c.id);const oldKey=JSON.stringify(['Spirit','All'])+':'+[...oldIds].sort().join('|');
 const snapshot={key:oldKey,cards:oldIds,remaining:[],revisit:[],index:2,revealed:true,styleGuideOpen:true};
 const ui=await mount('?family=Spirit',{sessionStorage:{[key]:JSON.stringify({version:1,rounds:{style:snapshot}})}});
 try{
  const resumed=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.style;
  assert.deepEqual(resumed.cards,oldIds);assert.equal(resumed.index,2);assert.equal(resumed.revealed,true);
  assert.deepEqual(resumed.remaining,current.filter(c=>c.id.startsWith(scope+':')).map(c=>c.id));
  ui.$('#styleGuide').open=true;assert.match(ui.$('[data-action="study-start-style"]').textContent,/Resume styles/);
  ui.click('[data-action="study-start-style"]');assert.match(ui.$('#studyProgress').textContent,/3 of 10/);
  assert.equal(ui.$('#studyQuestion').textContent,old[2].question);assert.match(ui.$('#studyAnswer').textContent,/Guide sources checked 2026-12-23/);
 }finally{ui.close();}
});
test('additive style recovery rejects unrelated or tampered old keys without erasing their paused round',async()=>{
 const old=getStyleStudyCards('Spirit','Gin');const ids=old.map(c=>c.id);
 const snapshot={key:JSON.stringify(['Spirit','Gin'])+':'+[...ids].sort().join('|'),cards:ids,remaining:[],revisit:[],index:0,revealed:true,styleGuideOpen:true};
 const ui=await mount('?family=Spirit',{sessionStorage:{[key]:JSON.stringify({version:1,rounds:{style:snapshot}})}});
 try{
  assert.deepEqual(JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.style,snapshot);
  assert.match(ui.$('[data-action="study-start-style"]').textContent,/Practice styles \(16\)/);
  ui.click('[data-category="Gin"]');ui.$('#styleGuide').open=true;
  assert.match(ui.$('[data-action="study-start-style"]').textContent,/Resume styles/);
  ui.click('[data-action="study-start-style"]');assert.equal(ui.$('#studyQuestion').textContent,old[0].question);
 }finally{ui.close();}
});
