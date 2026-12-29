import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as p from '../js/provenance.js';
import {strengthScope,sourceMatchedStrength,referenceStrengthStudyEligible,explicitStrengthUnitEvidence} from '../js/catalog.js';
import {mount,until} from './app-fixture.mjs';
const d=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
const expected={'laurent-perrier-brut-champagne':12,'perrier-jouet':12.5,taittinger:12.5,'veuve-clicquot-yellow-label':12.5,'veuve-clicquot-rose':12.5,'laurent-perrier-rose-brut':12,'moet-chandon':12};
test('seven specific non-vintage review listings expose dated ABV evidence rather than assigning a vintage or venue number',()=>{
 assert.equal(typeof p.getNonVintageStrengthReference,'function');
 assert.deepEqual(new Set(d.filter(e=>p.getNonVintageStrengthReference(e)&&p.getNonVintageStrengthReference(e).kind!=='producer').map(e=>e.id)),new Set(Object.keys(expected)));
 for(const [id,abv] of Object.entries(expected)){
  const e=d.find(x=>x.id===id),ref=p.getNonVintageStrengthReference(e);
  assert.equal(ref.abv,abv);assert.equal(ref.vintage,undefined);assert.match(ref.scopeLabel,/NV.*(?:tasting|issue)/i);assert.match(ref.supports,/not.*venue/i);assert.match(ref.url,/^https:\/\//);
  assert.equal(p.getVintageStrengthReference(e),null);assert.equal(e.strength.abv,undefined);assert.equal(e.strength.proof,undefined);assert.equal(strengthScope(e.strength),'unconfirmed');assert.equal(sourceMatchedStrength(e),false);assert.equal(referenceStrengthStudyEligible(e),false);assert.deepEqual(explicitStrengthUnitEvidence(e,'abv'),[]);
  for(const bad of [{...e,name:e.name+' changed'},{...e,duplicateOf:'other'},{...e,menu:{...e.menu,status:'not-found'}},{...e,strength:{...e.strength,abv}},{...e,research:{...e.research,profileLevel:'different'}}])assert.equal(p.getNonVintageStrengthReference(bad),null);
 }
});
test('exact named NV strength answer, source and label checklist distinguish dated review from a current bottle or vintage',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Perrier-Jouet Grand Brut Champagne NV'));
 try{
  const text=u.$('#drinkQuestionJump').textContent;assert.match(text,/NV.*October 1, 2024 issue.*12\.5% ABV.*review listing only.*check bottle/i);assert.doesNotMatch(text,/documented vintage only|25 proof/i);
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');assert.match(u.$('.profile-hero__strength strong').textContent,/Check bottle vintage/);
  assert.match(u.$('[data-requested-nonvintage-strength]').textContent,/not the current venue bottle/i);
  u.click('[data-action="service-strength-source-jump"]');const evidence=u.$('[data-nonvintage-strength-reference]');assert.match(evidence.textContent,/non-vintage.*October 1, 2024 issue.*12\.5% ABV.*not confirmation of the current venue bottle/i);assert.equal(u.win.document.activeElement.id,'profileProductStrengthEvidenceTitle');
  assert.match(evidence.querySelector('a').href,/perrier-jouet-nv-grand-brut-champagne-454075/);
  let copied='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied=t}});u.click('[data-action="copy-profile-label-checklist"]');await until(()=>!!copied);
  assert.match(copied,/Documented non-vintage review listing:.*12\.5% ABV.*not the current venue bottle/i);assert.match(copied,/Non-vintage source: https:\/\/www\.wineenthusiast\.com/);assert.doesNotMatch(copied,/Documented producer vintage:|25 proof|Recorded product reference:/);
 }finally{u.close();}
});
test('non-vintage proof and comparisons still do not produce numeric ranking; no source inferred for Caymus',async()=>{
 for(const [question,expected] of [['Proof of Perrier-Jouet Grand Brut Champagne NV',/No exact proof assigned/i],['Which has higher ABV Perrier-Jouet Grand Brut Champagne NV or Veuve Clicquot Rose Brut Champagne NV?',/no numeric ranking/i],['ABV of Caymus Napa Valley Cabernet Sauvignon',/Vintage \/ label needed/i]]){
  const u=await mount('?q='+encodeURIComponent(question));try{assert.match(u.$('#drinkQuestionJump').textContent,expected);assert.doesNotMatch(u.$('#drinkQuestionJump').textContent,/\d+(?:\.\d+)?% ABV|\d+(?:\.\d+)? proof/);}finally{u.close();}
 }
});
test('all seven review sources round-trip from ordinary profile and copy without private query or observed value',async()=>{
 for(const [id,abv] of Object.entries(expected)){
  const u=await mount('?drink='+id+'&q=synthetic%20private%20query');try{
   const button=u.$('[data-action="profile-strength-source-jump"]');assert.match(button.textContent,/NV reference/);u.click('[data-action="profile-strength-source-jump"]');assert.match(u.$('[data-nonvintage-strength-reference]').textContent,new RegExp(String(abv).replace('.','\\.')+'% ABV'));
   assert.equal(u.win.document.activeElement.id,'profileProductStrengthEvidenceTitle');
   u.click('[data-action="profile-strength-source-return"]');assert.equal(u.win.document.activeElement,button);
   let copied='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied=t}});u.click('[data-action="copy-profile-label-checklist"]');await until(()=>!!copied);
   assert.ok(copied.includes(p.getNonVintageStrengthReference(d.find(e=>e.id===id)).url));
   assert.match(copied,/Observed label \/ vintage \/ batch: \nObserved ABV \/ proof: \nPackage \/ date: /);
   assert.doesNotMatch(copied,/synthetic private query|Recorded product reference:|Documented producer vintage:|\b\d+(?:\.\d+)? proof\b/i);
  }finally{u.close();}
 }
});
