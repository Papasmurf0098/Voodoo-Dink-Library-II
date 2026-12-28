import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import{mount,until,root}from'./app-fixture.mjs';import{normalizeCatalog,filterCatalog,strengthScope,parseLibraryStrengthQuery}from'../js/catalog.js';
const q='Which bourbons under 1 proof have vanilla on the palate?',target='Which bourbons at any recorded proof have vanilla on the palate?',clear='[data-action="clear-strength-tasting-limit"]',back='#strengthTastingRecoveryReturn';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),base={family:'Whiskey',category:'All',scope:'all',confidence:'All',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'listed'};
test('removing only the cutoff preserves exact family/category, primary wording and recorded numeric unit, excluding unknown proofs',()=>{
 const any=parseLibraryStrengthQuery(target);assert.equal(any.any,true);assert.equal(any.unit,'proof');assert.equal(any.category,'Bourbon');assert.equal(any.stage,'Palate');assert.equal(parseLibraryStrengthQuery('any recorded proof'),null);
 const matches=filterCatalog(entries,{...base,query:target});assert.ok(matches.length>14);
 for(const e of matches){assert.equal(strengthScope(e.strength),'reference');assert.ok(Number.isFinite(e.strength.proof));assert.equal(e.category,'Bourbon');}
 assert.deepEqual(filterCatalog(entries,{...base,query:q}),[]);
});
test('zero exact strength matches offers one explicit numeric-limit recovery and exact return, preserving every selection and private history',async()=>{
 const u=await mount('?family=Whiskey&menu=listed&q='+encodeURIComponent(q));try{const origin=u.win.location.href,expected=filterCatalog(entries,{...base,query:target}).length;
 assert.equal(u.$('#resultCount').textContent,'0 profiles');assert.match(u.$(clear).textContent,new RegExp('Show same tasting at any recorded proof.*'+expected));assert.equal(u.$(back).hidden,true);
 u.click(clear);assert.equal(u.$('#searchInput').value,target);assert.equal(u.$('#resultCount').textContent,expected+' profiles');assert.match(u.$('#strengthSortNote').textContent,/any recorded proof.*separate/i);assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/may exceed.*original/i);assert.equal(u.$(back).hidden,false);
 assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');
 const landing=u.win.location.href,good=structuredClone(u.win.history.state),bad=structuredClone(good);bad.voodoo.strengthTastingRecoveryReturn.originalQuery='Which bourbons under 1 proof have caramel on the palate?';u.win.history.replaceState(bad,'',landing);u.$(back).click();assert.equal(u.win.location.href,landing);u.win.history.replaceState(good,'',landing);
 u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(clear));assert.equal(u.$('#searchInput').value,q);assert.equal(u.$(back).hidden,true);
 }finally{u.close();}
});
test('same-tab reload restores validated reciprocal action; changed or pending search cancels it',async()=>{
 let origin,originState,url,snap;const u=await mount('?family=Whiskey&menu=listed&q='+encodeURIComponent(q));try{origin=u.win.location.href;originState=structuredClone(u.win.history.state);u.click(clear);url=u.win.location.search;snap=structuredClone(u.win.history.state);assert.ok(snap.voodoo.strengthTastingRecoveryReturn);}finally{u.close();}
 const v=await mount(url,{initialBackEntry:{route:origin,state:originState},initialHistory:snap});try{assert.equal(v.$(back).hidden,false);v.click(back);await until(()=>v.win.location.href===origin);v.click(clear);const input=v.$('#searchInput');input.value='gin';input.dispatchEvent(new v.win.Event('input',{bubbles:true}));assert.equal(v.$(back).hidden,true);v.$('#librarySearch').dispatchEvent(new v.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(v.win.history.state.voodoo.strengthTastingRecoveryReturn,null);}finally{v.close();}
});
test('invalid bounds, unrelated corpus or conflicting selected family never promise expanded tasting matches',async()=>{
 for(const url of ['?family=Wine&q='+encodeURIComponent(q),'?q='+encodeURIComponent('Which bourbons under 201 proof have vanilla on the palate?')]){
 const u=await mount(url);try{assert.equal(u.$(clear),null);assert.equal(u.$(back).hidden,true);}finally{u.close();}
 }
});
test('Saved group and optional pairing filters retain exact membership; changing a group discards the private return',async()=>{
 const ids=filterCatalog(entries,{...base,query:target}).slice(0,2).map(e=>e.id);
 const u=await mount('?scope=favorites&family=Whiskey&menu=listed&q='+encodeURIComponent(q),{storage:{'nightcap:v2:favorites':ids,'nightcap:v2:saved-groups':[{name:'One',ids:[ids[0]]},{name:'Two',ids:[ids[1]]}]}});
 try{const select=u.$('#savedGroupSelect');select.value='one';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.match(u.$(clear).textContent,/\(1\)/);u.click(clear);assert.equal(u.$('#resultCount').textContent,'1 profile');assert.equal(u.win.history.state.voodoo.strengthTastingRecoveryReturn.group,'one');assert.equal(u.$(back).hidden,false);
 const group=u.$('#savedGroupSelect');group.value='two';group.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$(back).hidden,true);assert.equal(u.win.history.state.voodoo.strengthTastingRecoveryReturn,null);
 }finally{u.close();}
});
