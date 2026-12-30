import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const panel='#tablePairingSeparateNonalcoholic',jump='#tableSeparateCopyGapJump',notice='#tableSeparateCopyCoverage',scope='#tableSeparateScope';
const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&4);
async function open(u){u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');}
test('after the existing price jump the source-gap jump precedes the longer note and discloses the exact number of affected choices',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which bourbons under 90 proof pair with Famous Cornbread and Hickory Smoked Chicken Wings?'));try{await open(u);const j=u.$(jump),n=u.$(notice);assert.ok(!j.hidden&&!n.hidden);assert.ok(before(u.$('#tableSeparateFirstPriceJump'),j)&&before(j,n)&&before(n,u.$(scope)));assert.match(j.textContent,/Inspect first of 2 source gaps/);assert.match(j.getAttribute('aria-label'),/first of 2 source gaps.*Duke Kentucky Straight Bourbon.*Famous Cornbread/i);assert.equal(j.getAttribute('aria-describedby'),notice.slice(1));assert.match(n.textContent,/1 of 3 matching options.*eligible explicit proof sources/);
 }finally{u.close();}
});
test('one missing source labels the direct action as singular and retains exact affected option and public scope',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which brunch cocktails list the exact phrase Champagne Brut and pair with Crabcake Benedict and Roasted Peach Salad?'),{fetch:async p=>{const bytes=readFileSync(new URL(p,root),'utf8');if(!String(p).endsWith('drinks.json'))return new Response(bytes);const data=JSON.parse(bytes);data.entries.find(e=>e.id==='bellini').menu.sourceUrl='';return new Response(JSON.stringify(data));}});try{await open(u);const j=u.$(jump);assert.match(j.textContent,/^Inspect source gap ↓$/);assert.match(j.getAttribute('aria-label'),/Inspect source gap.*Bellini.*Crabcake Benedict/);assert.match(u.$(notice).textContent,/1 of 2/);}finally{u.close();}
});
