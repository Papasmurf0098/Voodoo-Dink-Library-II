import test from 'node:test';import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const route=(q,scope='')=>'?q='+encodeURIComponent(q)+scope;
const back='#nameChoiceReturn';
test('explicit return from a resolved proof question restores the exact prior short question and chosen name',async()=>{
 const u=await mount(route('Which has lower proof Weller or Bernheim Original Wheat Whiskey?','&family=Whiskey'));
 try{const origin=u.win.location.href;const choice=[...u.$('#availabilityNameChoices').querySelectorAll('button')].find(b=>b.textContent.includes('Antique 107'));assert.ok(choice);choice.click();
 assert.equal(u.$('#drinkQuestionJump').hidden,false);assert.ok(u.$(back),'in-app return');assert.equal(u.$(back).hidden,false);assert.match(u.$(back).textContent,/Choose another name/i);
 u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.dataset.drink===choice.dataset.drink);assert.equal(u.$(back).hidden,true);}finally{u.close();}
});
test('explicit return from a mixed food name retains original wording, selected domain and focus after same-history reload',async()=>{
 const u=await mount(route('Does Peach list lemon?'));let initialBackEntry,initialHistory,current;
 try{const origin=u.win.location.href;u.$('#menuPriceNameChoices button').click();assert.match(u.$('#foodProgramQueryJump').textContent,/Roasted Peach Salad.*lemon/i);initialHistory=u.win.history.state;current=u.win.location.search;u.win.history.back();await until(()=>u.win.location.href===origin);initialBackEntry={route:u.win.location.href,state:u.win.history.state};}finally{u.close();}
 const v=await mount(current,{initialBackEntry,initialHistory});try{assert.ok(v.$(back));assert.equal(v.$(back).hidden,false);v.click(back);await until(()=>v.win.location.href===initialBackEntry.route);await until(()=>v.win.document.activeElement.dataset.kind==='food');assert.match(v.win.document.activeElement.textContent,/Roasted Peach Salad/);}finally{v.close();}
});
test('direct exact query never invents a return; edited or filtered question invalidates stale return',async()=>{
 const v=await mount(route('How much is Bourbon Peach Tea?'));try{assert.ok(v.$(back));assert.equal(v.$(back).hidden,true);}finally{v.close();}
 const u=await mount(route('How much is Peach?'));try{u.$('#menuPriceNameChoices button:nth-child(2)').click();assert.equal(u.$(back).hidden,false);const b=u.$(back),f=u.$('#searchInput');f.value='Bellini';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(b.hidden,true);const origin=u.win.location.href;b.click();assert.equal(u.win.location.href,origin);}finally{u.close();}
});
test('wrong domain, wrong filter or wrong name marker cannot expose return on an otherwise exact direct query',async()=>{
 const canonical=(query,scope='')=>'?'+new URLSearchParams({q:query}).toString()+scope;
 const current=canonical('How much is Bourbon Peach Tea?'),target='/library/'+current;
 for(const marker of [
  {originRoute:'/library/'+canonical('How much is Peach?'),targetRoute:target,kind:'food',id:'bourbon-peach-tea'},
  {originRoute:'/library/'+canonical('How much is Peach?','&family=Whiskey'),targetRoute:target,kind:'drink',id:'bourbon-peach-tea'},
  {originRoute:'/library/'+canonical('How much is Peach?'),targetRoute:target,kind:'drink',id:'red-bull-watermelon'},
  {originRoute:'https://outside.example/library/'+canonical('How much is Peach?'),targetRoute:target,kind:'drink',id:'bourbon-peach-tea'}
 ]){const u=await mount(current,{initialBackEntry:{route:'/library/',state:{}},initialHistory:{voodoo:{nameChoiceReturn:marker}}});try{assert.equal(u.$(back).hidden,true);assert.equal(u.win.history.state.voodoo.nameChoiceReturn,null);}finally{u.close();}}
});
