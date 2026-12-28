import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,pause} from './app-fixture.mjs';
const q='Which dinner dishes under $1 list shrimp?',clear='#dishWordingPriceClear',restore='#dishWordingPriceReturn';
test('explicit empty joint price question lands on useful clear-price control and both reciprocal actions scroll their focused target into view',async()=>{
 const scrolling=[];const u=await mount('?q='+encodeURIComponent(q),{onScrollIntoView:(id,settings)=>scrolling.push([id,settings?.block,settings?.behavior])});try{
 await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');await pause();
 assert.equal(u.win.document.activeElement.id,'dishWordingPriceClear');assert.deepEqual(scrolling.at(-1),['dishWordingPriceClear','nearest','instant']);
 scrolling.length=0;u.click(clear);assert.equal(u.win.document.activeElement.id,'dishWordingPriceReturn');assert.deepEqual(scrolling.at(-1),['dishWordingPriceReturn','nearest','instant']);
 assert.match(u.$('#dishLookupCount').textContent,/5 dishes/);
 scrolling.length=0;u.click(restore);assert.equal(u.win.document.activeElement.id,'dishWordingPriceClear');assert.deepEqual(scrolling.at(-1),['dishWordingPriceClear','nearest','instant']);assert.match(u.$('#dishLookupCount').textContent,/0 dishes/);
 }finally{u.close();}
});
test('joint query without a useful wording-only result retains normal service landing rather than focusing a hidden action',async()=>{
 const scrolling=[];const u=await mount('?q='+encodeURIComponent('Which brunch dishes under $1 list shrimp?'),{onScrollIntoView:(id)=>scrolling.push(id)});try{
 await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');await pause();
 assert.equal(u.$(clear).hidden,true);assert.equal(u.win.document.activeElement.id,'dishServiceSelect');assert.equal(scrolling.at(-1),'dishServiceSelect');
 }finally{u.close();}
});
