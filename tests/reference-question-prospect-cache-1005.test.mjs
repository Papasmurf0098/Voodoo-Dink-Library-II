import test from 'node:test';import assert from 'node:assert/strict';import * as catalog from '../js/catalog.js';import {mount} from './app-fixture.mjs';
test('bounded prospect cache evaluates each kind once per exact scope and roster, including null',()=>{
 assert.equal(typeof catalog.createScopedReferenceProspectCache,'function');const read=catalog.createScopedReferenceProspectCache(),roster=[],next=[],calls=[];
 const fetch=(key,kind,entries=roster)=>read(entries,key,kind,()=>{calls.push([key,kind]);return kind==='ingredient'?null:{count:7};});
 assert.deepEqual(fetch('q=a','tasting'),{count:7});assert.deepEqual(fetch('q=a','tasting'),{count:7});assert.equal(fetch('q=a','ingredient'),null);assert.equal(fetch('q=a','ingredient'),null);assert.equal(calls.length,2);
 fetch('q=b','tasting');fetch('q=a','tasting');assert.equal(calls.length,4,'old route is not retained');fetch('q=a','tasting',next);assert.equal(calls.length,5,'new catalog cannot reuse stale result');
});
test('exact question counts and compatibility change immediately with actual filters and route',async()=>{
 const u=await mount();try{const field=u.$('#searchInput');field.value='Which bourbons have vanilla on the palate?';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));let b=u.$('#tastingQuestionJump');assert.match(b.textContent,/31 exact recorded Palate/);
 u.click('.family-tab[data-family="Wine"]');assert.equal(b.disabled,true);assert.match(b.textContent,/outside.*filters/);u.click('.family-tab[data-family="All"]');assert.equal(b.disabled,false);assert.match(b.textContent,/31 exact recorded Palate/);
 const menu=u.$('#menuSelect');menu.value='listed';menu.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(b.disabled,false);assert.ok(Number(b.dataset.count)<=31);const count=Number(b.dataset.count);u.click('#tastingQuestionJump');assert.equal(u.$('#resultCount').textContent,count+' profile'+(count===1?'':'s'));assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');
 }finally{u.close();}
});
