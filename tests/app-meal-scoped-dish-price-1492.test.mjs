import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const cases=[
 ['How much is Raw Oysters at lunch?','Lunch',/Lunch.*\$15\.99 half dozen.*\$24\.99 dozen/i,/\$16\.99|Dinner/],
 ['What does Raw Oysters at dinner cost?','Dinner',/Dinner.*\$16\.99 half dozen.*\$24\.99 dozen/i,/\$15\.99|Lunch/],
 ['Price of Avocado Toast at brunch','Brunch',/Brunch.*\$20.*2 poached eggs/is,/Lunch|Dinner/],
 ['How much is Filet at brunch?','Brunch',/No recorded regular price.*Brunch/i,/\$\d|8 oz/],
];
test('exact ordinary meal price questions return only that named placement, not another meal or special',async()=>{
 for(const [query,meal,expected,excluded] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));
  try {
   await until(()=>!u.$('#foodProgramQueryJump').hidden);const b=u.$('#foodProgramQueryJump');
   assert.match(b.textContent,expected,query);assert.doesNotMatch(b.textContent,excluded);assert.equal(b.dataset.service,meal);
   const url=u.win.location.href;u.click('#foodProgramQueryJump');assert.equal(u.$('#dishServiceSelect').value,meal);
   const panel=u.$('#dishNamedPriceReference');assert.equal(panel.hidden,false);assert.match(panel.textContent,expected);assert.doesNotMatch(panel.textContent,excluded);
   if(!query.includes('Filet'))assert.ok(panel.querySelector('a[href="https://voodoobayou.com/menu/"]'));
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,url);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));
  }finally{u.close();}
 }
});

test('held prices do not suppress newer valid portions for the requested meal or survive newer evidence',async()=>{
 for(const date of ['2026-12-27','2026-12-29']){
  const fetch=async path=>{const raw=readFileSync(new URL(path,root),'utf8');if(!path.endsWith('food.json'))return new Response(raw);const food=JSON.parse(raw);food.dishes.find(d=>d.id==='ribeye').checkedAt=date;return new Response(JSON.stringify(food));};
  const u=await mount('?q='+encodeURIComponent('How much is Cajun Ribeye at dinner?'),{fetch});
  try{
   assert.match(u.$('#foodProgramQueryJump').textContent,/No recorded regular price.*Dinner.*price needs recheck/is);
   u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');
   assert.match(p.textContent,/Regular Dinner menu price needs recheck/i);
   assert.doesNotMatch(p.textContent,/\$\d|Lunch/);
   if(date==='2026-12-27'){assert.match(p.textContent,/16 oz bone-in.*2026-12-28.*Dinner regular/is);assert.ok(p.querySelector('a[href="https://voodoobayou.com/menu/"]'));}
   else assert.doesNotMatch(p.textContent,/16 oz/);
  }finally{u.close();}
 }
});
test('local meal edits withdraw the named price panel; the exact scope returns and survives reload',async()=>{
 let u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(cases[0][0])),route,history;
 try {
  u.click('#searchQuestionHelp summary');assert.match(u.$('#searchQuestionHelp .search-question-group').textContent,/How much is Raw Oysters at lunch\?.*only that recorded regular price and its printed choices/is);
  u.click('#foodProgramQueryJump');assert.match(u.$('#dishNamedPriceReference').textContent,/Lunch.*\$15\.99/);
  const field=u.$('#dishServiceSelect');field.value='Dinner';field.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  assert.equal(u.$('#dishNamedPriceReference').hidden,true);
  assert.match(u.$('#foodProgramQueryJump').textContent,/Lunch.*\$15\.99/);
  u.click('#foodProgramQueryJump');assert.equal(field.value,'Lunch');
  route=u.win.location.search;history=structuredClone(u.win.history.state);
 }finally{u.close();}
 u=await mount(route,{initialHistory:history});
 try{
  await until(()=>!u.$('#dishNamedPriceReference').hidden);
  assert.equal(u.$('#dishServiceSelect').value,'Lunch');assert.match(u.$('#dishNamedPriceReference').textContent,/Lunch.*\$15\.99/);assert.doesNotMatch(u.$('#dishNamedPriceReference').textContent,/\$16\.99|Dinner/);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.search,route);
 }finally{u.close();}
});
