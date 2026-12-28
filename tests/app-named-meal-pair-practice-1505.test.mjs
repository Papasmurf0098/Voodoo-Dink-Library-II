import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {mount,until,root} from './app-fixture.mjs';
const q='Compare prices of Raw Oysters at lunch and Raw Oysters at dinner',route='?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q);
const button='#dishPriceStudyStart',host='#dishNamedPracticeActions',answer='#studyAnswer',key='voodoo:study-session:v1',slot='dish-price:named-meal-pair:meal:raw-oysters:Dinner|meal:raw-oysters:Lunch',mixedSlot='dish-price:named-meal-pair:meal:avocado-toast:Brunch|meal:filet:Dinner';
const rounds=u=>JSON.parse(u.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
const edit=(u,sel,value,event='change')=>{const el=u.$(sel);if(typeof value==='boolean')el.checked=value;else el.value=value;el.dispatchEvent(new u.win.Event(event,{bubbles:true}));};
async function open(u){await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');}
function expectCard(u){const question=u.$('#studyQuestion').textContent,meal=question.includes('Lunch')?'Lunch':'Dinner',amount=meal==='Lunch'?'15':'16';assert.match(question,/Raw Oysters · (Lunch|Dinner)/);assert.match(u.$('#studyProgress').textContent,new RegExp(meal));assert.equal(u.$(answer),null);assert.doesNotMatch(u.$('#studyPanel').textContent,/\$(?:15|16|24)\.99/);u.click('[data-action="study-reveal"]');assert.match(u.$(answer).textContent,new RegExp('\\$'+amount+'\\.99 half dozen.*\\$24\\.99 dozen','s'));assert.match(u.$(answer).textContent,new RegExp(meal));assert.doesNotMatch(u.$(answer).textContent,new RegExp('\\$'+(meal==='Lunch'?'16':'15')+'\\.99'));assert.equal(u.$(answer+' a').href,'https://voodoobayou.com/menu/');return meal;}
test('exact pair of ordinary meal prices offers two separate recall cards beside the reader, including same dish at different meals',async()=>{
 const u=await mount(route);try{await open(u);const currentRoute=u.win.location.search,b=u.$(button);assert.equal(b.parentElement,u.$(host));assert.match(b.textContent,/Study named meal prices \(2\)/);assert.equal(u.win.document.querySelectorAll(button).length,1);
  u.click(button);const r=rounds(u)[slot];assert.deepEqual([...r.cards,...r.remaining].sort(),['meal:raw-oysters:Dinner','meal:raw-oysters:Lunch']);assert.equal(u.$(host).hidden,true);assert.equal(u.$('#dishNamedPriceReference').hidden,true);
  const first=expectCard(u);u.click('[data-action="study-next"]');const second=expectCard(u);assert.notEqual(first,second);
  u.click('[data-action="study-exit"]');assert.equal(u.$(button).parentElement,u.$(host));assert.match(u.$(button).textContent,/Resume named meal prices/);assert.equal(u.win.document.activeElement,u.$(button));assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.win.location.search,currentRoute);
 }finally{u.close();}
});
test('mixed meal pair pause/reload and ordinary Lunch round stay separate; optional extras never become base price',async()=>{
 const question='Compare prices of Filet at dinner and Avocado Toast at brunch',path='?family=Wine&dish=raw-oysters&q='+encodeURIComponent(question);let u=await mount(path),saved,first,sourceAnswer;
 try{await open(u);u.click(button);first=u.$('#studyQuestion').textContent;assert.match(first,/Filet · Dinner|Avocado Toast · Brunch/);u.click('[data-action="study-reveal"]');sourceAnswer=u.$(answer).textContent;
  assert.match(sourceAnswer,first.includes('Filet')?/\$49\.99.*8 oz/is:/\$20.*Optional 2 bacon pieces \+\$3.*not included in base/is);u.click('[data-action="study-exit"]');
  edit(u,'#dishServiceSelect','Lunch');edit(u,'#dishLookupInput','Raw Oysters','input');assert.notEqual(u.$(button).parentElement,u.$(host));assert.match(u.$(button).textContent,/Study published dish prices \(1\)/);u.click(button);u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');
  assert.ok(rounds(u)[mixedSlot]);assert.ok(rounds(u)['dish-price:Lunch']);await open(u);assert.match(u.$(button).textContent,/Resume named meal prices/);saved={initialHistory:structuredClone(u.win.history.state),sessionStorage:{[key]:u.win.sessionStorage.getItem(key)}};assert.doesNotMatch(saved.sessionStorage[key],/\$49\.99|\$20|poached eggs|\$15\.99/);
 }finally{u.close();}
 u=await mount(path,saved);try{await until(()=>!u.$(host).hidden);assert.match(u.$(button).textContent,/Resume named meal prices/);u.click(button);assert.equal(u.$('#studyQuestion').textContent,first);assert.equal(u.$(answer).textContent,sourceAnswer);u.click('[data-action="study-end"]');assert.ok(rounds(u)['dish-price:Lunch']);assert.equal(rounds(u)[mixedSlot],undefined);}finally{u.close();}
});
test('missing or held meal price does not offer a partial pair, and source change invalidates prior exact pair only',async()=>{
 for(const question of ['Compare prices of Filet at brunch and Filet at dinner','Compare prices of Cajun Ribeye at dinner and Avocado Toast at brunch']){
  const hold=question.includes('Ribeye'),fetch=async path=>{const raw=readFileSync(new URL(path,root),'utf8');if(!hold||!path.endsWith('food.json'))return new Response(raw);const food=JSON.parse(raw);food.dishes.find(d=>d.id==='ribeye').checkedAt='2026-12-27';return new Response(JSON.stringify(food));};
  const u=await mount('?q='+encodeURIComponent(question),{fetch});try{await open(u);assert.equal(u.$(host).hidden,true);assert.equal(u.$(button).hidden,true);u.$(button).dispatchEvent(new u.win.MouseEvent('click',{bubbles:true}));assert.equal(u.$('#studyPanel').hidden,true);}finally{u.close();}
 }
 let saved,u=await mount(route);try{await open(u);u.click(button);u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');saved={initialHistory:structuredClone(u.win.history.state),sessionStorage:{[key]:u.win.sessionStorage.getItem(key)}};const stored=JSON.parse(saved.sessionStorage[key]);stored.rounds[slot].sourceFingerprint='changed';saved.sessionStorage[key]=JSON.stringify(stored);}finally{u.close();}
 u=await mount(route,saved);try{await until(()=>!u.$(host).hidden);assert.match(u.$(button).textContent,/Study named meal prices/);assert.equal(rounds(u)[slot],undefined);u.click(button);assert.equal(u.$(answer),null);}finally{u.close();}
});
