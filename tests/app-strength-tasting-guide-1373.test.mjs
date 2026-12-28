import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
import{mount,until}from'./app-fixture.mjs';import{SCENARIOS}from'./browser/layout-probe.mjs';
const q='Which bourbons under 100 proof have vanilla on the palate?';
test('strength guide exposes one runnable compound query without changing any old example ID',async()=>{
 const u=await mount('?family=Whiskey');try{u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),buttons=[...h.querySelectorAll('[data-action="search-question-example"]')],strength=u.$('#searchQuestionSubtopic2Title').parentElement;
 const example=buttons.find(x=>x.textContent===q);assert.ok(example);assert.ok(strength.contains(example));assert.equal(example.dataset.example,'63');
 assert.equal(buttons.length,74);assert.deepEqual(buttons.map(b=>Number(b.dataset.example)).sort((a,b)=>a-b),Array.from({length:74},(_,i)=>i));
 assert.equal(buttons.find(b=>b.textContent==='What are the cheapest brunch cocktails?').dataset.example,'62');
 assert.match(strength.textContent,/separate recorded strength and primary tasting.*not necessarily the same.*venue bottle/i);
 example.click();await until(()=>u.$('#resultCount').textContent==='14 profiles');assert.equal(h.open,false);assert.equal(u.$('#searchInput').value,q);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');
 }finally{u.close();}
});
test('fixed public strength/tasting scenario opens the exact supported query',()=>{const route=SCENARIOS['strength-tasting-primary'];assert.ok(route);assert.equal(new URL(route,'https://example.com/library/tests/browser/layout.html').searchParams.get('q'),q);const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');assert.match(html,/value="strength-tasting-primary"/);assert.match(html,/layout-probe\.mjs\?v=80/);});
