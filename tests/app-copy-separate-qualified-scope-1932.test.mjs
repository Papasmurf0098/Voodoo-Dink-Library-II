import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,pause,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries,panel='#tablePairingSeparateNonalcoholic',copy='#tableSeparateCopy';
async function open(q){const u=await mount('?menu=listed&q='+encodeURIComponent(q));u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');return u;}
async function payload(u){assert.ok(!u.$(copy).hidden&&!u.$(copy).disabled);let result='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async text=>{result=text;}}});u.click(copy);await until(()=>!!result);return result;}
const phrase='Which brunch cocktails list the exact phrase Champagne Brut and pair with Crabcake Benedict and Roasted Peach Salad?',words='Which brunch cocktails list champagne and peach and pair with Crabcake Benedict and Roasted Peach Salad?',cross='Which bourbons have vanilla in the aroma and pepper on the palate and pair with Brick Oven Roasted Chicken and Cajun Ribeye?';
const groups=u=>[...u.win.document.querySelectorAll('#tableSeparateOptions section[data-separate-dish]')].map(section=>({dish:section.dataset.separateDish,ids:[...section.querySelectorAll('li[data-separate-drink]')].map(row=>row.dataset.separateDrink)}));
function exactPairs(text,rows){for(const{dish,ids}of rows)for(const id of ids){const e=entries.find(item=>item.id===id),p=e.pairings.restaurant.find(pair=>pair.dishId===dish);assert.ok(text.includes(e.name));assert.ok(text.includes(p.reason));assert.ok(text.includes(p.sourceUrl));}}
test('complete exact ingredient phrase groups copy public recorded lines and separate pair reasons without inferring current recipes',async()=>{const u=await open(phrase);try{
 assert.match(u.$(copy).textContent,/1 \+ 1/);const before=u.win.location.href,rows=groups(u),text=await payload(u);exactPairs(text,rows);
 assert.match(text,/exact recorded ingredient phrase.*champagne brut/i);assert.match(text,/not allergen verification/i);assert.match(text,/recorded catalog lines only.*not an original training sheet/i);assert.match(text,/Recorded catalog ingredient line: .*Champagne Brut/i);assert.match(text,/Ingredient menu reference: https:/i);
 assert.doesNotMatch(text,/\?q=|Which brunch cocktails|Recorded regular price:/);assert.equal(u.win.location.href,before);
 }finally{u.close();}});
test('all-word incomplete dish group copies both separately matched words and explicitly disclaims contiguous phrase and absence',async()=>{const u=await open(words);try{
 assert.match(u.$(copy).textContent,/1 \+ 0/);const text=await payload(u);exactPairs(text,groups(u));
 assert.match(text,/Recorded ingredient words: champagne peach/i);assert.match(text,/word matches may occur on separate recorded lines.*not an exact contiguous phrase/i);assert.match(text,/Recorded catalog ingredient line: .*champagne/i);assert.match(text,/Recorded catalog ingredient line: .*peach/i);assert.match(text,/Roasted Peach Salad \(0\).*no reviewed.*not evidence of absence/is);
 assert.doesNotMatch(text,/\?q=|Which brunch cocktails|Recorded regular price:/);
 }finally{u.close();}});
test('complete primary two-stage groups copy each exact stage reference, source date, pair reasons and scope',async()=>{const u=await open(cross);try{
 assert.match(u.$(copy).textContent,/3 \+ 1/);const text=await payload(u);exactPairs(text,groups(u));assert.match(text,/exact recorded primary stage Aroma: vanilla and Palate: pepper/i);assert.match(text,/not verified venue taste/i);assert.match(text,/Matched Aroma: .*vanilla/i);assert.match(text,/Matched Palate: .*pepper/i);assert.match(text,/source checked \d{4}-\d{2}-\d{2}/);assert.match(text,/Primary tasting reference source: https:/);assert.doesNotMatch(text,/\?q=|Which bourbons/i);
 }finally{u.close();}});
test('a missing source on one separate matching reference withholds the complete copy without widening or hiding the pairings',async()=>{
 for(const [q,id,remove,count] of [[phrase,'bellini',entry=>{entry.menu.sourceUrl='';},'1 + 1'],[cross,'basil-hayden',entry=>{entry.research.flavorCheck.evidenceUrls=[];},'3 + 1']]){
  const u=await mount('?menu=listed&q='+encodeURIComponent(q),{fetch:async p=>{
   const bytes=readFileSync(new URL(p,root),'utf8');if(!String(p).endsWith('drinks.json'))return new Response(bytes);
   const data=JSON.parse(bytes);remove(data.entries.find(entry=>entry.id===id));return new Response(JSON.stringify(data));
  }});try{u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);assert.ok(u.$(panel+' summary').textContent.includes(count));assert.ok(groups(u).flatMap(group=>group.ids).includes(id));assert.ok(u.$(copy).hidden&&u.$(copy).disabled);}
  finally{u.close();}
 }
});
test('independent two-stage separate copy never substitutes primary tasting lines or collapses a different sample into venue taste',async()=>{
 const q='Which whiskeys have pineapple in independent aroma notes and malt in independent finish notes and pair with Chicken and Waffles and Braised Green Beans?',u=await open(q);try{
 assert.match(u.$(copy).textContent,/1 \+ 0/);const text=await payload(u);exactPairs(text,groups(u));assert.match(text,/exact recorded independent stage.*pineapple.*malt/i);assert.match(text,/separate independent tasting sample.*source checked/is);assert.match(text,/Independent tasting source: https:/);assert.match(text,/Matched Aroma: .*pineapple/i);assert.match(text,/Matched Finish: .*malt/i);assert.match(text,/not verified venue taste/i);assert.doesNotMatch(text,/Primary tasting reference source:|\?q=/);
 }finally{u.close();}
});
