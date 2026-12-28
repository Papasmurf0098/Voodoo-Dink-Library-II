import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{SCENARIOS}from'./browser/layout-probe.mjs';
const q='Which bourbons under 100 proof pair with Filet?',separate='Which bourbons under 100 proof pair with Filet and Brick Oven Roasted Chicken?';
test('existing pairing question guide offers one exact reference-strength example without changing earlier IDs',async()=>{
 const u=await mount('');try{u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),buttons=[...h.querySelectorAll('[data-action="search-question-example"]')],example=buttons.find(b=>b.textContent===q);
 assert.ok(example);assert.equal(example.dataset.example,'64');assert.equal(buttons.length,67);assert.deepEqual(buttons.map(b=>Number(b.dataset.example)).sort((a,b)=>a-b),Array.from({length:67},(_,i)=>i));assert.equal(buttons.find(b=>b.textContent==='Which bourbons under 100 proof have vanilla on the palate?').dataset.example,'63');
 const group=example.closest('.search-question-group');assert.equal(group.getAttribute('aria-label'),'Pairing questions');assert.match(group.textContent,/recorded numeric product references.*not verified venue strength.*separate.*same numeric/is);
 example.click();await until(()=>!u.$('#pairingQuestionJump').hidden);assert.equal(u.$('#pairingQuestionJump').dataset.count,'5');assert.equal(u.$('#pairingQuestionJump').dataset.budget,'under 100 proof');
 }finally{u.close();}
});
test('fixed mobile QA routes exercise exact single and separate numeric pairing choices without adding private dish links',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8'),probe=readFileSync(new URL('browser/layout-probe.mjs',import.meta.url),'utf8');assert.match(html,/layout-probe\.mjs\?v=68/);
 assert.match(probe,/pairingQueryJumpAccess/);assert.match(probe,/pairingQueryBackAccess/);assert.match(probe,/\.table-separate-strength/);
 for(const [key,query,count]of [['strength-pairing-single',q,5],['strength-pairing-separate',separate,0]]){
 assert.ok(SCENARIOS[key]);assert.ok(html.includes('value="'+key+'"'));const url=new URL(SCENARIOS[key],'https://example.com/library/tests/browser/layout.html');assert.equal(url.searchParams.get('q'),query);assert.equal(url.searchParams.get('menu'),'listed');assert.equal(url.searchParams.has('second'),false);
 const u=await mount(url.search);try{await until(()=>!u.$('#pairingQuestionJump').hidden);assert.equal(u.$('#pairingQuestionJump').dataset.count,String(count));u.click('#pairingQuestionJump');await until(()=>!u.$('#pairingQuestionReturn').hidden);if(!count){assert.match(u.$('#tablePairingSeparateNonalcoholic summary').textContent,/5 \+ 35/);assert.match(u.$('#tableSeparateScope').textContent,/recorded numeric product references/i);}else assert.equal(u.$('#resultCount').textContent,'5 profiles');}finally{u.close();}
 }
});
