import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(u,q){const field=u.$('#searchInput');field.value=q;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('named proof question shows only stored reference proof with ABV and alternate scope, existing strength focus and return',async()=>{
 const u=await mount();try{const q='What proof is Monkey Shoulder?',b=submit(u,q),origin=u.win.location.href;assert.equal(b.hidden,false);assert.match(b.textContent,/Recorded reference proof.*Monkey Shoulder.*80(?:\.0)? proof.*40\.0% ABV.*alternate reference.*check bottle/i);assert.doesNotMatch(b.textContent,/86(?:\.0)? proof/);assert.equal(b.dataset.unit,'proof');b.dataset.unit='abv';u.click(jump);assert.equal(u.win.location.href,origin);submit(u,q);u.click(jump);await until(()=>u.win.document.activeElement.id==='profileServiceStrength');assert.match(u.$('#profileServiceStrength').textContent,/40\.0% ABV/);u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('proof questions never derive unstored strength for beer, unknown bottle or cocktail',async()=>{
 const u=await mount();try{for(const [q,expected] of [['Proof of Bud Light',/No recorded proof.*Bud Light.*4\.2% ABV.*menu differs.*bottle or keg/i],['What is the proof of Black Magic Lemonade?',/No exact proof assigned.*Black Magic Lemonade.*Recipe dependent/i],['Proof of Meiomi Pinot Noir',/No exact proof assigned.*Meiomi Pinot Noir.*Vintage \/ label needed/i]]){const b=submit(u,q);assert.equal(b.hidden,false);assert.match(b.textContent,expected);assert.doesNotMatch(b.textContent,/\d+(?:\.\d+)? proof/);}const b=submit(u,'How strong is Monkey Shoulder?');assert.match(b.textContent,/Reference ABV.*40\.0% ABV/);assert.doesNotMatch(b.textContent,/80(?:\.0)? proof/);}
 finally{u.close();}
});
