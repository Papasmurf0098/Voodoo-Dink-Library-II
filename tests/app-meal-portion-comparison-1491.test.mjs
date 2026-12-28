import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const cases=[
 ['Compare portion sizes of Filet at lunch and Filet at dinner',[/Filet.*Lunch regular.*8 oz.*Lunch regular/is,/Filet.*Dinner regular.*8 oz.*Dinner regular/is],2],
 ['Compare portion sizes of Filet at dinner and Wood-Fired Steak & Eggs at brunch',[/Filet.*Dinner regular.*8 oz/is,/Steak.*Brunch regular.*6 oz blackened sirloin.*2 eggs/is],2],
 ['Compare portion sizes of Filet at brunch and Filet at dinner',[/Filet.*Brunch regular.*No recorded regular portion.*Brunch/is,/Filet.*Dinner regular.*8 oz/is],1]
];
test('explicit meal comparisons keep two exact ordinary scopes distinct and show each dated source or its own gap',async()=>{
 for(const [query,labels,sourceCount] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));
  try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);
   assert.match(u.$('#foodProgramQueryJump').textContent,/Recorded portion comparison/);
   const url=u.win.location.href;u.click('#foodProgramQueryJump');
   const panel=u.$('#dishNamedPriceReference'),cards=[...panel.querySelectorAll('.serving-comparison-card')];assert.equal(cards.length,2);
   labels.forEach((label,i)=>assert.match(cards[i].textContent,label,query));
   assert.equal(panel.querySelectorAll('.serving-comparison-sources a').length,sourceCount);
   assert.doesNotMatch(panel.textContent,/Lunch \/ Dinner regular|Thursday special|You Pick 2/);
   assert.match(panel.textContent,/Not a comparison of actual served amounts, serving equivalence, or value/);
   if(sourceCount===1)assert.doesNotMatch(cards[0].textContent,/8 oz|\$\d/);
   assert.equal(u.$('#dishServiceSelect').value,'');assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,url);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});
test('identical dish and explicit meal never manufacture a comparison, and named special remains separate',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare portion sizes of Filet at lunch and Filet at lunch'));
 try{assert.equal(u.$('#foodProgramQueryJump').hidden,true);}finally{u.close();}
 const v=await mount('?q='+encodeURIComponent('Compare portion sizes of Cajun Tomahawk at dinner and Thursday Tomahawk'));
 try{await until(()=>!v.$('#foodProgramQueryJump').hidden);v.click('#foodProgramQueryJump');const cards=[...v.$('#dishNamedPriceReference').querySelectorAll('.serving-comparison-card')];assert.match(cards[0].textContent,/38 oz.*Dinner regular/is);assert.match(cards[1].textContent,/Cut size and accompaniments not restated.*Thursday special/is);assert.doesNotMatch(cards[1].textContent,/38 oz/);}finally{v.close();}
});
test('two same-dish meal scopes restore without selecting either dish and the guide teaches the exact phrasing',async()=>{
 let u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(cases[0][0])),history,route;
 try{
  u.click('#searchQuestionHelp summary');assert.match(u.$('#searchQuestionHelp .search-question-group').textContent,/Compare portion sizes of Filet at lunch and Filet at dinner keeps the two ordinary meal references separate/);
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');history=structuredClone(u.win.history.state);route=u.win.location.search;
 }finally{u.close();}
 u=await mount(route,{initialHistory:history});
 try{
  await until(()=>!u.$('#dishNamedPriceReference').hidden);
  const cards=[...u.$('#dishNamedPriceReference').querySelectorAll('.serving-comparison-card')];
  assert.match(cards[0].textContent,/Filet.*Lunch regular.*8 oz/is);assert.match(cards[1].textContent,/Filet.*Dinner regular.*8 oz/is);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.search,route);
 }finally{u.close();}
});
