import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(u,words){const input=u.$('#searchInput');input.value=words;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump).textContent;}
test('exact tasting preview gives existing short palate notes with reference, conditional sample, and recipe expectation kept separate',async()=>{
 const u=await mount();try{
 assert.match(submit(u,'What does Meiomi Pinot Noir taste like?'),/Reference palate.*Meiomi Pinot Noir.*Boysenberry.*Blackberry.*Dark cherry.*reference only/i);
 assert.match(submit(u,'What does Amador Double Barrel Bourbon taste like?'),/Conditional reference palate.*vanilla.*brown sugar.*ripe red fruit.*2019 Chardonnay-finished 86\.8-proof review reference.*reference only/i);
 assert.match(submit(u,'What does Black Magic Lemonade taste like?'),/Expected palate.*blackberry.*tart lemon.*rosemary syrup.*recipe expectation/i);
 assert.match(submit(u,'What does Red Bull Energy Drink taste like?'),/Style expectation.*sweet-tart energy-drink character.*conditional style expectation.*not a confirmed tasting/i);
 assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 }finally{u.close();}
});
test('exact recorded ingredients give only the known short list; contrasting recipe and printed nut warning stay prominent',async()=>{
 const u=await mount();try{
 const ordinary=submit(u,"What's in Black Magic Lemonade?");assert.match(ordinary,/Recorded ingredients.*Benchmark Bourbon.*blackberries.*lemon.*torched rosemary.*not a complete recipe.*confirm current recipe/i);assert.doesNotMatch(ordinary,/0\.75|1\.5/);
 const warning=submit(u,"What's in Blanche Devereaux Vol. 3?");assert.match(warning,/Recorded ingredients.*Blanche Devereaux Vol\. 3.*Nut Allergy.*read.*warning/i);assert.doesNotMatch(warning,/Coraz[oó]n Reposado.*Luxardo Amaretto.*grapefruit/);
 const taste=submit(u,'What does Blanche Devereaux Vol. 3 taste like?');assert.match(taste,/Expected palate.*Nut Allergy.*read/i);assert.doesNotMatch(taste,/Grapefruit.*Lime.*Amaretto and orgeat/);
 u.click(jump);await until(()=>u.win.document.activeElement.id==='profileTasting');assert.equal(u.$('#profileTitle').textContent,'Blanche Devereaux Vol. 3');
 }finally{u.close();}
});
