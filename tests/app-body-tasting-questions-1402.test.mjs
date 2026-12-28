import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const jump='#tastingQuestionJump',back='#tastingQuestionReturn';
test('explicit primary Body search and natural body wording use the exact same recorded body corpus and preserve prior selection',async()=>{
 for(const [q,count,category]of [['Which bourbons have creamy in the body?',6,'Bourbon'],['Which whiskeys have a creamy body?',11,'All']]){
 const u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);const origin=u.win.location.href;assert.match(u.$(jump).textContent,new RegExp(count+' exact recorded Body word matches.*creamy.*not verified venue taste','i'));u.click(jump);const url=new URL(u.win.location.href);assert.equal(url.searchParams.get('family'),'Whiskey');assert.equal(url.searchParams.get('category')||'All',category);assert.equal(url.searchParams.get('tastingStage'),'Body');assert.equal(url.searchParams.get('q'),'"creamy"');assert.equal(u.$('#resultCount').textContent,count+' profiles');assert.match(u.$('#catalogDeck .card-tasting-match').textContent,/Body:.*creamy/i);u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);}finally{u.close();}
 }
});
test('explicit independent texture notes use separate palate/texture review corpus, never primary-body assumptions',async()=>{
 const q='Which whiskeys have creamy in independent texture notes?',u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/8 exact independent palate \/ texture word matches.*creamy.*not verified venue taste/i);u.click(jump);assert.equal(new URL(u.win.location.href).searchParams.get('tastingStage'),'Additional palate / texture');assert.equal(u.$('#resultCount').textContent,'8 profiles');assert.match(u.$('#tastingSearchNote').textContent,/separate review/i);}finally{u.close();}
});
test('negative, unsupported, or incompatible Body requests cannot infer taste or clear active filters',async()=>{
 for(const q of ['Which bourbons have no creamy body?','Which bourbons have allergen safe in the body?','Which bourbons have creamy or silky in the body?']){const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true);}finally{u.close();}}
 const u=await mount('?family=Wine&q='+encodeURIComponent('Which bourbons have a creamy body?'));try{await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).disabled,true);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');}finally{u.close();}
});
