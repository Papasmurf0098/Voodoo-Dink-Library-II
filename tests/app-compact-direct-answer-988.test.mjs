import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount} from './app-fixture.mjs';
function submit(u,q){const input=u.$('#searchInput');input.value=q;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('direct price and strength answers emphasize the exact value while keeping all source words in the same action',async()=>{
 const u=await mount();try{
 submit(u,'How much is Mimosa?');const b=u.$('#drinkQuestionJump');assert.ok(b.classList.contains('direct-answer'));assert.equal(b.querySelector('.direct-answer-value')?.textContent,'$18 per person');assert.match(b.textContent,/Recorded regular price.*Mimosa.*\$18 per person.*Brunch.*Bottomless.*Sat–Sun open–3 PM; 2-hour limit.*checked 2026-12-26.*confirm current price/i);
 const only=b.querySelector('.direct-answer-copy');assert.ok(only);assert.equal(only.textContent,b.textContent);
 submit(u,'How strong is Bud Light?');assert.equal(b.querySelector('.direct-answer-value')?.textContent,'4.2% ABV');assert.match(b.textContent,/Reference ABV.*Bud Light.*4\.2% ABV.*menu differs.*check served bottle or keg/i);
 submit(u,'How strong is Meiomi Pinot Noir?');assert.equal(b.querySelector('.direct-answer-value'),null);assert.match(b.textContent,/Vintage \/ label needed.*Meiomi/);
 submit(u,'What is Monkey Shoulder?');assert.equal(b.classList.contains('direct-answer'),false);assert.equal(b.querySelector('.direct-answer-copy'),null);
 }finally{u.close();}
});
test('food price values emphasize each printed service rate with scope; a non-answer detour returns to ordinary controls',async()=>{
 const u=await mount();try{submit(u,'How much is Gumbo Ya Ya?');const b=u.$('#foodProgramQueryJump');assert.ok(b.classList.contains('direct-answer'));assert.deepEqual([...b.querySelectorAll('.direct-answer-value')].map(x=>x.textContent),['$11.99 small / $21.99 large','$12.99 small / $22.99 large']);assert.match(b.textContent,/Lunch.*\$11\.99 small.*Dinner.*\$12\.99 small.*not cup\/bowl equivalence/i);u.click('#foodProgramQueryJump');assert.equal(b.classList.contains('direct-answer'),false);assert.equal(b.querySelector('.direct-answer-copy'),null);assert.match(b.textContent,/Return to recorded Gumbo/);}finally{u.close();}
});
test('direct answer layout keeps full type size, wrapping and a 44px target without fixed height',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8'),rule=/\.direct-answer\s*\{([^}]+)\}/.exec(css)?.[1]||'';
 assert.match(rule,/min-height:\s*44px/);assert.match(rule,/line-height:\s*1\.35/);assert.match(rule,/overflow-wrap:\s*anywhere/);assert.doesNotMatch(rule,/(?:^|;)\s*(?:height|font-size|max-height|white-space):/);
});
