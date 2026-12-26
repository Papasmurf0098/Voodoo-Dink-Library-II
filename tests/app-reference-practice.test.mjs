import {EXPECTED_REFERENCE_TOTAL,expectedRounds} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const start='[data-action="study-start"]';
const reveal='[data-action="study-reveal"]';
const inspect='[data-action="study-open-profile"]';
const pause='[data-action="study-exit"]';
function select(ui,value){const el=ui.$('#tastingStageSelect');el.value=value;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
test('additional reference practice reveals exact scoped review notes and inspects the existing note without changing the card or history',async()=>{
 // Restrict the original BTI gin inspection fixture to Gin; the full Spirit query now also finds the distinct Luxardo review.
 const ui=await mount('?family=Spirit&category=Gin&q=marzipan&tasting=1&tastingStage=Additional+references');
 try{
  const button=ui.$(start);assert.equal(button.textContent,'Study additional references (2)');assert.equal(button.disabled,false);
  const before=JSON.stringify(ui.win.localStorage);
  ui.click(start);assert.match(ui.$('#studyTitle').textContent,/Additional tasting practice/);
  const question=ui.$('#studyQuestion').textContent;
  assert.match(question,/Beefeater|Empress/);
  assert.equal(ui.$('#studyAnswer'),null);
  assert.match(ui.$('#studyProgress').textContent,/1 of 2/);
  ui.click(reveal);const answer=ui.$('#studyAnswer').textContent;
  assert.match(answer,/marzipan/i);assert.match(answer,/Beverage Testing Institute/);assert.match(answer,/not confirmation of the current venue bottle/i);
  assert.ok(ui.$('#studyAnswer a[href*="tastings.com"]'));
  ui.click(inspect);await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.match(ui.$('#profileIndependentTasting').textContent,/marzipan/i);
  ui.click('[data-action="close-profile"]');
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$(inspect));
  assert.equal(ui.$('#studyQuestion').textContent,question);assert.equal(ui.$('#studyAnswer').textContent,answer);
  assert.equal(JSON.stringify(ui.win.localStorage),before);
  ui.click(pause);assert.match(ui.$(start).textContent,/Resume additional references/);
  assert.equal(ui.win.document.activeElement,ui.$(start));
 }finally{ui.close();}
});
test('additional and primary tasting practice retain distinct paused checkpoints in the same tab and after reload',async()=>{
 const url='?family=Spirit&q=marzipan&tasting=1&tastingStage=Additional+references';
 const ui=await mount(url);let refName,refAnswer,stored;
 try{
  ui.click(start);ui.click(reveal);refName=ui.$('#studyQuestion').textContent;refAnswer=ui.$('#studyAnswer').textContent;ui.click(pause);
  select(ui,'');assert.equal(ui.$(start).textContent,'Study selection (1)');assert.equal(ui.$(start).disabled,false);
  ui.click(start);ui.click(reveal);assert.match(ui.$('#studyTitle').textContent,/Study selection/);assert.notEqual(ui.$('#studyAnswer').textContent,refAnswer);ui.click(pause);
  assert.match(ui.$(start).textContent,/Resume tasting/);
  select(ui,'Additional references');assert.match(ui.$(start).textContent,/Resume additional references/);
  ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,refName);assert.equal(ui.$('#studyAnswer').textContent,refAnswer);ui.click(pause);
  stored=Object.fromEntries(Array.from({length:ui.win.sessionStorage.length},(_,i)=>ui.win.sessionStorage.key(i)).map(k=>[k,ui.win.sessionStorage.getItem(k)]));
  const checkpoint=JSON.parse(stored['voodoo:study-session:v1']);
  assert.ok(checkpoint.rounds.reference);assert.ok(checkpoint.rounds.tasting);
  assert.doesNotMatch(checkpoint.rounds.reference.key,/https:|marzipan|juniper|blood orange/i,'checkpoint must not include answer/source text');
 }finally{ui.close();}
 const next=await mount(url,{sessionStorage:stored});
 try{
  assert.match(next.$(start).textContent,/Resume additional references/);next.click(start);assert.equal(next.$('#studyQuestion').textContent,refName);assert.equal(next.$('#studyAnswer').textContent,refAnswer);next.click(pause);
  select(next,'');assert.match(next.$(start).textContent,/Resume tasting/);
 }finally{next.close();}
});
test('all additional tasting references remain eligible in unique bounded rounds without recordings of performance',async()=>{
 const ui=await mount('?tasting=1&tastingStage=Additional+references');
 try{
  assert.equal(ui.$(start).textContent,'Study additional references ('+EXPECTED_REFERENCE_TOTAL+')');
  const seen=new Set(),before=JSON.stringify(ui.win.localStorage);
  ui.click(start);
  for(const length of expectedRounds(EXPECTED_REFERENCE_TOTAL)){
   for(let i=0;i<length;i++){
    const name=ui.$('#studyQuestion').textContent;assert.ok(!seen.has(name),name);seen.add(name);
    assert.match(ui.$('#studyProgress').textContent,new RegExp((i+1)+' of '+length));
    ui.click(reveal);assert.match(ui.$('#studyAnswer').textContent,/Additional independent tasting/);
    ui.click('[data-action="study-next"]');
   }
   if(seen.size<EXPECTED_REFERENCE_TOTAL)ui.click('[data-action="study-continue"]');
  }
  assert.equal(seen.size,EXPECTED_REFERENCE_TOTAL);assert.equal(ui.$('[data-action="study-continue"]'),null);
  assert.equal(JSON.stringify(ui.win.localStorage),before);
 }finally{ui.close();}
});
