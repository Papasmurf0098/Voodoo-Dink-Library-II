import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('[data-action="study-start"]');}
const finish='Compare finish of Monkey Shoulder and The Glenlivet 12 Year',palate='Compare palate of Monkey Shoulder and The Glenlivet 12 Year';
test('exact named primary stage question offers a two-card practice in place without changing filters or query',async()=>{
 const u=await mount('?family=Whiskey');try{const b=submit(u,finish),origin=u.win.location.href;assert.equal(b.disabled,false);assert.match(b.textContent,/Study named pair · finish \(2\)/i);assert.equal(u.$('#drinkQuestionJump').hidden,false);
  b.click();await until(()=>u.$('#studyQuestion'));assert.match(u.$('#studyProgress').textContent,/1 of 2/);assert.match(u.$('#studyTitle').textContent,/Study finish/i);const seen=[];
  for(let i=0;i<2;i++){const name=u.$('#studyQuestion').textContent;seen.push(name);u.click('[data-action="study-reveal"]');assert.match(u.$('#studyAnswer h4').textContent,/Reference finish/i);const e=entries.find(e=>e.name===name);assert.ok(u.$('#studyAnswer').textContent.includes(e.tasting.finish));if(i===0){u.click('[data-action="study-next"]');await until(()=>u.$('#studyQuestion').textContent!==name);}}
  assert.deepEqual(seen.sort(),['Monkey Shoulder','The Glenlivet 12 Year'].sort());assert.equal(u.win.location.href,origin);
 }finally{u.close();}
});
test('named pair stage pause/reload is distinct from other named stages and ordinary selection slots',async()=>{
 const u=await mount();let storage,route,name;try{submit(u,finish).click();await until(()=>u.$('#studyQuestion'));name=u.$('#studyQuestion').textContent;u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');assert.match(u.$('[data-action="study-start"]').textContent,/Resume named pair · finish \(1 of 2\)/i);route=u.win.location.search;storage=Object.fromEntries(Object.entries(u.win.sessionStorage));const raw=Object.values(storage).map(x=>JSON.parse(x)).find(x=>x?.rounds);assert.ok(raw.rounds['tasting:named:Finish']);assert.equal(raw.rounds['tasting:named:Finish'].cards.length,2);assert.equal(JSON.stringify(raw.rounds['tasting:named:Finish']).includes(finish),false);}finally{u.close();}
 const v=await mount(route,{sessionStorage:storage});try{assert.match(v.$('[data-action="study-start"]').textContent,/Resume named pair · finish/i);submit(v,palate);assert.match(v.$('[data-action="study-start"]').textContent,/Study named pair · palate/i);submit(v,finish).click();await until(()=>v.$('#studyAnswer'));assert.equal(v.$('#studyQuestion').textContent,name);assert.match(v.$('#studyAnswer h4').textContent,/finish/i);}finally{v.close();}
});
test('named pair practice never bypasses active membership filters or includes a partial unresolved identity',async()=>{
 const u=await mount('?family=Wine');try{assert.equal(submit(u,finish).disabled,true);assert.match(u.$('#drinkQuestionFilterNotice').textContent,/outside your current drink filters/i);}finally{u.close();}
 const v=await mount();try{assert.equal(submit(v,'Compare finish of Monkey Shoulder and The Macallan 12 Year').disabled,true);assert.equal(submit(v,'Which has higher ABV Monkey Shoulder or The Glenlivet 12 Year').disabled,true);assert.equal(submit(v,'Compare finish of Monkey Shoulder and Glenlivet').disabled,true);}finally{v.close();}
});

test('inspection of a revealed named finish card leads with that exact recorded stage, retaining the other stages and the card',async()=>{
 const u=await mount();try{
  submit(u,finish).click();await until(()=>u.$('#studyQuestion'));const name=u.$('#studyQuestion').textContent;
  u.click('[data-action="study-reveal"]');const answer=u.$('#studyAnswer').textContent;
  u.click('[data-action="study-open-profile"]');await until(()=>u.win.document.activeElement?.id==='profileTasting');
  const section=u.$('#profileTasting'),order=[...section.querySelectorAll('[data-primary-tasting-stage]')].map(n=>n.dataset.primaryTastingStage);
  assert.equal(order[0],'Finish');assert.ok(order.includes('Palate'));assert.ok(order.includes('Aroma'));
  assert.match(section.querySelector('.tasting-stage-order').textContent,/Finish first/);
  assert.ok(section.querySelector('[data-primary-tasting-stage="Finish"]').textContent.includes(entries.find(e=>e.name===name).tasting.finish));
  u.click('.profile-back');await until(()=>u.win.document.activeElement?.dataset.action==='study-open-profile');
  assert.equal(u.$('#studyQuestion').textContent,name);assert.equal(u.$('#studyAnswer').textContent,answer);
 }finally{u.close();}
});
