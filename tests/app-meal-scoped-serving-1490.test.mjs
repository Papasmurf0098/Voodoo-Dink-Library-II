import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const cases=[
 ['How many ounces is Filet at dinner?','Dinner',/8 oz.*regular Dinner/i,/8 oz.*Dinner regular/i],
 ['How many oysters are in Raw Oysters at lunch?','Lunch',/half dozen or dozen.*regular Lunch/i,/half dozen or dozen.*Lunch regular/i],
 ['How many eggs are in Avocado Toast for brunch?','Brunch',/2 poached eggs.*regular Brunch/i,/2 poached eggs.*Brunch regular/i],
 ['What size is Filet at brunch?','Brunch',/No recorded regular portion.*requested Brunch/i,/No recorded regular portion.*Brunch/i]
];
test('exact named portion questions respect the requested ordinary meal, including a missing meal without borrowing another serving',async()=>{
 for(const [query,meal,preview,reader] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));
  try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);
   const b=u.$('#foodProgramQueryJump');assert.match(b.textContent,preview,query);
   assert.equal(b.dataset.service,meal);assert.doesNotMatch(b.textContent,/Lunch \/ Dinner|Thursday special|You Pick 2/);
   const url=u.win.location.href;u.click('#foodProgramQueryJump');
   assert.equal(u.$('#dishServiceSelect').value,meal);
   const p=u.$('#dishNamedPriceReference');assert.equal(p.hidden,false);assert.match(p.textContent,reader);
   assert.doesNotMatch(p.textContent,/Lunch \/ Dinner/);
   if(query.includes('Filet at brunch'))assert.doesNotMatch(p.textContent,/8 oz|\$\d/);
   else assert.ok(p.querySelector('a[href="https://voodoobayou.com/menu/"]'));
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,url);
   assert.equal(u.win.document.activeElement,p);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});
test('meal-scoped source gap and an exact serving remain distinct after same-tab reload',async()=>{
 for(const [query,meal,expectation] of [cases[0],cases[3]]){
  let u=await mount('?q='+encodeURIComponent(query)),history,route;
  try {
   await until(()=>!u.$('#foodProgramQueryJump').hidden);
   u.click('#foodProgramQueryJump');assert.equal(u.$('#dishServiceSelect').value,meal);
   assert.equal(u.$('#dishNamedPriceReference').hidden,false);
   history=structuredClone(u.win.history.state);route=u.win.location.search;
  }finally{u.close();}
  u=await mount(route,{initialHistory:history});
  try {
   await until(()=>!u.$('#dishNamedPriceReference').hidden);
   assert.equal(u.$('#dishServiceSelect').value,meal);
   assert.match(u.$('#foodProgramQueryJump').textContent,/Return to recorded/);
   assert.match(u.$('#dishNamedPriceReference').textContent,meal==='Dinner'?/8 oz.*Dinner regular/i:/No recorded regular portion.*Brunch/i);
   assert.equal(u.win.location.search,route);
  }finally{u.close();}
 }
});

test('the existing menu-question guide teaches explicit meal suffixes with explicit meal wording and original ID preservation',async()=>{
 const u=await mount();
 try{
  u.click('#searchQuestionHelp summary');
  assert.match(u.$('#searchQuestionHelp .search-question-group').textContent,/at lunch, at dinner or at brunch.*How many ounces is Filet at dinner\?.*without borrowing another meal or special/is);
  assert.equal(u.$('#searchQuestionHelp').querySelectorAll('[data-action="search-question-example"]').length,73);
 }finally{u.close();}
});
