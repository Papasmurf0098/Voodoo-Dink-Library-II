import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(u,q){const e=u.$('#searchInput');e.value=q;e.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('ordinary spoken nose and plural stage names resolve to exact recorded source, not a different field',async()=>{
 const u=await mount();try{for(const [q,unit]of [
 ['What is the nose of Monkey Shoulder?','tasting-aroma'],
 ['What are the aromas of Monkey Shoulder?','tasting-aroma'],
 ['What are the nose and finish of Monkey Shoulder?','tasting-two-aroma-finish'],
 ['Compare aromas and finishes of Monkey Shoulder and Black Magic Lemonade','tasting-compare-two-aroma-finish'],
 ['Compare nose of Monkey Shoulder and Black Magic Lemonade','tasting-compare-aroma'],
 ['What is the independent texture of Monkey Shoulder?','independent-tasting-palate'],
 ['Compare independent textures and noses of Monkey Shoulder and The Glenlivet 12 Year','independent-compare-two-palate-aroma']
 ]){const b=submit(u,q);assert.equal(b.hidden,false,q);assert.equal(b.dataset.unit,unit,q);}const b=submit(u,'What are the nose and finish of Monkey Shoulder?');b.click();await until(()=>u.$('#profileTasting .named-two-stage-excerpts'));assert.match(u.$('#profileTasting .named-two-stage-excerpts').textContent,/Aroma:.*vanilla cake.*Finish:.*Short close/is);}finally{u.close();}
});
test('stage aliases never authorize duplicate or unsupported mixed sources and preserve partial exact name choice',async()=>{
 const u=await mount();try{for(const q of ['What are the nose and aroma of Monkey Shoulder?','Compare nose and aromas of Monkey Shoulder and Black Magic Lemonade','What are the independent bodies and aromas of Monkey Shoulder?','Compare independent nose and body of Monkey Shoulder and Black Magic Lemonade'])assert.equal(submit(u,q).hidden,true,q);
 const b=submit(u,'Compare independent noses and finishes of Monkey Shoulder and Glenlivet');assert.equal(b.hidden,true);const choice=[...u.$('#availabilityNameChoices').querySelectorAll('button')].find(n=>n.textContent.trim()==='The Glenlivet 12 Year');assert.ok(choice);choice.click();assert.equal(u.$(jump).dataset.unit,'independent-compare-two-aroma-finish');assert.match(u.$('#searchInput').value,/independent aroma and finish of Monkey Shoulder and The Glenlivet 12 Year/i);}finally{u.close();}
});
