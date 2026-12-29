import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const lookup=(u,text)=>{const input=u.$('#dishLookupInput');input.value=text;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));};
const service=(u,value)=>{const n=u.$('#dishServiceSelect');n.value=value;n.dispatchEvent(new u.win.Event('change',{bubbles:true}));};
test('ordinary dish lookup reveals five supplemental regular servings before filing/selection without showing prices or borrowing specials',async()=>{
 const u=await mount('?family=Wine');try{
  u.click('#dishLookup summary');lookup(u,'tomahawk');const card=()=>u.$('#dishLookupResults [data-dish="cajun-tomahawk"]');
  assert.match(card().querySelector('.dish-regular-serving').textContent,/regular Lunch \/ Dinner.*38 oz.*2026-12-28/is);
  assert.doesNotMatch(card().textContent,/\$125|\$149/);
  service(u,'Lunch');assert.equal(card().querySelectorAll('.dish-regular-serving').length,0);
  assert.match(card().querySelector('.dish-regular-rate').textContent,/125\.99.*38 oz/is);
  service(u,'program:prime-rib-thursday');assert.equal(card().querySelector('.dish-regular-serving'),null);
  assert.match(card().querySelector('.dish-program-rate').textContent,/\$99.*not restated/is);
  assert.doesNotMatch(card().textContent,/38 oz/);
  service(u,'');lookup(u,'Chicken and Biscuit');const chicken=u.$('#dishLookupResults [data-dish="fried-chicken"]');
  assert.match(chicken.querySelector('.dish-regular-serving').textContent,/4 pieces/);
  assert.equal(u.$('#dishSelect').value,'');
 }finally{u.close();}
});
test('existing menu-and-dishes help demonstrates exact portion questions and source limits with no new examples or screens',async()=>{
 const u=await mount();try{u.click('#searchQuestionHelp summary');const h=u.$('#searchQuestionHelp'),group=h.querySelectorAll('.search-question-group')[0];
  assert.match(group.textContent,/How many ounces is Cajun Ribeye\?.*How many pieces come with Chicken and Biscuit\?.*regular.*not.*actual served.*special.*separate/is);
  assert.equal(h.querySelectorAll('[data-action="search-question-example"]').length,76);
 }finally{u.close();}
});
