import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
const route=(q,scope='')=>'?q='+encodeURIComponent(q)+scope,group='#menuPriceNameChoices',answer='#drinkQuestionJump',back='#nameChoiceReturn',buttons=u=>[...u.$(group).querySelectorAll('button')];
test('partial dish for an exact drink selects a listed dish explicitly, not the historical dish or an inferred pairing',async()=>{
 const u=await mount(route('Does Meiomi Pinot Noir go with oysters?','&family=Wine'));
 try{const origin=u.win.location.href;assert.equal(u.$(group).hidden,false);assert.match(u.$(group).textContent,/exact dish.*Meiomi Pinot Noir.*editorial/i);assert.equal(u.$(answer).hidden,true);
 const labels=buttons(u).map(b=>b.textContent.trim());assert.deepEqual(labels,['Food · Frenchmen Fried Oysters','Food · Oysters Rockefeller','Food · Raw Oysters','Food · Wood-Fired Oysters']);
 assert.equal(u.win.document.activeElement,buttons(u)[0]);const b=buttons(u).find(b=>b.textContent.trim()==='Food · Raw Oysters');b.click();assert.equal(u.$(answer).dataset.dish,'raw-oysters');assert.equal(u.$(answer).dataset.drink,'meiomi');assert.match(u.$(answer).textContent,/No reviewed pairing recorded.*evidence gap/i);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);assert.equal(u.$(back).hidden,false);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement.textContent==='Food · Raw Oysters');}finally{u.close();}
});
test('partial dish for an exact two-drink pairing comparison retains both names, existing dish and separate suggestions',async()=>{
 const u=await mount(route('Compare pairings for Monkey Shoulder and W.L. Weller Special Reserve with roasted chicken','&family=Whiskey&dish=waffles'));
 try{assert.equal(u.$(group).hidden,false);assert.match(u.$(group).textContent,/Monkey Shoulder.*W.L. Weller Special Reserve/i);assert.deepEqual(buttons(u).map(b=>b.textContent.trim()),['Food · Brick Oven Roasted Chicken']);buttons(u)[0].click();assert.equal(u.$(answer).dataset.unit,'pairing-compare');assert.equal(u.$(answer).dataset.dish,'roast-chicken');assert.match(u.$(answer).textContent,/Separate editorial pairing suggestions.*not a tested ranking/i);assert.equal(u.$('#dishSelect').value,'waffles');}finally{u.close();}
});
test('unknown or cross-domain incomplete identities, private or out-of-scope exact drink, and unsafe wording do not offer a dish guess',async()=>{
 for(const [q,s] of [['Does Watermelon go with oysters?',''],['Does Meiomi Pinot Noir go with imaginary dish?',''],['Does Meiomi Pinot Noir go with oysters without shellfish?',''],['Does Meiomi Pinot Noir go with oysters?','&scope=favorites'],['Does Meiomi Pinot Noir go with oysters?','&family=Beer'],['Compare pairings for Monkey Shoulder and Weller with chicken',''],['Study pairings for Monkey Shoulder and W.L. Weller Special Reserve with chicken','']]){const u=await mount(route(q,s));try{assert.equal(u.$(group).hidden,true,q);assert.equal(u.$(answer).hidden,true,q);}finally{u.close();}}
});
test('optional menu failure waits for explicit retry before offering the exact dish identities',async()=>{
 let n=0;const u=await mount(route('Does Meiomi Pinot Noir go with oysters?'),{fetch:async p=>p.endsWith('food.json')&&++n===1?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{assert.equal(u.$(group).hidden,true);await until(()=>!u.$('#foodProgramQueryRetry').hidden);u.click('#foodProgramQueryRetry');await until(()=>!u.$(group).hidden);assert.equal(u.win.document.activeElement,buttons(u)[0]);}finally{u.close();}
});
