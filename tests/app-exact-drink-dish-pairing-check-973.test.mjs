import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
const jump='#drinkQuestionJump';
test('exact drink and dish pairing question opens the recorded relationship, not a new selected dish',async()=>{
 const ui=await mount('?family=Wine&dish=gumbo');try{const words='Does Santa Margherita Pinot Grigio pair with Raw Oysters?';submit(ui,words);const route=ui.win.location.href;assert.match(ui.$(jump).textContent,/Reviewed pairing.*Santa Margherita Pinot Grigio.*Raw Oysters/i);ui.click(jump);await until(()=>ui.win.document.activeElement.dataset.pairingDish==='raw-oysters');assert.match(ui.$('#profilePairings [data-pairing-dish="raw-oysters"]').textContent,/bright, dry style.*oyster salinity/i);assert.equal(ui.$('#dishSelect').value,'gumbo');ui.click('[data-action="close-profile"]');await until(()=>ui.win.location.href===route);await until(()=>ui.win.document.activeElement.id==='drinkQuestionJump');assert.equal(ui.$('#searchInput').value,words);assert.equal(ui.$('#dishSelect').value,'gumbo');}finally{ui.close();}
});
test('missing relationship is presented as evidence gap, not a negative taste or allergy claim',async()=>{
 const ui=await mount('?family=Wine');try{submit(ui,'Does Meiomi Pinot Noir go with Raw Oysters?');assert.match(ui.$(jump).textContent,/No reviewed pairing recorded.*Meiomi Pinot Noir.*Raw Oysters/i);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profilePairingCheckNote');assert.match(ui.$('#profilePairingCheckNote').textContent,/No reviewed suggestion.*Raw Oysters.*not.*unsuitable/i);assert.equal(ui.$('#profilePairings [data-pairing-dish="raw-oysters"]'),null);}finally{ui.close();}
});
test('partial, unsupported, incompatible or private pair check never guesses a relation',async()=>{
 for(const route of ['?q=Does%20Meiomi%20go%20with%20Raw%20Oysters','?q=Does%20Meiomi%20Pinot%20Noir%20go%20with%20oyst','?q=Does%20Meiomi%20Pinot%20Noir%20go%20with%20Raw%20Oysters%20without%20shellfish','?family=Beer&q=Does%20Meiomi%20Pinot%20Noir%20go%20with%20Raw%20Oysters','?scope=favorites&q=Does%20Meiomi%20Pinot%20Noir%20go%20with%20Raw%20Oysters']){const ui=await mount(route);try{assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}}
});
test('pair check waits for exact food source without hiding known drink profile or stealing active focus',async()=>{
 const {readFileSync}=await import('node:fs');const {root}=await import('./app-fixture.mjs');let release;const task=new Promise(r=>release=r);
 const response=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const ui=await mount('?q='+encodeURIComponent('Does Santa Margherita Pinot Grigio pair with Raw Oysters?'),{fetch:async path=>path.endsWith('food.json')?task:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$(jump).hidden,true);assert.match(ui.$('#foodProgramQueryStatus').textContent,/loading/i);ui.$('#searchInput').focus();release(response());await until(()=>!ui.$(jump).hidden);assert.equal(ui.win.document.activeElement.id,'searchInput');assert.match(ui.$(jump).textContent,/Reviewed pairing/);}finally{release(response());ui.close();}
});
test('same-entry unresolved food data restores a negative pairing-check note only after exact dish validation',async()=>{
 const {readFileSync}=await import('node:fs');const {root}=await import('./app-fixture.mjs');let snapshot,route;
 const original=await mount();try{submit(original,'Does Meiomi Pinot Noir go with Raw Oysters?');original.click(jump);await until(()=>original.$('#profilePairingCheckNote'));snapshot=structuredClone(original.win.history.state);route=original.win.location.search;}finally{original.close();}
 let release;const task=new Promise(r=>release=r);const response=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const ui=await mount(route,{initialHistory:snapshot,fetch:async path=>path.endsWith('food.json')?task:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{assert.equal(ui.$('#profilePairingCheckNote'),null);const close=ui.$('button[data-action="close-profile"]');close.focus();release(response());await until(()=>ui.$('#profilePairingCheckNote'));assert.match(ui.$('#profilePairingCheckNote').textContent,/No reviewed suggestion.*Raw Oysters/);assert.equal(ui.win.document.activeElement,close);}finally{release(response());ui.close();}
});
