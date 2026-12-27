import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const snap=u=>structuredClone(u.win.history.state);
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('individual original-field jump survives immediate reload, including exact field and disclosure',async()=>{
 const u=await mount('?drink=the-big-lebowski');let saved,route;try{
  u.click('[data-action="training-build-jump"]');u.click('#training-jump-presentation');assert.equal(u.win.document.activeElement.id,'training-field-presentation');saved=snap(u);route=u.win.location.search;assert.equal(saved.voodoo.trainingFocus,'field-presentation');assert.equal(saved.voodoo.trainingOpen,true);
 }finally{u.close();}
 const v=await mount(route,{initialHistory:saved});try{await until(()=>v.win.document.activeElement.id==='training-field-presentation');assert.equal(v.$('#profileTraining').open,true);}finally{v.close();}
});
test('named missing comparison source return lands on separate exact field immediately and after reload',async()=>{
 const u=await mount();let saved,route;try{
  submit(u,'Compare original glass and garnish for Bellini and The Big Lebowski').click();await until(()=>u.win.document.activeElement.id==='compareBuildGapTitle');u.click('[data-action="compare-open-single-build"]');await until(()=>u.win.document.activeElement.id==='training-field-presentation');saved=snap(u);route=u.win.location.search;assert.equal(saved.voodoo.trainingFocus,'field-presentation');assert.equal(saved.voodoo.trainingOpen,true);
 }finally{u.close();}
 const v=await mount(route,{initialHistory:saved});try{await until(()=>v.win.document.activeElement.id==='training-field-presentation');assert.equal(v.$('#profileTraining').open,true);}finally{v.close();}
});
test('closing original source immediately clears hidden field focus and never reopens it',async()=>{
 const u=await mount('?drink=the-big-lebowski');let saved,route;try{
  u.click('[data-action="training-build-jump"]');u.click('#training-jump-presentation');u.click('#profileTraining > summary');saved=snap(u);route=u.win.location.search;assert.equal(saved.voodoo.trainingOpen,false);assert.notEqual(saved.voodoo.trainingFocus,'field-presentation');
 }finally{u.close();}
 const v=await mount(route,{initialHistory:saved});try{assert.equal(v.$('#profileTraining').open,false);assert.notEqual(v.win.document.activeElement.id,'training-field-presentation');}finally{v.close();}
});
test('deliberate later focus clears previous field; forged focus tokens never open hidden or unrelated fields',async()=>{
 const u=await mount('?drink=the-big-lebowski');let saved,route;try{u.click('[data-action="training-build-jump"]');u.click('#training-jump-ice');u.$('.profile-back').focus();assert.equal(u.win.document.activeElement,u.$('.profile-back'));saved=snap(u);route=u.win.location.search;assert.equal(saved.voodoo.trainingFocus,'');}finally{u.close();}
 for(const change of [{trainingOpen:true,trainingFocus:'#profileTitle'},{trainingOpen:false,trainingFocus:'field-ice'}]){const v=await mount(route,{initialHistory:{voodoo:{...saved.voodoo,...change}}});try{assert.notEqual(v.win.document.activeElement.id,'training-field-ice');assert.notEqual(v.win.document.activeElement.id,'profileTitle');assert.equal(v.$('#profileTraining').open,change.trainingOpen);}finally{v.close();}}
});
