import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries,panel='#tablePairingSeparateNonalcoholic',copy='#tableSeparateCopy';
async function open(q){const u=await mount('?menu=listed&q='+encodeURIComponent(q));u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');return u;}
async function payload(u){assert.ok(!u.$(copy).hidden&&!u.$(copy).disabled);let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t;}}});u.click(copy);await until(()=>text);return text;}
function checkPairs(u,t){for(const s of u.win.document.querySelectorAll('#tableSeparateOptions section[data-separate-dish]'))for(const row of s.querySelectorAll('li[data-separate-drink]')){const e=entries.find(x=>x.id===row.dataset.separateDrink),p=e.pairings.restaurant.find(x=>x.dishId===s.dataset.separateDish);assert.ok(t.includes(e.name));assert.ok(t.includes(p.reason));assert.ok(t.includes(p.sourceUrl));}}
const tasting='Which beers under $8 have citrus on the palate and pair with Famous Cornbread and Shakey’s Gator Tail?',phrase='Which brunch cocktails under $30 list the exact phrase Champagne Brut and pair with Chicken and Waffles and Roasted Peach Salad?',words='Which brunch cocktails under $30 list champagne and peach and pair with Chicken and Waffles and Famous Cornbread?';
test('complete price and exact stage separate groups carry both independently sourced regular placement and tasting lines',async()=>{
 const u=await open(tasting);try{assert.match(u.$(copy).textContent,/1 \+ 1/);const t=await payload(u);checkPairs(u,t);assert.match(t,/under \$8/);assert.match(t,/Recorded regular price:.*checked 2026-/i);assert.match(t,/Price source: https:/);assert.match(t,/Matched Palate: .*citrus/i);assert.match(t,/Primary tasting reference source: https:/);assert.match(t,/separate recorded price and tasting references, not necessarily the same reviewed sample or venue bottle/i);assert.doesNotMatch(t,/\?q=|Which beers/);
 }finally{u.close();}
});
for(const[q,count,wordsOnly]of [[phrase,'1 + 1',false],[words,'1 + 0',true]])test('complete price plus exact ingredient '+(wordsOnly?'words':'phrase')+' preserves source line, price placement, and scope',async()=>{
 const u=await open(q);try{assert.match(u.$(copy).textContent,new RegExp(count.replace('+','\\+')));const t=await payload(u);checkPairs(u,t);assert.match(t,/under \$30/);assert.match(t,/Recorded regular price:.*checked 2026-/i);assert.match(t,/Price source: https:/);assert.match(t,/Ingredient menu reference: https:.*listing checked/i);assert.match(t,/not allergen verification/i);assert.match(t,/recorded regular price placements and ingredient reference lines are separate evidence/i);
 if(wordsOnly){assert.match(t,/Word matches may occur on separate recorded lines; not an exact contiguous phrase/i);assert.match(t,/Recorded catalog ingredient line: .*champagne/i);assert.match(t,/Recorded catalog ingredient line: .*peach/i);assert.match(t,/Famous Cornbread \(0\).*not evidence of absence/is);}else assert.match(t,/Recorded catalog ingredient line: .*Champagne Brut/i);
 assert.doesNotMatch(t,/\?q=|Which brunch cocktails/);
 }finally{u.close();}
});
test('price compound copy stays closed without complete exact stage evidence even though budget and pair groups still match',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(tasting),{fetch:async p=>{const bytes=readFileSync(new URL(p,root),'utf8');if(!String(p).endsWith('drinks.json'))return new Response(bytes);const data=JSON.parse(bytes);data.entries.find(e=>e.id==='funky-buddha-floridian').research.flavorCheck.evidenceUrls=[];return new Response(JSON.stringify(data));}});try{
 u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);assert.match(u.$(panel+' summary').textContent,/1 \+ 1/);assert.ok(u.$(copy).hidden);assert.match(u.$('#tableSeparateCopyCoverage').textContent,/1 of 2.*eligible exact tasting sources/i);
 }finally{u.close();}
});
test('loss of an ingredient menu source also removes its dated price match; copy only the remaining exact group without implying absence',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(phrase),{fetch:async p=>{const bytes=readFileSync(new URL(p,root),'utf8');if(!String(p).endsWith('drinks.json'))return new Response(bytes);const data=JSON.parse(bytes);data.entries.find(e=>e.id==='bellini').menu.sourceUrl='';return new Response(JSON.stringify(data));}});try{
 u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');assert.match(u.$(panel+' summary').textContent,/0 \+ 1/);const t=await payload(u);assert.match(t,/Chicken and Waffles \(0\).*no reviewed.*not evidence of absence/is);assert.match(t,/Aperol Spritz/);assert.doesNotMatch(t,/Bellini/);assert.match(t,/Recorded regular price:.*checked 2026-/i);
 }finally{u.close();}
});
