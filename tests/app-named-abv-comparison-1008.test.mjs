import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(u,q){const field=u.$('#searchInput');field.value=q;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('explicit ABV comparison answers recorded concentration only and opens exact two-profile comparison',async()=>{
 const u=await mount();try{const q="Which has higher ABV: Monkey Shoulder or Maker's Mark?",b=submit(u,q),origin=u.win.location.href;assert.equal(b.hidden,false);assert.match(b.textContent,/Monkey Shoulder.*40\.0% ABV.*Maker's Mark.*45\.0% ABV.*Maker's Mark higher recorded ABV.*alternate reference.*not confirmed venue bottles or serving size/i);u.click(jump);assert.match(u.$('#profileCompare').textContent,/Monkey Shoulder.*Maker's Mark/s);u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);}finally{u.close();}
});
test('equal and unknown reference concentration never implies a stronger finished drink',async()=>{
 const u=await mount();try{let b=submit(u,'Which has the higher ABV Monkey Shoulder or The Glenlivet 12 Year?');assert.match(b.textContent,/equal recorded ABV/i);b=submit(u,'Which has higher ABV Monkey Shoulder or Black Magic Lemonade?');assert.match(b.textContent,/Black Magic Lemonade.*Recipe dependent.*no numeric ranking/i);assert.doesNotMatch(b.textContent,/higher recorded ABV/);b=submit(u,'Which is stronger Monkey Shoulder or Black Magic Lemonade?');assert.equal(b.hidden,true);}finally{u.close();}
});
