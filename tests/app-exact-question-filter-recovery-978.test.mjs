import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const action='#drinkQuestionFilterRecovery',jump='#drinkQuestionJump',words='Meiomi Pinot Noir vs Black Magic Lemonade';
const route=(filters,q=words)=>'?'+filters+'&q='+encodeURIComponent(q);
test('one independently sufficient filter removal offers exact answer without widening other filters or auto-opening',async()=>{
 const u=await mount(route('family=Wine&menu=listed'));try{
 const button=u.$(action);assert.ok(button,'single-filter recovery control absent');assert.equal(button.hidden,false);assert.match(button.textContent,/clear.*wine.*only/i);assert.equal(button.dataset.filter,'family');assert.equal(u.$(jump).hidden,true);
 button.dataset.filter='menu';u.click(action);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');button.dataset.filter='family';u.click(action);await until(()=>!u.$(jump).hidden);assert.equal(u.$(action).hidden,true);const url=new URL(u.win.location.href);assert.equal(url.searchParams.has('family'),false);assert.equal(url.searchParams.get('menu'),'listed');assert.equal(url.searchParams.get('q'),words);assert.equal(u.win.document.activeElement.id,'drinkQuestionJump');assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 }finally{u.close();}
});
test('no shortcut when multiple restrictions need removal, private scope or stale unsubmitted query',async()=>{
 for(const filters of ['family=Wine&category=Red%20wine','scope=favorites&family=Wine']){const u=await mount(route(filters));try{assert.equal(u.$(action)?.hidden,true);}finally{u.close();}}
 const u=await mount(route('family=Wine'));try{const button=u.$(action);assert.equal(button.hidden,false);const input=u.$('#searchInput');input.value='Meiomi vs Black';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(button.hidden,true);button.click();assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');}finally{u.close();}
});
test('explicit excluded question submission focuses available recovery, not during ordinary typing',async()=>{
 const u=await mount('?family=Wine');try{const input=u.$('#searchInput');input.focus();input.value='How strong is Monkey Shoulder?';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));await until(()=>!u.$(action).hidden);assert.equal(u.win.document.activeElement,input);
 u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(u.win.document.activeElement.id,'drinkQuestionFilterRecovery');}finally{u.close();}
});
