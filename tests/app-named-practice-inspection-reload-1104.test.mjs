import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const cases=[
 {name:'primary finish',query:'Compare finish of Monkey Shoulder and The Glenlivet 12 Year',mode:'tasting',focus:'profileTasting',start:'[data-action="study-start"]',slot:'tasting:named:Finish',verify:u=>assert.equal(u.$('#profileTasting [data-primary-tasting-stage]').dataset.primaryTastingStage,'Finish')},
 {name:'independent finish',query:'Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year',mode:'reference',focus:'profileIndependentTasting',start:'[data-action="study-start"]',slot:'reference:named:Finish',verify:u=>assert.match(u.$('#profileIndependentTasting h3').textContent,/finish first/i)},
 {name:'original glass and garnish',query:'Compare original glass and garnish for The Big Lebowski and Turbo Lover Espresso Martini',mode:'build-field',focus:'training-field-presentation',start:'[data-action="study-start-build-field"]',slot:'build-field:named:presentation',verify:u=>assert.equal(u.$('#profileTraining').open,true)},
];
const inspect='[data-action="study-open-profile"]';
async function capture(c){
 const u=await mount('?q='+encodeURIComponent(c.query));try{
  u.click(c.start);u.click('[data-action="study-reveal"]');
  const name=u.$('#studyQuestion').textContent,answer=u.$('#studyAnswer').textContent,collectionRoute=u.win.location.search,local=JSON.stringify(u.win.localStorage);
  u.click(inspect);await until(()=>u.win.document.activeElement?.id===c.focus);c.verify(u);
  const snapshot=structuredClone(u.win.history.state),route=u.win.location.search,sessionStorage=Object.fromEntries(Object.entries(u.win.sessionStorage));
  // Inspecting an answer updates the collection history entry before pushing the profile.
  u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  const initialBackEntry={route:collectionRoute,state:structuredClone(u.win.history.state)};
  return {name,answer,route,local,snapshot,initialBackEntry,sessionStorage};
 }finally{u.close();}
}
for(const c of cases)test('reload the exact revealed named '+c.name+' inspection, Back returns to the same answer without an extra Resume tap',async()=>{
 const data=await capture(c);
 const u=await mount(data.route,{initialHistory:data.snapshot,initialBackEntry:data.initialBackEntry,sessionStorage:data.sessionStorage});
 try{
  assert.match(u.$('.profile-back-label').textContent,/Back to practice/);await until(()=>u.win.document.activeElement?.id===c.focus);
  c.verify(u);assert.equal(JSON.stringify(u.win.localStorage),data.local);
  u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open')&&u.win.document.activeElement?.matches(inspect));
  assert.equal(u.$('#studyQuestion').textContent,data.name);assert.equal(u.$('#studyAnswer').textContent,data.answer);
  assert.equal(u.win.location.search,data.initialBackEntry.route);
 }finally{u.close();}
});
test('direct profile route, forged history identity or changed checkpoint never resumes or reveals named practice',async()=>{
 const c=cases[0],data=await capture(c),storageKey='voodoo:study-session:v1';
 for(const variant of ['direct','marker','mode','key','noBack','checkpoint','unrevealed']){
  const initial=structuredClone(data.snapshot),storage={...data.sessionStorage};
  if(variant==='marker')initial.voodoo.returnId='old-forester-100-proof';
  if(variant==='mode')initial.voodoo.returnOrigin.namedMode='reference';
  if(variant==='key')initial.voodoo.returnOrigin.namedKey+='changed';
  if(variant==='checkpoint'||variant==='unrevealed'){const value=JSON.parse(storage[storageKey]);if(variant==='checkpoint')value.rounds[c.slot].key+='changed';else value.rounds[c.slot].revealed=false;storage[storageKey]=JSON.stringify(value);}
  const u=await mount(data.route,{initialHistory:variant==='direct'?undefined:initial,initialBackEntry:['direct','noBack'].includes(variant)?undefined:data.initialBackEntry,sessionStorage:storage});
  try{assert.equal(u.$('.profile-back-label').textContent,'Library',variant);assert.equal(u.$('#studyAnswer'),null,variant);assert.equal(u.$('#profileTasting [data-primary-tasting-stage]').dataset.primaryTastingStage,'Palate',variant);}
  finally{u.close();}
 }
});
