import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#tastingQuestionJump',back='#tastingQuestionReturn';
function submit(u,q){const input=u.$('#searchInput');input.value=q;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('home-screen app returns exactly from stage-qualified question, preserves scope and focuses action',async()=>{
 const u=await mount('?menu=listed&dish=gumbo');try{const q='Which bourbons have vanilla on the palate?';submit(u,q);let origin=u.win.location.href;u.click(jump);let b=u.$(back);assert.ok(b,'standalone return exists');assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.equal(u.$('#tastingStageSelect').value,'Palate');u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id===jump.slice(1));assert.equal(u.$('#searchInput').value,q);assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(new URL(u.win.location.href).searchParams.has('tasting'),false);assert.equal(new URL(u.win.location.href).searchParams.has('category'),false);
 }finally{u.close();}
});
test('stage and origin tampering or changed corpus cannot restore unrelated search',async()=>{
 const u=await mount();try{submit(u,'Which bourbons have vanilla on the palate?');u.click(jump);const route=u.win.location.href,good=structuredClone(u.win.history.state);assert.ok(good.voodoo.tastingQuestionReturn);const bad=structuredClone(good);bad.voodoo.tastingQuestionReturn.stage='Aroma';u.win.history.replaceState(bad,'',route);u.click(back);assert.equal(u.win.location.href,route);u.win.history.replaceState(good,'',route);
 const select=u.$('#tastingStageSelect');select.value='Aroma';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$(back).hidden,true);assert.equal(u.win.history.state.voodoo.tastingQuestionReturn,null);
 }finally{u.close();}
});
test('example submits positive stage question without changing filters or auto-opening mode',async()=>{
 const u=await mount();try{u.click('#searchQuestionHelp summary');const b=[...u.$('#searchQuestionHelp').querySelectorAll('button')].find(b=>b.textContent==='Which bourbons have vanilla on the palate?');assert.ok(b);b.click();assert.equal(u.$(jump).hidden,false);assert.equal(new URL(u.win.location.href).searchParams.has('tasting'),false);assert.equal(u.win.document.activeElement.id,jump.slice(1));}finally{u.close();}
});
test('valid tasting return survives optional-food loading, tampered stage does not; direct entry never back-navigates',async()=>{
 const {readFileSync}=await import('node:fs'),{root}=await import('./app-fixture.mjs');
 let route,snapshot;const u=await mount('?dish=gumbo');try{submit(u,'Which bourbons have vanilla on the palate?');u.click(jump);route=u.win.location.search;snapshot=structuredClone(u.win.history.state);assert.ok(snapshot.voodoo.tastingQuestionReturn);}finally{u.close();}
 for(const bad of [false,true]){let release;const pending=new Promise(r=>release=r);const initial=structuredClone(snapshot);if(bad)initial.voodoo.tastingQuestionReturn.stage='Aroma';const food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const v=await mount(route,{initialHistory:initial,fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});try{assert.equal(v.$(back).hidden,true);release(food());await until(()=>v.$('#dishSelect').value==='gumbo');const marker=v.win.history.state.voodoo.tastingQuestionReturn;if(bad)assert.equal(marker,null);else assert.deepEqual(marker,snapshot.voodoo.tastingQuestionReturn);assert.equal(v.$(back).hidden,true);}finally{release(food());v.close();}}
});
