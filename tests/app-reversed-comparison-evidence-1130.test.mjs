import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const route=(q,left,right)=>'?q='+encodeURIComponent(q)+'&drink='+left+'&compare='+right;
test('reversed displayed primary finish comparison retains explicit stage and evidence labels in display order',async()=>{
 const u=await mount(route('Compare finish of Monkey Shoulder and Black Magic Lemonade','black-magic-lemonade','monkey-shoulder'));try{await until(()=>u.$('#compareOutput h3'));const row=u.$('#comparePrimaryTasting');assert.ok(row);assert.match(row.querySelector('.comparison-hint').textContent,/Finish ·/);const cells=[...row.querySelectorAll('.compare-columns>div')];assert.match(cells[0].textContent,/Black Magic Lemonade.*Ingredient-based expectation/is);assert.match(cells[1].textContent,/Monkey Shoulder.*Short close/is);assert.ok([...u.$('#compareOutput').querySelectorAll('h4')].some(x=>x.textContent==='Palate'));}finally{u.close();}
});
test('reversed displayed independent stage shows both exact sampled finishes first, preserving other stages and separate sources',async()=>{
 const u=await mount(route('Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year','the-glenlivet-12-year','monkey-shoulder'));try{await until(()=>u.$('#compareOutput h3'));const row=u.$('#compareIndependentTasting');assert.match(row.textContent,/Finish shown first/i);const articles=[...row.querySelectorAll('article')];assert.deepEqual(articles.map(a=>a.querySelector('h5').textContent),['The Glenlivet 12 Year','Monkey Shoulder']);for(const a of articles)assert.equal(a.querySelector('p strong').textContent,'Finish:');assert.equal(row.querySelectorAll('a[href]').length,2);assert.match(row.textContent,/Fresh pineapple/);}finally{u.close();}
});
test('changing to a genuinely different comparator cannot inherit the named exact stage',async()=>{
 const u=await mount(route('Compare finish of Monkey Shoulder and Black Magic Lemonade','black-magic-lemonade','eagle-rare-10-year'));try{await until(()=>u.$('#compareOutput h3'));assert.equal(u.$('#comparePrimaryTasting'),null);}finally{u.close();}
});
