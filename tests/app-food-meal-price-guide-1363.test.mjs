import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {SCENARIOS} from './browser/layout-probe.mjs';
test('existing food guide teaches named and roster meal comparison, not portions or table totals',async()=>{
 const u=await mount();try{u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),group=h.querySelector('.search-question-group');
 assert.match(group.textContent,/Compare lunch and dinner prices for Gumbo Ya Ya.*Which dishes cost more at dinner than lunch\?.*same dish.*printed amounts.*not equal serving sizes/is);
 assert.equal(h.querySelectorAll('[data-action="search-question-example"]').length,67);
 }finally{u.close();}
});
test('two fixed public menu price comparison scenarios retain scope and measure only numeric/boolean access, not private data',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8'),probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');
 for(const [key,q] of [['food-named-meal-price','Compare lunch and dinner prices for Gumbo Ya Ya'],['food-meal-price-roster','Which dishes cost more at dinner than lunch?']]){
  assert.ok(SCENARIOS[key]);const u=new URL(SCENARIOS[key],'https://example.com/library/tests/browser/layout.html');assert.deepEqual([...u.searchParams.keys()],['q']);assert.equal(u.searchParams.get('q'),q);assert.ok(html.includes('value="'+key+'"'));
 }
 assert.match(html,/layout-probe\.mjs\?v=73/);
 assert.match(probe,/dishMealPriceSourceAccess/);assert.match(probe,/dishMealRosterSourceAccess/);assert.match(probe,/'#libraryUpdateCheckStatus'/);assert.match(probe,/'#updateRevisionStatus'/);
 const u=await mount(new URL(SCENARIOS['food-named-meal-price'],'https://example.com/library/tests/browser/layout.html').search);try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.match(u.$('#dishNamedPriceReference').textContent,/small.*Dinner \$1\.00 higher.*large.*Dinner \$1\.00 higher/is);}finally{u.close();}
});
