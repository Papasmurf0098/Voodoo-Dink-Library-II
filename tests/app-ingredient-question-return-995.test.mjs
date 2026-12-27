import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#ingredientQuestionJump',back='#ingredientQuestionReturn';
function submit(u,q){const input=u.$('#searchInput');input.value=q;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('standalone app returns to exact prior ingredient question and filter state after explicit opening',async()=>{
 const u=await mount('?menu=listed&dish=gumbo');try{
  submit(u,'Which cocktails contain orgeat?');const origin=u.win.location.href;u.click(jump);const b=u.$(back);assert.ok(b,'in-app return exists');assert.equal(b.hidden,false);assert.equal(b.disabled,false);
  u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.id===jump.slice(1));assert.equal(u.$('#searchInput').value,'Which cocktails contain orgeat?');assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(new URL(u.win.location.href).searchParams.has('ingredients'),false);
 }finally{u.close();}
});
test('tampered origin cannot cause unrelated history navigation; editing discards exact return',async()=>{
 const u=await mount();try{submit(u,'Which cocktails contain orgeat?');u.click(jump);const route=u.win.location.href,good=structuredClone(u.win.history.state);assert.ok(good.voodoo.ingredientQuestionReturn);const bad=structuredClone(good);bad.voodoo.ingredientQuestionReturn.originRoute='/library/?q=What+drinks+use+orgeat';u.win.history.replaceState(bad,'',route);u.click(back);assert.equal(u.win.location.href,route);
 u.win.history.replaceState(good,'',route);const field=u.$('#searchInput');field.value='lime';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(back).hidden,true);u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(u.win.history.state.voodoo.ingredientQuestionReturn,null);
 }finally{u.close();}
});
test('optional food loading retains only a valid ingredient-question marker and does not activate it before recovery',async()=>{
 const {readFileSync}=await import('node:fs');const {root}=await import('./app-fixture.mjs');
 let route,snapshot;const u=await mount('?dish=gumbo');try{submit(u,'Which cocktails contain orgeat?');u.click(jump);snapshot=structuredClone(u.win.history.state);route=u.win.location.search;assert.ok(snapshot.voodoo.ingredientQuestionReturn);}finally{u.close();}
 for(const bad of [false,true]){let release;const pending=new Promise(r=>release=r);const initial=structuredClone(snapshot);if(bad)initial.voodoo.ingredientQuestionReturn.words='lime';
 const food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));const v=await mount(route,{initialHistory:initial,fetch:async path=>path.endsWith('food.json')?pending:new Response(readFileSync(new URL(path,root),'utf8'))});try{assert.equal(v.$(back).hidden,true);release(food());await until(()=>v.$('#dishSelect').value==='gumbo');const marker=v.win.history.state.voodoo.ingredientQuestionReturn;if(bad)assert.equal(marker,null);else assert.deepEqual(marker,snapshot.voodoo.ingredientQuestionReturn);assert.equal(v.$(back).hidden,true,'fresh browser entry has no safe prior history');}finally{release(food());v.close();}}
});
