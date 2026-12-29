import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {pairingGuidance} from '../js/pairing-guidance.js';
const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
const choose=async(ui,id)=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const s=ui.$('#tablePairingSelect');s.value=id;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const action='[data-action="study-start-table-pairing"]';
const reference='Confirm the bottle or recipe first; this match uses the reference profile.';
const heat='Alcohol may intensify chile heat. Adjust the sauce or choose a nonalcoholic alternative if heat-sensitive.';
const reasons=(entry,ids)=>ids.map(id=>entry.pairings.restaurant.find(p=>p.dishId===id).reason);
const count=(element,phrase)=>element.textContent.split(phrase).length-1;
test('two-dish practice states the reference caution once, keeps steak-only heat and both sources',async()=>{
 const ui=await mount('?dish=voodoo-brunch-burger&family=Beer&q=Spearfish');
 try{
  await choose(ui,'hanger-steak');assert.match(ui.$(action).textContent,/Study both dishes \(1\)/);
  ui.click(action);ui.click('[data-action="study-reveal"]');
  const answer=ui.$('#studyAnswer'),entry=catalog.entries.find(e=>e.id==='spearfish-amber');
  const sections=[...answer.querySelectorAll('.study-table-reason')],evidence=[...answer.querySelectorAll('.study-table-pair-evidence')];
  assert.equal(sections.length,2);assert.equal(evidence.length,2);
  assert.equal(count(answer,reference),1);
  const common=answer.querySelector('.study-shared-pairing-cautions');assert.ok(common);assert.match(common.textContent,/Consider for both dishes/);assert.equal(count(common,reference),1);
  assert.equal(count(common,heat),0);assert.equal(count(sections[0],heat),0);assert.equal(count(sections[1],heat),1);
  for(const [i,reason] of reasons(entry,['voodoo-brunch-burger','hanger-steak']).entries()){assert.ok(sections[i].textContent.includes(reason));assert.equal(evidence[i].querySelector('h4').textContent,sections[i].querySelector('h4').textContent+' · evidence');assert.ok(evidence[i].querySelector('.source-links a'));}
  ui.click('[data-action="study-exit"]');assert.match(ui.$(action).textContent,/Resume both dishes/);ui.click(action);assert.equal(count(ui.$('#studyAnswer'),reference),1);
 }finally{ui.close();}
});
test('shared table card states exact heat warning once without losing either reason',async()=>{
 const ui=await mount('?dish=wings&family=Whiskey&q=High+West+Campfire');
 try{
  await choose(ui,'ribeye');
  const card=ui.$('.table-pairing-open[data-drink-id="high-west-campfire"]').closest('.table-pairing-card');
  const entry=catalog.entries.find(e=>e.id==='high-west-campfire'),sections=[...card.querySelectorAll('.table-pairing-reason:not(.table-pairing-shared-cautions)')];
  assert.equal(count(card,heat),1);const common=card.querySelector('.table-pairing-shared-cautions');assert.ok(common);assert.match(common.textContent,/Consider for both dishes/);assert.equal(count(common,heat),1);
  for(const [i,reason] of reasons(entry,['wings','ribeye']).entries()){assert.ok(sections[i].textContent.includes(reason));assert.equal(count(sections[i],heat),0);}
 }finally{ui.close();}
});
test('pure partition uses exact strings only, keeps first source order and does not change original inputs',async()=>{
 const guidance=await import('../js/pairing-guidance.js');
 assert.equal(typeof guidance.splitSharedPairingCautions,'function');
 const a=['Case','same','first','same','other'],b=['case','other','same','second'];
 assert.deepEqual(guidance.splitSharedPairingCautions(a,b),{shared:['same','other'],first:['Case','first'],second:['case','second']});
 assert.deepEqual(a,['Case','same','first','same','other']);assert.deepEqual(b,['case','other','same','second']);
 assert.deepEqual(guidance.splitSharedPairingCautions(['a'],['b']),{shared:[],first:['a'],second:['b']});
 assert.deepEqual(guidance.splitSharedPairingCautions([],[]),{shared:[],first:[],second:[]});
});
test('all real active drink/dish pairs retain the exact caution set for each source',async()=>{
 const {splitSharedPairingCautions}=await import('../js/pairing-guidance.js');
 assert.equal(typeof splitSharedPairingCautions,'function');
 const food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
 const active=new Set(food.dishes.filter(d=>!d.replacedBy).map(d=>d.id));
 let n=0;for(const e of catalog.entries.filter(x=>!x.duplicateOf)){const pairs=e.pairings.restaurant.filter(p=>active.has(p.dishId));for(let i=0;i<pairs.length;i++)for(let j=i+1;j<pairs.length;j++){const a=pairingGuidance(e,pairs[i]),b=pairingGuidance(e,pairs[j]),r=splitSharedPairingCautions(a,b);assert.deepEqual(new Set([...r.shared,...r.first]),new Set(a));assert.deepEqual(new Set([...r.shared,...r.second]),new Set(b));n++;}}
 // Five distinct new NA relationships pair with their existing 7, 11, 5, 12 and 35 dish relationships: 70 additional intersections.
 // Exact additive wine waves contribute 16 Filet, 35 Chicken and Biscuit, 37 Wood-Fired Oysters and 41 Jambalaya intersections.
 assert.equal(n,1405+7+11+5+12+35+16+35+37+41);
});
