import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')).dishes;
const dish=id=>food.find(d=>d.id===id);
const picker='#profilePairingJumpSelect';
const card=id=>'#profilePairings [data-pairing-dish="'+id+'"]';
const badge=id=>card(id)+' [data-pairing-service]';
const option=(ui,id)=>[...ui.$(picker).options].find(o=>o.value===id);
test('recorded menu service labels are exact for exceptional paired dishes, not regular dishes or inferred hours',async()=>{
 const ui=await mount('?drink=san-pellegrino');try{
  for(const id of ['steak-eggs','avocado-toast','crawfish-benedict','fried-chicken-lunch-special','holy-sunday']){
   const d=dish(id),b=ui.$(badge(id));assert.ok(b,id);assert.equal(b.hidden,false,id);
   assert.ok(b.textContent.includes(d.service),id);assert.ok(b.textContent.includes(d.checkedAt),id);
   assert.match(b.textContent,/Recorded menu.*confirm current service/i);
   assert.equal(option(ui,id).textContent,d.name+' · '+d.service,id);
  }
  for(const id of ['raw-oysters','roast-chicken','ribeye'].filter(id=>ui.$(card(id)))){
   const b=ui.$(badge(id));assert.ok(b);assert.equal(b.hidden,true);assert.equal(option(ui,id).textContent,dish(id).name);
  }
  const before=ui.win.location.href;ui.click('[data-action="profile-pairing-picker"]');
  assert.equal(ui.win.document.activeElement,ui.$(picker));assert.equal(ui.win.location.href,before);
 }finally{ui.close();}
});
test('short source-backed selected special shows its exact recorded service without claiming current availability',async()=>{
 const ui=await mount('?drink=abita-root-beer&dish=thursday-prime-rib');try{
  const d=dish('thursday-prime-rib'),text=ui.$('#profileService .service-pairings [data-pairing-service]').textContent;
  assert.ok(text.includes(d.service));assert.ok(text.includes(d.checkedAt));assert.match(text,/Recorded menu.*confirm current service/i);
  assert.equal(ui.$(picker),null);assert.match(ui.$(badge(d.id)).textContent,/Thursday special \(Dine-in only\)/i);
  assert.match(ui.$('#profileService .service-pairings').textContent,/house-smoked beef/i);
 }finally{ui.close();}
});
test('optional food recovery updates only exact scope and option labels without replacing active profile state',async()=>{
 let unavailable=true;
 const ui=await mount('?drink=san-pellegrino',{fetch:async path=>String(path).includes('data/food.json')&&unavailable?new Response('no',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>ui.$(picker)&&ui.$(card('steak-eggs')+' .pairing-explore').disabled);
  const field=ui.$(picker),target=ui.$(card('steak-eggs')),oldBadge=ui.$(badge('steak-eggs')),oldOption=option(ui,'steak-eggs');
  assert.ok(oldBadge);assert.equal(oldBadge.hidden,true);assert.equal(oldOption.textContent,dish('steak-eggs').name);
  field.value='steak-eggs';field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));ui.click('[data-action="profile-jump-pairing"]');
  assert.equal(ui.win.document.activeElement,target);const href=ui.win.location.href;
  unavailable=false;ui.click('[data-action="retry-food"]');target.focus();
  await until(()=>!ui.$(card('steak-eggs')+' .pairing-explore').disabled);
  assert.equal(ui.$(picker),field);assert.equal(ui.$(card('steak-eggs')),target);assert.equal(ui.$(badge('steak-eggs')),oldBadge);
  assert.equal(option(ui,'steak-eggs'),oldOption);assert.equal(oldBadge.hidden,false);assert.match(oldBadge.textContent,/Recorded menu.*Brunch/i);
  assert.equal(field.value,'steak-eggs');assert.equal(ui.win.location.href,href);assert.equal(ui.win.document.activeElement,target);
  assert.equal(ui.$(card('steak-eggs')+' [data-action="profile-return-pairing-picker"]').hidden,false);
 }finally{ui.close();}
});
