import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const route=(query,scope='')=>'?q='+encodeURIComponent(query)+scope,group='#availabilityNameChoices',answer='#drinkQuestionJump',choices=u=>[...u.$(group).querySelectorAll('button')];
test('bounded partial proof question requests exact identity and preserves proof, filters and Back focus',async()=>{
 const u=await mount(route('What proof is Weller?','&family=Whiskey'));try{const origin=u.win.location.href;assert.equal(u.$(answer).hidden,true);assert.equal(u.$(group).hidden,false);assert.match(u.$(group).textContent,/Choose an exact catalog name.*reference strength/i);assert.deepEqual(choices(u).map(b=>b.textContent.trim()),['W.L. Weller Antique 107','W.L. Weller Special Reserve']);const exact=choices(u)[0];exact.click();assert.equal(u.$(answer).dataset.mode,'strength');assert.equal(u.$(answer).dataset.unit,'proof');assert.equal(u.$(answer).dataset.drink,'wl-weller-antique-107');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');await until(()=>u.win.document.activeElement===u.$(answer));u.win.history.back();await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===choices(u)[0]);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);}finally{u.close();}
});
test('bounded partial price question goes to recorded price without an availability or proof answer',async()=>{
 const u=await mount(route('How much does Weller cost?','&family=Whiskey'));try{assert.equal(u.$(group).hidden,false);assert.match(u.$(group).textContent,/Choose an exact catalog name.*recorded price/i);choices(u)[1].click();assert.equal(u.$(answer).dataset.mode,'price');assert.equal(u.$(answer).dataset.drink,'wl-weller-special-reserve');assert.equal(u.$(answer).dataset.unit,'');assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);}finally{u.close();}
});
test('partial strength never uses a historical name or broad or excluded match',async()=>{
 for(const [text,scope] of [['What proof is whiskey?',''],['What proof is Weller not?',''],['What proof is Weller?','&family=Wine'],['What proof is Weller?','&scope=favorites'],['What proof is W.L. Weller Antique 107?','']]){const u=await mount(route(text,scope));try{assert.equal(u.$(group).hidden,true,text);}finally{u.close();}}
 const v=await mount(route('What proof is Plymouth?'));try{assert.equal(v.$(group).hidden,true);assert.deepEqual(choices(v),[]);assert.equal(v.$(answer).hidden,true);}finally{v.close();}
});
test('ABV and proof remain distinct after an explicit name choice; stale controls cannot answer another question',async()=>{
 const u=await mount(route('What is the ABV of Weller?','&family=Whiskey'));try{
 const b=choices(u)[1];assert.ok(b);b.click();assert.equal(u.$(answer).dataset.mode,'strength');assert.equal(u.$(answer).dataset.unit,'');assert.match(u.$(answer).textContent,/% ABV/);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 u.win.history.back();await until(()=>!u.$(group).hidden);const stale=choices(u)[0],f=u.$('#searchInput');f.value='What proof is Weller?';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(group).hidden,true);const origin=u.win.location.href;stale.click();assert.equal(u.win.location.href,origin);assert.equal(u.$(answer).hidden,true);
 }finally{u.close();}
});
