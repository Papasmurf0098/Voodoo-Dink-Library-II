import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const brief='#profileServiceStrength',jump='[data-action="service-strength-source-jump"]',hero='[data-action="profile-strength-source-jump"]',back='[data-action="profile-strength-source-return"]';
test('focused service strength includes stored proof, exact alternate evidence and in-place source return',async()=>{
 const u=await mount('?q=What+proof+is+Monkey+Shoulder');try{u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');assert.match(u.$(brief).textContent,/40\.0% ABV.*80 proof.*venue label has not been inspected/i);assert.match(u.$(brief).textContent,/alternate market lists 43% ABV.*check label/i);assert.ok(u.$(jump));const original=u.win.location.href;u.click(jump);assert.equal(u.win.document.activeElement.id,'profileProductStrengthEvidenceTitle');assert.match(u.$('#profileProductStrengthEvidence').textContent,/recorded reference.*80 proof.*43% ABV.*86 proof/i);assert.equal(u.$(back).getAttribute('aria-controls'),'profileServiceStrength');u.click(back);assert.equal(u.win.document.activeElement,u.$(jump));assert.equal(u.win.location.href,original);u.click(hero);u.click(back);assert.equal(u.win.document.activeElement,u.$(hero));}finally{u.close();}
});
test('service source origin restores after reload; missing proof and recipe never gain derived proof',async()=>{
 let u=await mount('?drink=monkey-shoulder'),snapshot,url;try{u.click(jump);snapshot=structuredClone(u.win.history.state);url=u.win.location.search;}finally{u.close();}
 u=await mount(url,{initialHistory:snapshot});try{assert.equal(u.$(jump).getAttribute('aria-expanded'),'true');u.click(back);assert.equal(u.win.document.activeElement,u.$(jump));}finally{u.close();}
 for(const id of ['bud-light','black-magic-lemonade','meiomi']){const v=await mount('?drink='+id);try{assert.doesNotMatch(v.$(brief).textContent,/\d+(?:\.\d+)? proof/);if(id!=='bud-light')assert.equal(v.$(jump),null);}finally{v.close();}}
});
test('service brief does not present a proof-only matched source as confirmation of both numbers',async()=>{
 const u=await mount('?drink=bernheim-original-wheat-whiskey');try{assert.match(u.$(brief).textContent,/45\.0% ABV.*90 proof/);assert.match(u.$(brief).textContent,/Proof explicitly sourced.*ABV recorded/i);assert.ok(u.$(jump));}finally{u.close();}
});
