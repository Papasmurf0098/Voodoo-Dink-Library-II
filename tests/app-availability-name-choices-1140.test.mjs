import test from 'node:test';import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const q=x=>'?q='+encodeURIComponent(x),group='#availabilityNameChoices',answer='#drinkQuestionJump',buttons=u=>[...u.$(group).querySelectorAll('button')];
function submit(u,x){const f=u.$('#searchInput');f.value=x;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('ambiguous named availability question offers exact scoped identities for explicit choice, no automatic bottle answer',async()=>{
 const u=await mount(q('Is Weller limited?')+'&family=Whiskey');try{assert.equal(u.$(answer).hidden,true);assert.equal(u.$(group).hidden,false);assert.match(u.$(group).textContent,/Choose an exact catalog name.*no stock answer/i);assert.deepEqual(buttons(u).map(b=>b.textContent.trim()),['W.L. Weller Antique 107','W.L. Weller Special Reserve']);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 const origin=u.win.location.href;const b=buttons(u)[1];const id=b.dataset.drink;b.dataset.drink='monkey-shoulder';b.click();assert.equal(u.win.location.href,origin);b.dataset.drink=id;b.click();assert.match(u.$('#searchInput').value,/Is W.L. Weller Special Reserve limited\?/);assert.equal(u.$(answer).dataset.drink,'wl-weller-special-reserve');assert.match(u.$(answer).textContent,/while supplies last.*actual stock or service not confirmed/i);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);await until(()=>u.win.document.activeElement===u.$(answer));u.win.history.back();await until(()=>u.win.location.href===origin);assert.equal(u.$(group).hidden,false);
 }finally{u.close();}
});
test('historical names remain separate and exact scoped selection retains dated evidence',async()=>{
 const u=await mount(q('Do we still carry Plymouth?')+'&family=Spirit');try{assert.deepEqual(buttons(u).map(b=>b.textContent.trim()),['Plymouth Gin','Plymouth Sloe Gin']);buttons(u)[0].click();assert.match(u.$(answer).textContent,/not found on retrieved menu.*not confirmed discontinuation.*stock or service not confirmed/i);assert.equal(u.$(answer).dataset.drink,'plymouth-gin');}finally{u.close();}
});
test('never show broad, negated, private, excluded or stale choice candidates',async()=>{
 const u=await mount();try{for(const text of ['Is gin available?','Is Weller not available?','Do we have any gin?','Is unknown drink still listed?','Is Weller limited?']){submit(u,text);if(text==='Is Weller limited?')assert.equal(u.$(group).hidden,false);else assert.equal(u.$(group).hidden,true,text);}
 const stale=buttons(u)[0],f=u.$('#searchInput');f.value='Bellini';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(group).hidden,true);const current=u.win.location.href;stale.click();assert.equal(u.win.location.href,current);}finally{u.close();}
 for(const suffix of ['&family=Wine','&scope=favorites']){const v=await mount(q('Is Weller limited?')+suffix);try{assert.equal(v.$(group).hidden,true);}finally{v.close();}}
});

test('choice list preserves a single wrapping full-height column and cannot override hidden state',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8'),probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(css,/#availabilityNameChoices:not\(\[hidden\]\)\s*\{[^}]*grid-template-columns:\s*minmax\(0,1fr\)/);
 assert.match(css,/#availabilityNameChoiceButtons button\s*\{[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere[^}]*white-space:\s*normal/);
 assert.match(probe,/#availabilityNameChoiceButtons/);
});
