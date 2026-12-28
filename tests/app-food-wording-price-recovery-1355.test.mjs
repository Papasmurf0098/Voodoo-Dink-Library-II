import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const global='Which dinner dishes under $1 list shrimp?',route='?family=Wine&q='+encodeURIComponent(global),original='under $1 list shrimp',local='list shrimp';
const clear='#dishLookupEmpty [data-recovery="price-only"]',restore='#dishWordingPriceReturn',field='#dishLookupInput';
test('empty joint lookup can remove only the missed price while preserving exact meal, wording and drink route; restore exact original',async()=>{
 const u=await mount(route);try{
 await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
 const current=u.win.location.href,b=u.$(clear);assert.equal(b.hidden,false);assert.match(b.textContent,/Remove price only.*5 dishes/);
 b.dataset.count='99';b.click();assert.equal(u.$(field).value,original);b.dataset.count='5';b.click();
 assert.equal(u.$(field).value,local);assert.equal(u.$('#dishServiceSelect').value,'Dinner');assert.equal(u.win.location.href,current);assert.equal(u.$('#searchInput').value,global);
 assert.equal(u.$('#dishLookupResults').children.length,5);assert.match(u.$('#dishWordingLookupScope').textContent,/not allergen verification/i);
 assert.equal(u.$(restore).hidden,false);assert.equal(u.win.document.activeElement.id,'dishWordingPriceReturn');
 u.click(restore);assert.equal(u.$(field).value,original);assert.equal(u.$(restore).hidden,true);assert.equal(u.$(clear).hidden,false);assert.equal(u.win.document.activeElement,u.$(clear));
 }finally{u.close();}
});
test('local price-only recovery is private and restores after same-tab reload but expires on changing meal or words',async()=>{
 let u=await mount(route),saved;try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');u.click(clear);saved=structuredClone(u.win.history.state);assert.equal(saved.voodoo.dishLookup.wordingPriceRecovery.original,original);assert.equal(new URL(u.win.location.href).searchParams.has('wordingPriceRecovery'),false);}finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{assert.equal(u.$(restore).hidden,false);assert.equal(u.$(field).value,local);
 const s=u.$('#dishServiceSelect');s.value='Lunch';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$(restore).hidden,true);s.value='Dinner';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$(restore).hidden,true);
 }finally{u.close();}
 const forged=structuredClone(saved);forged.voodoo.dishLookup.wordingPriceRecovery.original='under $1 list chicken';
 u=await mount(route,{initialHistory:forged});try{assert.equal(u.$(restore).hidden,true);assert.equal(u.$(field).value,local);}finally{u.close();}
 const forgedAmount=structuredClone(saved);forgedAmount.voodoo.dishLookup.wordingPriceRecovery.original='under $1000 list shrimp';
 u=await mount(route,{initialHistory:forgedAmount});try{assert.equal(u.$(restore).hidden,true);assert.equal(u.$(field).value,local);}finally{u.close();}
});
test('no useful exact wording match means no price-only action',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which brunch dishes under $1 list shrimp?'));try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');assert.equal(u.$(clear).hidden,true);assert.equal(u.$(restore).hidden,true);}finally{u.close();}
});
