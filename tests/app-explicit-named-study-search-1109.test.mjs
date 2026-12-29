import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
const pairedEntries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries.filter(e=>['monkey-shoulder','makers-mark'].includes(e.id));
const pairingReasons=new Map(pairedEntries.map(e=>[e.name,e.pairings.restaurant.find(p=>p.dishId==='roast-chicken').reason]));
const quotedReason=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pairedAnswer=new RegExp([...pairingReasons.values()].map(quotedReason).join('|'),'i');
const items=[
 ['Study finish of Monkey Shoulder and The Glenlivet 12 Year','study-start',/Study named pair · finish/i,/cinnamon|gentle, extended close/i],
 ['Study independent finish of Monkey Shoulder and The Glenlivet 12 Year','study-start',/Study named independent pair · finish/i,/rooibos|moderate length/i],
 ['Study original glass and garnish for The Big Lebowski and Turbo Lover Espresso Martini','study-start-build-field',/Study named builds · glass \/ garnish/i,/powdered nutmeg|baby beignet/i],
 ["Study pairings for Monkey Shoulder and Maker's Mark with Brick Oven Roasted Chicken",'study-start-pairing',/Study named pairings/i,pairedAnswer],
 ['Study prices of Bellini and Aperol Spritz','study-start-price',/Study named prices/i,/\$11|\$14/],
];
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
for(const [q,action,label,answer] of items)test('explicit study wording focuses the exact two-card action without previewing answers: '+q,async()=>{
 const u=await mount();try{
  submit(u,q);const b=u.$('[data-action="'+action+'"]');
  assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.match(b.textContent,label);assert.equal(u.win.document.activeElement,b);
  const jump=u.$('#drinkQuestionJump');assert.equal(jump.hidden,false);assert.match(jump.textContent,/open references instead/i);assert.doesNotMatch(jump.textContent,answer);
  assert.equal(u.$('#studyAnswer'),null);const route=u.win.location.href;b.click();await until(()=>u.$('#studyQuestion'));assert.equal(u.$('#studyAnswer'),null);
  assert.equal(u.win.location.href,route);u.click('[data-action="study-reveal"]');assert.match(u.$('#studyAnswer').textContent,answer);
  if(action==='study-start-pairing'){
   const first=u.$('#studyQuestion').textContent;assert.ok(pairingReasons.has(first));assert.ok(u.$('#studyAnswer').textContent.includes(pairingReasons.get(first)));
   u.click('[data-action="study-next"]');await until(()=>u.$('#studyQuestion').textContent!==first);
   const second=u.$('#studyQuestion').textContent;assert.ok(pairingReasons.has(second));assert.notEqual(second,first);assert.equal(u.$('#studyAnswer'),null);
   u.click('[data-action="study-reveal"]');assert.ok(u.$('#studyAnswer').textContent.includes(pairingReasons.get(second)));
  }
 }finally{u.close();}
});
test('plain Compare keeps the current preview and focus while explicit Study resumes identical checkpoint',async()=>{
 const u=await mount();try{submit(u,'Compare finish of Monkey Shoulder and The Glenlivet 12 Year');assert.match(u.$('#drinkQuestionJump').textContent,/cinnamon/i);assert.equal(u.win.document.activeElement,u.$('#drinkQuestionJump'));u.click('[data-action="study-start"]');u.click('[data-action="study-reveal"]');const answer=u.$('#studyAnswer').textContent;u.click('[data-action="study-exit"]');submit(u,items[0][0]);assert.match(u.$('[data-action="study-start"]').textContent,/Resume named pair/i);assert.equal(u.win.document.activeElement,u.$('[data-action="study-start"]'));u.click('[data-action="study-start"]');assert.equal(u.$('#studyAnswer').textContent,answer);}finally{u.close();}
});
test('unsupported exact study pair exposes honest reference action without auto-start or filter widening',async()=>{
 const u=await mount();try{submit(u,'Study prices of Monkey Shoulder and Maker\'s Mark');assert.equal(u.$('[data-action="study-start-price"]').hidden,true);assert.match(u.$('#drinkQuestionJump').textContent,/no eligible two-card round/i);assert.equal(u.$('#studyAnswer'),null);}
 finally{u.close();}
 const v=await mount('?family=Wine');try{submit(v,items[0][0]);assert.equal(v.$('[data-action="study-start"]').disabled,true);assert.match(v.$('#drinkQuestionFilterNotice').textContent,/outside your current drink filters/i);assert.equal(v.$('#studyAnswer'),null);}finally{v.close();}
});


test('explicit named food-study query waits for optional menu and retains nonrevealing choice after recovery',async()=>{
 let release;const pending=new Promise(r=>release=r),food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const u=await mount('?q='+encodeURIComponent(items[3][0]),{fetch:async p=>p.endsWith('food.json')?pending:new Response(readFileSync(new URL(p,root),'utf8'))});
 try{assert.equal(u.$('[data-action="study-start-pairing"]').hidden,true);assert.equal(u.$('#studyAnswer'),null);release(food());await until(()=>!u.$('[data-action="study-start-pairing"]').disabled);assert.match(u.$('#drinkQuestionJump').textContent,/Open references instead/);assert.doesNotMatch(u.$('#drinkQuestionJump').textContent,items[3][3]);assert.equal(u.$('#studyAnswer'),null);}
 finally{release(food());u.close();}
});
