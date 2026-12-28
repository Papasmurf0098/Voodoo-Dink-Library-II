import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {SCENARIOS} from './browser/layout-probe.mjs';
test('existing food guide teaches exact meal budget, positive menu wording and remove-price-only recovery without another menu or example list',async()=>{
 const u=await mount();try{
 u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),group=h.querySelector('.search-question-group');
 assert.match(group.textContent,/Which dinner dishes cost under \$12\?.*regular.*meal.*Which dinner dishes list shrimp\?.*recorded description.*not allergen verification.*Which lunch dishes under \$20 list shrimp\?.*Remove price only.*Restore price search/is);
 assert.equal(h.querySelectorAll('.search-question-group').length,3);assert.equal(h.querySelectorAll('[data-action="search-question-example"]').length,67);
 }finally{u.close();}
});
test('fixed public QA scenarios for exact food wording and price-only recovery preserve all other fixture routes',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8'),probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');
 for(const [key,query] of [['food-wording-budget','Which lunch dishes under $20 list shrimp?'],['food-wording-price-recovery','Which dinner dishes under $1 list shrimp?']]){
  assert.ok(SCENARIOS[key]);const url=new URL(SCENARIOS[key],'https://example.com/library/tests/browser/layout.html');assert.equal(url.searchParams.get('q'),query);assert.deepEqual([...url.searchParams.keys()],['q']);assert.ok(html.includes('value="'+key+'"'));
 }
 assert.match(html,/layout-probe\.mjs\?v=67/);assert.match(probe,/dishWordingPriceClearAccess/);assert.match(probe,/dishWordingPriceReturnAccess/);
 const u=await mount(new URL(SCENARIOS['food-wording-price-recovery'],'https://example.com/library/tests/browser/layout.html').search);try{
 await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.match(u.$('[data-recovery="price-only"]').textContent,/5 dishes/);u.click('[data-recovery="price-only"]');assert.equal(u.$('#dishWordingPriceReturn').hidden,false);
 }finally{u.close();}
});
