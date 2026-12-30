import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const panel='#tablePairingSeparateNonalcoholic',copy='#tableSeparateCopy',coverage='#tableSeparateCopyCoverage';
async function open(u){u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');}
test('small separate proof scope explains incomplete same-unit coverage without claiming no choices or availability',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which bourbons under 90 proof pair with Famous Cornbread and Hickory Smoked Chicken Wings?'));try{
 await open(u);assert.match(u.$(panel+' summary').textContent,/2 \+ 1/);assert.ok(u.$(copy).hidden);assert.ok(u.$(coverage)&&!u.$(coverage).hidden);assert.match(u.$(coverage).textContent,/1 of 3.*eligible explicit proof sources.*complete separate copy.*not.*availability/i);
 const f=u.$('#searchInput');f.value='Campari';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.ok(u.$(coverage).hidden);assert.equal(u.$(coverage).textContent,'');await until(()=>new URL(u.win.location.href).searchParams.get('q')==='Campari');
 }finally{u.close();}
});
test('the cause of an incomplete ingredient or tasting copy is visible only for its exact small existing scope',async()=>{
 const cases=[['Which brunch cocktails list the exact phrase Champagne Brut and pair with Crabcake Benedict and Roasted Peach Salad?','bellini',e=>{e.menu.sourceUrl='';},/1 of 2.*recorded ingredient lines and menu source/i],['Which bourbons have vanilla in the aroma and pepper on the palate and pair with Brick Oven Roasted Chicken and Cajun Ribeye?','basil-hayden',e=>{e.research.flavorCheck.evidenceUrls=[];},/3 of 4.*eligible exact tasting source/i]];
 for(const[q,id,mutate,re]of cases){const u=await mount('?menu=listed&q='+encodeURIComponent(q),{fetch:async p=>{const bytes=readFileSync(new URL(p,root),'utf8');if(!String(p).endsWith('drinks.json'))return new Response(bytes);const data=JSON.parse(bytes);mutate(data.entries.find(e=>e.id===id));return new Response(JSON.stringify(data));}});try{await open(u);assert.ok(u.$(copy).hidden);assert.ok(!u.$(coverage).hidden);assert.match(u.$(coverage).textContent,re);}finally{u.close();}}
});
test('complete small groups and ordinary large groups do not display a spurious source gap',async()=>{
 for(const[q,copyable]of [['Which wines pair with Raw Oysters and Brick Oven Roasted Chicken?',true],['Which bourbons under 100 proof pair with Filet and Brick Oven Roasted Chicken?',false]]){const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await open(u);assert.equal(!u.$(copy).hidden,copyable);assert.ok(u.$(coverage).hidden);assert.equal(u.$(coverage).textContent,'');}finally{u.close();}}
});
