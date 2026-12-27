import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog,explicitStrengthUnitEvidence} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),abv='Which has higher ABV Eagle Rare 10 Year or W.L. Weller Antique 107?',proof='Which has higher proof Eagle Rare 10 Year or W.L. Weller Antique 107?',proofOnly='Which has higher proof Bernheim Original Wheat Whiskey or Mellow Corn?',start='[data-action="study-start-strength-source"]',ordinary='[data-action="study-start-strength"]',inspect='[data-action="study-open-profile"]',checkpoint='voodoo:study-session:v1';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(start);}
for(const [query,unit,names] of [[abv,'ABV',['Eagle Rare 10 Year','W.L. Weller Antique 107']],[proofOnly,'proof',['Bernheim Original Wheat Whiskey','Mellow Corn']]])test('exact named strength pair recalls only explicitly supported '+unit+' with local source inspection',async()=>{
 const u=await mount();try{const b=submit(u,query),route=u.win.location.href;assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.match(b.textContent,new RegExp('Study named '+unit+' \\(2\\)','i'));assert.equal(u.$(ordinary).hidden,true);b.click();const seen=[];
  for(let i=0;i<2;i++){
   const name=u.$('#studyQuestion').textContent,e=entries.find(x=>x.name===name),numeric=unit==='ABV'?e.strength.abv+'% ABV':e.strength.proof+' proof';seen.push(name);
   assert.match(u.$('#studyPanel').textContent,new RegExp('explicitly sourced '+unit,'i'));assert.equal(u.$('#studyAnswer'),null);u.click('[data-action="study-reveal"]');const ans=u.$('#studyAnswer');assert.equal(ans.querySelector('strong').textContent,numeric);assert.match(ans.textContent,/not verified venue strength or serving size/i);assert.ok(ans.querySelector('a[href]'));assert.doesNotMatch(ans.querySelector('p strong').parentElement.textContent,unit==='ABV'?/proof/i:/ABV/i);
   u.click(inspect);await until(()=>u.win.document.activeElement.id==='profileServiceStrength');const source=u.$('#profileServiceStrength [data-named-strength-study]');assert.ok(source);assert.match(source.textContent,new RegExp(unit,'i'));assert.ok(source.textContent.includes(numeric));assert.ok(source.querySelector('a[href]'));
   u.click('.profile-back');await until(()=>u.win.document.activeElement?.matches(inspect));assert.equal(u.$('#studyQuestion').textContent,name);if(i===0){u.click('[data-action="study-next"]');await until(()=>u.$('#studyQuestion').textContent!==name);}
  }
  assert.deepEqual(seen.sort(),names.sort());assert.equal(u.win.location.href,route);
 }finally{u.close();}
});
test('named ABV and proof checkpoints are separate from each other and broader source strengths',async()=>{
 const u=await mount('?family=Whiskey&strength=reference-source-matched');let route,storage,name,answer;try{
  u.click(ordinary);u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');submit(u,abv).click();name=u.$('#studyQuestion').textContent;u.click('[data-action="study-reveal"]');answer=u.$('#studyAnswer').textContent;u.click('[data-action="study-exit"]');
  submit(u,proof).click();u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');const raw=JSON.parse(u.win.sessionStorage.getItem(checkpoint));
  assert.ok(raw.rounds['strength-source:named:abv']);assert.ok(raw.rounds['strength-source:named:proof']);assert.ok(raw.rounds['strength:reference-source-matched']);assert.ok(raw.rounds['strength-source:named:abv'].sourceFingerprint);
  route=u.win.location.search;storage=Object.fromEntries(Object.entries(u.win.sessionStorage));
 }finally{u.close();}
 const v=await mount(route,{sessionStorage:storage});try{assert.match(v.$(start).textContent,/Resume named proof/);submit(v,'Study ABV of Eagle Rare 10 Year and W.L. Weller Antique 107');assert.match(v.$(start).textContent,/Resume named ABV/);assert.equal(v.win.document.activeElement,v.$(start));assert.doesNotMatch(v.$('#drinkQuestionJump').textContent,/45%|53\.5%/);v.click(start);assert.equal(v.$('#studyQuestion').textContent,name);assert.equal(v.$('#studyAnswer').textContent,answer);v.click('[data-action="study-exit"]');submit(v,'');assert.match(v.$(ordinary).textContent,/Resume reference strengths/);}
 finally{v.close();}
});
test('alternate market, recipe, missing or wrong-unit explicit source and excluded membership do not create named strength cards',async()=>{
 const u=await mount();try{for(const q of ['Which has higher ABV Monkey Shoulder or The Glenlivet 12 Year?','Which has higher ABV Bernheim Original Wheat Whiskey or Mellow Corn?','Which has higher proof Aperol or Licor 43 Original?','Which has higher ABV Aperol Spritz or Aperol?','Which has higher proof Eagle Rare or W.L. Weller Antique 107?']){const b=submit(u,q);assert.equal(b.hidden,true,q);assert.equal(b.disabled,true,q);}}
 finally{u.close();}
 const v=await mount('?family=Wine');try{assert.equal(submit(v,abv).disabled,true);}finally{v.close();}
});

test('explicit unit evidence never converts proof or ABV into a separately confirmed number',()=>{
 const find=id=>entries.find(e=>e.id===id);
 for(const [id,yes,no] of [['bernheim-original-wheat-whiskey','proof','abv'],['aperol','abv','proof'],['basil-hayden','proof','abv']]){
  assert.ok(explicitStrengthUnitEvidence(find(id),yes).length,id);assert.equal(explicitStrengthUnitEvidence(find(id),no).length,0,id);
 }
 assert.ok(explicitStrengthUnitEvidence(find('makers-mark'),'abv').length);assert.ok(explicitStrengthUnitEvidence(find('makers-mark'),'proof').length);
 assert.equal(explicitStrengthUnitEvidence(find('monkey-shoulder'),'abv').length,0);
});
test('named sourced proof inspection reload restores exact revealed card and requested unit',async()=>{
 const u=await mount('?q='+encodeURIComponent(proofOnly));let route,initialHistory,initialBackEntry,sessionStorage,name,answer;
 try{u.click(start);u.click('[data-action="study-reveal"]');name=u.$('#studyQuestion').textContent;answer=u.$('#studyAnswer').textContent;const backRoute=u.win.location.search;u.click(inspect);await until(()=>u.win.document.activeElement.id==='profileServiceStrength');
  route=u.win.location.search;initialHistory=structuredClone(u.win.history.state);sessionStorage=Object.fromEntries(Object.entries(u.win.sessionStorage));u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));initialBackEntry={route:backRoute,state:structuredClone(u.win.history.state)};
 }finally{u.close();}
 const v=await mount(route,{initialHistory,initialBackEntry,sessionStorage});try{assert.match(v.$('.profile-back-label').textContent,/Back to practice/);await until(()=>v.win.document.activeElement.id==='profileServiceStrength');assert.match(v.$('[data-named-strength-study]').textContent,/Explicitly sourced proof/);v.click('.profile-back');await until(()=>v.win.document.activeElement?.matches(inspect));assert.equal(v.$('#studyQuestion').textContent,name);assert.equal(v.$('#studyAnswer').textContent,answer);}
 finally{v.close();}
});
