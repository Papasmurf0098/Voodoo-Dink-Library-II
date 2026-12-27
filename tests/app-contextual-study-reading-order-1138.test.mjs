import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const route=q=>'?q='+encodeURIComponent(q);
for(const [q,id] of [['Which is cheaper Bellini or Aperol Spritz?','compareMenuPriceHeading'],['Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year','compareIndependentTastingTitle']])test('contextual study scrolls its clipped preceding control into the reader without losing source heading focus: '+id,async()=>{
 const calls=[],u=await mount(route(q),{onScrollIntoView:(id)=>calls.push(id)});try{
  const original=u.win.HTMLElement.prototype.getBoundingClientRect;
  u.win.HTMLElement.prototype.getBoundingClientRect=function(){if(this.id==='compareStudyPrepareSlot')return {top:50,bottom:150,height:100};if(this.classList.contains('profile-scroll'))return {top:120,bottom:500,height:380};return original.call(this);};
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id===id);const h=u.$('#'+id),slot=u.$('#compareStudyPrepareSlot');
  assert.equal(h.previousElementSibling,slot);assert.equal(slot.querySelectorAll('[data-action="compare-study-prepare"]').length,1);assert.ok(calls.indexOf(id)>=0);assert.equal(calls[calls.indexOf(id)+1],'compareStudyPrepareSlot');
 }finally{u.close();}
});
