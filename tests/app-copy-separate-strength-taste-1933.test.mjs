import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{normalizeCatalog,explicitStrengthUnitEvidence}from'../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),panel='#tablePairingSeparateNonalcoholic',copy='#tableSeparateCopy';
const proof='Which bourbons under 94 proof pair with Midnight Fortune and Prime Rib Po’ Boy?',palate='Which bourbons have vanilla on the palate and pair with Hickory Smoked Chicken Wings and Filet?',independent='Which bourbons have vanilla in independent aroma notes and pair with Pear & Pecan Salad and Cajun Ribeye?',compound='Which bourbons under 100 proof have vanilla on the palate and pair with Pear & Pecan Salad and Prime Rib Po’ Boy?';
async function open(q){const u=await mount('?menu=listed&q='+encodeURIComponent(q));u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');return u;}
async function payload(u){assert.ok(!u.$(copy).hidden&&!u.$(copy).disabled);let result='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async text=>{result=text;}}});u.click(copy);await until(()=>!!result);return result;}
function rows(u){return [...u.win.document.querySelectorAll('#tableSeparateOptions section[data-separate-dish]')].flatMap(section=>[...section.querySelectorAll('li[data-separate-drink]')].map(row=>({entry:entries.find(e=>e.id===row.dataset.separateDrink),dish:section.dataset.separateDish})));}
function checkPairs(text,items){for(const {entry,dish} of items){const pair=entry.pairings.restaurant.find(p=>p.dishId===dish);assert.ok(text.includes(entry.name));assert.ok(text.includes(pair.reason));assert.ok(text.includes(pair.sourceUrl));}}
for(const [q,count,cutoff]of [[proof,'5 + 1',94],[compound,'1 + 1',100]])test('small complete numeric or compound separate groups copy explicitly sourced proof without converting ABV: '+count,async()=>{
 const u=await open(q);try{assert.match(u.$(copy).textContent,new RegExp(count.replace('+','\\+')));const text=await payload(u),items=rows(u);checkPairs(text,items);assert.match(text,new RegExp('under '+cutoff+' proof'));assert.match(text,/not verified venue strength or alcohol per serving/i);
 assert.equal((text.match(/Explicitly sourced product reference:/g)||[]).length,items.length);
 for(const{entry}of items){assert.ok(entry.strength.proof<cutoff);assert.ok(text.includes('Explicitly sourced product reference: '+entry.strength.proof+' proof'));for(const s of explicitStrengthUnitEvidence(entry,'proof').filter(s=>s.accessed&&s.supports&&s.url))assert.ok(text.includes(s.url));}
 if(q===compound){assert.match(text,/Matched Palate: .*vanilla/i);assert.match(text,/separate recorded strength and tasting references, not necessarily the same reviewed sample or venue bottle/i);}
 assert.doesNotMatch(text,/\?q=|Which bourbons|Recorded regular price:/);
 }finally{u.close();}
});
for(const[q,count,kind,field]of [[palate,'1 + 4','primary','Palate'],[independent,'3 + 4','independent','Aroma']])test('small complete single-stage separate groups keep the exact selected '+kind+' corpus and field',async()=>{
 const u=await open(q);try{assert.match(u.$(copy).textContent,new RegExp(count.replace('+','\\+')));const text=await payload(u),items=rows(u);checkPairs(text,items);assert.match(text,new RegExp('exact recorded '+kind+' stage.*vanilla','i'));assert.match(text,new RegExp('Matched '+field+': .*vanilla','i'));assert.match(text,/not verified venue taste/i);assert.match(text,/source checked \d{4}-\d{2}-\d{2}/i);
 if(kind==='independent'){assert.match(text,/Independent tasting source: https:/);assert.doesNotMatch(text,/Primary tasting reference source:/);}else{assert.match(text,/Primary tasting reference source: https:/);assert.doesNotMatch(text,/Independent tasting source:/);}
 assert.doesNotMatch(text,/\?q=|Which bourbons/);
 }finally{u.close();}
});
test('small separate numeric groups with an unverified same-unit source show exact suggestions but never copy a partial strength roster',async()=>{
 const u=await open('Which bourbons under 90 proof pair with Famous Cornbread and Hickory Smoked Chicken Wings?');try{
 assert.match(u.$(panel+' summary').textContent,/2 \+ 1/);const items=rows(u);assert.equal(items.length,3);assert.ok(items.some(({entry})=>!explicitStrengthUnitEvidence(entry,'proof').some(source=>source.url&&source.accessed&&source.supports)));assert.ok(u.$(copy).hidden&&u.$(copy).disabled);
 }finally{u.close();}
});
