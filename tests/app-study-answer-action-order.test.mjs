import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const next='[data-action="study-next"]',reveal='[data-action="study-reveal"]',inspect='[data-action="study-open-profile"]';
const precedes=(a,b)=>Boolean(a.compareDocumentPosition(b)&4);
const cases=[
 ['primary tasting','?q=belle+glos+clark','[data-action="study-start"]','.source-links','p'],
 ['focused original field','?scope=favorites&training=1&trainingField=presentation','[data-action="study-start-build-field"]','.training-source-link','ul'],
 ['whole original build','?q=big+lebowski','[data-action="study-start-build"]','.training-source-link','.training-build-grid'],
 ['independent review','?tasting=1&tastingStage=Additional+palate+%2F+texture&q=neem','[data-action="study-start"]','.training-source-link','p'],
 ['single dish pairing','?dish=hanger-steak&family=Water','[data-action="study-start-pairing"]','.pairing-editorial-evidence, .source-links','p'],
 ['style education','?family=Whiskey&category=Bourbon','[data-action="study-start-style"]','.source-links','p'],
];
for(const [name,route,start,source,body] of cases)test(name+' answer actions follow recall material but precede source links',async()=>{
 const ui=await mount(route,name==='focused original field'?{storage:{'nightcap:v2:favorites':['the-big-lebowski']}}:{});
 try{
  const startButton=ui.$(start);assert.ok(startButton&&!startButton.disabled);
  if(name==='style education')ui.$('#styleGuide').open=true;
  ui.click(start);
  assert.equal(ui.$('#studyAnswer'),null);
  assert.equal(ui.win.document.querySelectorAll(next).length,1);
  ui.click(reveal);
  const answer=ui.$('#studyAnswer'),action=ui.$(next),sourceElement=answer.querySelector(source);assert.ok(sourceElement,name);
  assert.ok(answer.contains(action),'one action group within answer');
  assert.ok(precedes(answer.querySelector(body),action),'recall material first');
  assert.ok(precedes(action,sourceElement),'action before optional source');
  assert.equal(ui.win.document.querySelectorAll(next).length,1);
  assert.equal(ui.win.document.activeElement,answer);
  const title=ui.$('#studyQuestion').textContent, sourceHref=sourceElement.matches('a')?sourceElement.getAttribute('href'):sourceElement.querySelector('a')?.getAttribute('href');
  if(ui.$(inspect)){ui.click(inspect);ui.click('.profile-back');await until(()=>ui.win.document.activeElement?.matches(inspect));assert.equal(ui.$('#studyQuestion').textContent,title);}
  const after=ui.$('#studyAnswer').querySelector(source);assert.equal(after.matches('a')?after.getAttribute('href'):after.querySelector('a')?.getAttribute('href'),sourceHref);
  ui.click(next);assert.equal(ui.win.document.activeElement,ui.$('#studyQuestion'));
 }finally{ui.close();}
});
test('two-dish practice shows both distinct reasons and shared cautions before the one action group, with dish-specific evidence after',async()=>{
 const ui=await mount('?dish=voodoo-brunch-burger&family=Water');
 try {
  ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);
  const field=ui.$('#tablePairingSelect');field.value='hanger-steak';field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  ui.click('[data-action="study-start-table-pairing"]');ui.click(reveal);
  const answer=ui.$('#studyAnswer'),action=ui.$(next);
  const reasons=[...answer.querySelectorAll('.study-table-reason')],evidence=[...answer.querySelectorAll('.study-table-pair-evidence')];
  assert.equal(reasons.length,2);assert.equal(evidence.length,2);
  for(const [i,name] of ['Voodoo Brunch Burger','Hanger Steak'].entries()){
   assert.equal(reasons[i].querySelector('h4').textContent,name);
   assert.equal(evidence[i].querySelector('h4').textContent,name+' · evidence');
   assert.ok(precedes(reasons[i],action));assert.ok(precedes(action,evidence[i]));
   assert.ok(evidence[i].querySelector('.source-links a'));
  }
  assert.equal(answer.querySelectorAll(next).length,1);
  const cautions=answer.querySelector('.study-shared-pairing-cautions');if(cautions)assert.ok(precedes(cautions,action));
  const snapshot=answer.textContent;ui.click(inspect);ui.click('.profile-back');await until(()=>ui.win.document.activeElement?.matches(inspect));
  assert.equal(ui.$('#studyAnswer').textContent,snapshot);
 }finally{ui.close();}
});
