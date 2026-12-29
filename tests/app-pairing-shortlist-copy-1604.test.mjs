import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,pause,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const host='#pairingShortlistCopy',copy='[data-action="copy-pairing-shortlist"]',fallback='#pairingShortlistCopyFallback';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const submit=(u,q)=>{u.$('#searchInput').value=q;u.win.document.querySelector('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));};
const q='Which beers under $8 pair with Frenchmen Fried Oysters?';
test('copy the exact two-drink reviewed budget shortlist without opening profiles or changing the current route',async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$('#pairingQuestionJump').hidden);let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t;}}});
 assert.ok(u.$(host)&&!u.$(host).hidden);const route=u.win.location.href;u.click(copy);await until(()=>text.length>0);
 assert.match(text,/Frenchmen Fried Oysters/);assert.match(text,/Michelob ULTRA[\s\S]*\$7 each.*Bottles & Cans.*checked 2026-12-26/is);assert.match(text,/Stella Artois[\s\S]*\$7 each.*Drafts.*checked 2026-12-26/is);
 for(const name of ['Michelob ULTRA','Stella Artois']){const pair=data.find(e=>e.name===name).pairings.restaurant.find(p=>p.name==='Frenchmen Fried Oysters');assert.ok(text.includes(pair.reason));if(pair.editorialReview)assert.ok(text.includes(pair.editorialReview.scope));else assert.match(text,/no separate item-specific editorial review/i);}
 assert.match(text,/not.*venue endorsement.*current stock.*dietary/is);assert.match(text,/https:\/\/voodoobayou\.com\/menu\//);assert.doesNotMatch(text,/\?q=|family=|Corona|Bud Light/);assert.equal(u.win.location.href,route);assert.equal(u.$('#dishSelect').value,'');assert.ok(!u.$('#profileLayer').classList.contains('is-open'));
 }finally{u.close();}
});
test('shared one-drink result keeps both distinct reviewed pairing reasons and no other drink or price',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which beers at most $7 pair with Frenchmen Fried Oysters and BBQ Shrimp?'));try{await until(()=>!u.$('#pairingQuestionJump').hidden);let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t;}}});u.click(copy);await until(()=>text.length>0);assert.match(text,/Frenchmen Fried Oysters and BBQ Shrimp/);assert.match(text,/Stella Artois/);assert.doesNotMatch(text,/Michelob/);
 for(const name of ['Frenchmen Fried Oysters','BBQ Shrimp']){const pair=data.find(e=>e.name==='Stella Artois').pairings.restaurant.find(p=>p.name===name);assert.ok(text.includes(pair.reason));}
 }finally{u.close();}
});
test('zero, blocked, large and multi-placement price answers never offer a guessed or incomplete shortlist',async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$('#pairingQuestionJump').hidden);assert.ok(!u.$(host).hidden);
 for(const question of ['Which beers under $7 pair with Frenchmen Fried Oysters and BBQ Shrimp?','What drinks at most $14 pair with Jambalaya?','Which cocktails $16.99 pair with The Elvis?','What pairs with Brick Oven Roasted Chicken?']){submit(u,question);assert.ok(u.$(host).hidden,question);}
 }finally{u.close();}
 const v=await mount('?family=Wine&q='+encodeURIComponent(q));try{assert.ok(v.$(host).hidden);assert.ok(v.$('#pairingQuestionJump').disabled);}finally{v.close();}
});
test('clipboard denial gives focused read-only scope, and a changed filter/search cannot reopen a stale fallback',async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{
 await until(()=>!u.$('#pairingQuestionJump').hidden);Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}});u.click(copy);await until(()=>!u.$(fallback).hidden);const field=u.$(fallback+' textarea');assert.ok(field.readOnly);assert.match(field.value,/Michelob ULTRA/);assert.equal(u.win.document.activeElement,field);u.click('[data-action="close-pairing-shortlist-copy"]');assert.equal(field.value,'');assert.equal(u.win.document.activeElement,u.$(copy));
 let reject;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((_,r)=>reject=r)}});u.click(copy);await until(()=>typeof reject==='function');submit(u,'Campari');reject(Error('blocked'));await pause(30);assert.ok(u.$(host).hidden);assert.ok(u.$(fallback).hidden);assert.equal(field.value,'');
 }finally{u.close();}
});
