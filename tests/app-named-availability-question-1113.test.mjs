import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump',service='#profileMenuAvailability';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('exact availability questions provide dated menu qualifications without asserting current stock',async()=>{
 const u=await mount();try{for(const [q,id,pattern,date] of [
  ['Is Eagle Rare 10 Year limited?','eagle-rare-10-year',/limited availability/i,'2026-12-27'],
  ['Is W.L. Weller Special Reserve in stock?','wl-weller-special-reserve',/while supplies last/i,'2026-12-27'],
  ['Is Monkey Shoulder available?','monkey-shoulder',/menu listed/i,'2026-09-06'],
  ['Do we have The Grinch?','the-grinch',/seasonal menu listing/i,'2026-12-23'],
  ['Is Pappy Flight available?','pappy-flight',/menu listed/i,'2026-09-07']]){
   const b=submit(u,q);assert.equal(b.hidden,false,q);assert.equal(b.dataset.mode,'availability');assert.equal(b.dataset.drink,id);assert.match(b.textContent,pattern);assert.match(b.textContent,/actual stock (?:or service )?not confirmed/i);assert.ok(b.textContent.includes(date));assert.equal(u.win.document.activeElement,b);
   const route=u.win.location.href;b.click();await until(()=>u.win.document.activeElement.id==='profileMenuAvailability');const note=u.$(service);assert.match(note.textContent,pattern);assert.ok(note.textContent.includes(date));assert.match(note.textContent,/check stock|confirm current stock/i);assert.equal(note.querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');
   if(id==='monkey-shoulder'||id==='pappy-flight')assert.doesNotMatch(note.textContent,/not limited|in stock|while supplies last/i);
   u.click('.profile-back');await until(()=>u.win.document.activeElement===u.$(jump));assert.equal(u.win.location.href,route);
  }}finally{u.close();}
});
test('unmatched, historical, fuzzy or negated requests never assert availability; exact results preserve filters',async()=>{
 const u=await mount();try{for(const q of ['Is Eagle Rare available?','Is Plymouth Gin available?','Is Eagle Rare 10 Year not available?','Are all whiskey bottles in stock?','Is unknown whiskey limited?'])assert.equal(submit(u,q).hidden,true,q);}finally{u.close();}
 const v=await mount('?family=Wine');try{const b=submit(v,'Is Eagle Rare 10 Year available?');assert.equal(b.hidden,true);assert.match(v.$('#drinkQuestionFilterNotice').textContent,/outside your current drink filters/i);assert.equal(new URL(v.win.location.href).searchParams.get('family'),'Wine');v.click('#drinkQuestionFilterRecovery');assert.equal(v.$(jump).dataset.drink,'eagle-rare-10-year');}finally{v.close();}
});
test('new example is discoverable in existing guide and does not auto-open profile',async()=>{
 const u=await mount();try{u.click('#searchQuestionHelp summary');const b=[...u.$('#searchQuestionHelp').querySelectorAll('[data-action="search-question-example"]')].find(x=>x.textContent==='Is Eagle Rare 10 Year limited?');assert.ok(b);b.click();assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);assert.equal(u.$(jump).dataset.mode,'availability');}finally{u.close();}
});
