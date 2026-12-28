import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const jump='#foodProgramQueryJump',panel='#dishNamedPriceReference';
const cases=[
 ['How many ounces is Thursday Tomahawk?','program:prime-rib-thursday',/Thursday.*Tomahawk.*cut size.*not restated/is,/38 oz|125\.99|149\.99/],
 ['How many ounces is House-Smoked Angus Prime Rib?','program:prime-rib-thursday',/Prime Rib.*12 oz.*Thursday.*dine-in only/is,/38 oz|\$99/],
 ['How many pieces come with Two-piece Fried Chicken (You Pick 2)?','program:you-pick-2',/Two-piece Fried Chicken.*2 pieces.*You Pick 2.*entree choice/is,/4 pieces|19\.99|24\.99|\$15\.99/]
];
test('explicit special and combination portion questions read only exact audited service wording in the existing local source panel',async()=>{
 for(const [q,scope,expected,forbidden] of cases){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
   await until(()=>!u.$(jump).hidden);const before=u.win.location.href;
   assert.match(u.$(jump).textContent,expected,q);assert.doesNotMatch(u.$(jump).textContent,forbidden,q);
   u.click(jump);const p=u.$(panel);assert.equal(p.hidden,false);assert.equal(u.win.document.activeElement,p);
   assert.equal(u.$('#dishServiceSelect').value,scope);assert.match(p.textContent,expected,q);assert.doesNotMatch(p.textContent,forbidden,q);
   assert.ok(p.querySelector('a[href="https://voodoobayou.com/menu/"]'));assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.href,before);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$(jump));
  }finally{u.close();}
 }
});
test('an ordinary exact name uses only its regular portion; partial and ambiguous Thursday questions do not infer an item',async()=>{
 const u=await mount('?q='+encodeURIComponent('How many ounces is Cajun Tomahawk?'));try{
  assert.match(u.$(jump).textContent,/38 oz.*regular/);u.click(jump);assert.match(u.$(panel).textContent,/38 oz/);assert.doesNotMatch(u.$(panel).textContent,/\$99|Thursday.*12 oz/);
 }finally{u.close();}
 for(const q of ['How big is Thursday?','How big is Prime Rib Thursday?','How big is Cajun?','How big is Thursday Tomahawk with garlic?']){
  const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true,q);}finally{u.close();}
 }
});
test('an unverified newer special note suppresses old source claims and never substitutes the regular portion',async()=>{
 const u=await mount('?q='+encodeURIComponent('How many ounces is Thursday Tomahawk?'),{fetch:async path=>{
  if(!path.endsWith('food.json'))return new Response(readFileSync(new URL(path,root),'utf8'));
  const food=JSON.parse(readFileSync(new URL(path,root),'utf8'));food.dishes.find(d=>d.id==='cajun-tomahawk').serviceEvidence[0].checkedAt='2026-12-29';
  return new Response(JSON.stringify(food));
 }});try{await until(()=>!u.$(jump).hidden);assert.match(u.$(jump).textContent,/No verified.*special portion/i);u.click(jump);assert.match(u.$(panel).textContent,/No verified.*special portion/i);assert.doesNotMatch(u.$(panel).textContent,/38 oz|\$99/);}finally{u.close();}
});
