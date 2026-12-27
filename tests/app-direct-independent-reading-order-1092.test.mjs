import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';import {getIndependentTastingReference} from '../js/provenance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('direct independent stage leads with concise requested heading and scoped source samples, then existing return; all source facts remain exact',async()=>{
 const u=await mount();try{
 const b=submit(u,'Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year');b.click();await until(()=>u.win.document.activeElement.id==='compareIndependentTastingTitle');
 const r=u.$('#compareIndependentTasting'),head=r.querySelector('h4'),scope=r.querySelector(':scope > .service-scope'),columns=r.querySelector(':scope > .compare-columns'),back=r.querySelector('[data-action="compare-return-tasting"]');
 assert.equal(head.textContent,'Independent finish');assert.ok(scope.textContent.includes('not confirmation of current venue bottles'));assert.match(scope.textContent,/Finish shown first/i);assert.equal(head.nextElementSibling,scope);assert.equal(scope.nextElementSibling,columns);assert.equal(columns.nextElementSibling,back);
 for(const [i,id] of ['monkey-shoulder','the-glenlivet-12-year'].entries()){
  const e=entries.find(e=>e.id===id),ref=getIndependentTastingReference(e),a=columns.children[i];assert.equal(a.querySelector('h5').textContent,e.name);assert.equal(a.querySelector('.service-scope').textContent,ref.dateLabel);assert.equal(a.querySelector('p strong').textContent,'Finish:');
  for(const row of ref.rows)assert.ok(a.textContent.includes(row.stage+': '+row.line));assert.ok(a.textContent.includes(ref.sourceName));assert.ok(a.textContent.includes(ref.checkedAt));assert.equal(a.querySelector('a').getAttribute('href'),ref.sourceUrl);
 }
 }finally{u.close();}
});
test('ordinary independent comparison keeps its existing reading order and generic exact comparison retains both explicit gaps',async()=>{
 const u=await mount();try{
 let b=submit(u,'Compare Monkey Shoulder and The Glenlivet 12 Year');b.click();await until(()=>u.$('#compareIndependentTasting'));let r=u.$('#compareIndependentTasting');assert.equal(r.querySelector('h4').textContent,'Additional independent tastings');assert.ok(r.querySelector('h4').nextElementSibling.matches('[data-action="compare-return-tasting"]'));
 u.click('[data-action="close-profile"]');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));b=submit(u,'Compare independent tasting notes for Black Magic Lemonade and Bellini');b.click();await until(()=>u.win.document.activeElement.id==='compareIndependentTastingTitle');r=u.$('#compareIndependentTasting');assert.equal((r.textContent.match(/No additional independent tasting reference/g)||[]).length,2);assert.equal(r.querySelectorAll('a[href]').length,0);
 }finally{u.close();}
});
