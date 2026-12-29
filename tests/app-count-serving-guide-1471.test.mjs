import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {SCENARIOS} from './browser/layout-probe.mjs';
test('portion guide explains wing and oyster count questions and the different combination portion using existing menu help',async()=>{
 const u=await mount();try{
  u.click('#searchQuestionHelp summary');const group=u.$('#searchQuestionHelp .search-question-group');
  assert.match(group.textContent,/How many oysters in Raw Oysters\?.*half dozen or dozen.*How many wings in You Pick 2 wings\?.*four.*eight.*minimum/is);
  assert.equal(u.$('#searchQuestionHelp').querySelectorAll('[data-action="search-question-example"]').length,76);
 }finally{u.close();}
});
test('fixed mobile fixture reproduces raw oyster options and same-dish regular versus combo wing portions',async()=>{
 const html=readFileSync(new URL('browser/layout.html',import.meta.url),'utf8');
 assert.match(html,/layout-probe\.mjs\?v=81/);
 for(const [id,q,expected] of [
  ['serving-raw-oysters','How many oysters in Raw Oysters?',/half dozen or dozen.*Lunch \/ Dinner regular/is],
  ['serving-combo-wings','Compare portion sizes of Hickory Smoked Chicken Wings and You Pick 2 wings',/8 wings.*4 wings.*You Pick 2/is]
 ]){
  const route=new URL(SCENARIOS[id],'https://example.com/library/tests/browser/layout.html');
  assert.equal(route.searchParams.get('q'),q);assert.ok(html.includes('value="'+id+'"'));assert.equal(route.searchParams.get('family'),'Wine');assert.equal(route.searchParams.get('dish'),'raw-oysters');
  const u=await mount(route.search);try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');
   const p=u.$('#dishNamedPriceReference');assert.match(p.textContent,expected);assert.equal(u.win.document.activeElement,p);
   u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,u.$('#foodProgramQueryJump'));assert.equal(u.$('#dishSelect').value,'raw-oysters');
  }finally{u.close();}
 }
});
test('a newer unreviewed combination wing note does not inherit an old 4-wing count or substitute the 8-wing regular plate',async()=>{
 const u=await mount('?q='+encodeURIComponent('How many wings in You Pick 2 wings?'),{fetch:async path=>{
  if(!path.endsWith('food.json'))return new Response(readFileSync(new URL(path,root),'utf8'));
  const food=JSON.parse(readFileSync(new URL(path,root),'utf8'));const r=food.dishes.find(d=>d.id==='wings');r.serviceEvidence.find(n=>n.label==='You Pick 2 lunch special').checkedAt='2026-12-29';return new Response(JSON.stringify(food));
 }});
 try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.match(u.$('#foodProgramQueryJump').textContent,/No verified special portion/);
  u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.match(p.textContent,/No verified special portion/);assert.doesNotMatch(p.textContent,/4 wings|8 wings|\$1\.30/);assert.equal(p.querySelectorAll('a').length,0);
 }finally{u.close();}
});
