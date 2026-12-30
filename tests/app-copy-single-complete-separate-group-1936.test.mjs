import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,pause,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries,panel='#tablePairingSeparateNonalcoholic',copy='#tableSeparateCopy',gap='#tableSeparateCopyCoverage';
async function open(u){u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');}
async function payload(u){let t='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async value=>{t=value;}}});u.click(copy);await until(()=>t.length);return t;}
for(const [a,b,count]of [['Buttermilk Biscuits','Cajun Ribeye','1 + 12'],['Cajun Ribeye','Buttermilk Biscuits','12 + 1']])test('copy only the complete small dish group when the other group exceeds the preview, in either dish order: '+count,async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which wines pair with '+a+' and '+b+'?'));try{
 await open(u);assert.ok(u.$(panel+' summary').textContent.includes(count));assert.ok(!u.$(copy).hidden);assert.match(u.$(copy).textContent,/Copy Buttermilk Biscuits only \(1\)/);const prior=u.win.location.href,t=await payload(u),entry=entries.find(e=>e.id==='taittinger-brut-reserve-champagne-nv')||entries.find(e=>e.name==='Taittinger Brut Reserve Champagne NV'),pair=entry.pairings.restaurant.find(p=>p.dishId==='biscuits');
 assert.match(t,/Buttermilk Biscuits only/i);assert.match(t,/Cajun Ribeye \(12\).*not included/i);assert.equal((t.match(/^Reason:/gm)||[]).length,1);assert.ok(t.includes(entry.name));assert.ok(t.includes(pair.reason));assert.ok(t.includes(pair.sourceUrl));assert.doesNotMatch(t,/\?q=|Which wines/);assert.ok(u.$(gap).hidden);assert.equal(u.win.location.href,prior);
 }finally{u.close();}
});
test('a private name-search fragment or two large groups never copy a partial selection and stale fallback is cleared',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which wines pair with Buttermilk Biscuits and Cajun Ribeye?'));try{
 await open(u);assert.ok(!u.$(copy).hidden);Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}});u.click(copy);await until(()=>!u.$('#tableSeparateCopyFallback').hidden);const f=u.$('#tableSeparateSearch');f.value='Chalk';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.ok(u.$(copy).hidden);assert.ok(u.$('#tableSeparateCopyFallback').hidden);assert.equal(u.$('#tableSeparateCopyText').value,'');assert.ok(u.$(gap).hidden);
 }finally{u.close();}
 const v=await mount('?family=Whiskey&menu=listed&dish=pear');try{v.click('#tablePairingJump');const s=v.$('#tablePairingSelect');s.value='roast-chicken';s.dispatchEvent(new v.win.Event('change',{bubbles:true}));await until(()=>!v.$(panel).hidden);assert.ok(v.$(copy).hidden);assert.ok(v.$(gap).hidden);}finally{v.close();}
});
