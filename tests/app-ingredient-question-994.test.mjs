import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#ingredientQuestionJump';
function submit(u,q){const field=u.$('#searchInput');field.value=q;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));const button=u.$(jump);assert.ok(button,'recorded ingredient question action exists');return button;}
test('recorded ingredient question explicitly opens existing word search with current filters and exact prospective count',async()=>{
 const u=await mount('?menu=listed');try{
  const q='Which cocktails contain orgeat?',b=submit(u,q);assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.match(b.textContent,/recorded ingredient word matches.*orgeat.*select Cocktail family.*not allergen verification/i);const count=Number(b.dataset.count);assert.ok(count>0);assert.equal(new URL(u.win.location.href).searchParams.has('family'),false);
  assert.equal(u.$('#resultCount').textContent,'Ingredient reference search');assert.equal(u.win.document.activeElement.id,'ingredientQuestionJump');
  const origin=u.win.location.href;u.click(jump);const route=new URL(u.win.location.href);assert.equal(route.searchParams.get('q'),'"orgeat"');assert.equal(route.searchParams.get('ingredients'),'1');assert.equal(route.searchParams.get('family'),'Cocktail');assert.equal(route.searchParams.get('menu'),'listed');assert.equal(u.$('#resultCount').textContent,count+' profile'+(count===1?'':'s'));assert.match(u.$('#ingredientSearchNote').textContent,/not allergen verification/i);
  u.win.history.back();await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$(jump).hidden,false);
 }finally{u.close();}
});
test('never widens incompatible selection or interprets absence, allergy or unknown requests as coverage',async()=>{
 const u=await mount('?family=Wine');try{
 const b=submit(u,'What cocktails use orgeat?');assert.equal(b.hidden,false);assert.equal(b.disabled,true);assert.match(b.textContent,/outside.*filters/i);
 for(const q of ['Which drinks do not contain orgeat?','Which drinks contain no orgeat?','Which drinks contain orgeat safe for nut allergy?','Which drinks contain unknownxyz?','Which drinks contain orgeat or almond?']){submit(u,q);assert.equal(u.$(jump).hidden,true,q);}
 }finally{u.close();}
});
test('editing cancels a stale question action and tampered count cannot initiate navigation',async()=>{
 const u=await mount();try{let b=submit(u,'What drinks use orgeat?');assert.equal(b.hidden,false);let origin=u.win.location.href;b.dataset.count='999';u.click(jump);assert.equal(u.win.location.href,origin);
 b=submit(u,'What drinks use orgeat?');const input=u.$('#searchInput');input.value='What drinks use';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(b.hidden,true);assert.equal(b.disabled,true);assert.equal(u.$('#resultCount').textContent,'Searching…');
 }finally{u.close();}
});
test('named category and other selections remain independent, including a known word with zero filtered matches',async()=>{
 const u=await mount('?family=Cocktail&menu=not-found');try{const b=submit(u,'What cocktails are made with orgeat?');assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.doesNotMatch(b.textContent,/select Cocktail family/);const count=Number(b.dataset.count);u.click(jump);const route=new URL(u.win.location.href);assert.equal(route.searchParams.get('menu'),'not-found');assert.equal(route.searchParams.get('family'),'Cocktail');assert.equal(u.$('#resultCount').textContent,count+' profile'+(count===1?'':'s'));}finally{u.close();}
});
