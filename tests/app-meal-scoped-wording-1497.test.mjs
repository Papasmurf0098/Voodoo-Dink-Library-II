import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
const cases=[
 ['What is in Avocado Toast at brunch?','Brunch',/Avocado Toast.*Brunch.*Poached eggs.*optional bacon/is],
 ['Does Avocado Toast list bacon at brunch?','Brunch',/Avocado Toast.*Brunch.*mentions “bacon”.*may be an option.*optional bacon/is],
 ['Is shrimp listed in Gumbo Ya Ya at dinner?','Dinner',/Gumbo Ya Ya.*Dinner.*mentions “shrimp”.*Shrimp, andouille/is],
 ['Does Avocado Toast list gluten at brunch?','Brunch',/Avocado Toast.*Brunch.*no exact mention of “gluten”.*not evidence of absence/is],
 ['Does Filet list chili butter at brunch?','Brunch',/Filet.*No recorded ordinary Brunch listing.*no wording answer for that meal/is]
];
test('meal-scoped detail and wording questions preserve conditional/negative meaning and never borrow another meal',async()=>{
 for(const [q,meal,expected] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));
  try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);const b=u.$('#foodProgramQueryJump');assert.match(b.textContent,expected,q);assert.match(b.textContent,/not allergen verification/i);
   const route=u.win.location.href;u.click('#foodProgramQueryJump');const panel=u.$('#dishNamedPriceReference');
   assert.equal(panel.hidden,false);assert.match(panel.textContent,expected,q);assert.match(panel.textContent,/not.*allergen/i);assert.ok(panel.querySelector('a[href="https://voodoobayou.com/menu/"]'));
   if(q.includes('Filet'))assert.doesNotMatch(panel.textContent,/Wood-fired beef|mentions “chili butter”|no exact mention of “chili butter”/);
   assert.equal(u.$('#dishServiceSelect').value,meal);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,route);
   assert.equal(u.win.document.activeElement,panel);u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,b);
  }finally{u.close();}
 }
});
test('ambiguous or unsupported names do not produce exact meal wording',async()=>{
 for(const q of ['What is in Cajun at dinner?','Does Bourbon list shrimp at dinner?','Does Filet list shrimp and or gluten at brunch?']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$('#foodProgramQueryJump').hidden,true,q);}finally{u.close();}
 }
});

test('scoped meal wording waits for menu data and the exact source restores after local meal change or reload',async()=>{
 let calls=0,saved,route='?family=Wine&q='+encodeURIComponent(cases[1][0]);
 let u=await mount(route,{fetch:async path=>path.endsWith('food.json')&&++calls===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>!u.$('#foodProgramQueryRetry').hidden);assert.equal(u.$('#foodProgramQueryJump').hidden,true);
  u.click('#foodProgramQueryRetry');await until(()=>!u.$('#foodProgramQueryJump').hidden);
  u.click('#foodProgramQueryJump');assert.match(u.$('#dishNamedPriceReference').textContent,/mentions “bacon”.*may be an option/is);
  const field=u.$('#dishServiceSelect');field.value='Dinner';field.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$('#dishNamedPriceReference').hidden,true);
  u.click('#foodProgramQueryJump');assert.equal(field.value,'Brunch');saved=structuredClone(u.win.history.state);route=u.win.location.search;
 }finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{
  await until(()=>!u.$('#dishNamedPriceReference').hidden);assert.equal(u.$('#dishServiceSelect').value,'Brunch');
  assert.match(u.$('#dishNamedPriceReference').textContent,/optional bacon.*not.*allergen/is);assert.equal(u.$('#dishSelect').value,'');
  u.click('#searchQuestionHelp summary');assert.match(u.$('#searchQuestionHelp .search-question-group').textContent,/Does Avocado Toast list bacon at brunch\?.*exact recorded meal wording.*not allergen verification/is);
 }finally{u.close();}
});
