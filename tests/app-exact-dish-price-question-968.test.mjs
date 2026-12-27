import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
const jump='#foodProgramQueryJump',panel='#dishNamedPriceReference';
test('exact named dish regular prices preserve all meal and portion scopes without replacing selected pairing dish',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{const words='How much is Gumbo Ya Ya?';submit(ui,words);assert.match(ui.$(jump).textContent,/Recorded regular prices.*Gumbo Ya Ya/i);const origin=ui.win.location.href;ui.click(jump);assert.equal(ui.$(panel).hidden,false);assert.equal(ui.win.document.activeElement.id,'dishNamedPriceReference');assert.match(ui.$(panel).textContent,/Lunch.*\$11.99 small.*\$21.99 large.*Dinner.*\$12.99 small.*\$22.99 large/i);assert.match(ui.$(panel).textContent,/not cup\/bowl equivalence.*confirm current price and portion/i);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,origin);assert.equal(ui.$('#searchInput').value,words);ui.click('#foodProgramQueryReturn');assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');}finally{ui.close();}
});
test('named dish with no published regular amount remains unknown and local edits remove stale price answer',async()=>{
 const ui=await mount();try{submit(ui,'Price of Cajun Fries (You Pick 2)');assert.match(ui.$(jump).textContent,/No recorded regular price/);ui.click(jump);assert.match(ui.$(panel).textContent,/No recorded regular price/i);assert.doesNotMatch(ui.$(panel).textContent,/\$\d/);assert.equal(ui.$('#dishSelect').value,'');const field=ui.$('#dishLookupInput');field.value='oysters';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);assert.equal(ui.$('#foodProgramQueryReturn').hidden,true);}finally{ui.close();}
});
test('partial and allergy-constrained price phrases never turn into exact regular dish price answers',async()=>{
 for(const q of ['Price of gum','How much is Gumbo Ya Ya without shellfish','How much is Black Magic Lemonade']){const ui=await mount('?q='+encodeURIComponent(q));try{assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}}
});
