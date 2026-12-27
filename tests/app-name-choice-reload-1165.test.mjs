import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
const route=q=>'?q='+encodeURIComponent(q),back='#nameChoiceReturn',buttons=(u,id)=>[...u.$(id).querySelectorAll('button')];
test('resolved food choice survives optional menu failure and same-history reload, reactivating only after exact menu retry',async()=>{
 const original=await mount(route('How much is Watermelon?'));let prior,current,initialHistory;
 try{buttons(original,'#menuPriceNameChoices')[0].click();current=original.win.location.href;initialHistory=original.win.history.state;original.win.history.back();await until(()=>original.win.location.href!==current);prior={route:original.win.location.href,state:original.win.history.state};}finally{original.close();}
 let n=0;const u=await mount(new URL(current).search,{initialBackEntry:prior,initialHistory,fetch:async p=>p.endsWith('food.json')&&++n===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});try{assert.equal(u.$(back).hidden,true);await until(()=>!u.$('#foodProgramQueryRetry').hidden);u.click('#foodProgramQueryRetry');await until(()=>!u.$(back).hidden);assert.match(u.$('#foodProgramQueryJump').textContent,/Watermelon Salad/);u.click(back);await until(()=>u.win.location.href===prior.route);await until(()=>u.win.document.activeElement.textContent==='Food · Watermelon Salad');}finally{u.close();}
});
test('reloading original history preserves exact focus for first, catalog and mixed name choices after Forward and in-app Return',async()=>{
 for(const [q,group,label] of [['Which has higher proof Weller or Bernheim?','#comparisonFirstNameChoices','W.L. Weller Special Reserve'],['What proof is Weller?','#availabilityNameChoices','W.L. Weller Special Reserve'],['How much is Watermelon?','#menuPriceNameChoices','Drink · Red Bull Watermelon']]){
  const original=await mount(route(q));let origin,originHistory,target,targetHistory;
  try{origin=original.win.location.href;const choice=buttons(original,group).find(b=>b.textContent===label);assert.ok(choice,q);choice.click();target=original.win.location.href;targetHistory=original.win.history.state;original.win.history.back();await until(()=>original.win.location.href===origin);await until(()=>original.win.document.activeElement.textContent===label);originHistory=original.win.history.state;}finally{original.close();}
  const u=await mount(new URL(origin).search,{initialHistory:originHistory});try{
   // Recreate the same-tab forward entry after mounting the reloaded origin.
   u.win.history.pushState(targetHistory,'',target);u.win.history.back();await until(()=>u.win.location.href===origin);u.win.history.forward();await until(()=>u.win.location.href===target);
   assert.equal(u.$(back).hidden,false,q);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.textContent===label);
  }finally{u.close();}
 }
});
