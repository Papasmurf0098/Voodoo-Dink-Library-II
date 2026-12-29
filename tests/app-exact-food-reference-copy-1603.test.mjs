import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root,pause}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const host='#dishNamedPriceCopy',copy='[data-action="copy-exact-food-reference"]',fallback='#dishNamedPriceCopyFallback';
const open=async u=>{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');};
const route=q=>'?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q);
async function copied(q){const u=await mount(route(q));try{await open(u);let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t;}}});assert.ok(!u.$(host).hidden);const active=u.$(copy);assert.ok(active&&!active.hidden);assert.equal(u.$('#dishSelect').value,'raw-oysters');u.click(copy);await until(()=>text.length>0);assert.doesNotMatch(text,/[?&]q=|family=Wine/);return {text,label:active.textContent};}finally{u.close();}}
test('copy exact ordinary and combination portions without borrowing the regular portion or a price',async()=>{
 const regular=await copied('How many eggs are in Avocado Toast for brunch?');assert.match(regular.label,/portion/i);assert.match(regular.text,/Avocado Toast.*Brunch regular[\s\S]*2 poached eggs.*checked 2026-12-28/i);assert.doesNotMatch(regular.text,/\$20|Dinner regular/);
 const combo=await copied('How many wings in You Pick 2 wings?');assert.match(combo.text,/4 wings.*You Pick 2 entree choice.*Monday–Friday open–3 PM.*checked 2026-12-25/is);assert.doesNotMatch(combo.text,/8 wings|\$\d/);assert.match(combo.text,/not.*confirmation.*served amount/i);
});
test('paired portion reference retains separate regular and special source gaps, never duplicates an overlapping meal',async()=>{
 const result=await copied('Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk');assert.match(result.text,/Cajun Tomahawk · Lunch \/ Dinner regular[\s\S]*38 oz[\s\S]*Thursday special.*Cajun Tomahawk[\s\S]*Cut size and accompaniments not restated\./is);assert.doesNotMatch(result.text,/\$125|\$149|larger than|per oz/);assert.match(result.text,/not a comparison of actual served amounts, serving equivalence, or value/i);
 const overlap=await copied('Compare portion sizes of Filet and Filet at dinner');assert.match(overlap.text,/Dinner already included.*not a second independent portion/i);assert.equal((overlap.text.match(/8 oz/g)||[]).length,1);
});
test('meal wording copy includes public original description, not the arbitrary privately entered component phrase or a claim of absence',async()=>{
 const q='Does Filet list synthetic private specimen at dinner?',result=await copied(q);
 assert.match(result.label,/wording/i);assert.match(result.text,/Filet.*Dinner regular.*checked/is);assert.match(result.text,/chili butter/i);assert.match(result.text,/not a complete recipe or allergen verification/i);assert.doesNotMatch(result.text,/synthetic private specimen|no exact mention|does not contain/i);
 const missing=await mount(route('Does Filet list chili butter at brunch?'));try{await open(missing);assert.ok(missing.$(host).hidden);assert.match(missing.$('#dishNamedPriceReference').textContent,/No recorded ordinary Brunch listing/i);}finally{missing.close();}
});
test('meal listing gap copies explicitly recorded source scope without implying stock or substituting another meal',async()=>{
 const result=await copied('Is Filet available at brunch?');assert.match(result.label,/listing/i);assert.match(result.text,/Filet.*No recorded ordinary Brunch listing.*recorded service Lunch \/ Dinner/is);assert.match(result.text,/not confirmation of current stock, availability or serving hours/i);assert.match(result.text,/https:\/\/voodoobayou\.com\/menu\//);
});
test('a changed named reference clears clipboard fallback and does not reveal menu details during practice',async()=>{
 const u=await mount(route('Study portion size of Avocado Toast at brunch'));try{await open(u);Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}});u.click(copy);await until(()=>!u.$(fallback).hidden);assert.ok(u.$(fallback+' textarea').readOnly);assert.match(u.$(fallback+' textarea').value,/2 poached eggs/);u.click('[data-action="close-exact-food-price-copy"]');assert.equal(u.win.document.activeElement,u.$(copy));u.click('#dishDetailsStudyStart');assert.ok(u.$(host).hidden);u.click('[data-action="study-exit"]');assert.ok(!u.$(host).hidden);
 let reject;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((_,r)=>reject=r)}});u.click(copy);await until(()=>typeof reject==='function');u.$('#searchInput').value='Campari';u.win.document.querySelector('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));reject(Error('blocked'));await pause(30);assert.ok(u.$(host).hidden);assert.ok(u.$(fallback).hidden);assert.equal(u.$(fallback+' textarea').value,'');
 }finally{u.close();}
});
test('a newly unreviewed special source or missing paired portion does not offer copy of older or unrelated evidence',async()=>{
 const fetch=async path=>{const bytes=readFileSync(new URL(path,root),'utf8');if(!path.endsWith('food.json'))return new Response(bytes);const data=JSON.parse(bytes);data.dishes.find(d=>d.id==='wings').serviceEvidence.find(n=>n.label==='You Pick 2 lunch special').checkedAt='2026-12-29';return new Response(JSON.stringify(data));};
 const u=await mount(route('How many wings in You Pick 2 wings?'),{fetch});try{await open(u);assert.ok(u.$(host).hidden);assert.match(u.$('#dishNamedPriceReference').textContent,/No verified special portion/);assert.doesNotMatch(u.$('#dishNamedPriceReference').textContent,/4 wings|8 wings/);}finally{u.close();}
 const v=await mount(route('Compare portion sizes of Filet and Filet at brunch'));try{await open(v);assert.ok(v.$(host).hidden);assert.match(v.$('#dishNamedPriceReference').textContent,/No recorded regular portion.*Brunch/is);}finally{v.close();}
});
