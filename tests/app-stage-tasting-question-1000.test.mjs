import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#tastingQuestionJump';
function submit(u,q){const input=u.$('#searchInput');input.value=q;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));const b=u.$(jump);assert.ok(b,'primary stage question action exists');return b;}
test('positive exact stage question narrows category and stage explicitly, preserving existing selection and caveat',async()=>{
 const u=await mount();try{const q='Which bourbons have vanilla on the palate?',b=submit(u,q);const origin=u.win.location.href;assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.match(b.textContent,/31 exact recorded Palate word matches.*vanilla.*select Whiskey family and Bourbon category.*not verified venue taste/i);assert.equal(u.$('#resultCount').textContent,'Tasting reference search');assert.equal(u.win.document.activeElement.id,jump.slice(1));assert.equal(new URL(u.win.location.href).searchParams.has('family'),false);
 u.click(jump);const route=new URL(u.win.location.href);assert.equal(route.searchParams.get('family'),'Whiskey');assert.equal(route.searchParams.get('category'),'Bourbon');assert.equal(route.searchParams.get('tasting'),'1');assert.equal(route.searchParams.get('tastingStage'),'Palate');assert.equal(route.searchParams.get('q'),'"vanilla"');assert.equal(u.$('#resultCount').textContent,'31 profiles');assert.match(u.$('#tastingSearchNote').textContent,/Exact words.*not verified venue taste/i);assert.match(u.$('#catalogDeck').textContent,/Palate:/);u.win.history.back();await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('does not widen scope or treat unknown, safety or negative wording as taste confirmation',async()=>{
 const u=await mount('?family=Wine');try{let b=submit(u,'Which bourbons have vanilla on the palate?');assert.equal(b.disabled,true);assert.match(b.textContent,/outside.*filters/i);
 for(const q of ['Which wines have no oak on the palate?','Which wines have vanilla allergen safe on the palate?','Which wines have xyzq on the finish?','Which wines have no vanilla on the nose?']){b=submit(u,q);assert.equal(b.hidden,true,q);}
 }finally{u.close();}
});
test('cocktail primary word result remains recipe expectation, not a documented tasting',async()=>{
 const u=await mount('?menu=listed');try{const b=submit(u,'Which cocktails have blackberry on the palate?');assert.equal(b.hidden,false);const count=Number(b.dataset.count);assert.ok(count>0);const origin=u.win.location.href;b.dataset.count='999';u.click(jump);assert.equal(u.win.location.href,origin);submit(u,'Which cocktails have blackberry on the palate?');u.click(jump);assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');assert.match(u.$('#catalogDeck').textContent,/Ingredient-based expectation/i);}
 finally{u.close();}
});
test('exact pine palate question excludes pineapple while manual word-start search keeps the previous three results',async()=>{
 const u=await mount();try{const b=submit(u,'Which whiskeys have pine on the palate?');assert.match(b.textContent,/2 exact recorded Palate word matches/);u.click(jump);assert.equal(u.$('#resultCount').textContent,'2 profiles');assert.doesNotMatch(u.$('#catalogDeck').textContent,/Kavalan Solist Bourbon Cask Strength/);const input=u.$('#searchInput');input.value='pine';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(u.$('#resultCount').textContent,'3 profiles');assert.match(u.$('#catalogDeck').textContent,/Kavalan Solist Bourbon Cask Strength/);}finally{u.close();}
});
