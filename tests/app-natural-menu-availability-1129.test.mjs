import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('spoken still-listed and carry questions resolve only exact named dated menu evidence',async()=>{
 const u=await mount();try{for(const q of ['Is Plymouth Gin still listed?','Is Plymouth Gin on the menu?','Is Plymouth Gin still available?','Do we still carry Plymouth Gin?','Do we still have Plymouth Gin?']){
 const b=submit(u,q);assert.equal(b.hidden,false,q);assert.equal(b.dataset.drink,'plymouth-gin');assert.equal(b.dataset.mode,'availability');assert.match(b.textContent,/Not found on retrieved menu.*2026-09-06.*not confirmed discontinuation.*actual stock or service not confirmed/i);
 }
 for(const [q,id,pattern] of [['Is W.L. Weller Special Reserve still on the menu?','wl-weller-special-reserve',/while supplies last/],['Do we carry Monkey Shoulder?','monkey-shoulder',/Menu listed/],['Is Widow Jane 10 Year still limited?','widow-jane-10-year',/No exact limited-availability marker recorded/]]){
 const b=submit(u,q);assert.equal(b.hidden,false,q);assert.equal(b.dataset.drink,id);assert.match(b.textContent,pattern);assert.match(b.textContent,/actual stock or service not confirmed/i);
 }
 }finally{u.close();}
});
test('new menu wording retains exact identity and cannot infer absence, broad inventory or negated questions',async()=>{
 const u=await mount();try{for(const q of ['Is Plymouth still listed?','Is Plymouth Gin not on the menu?','Do we still carry any gin?','Are all spirits still available?','Is Plymouth Gin discontinued?'])assert.equal(submit(u,q).hidden,true,q);}finally{u.close();}
 const v=await mount('?family=Spirit&menu=listed');try{const b=submit(v,'Is Plymouth Gin still listed?');assert.equal(b.hidden,true);assert.equal(v.$('#drinkQuestionFilterRecovery').dataset.filter,'menu');v.click('#drinkQuestionFilterRecovery');assert.equal(v.$(jump).dataset.drink,'plymouth-gin');assert.equal(new URL(v.win.location.href).searchParams.get('family'),'Spirit');v.click(jump);await until(()=>v.win.document.activeElement.id==='profileMenuAvailability');assert.match(v.$('#profileMenuAvailability').textContent,/not confirmed discontinuation/i);v.click('.profile-back');await until(()=>v.win.document.activeElement===v.$(jump));}finally{v.close();}
});
