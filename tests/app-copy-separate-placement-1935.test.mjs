import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const panel='#tablePairingSeparateNonalcoholic',copy='#tableSeparateCopy',host='#tableSeparateCopyHost',gap='#tableSeparateCopyCoverage',scope='#tableSeparateScope',price='#tableSeparateFirstPriceJump';
const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&4);
async function open(u){u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');}
for(const q of ['Which beers under $8 pair with Brick Oven Roasted Chicken and Frenchmen Fried Oysters?','Which wines pair with Raw Oysters and Brick Oven Roasted Chicken?'])test('complete separate copy is placed promptly after disclosure without sacrificing the scope text or price navigation',async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{await open(u);const summary=u.$(panel+' summary'),c=u.$(copy),h=u.$(host),s=u.$(scope),p=u.$(price);assert.ok(!c.hidden);assert.equal(summary.nextElementSibling,p);assert.ok(before(p,h)&&before(h,s),'complete copy should precede lengthy scope');assert.equal(c.getAttribute('aria-describedby'),scope.slice(1));assert.ok(before(s,u.$('#tableSeparateOptions')));assert.match(s.textContent,/evidence gap/i);assert.equal(u.$(gap).hidden,true);
 }finally{u.close();}
});
test('source gap is surfaced in the same early position instead of leaving an unsupported copy action',async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent('Which bourbons under 90 proof pair with Famous Cornbread and Hickory Smoked Chicken Wings?'));try{await open(u);assert.ok(u.$(copy).hidden&&!u.$(gap).hidden);assert.ok(before(u.$(price),u.$(gap))&&before(u.$(gap),u.$(scope)));assert.match(u.$(gap).textContent,/1 of 3.*eligible explicit proof/i);assert.match(u.$(scope).textContent,/not verified venue/i);
 }finally{u.close();}
});
test('copy action and readonly clipboard fallback retain shared mobile min-height and wrapping rules',()=>{const css=readFileSync(new URL('styles.css',root),'utf8');assert.match(css,/\.pairing-shortlist-copy button\s*\{[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);assert.match(css,/\.pairing-copy-fallback textarea[^\{]*\{[^}]*width:\s*100%[^}]*max-width:\s*100%/);});
