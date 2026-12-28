import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const prefix='Which beers under $8 have citrus on the palate?',group='#menuPriceNameChoices',jump='#pairingQuestionJump',choiceBack='#nameChoiceReturn',query=dish=>prefix.slice(0,-1)+' and pair with '+dish+'?',choice=(u,name)=>[...u.$(group).querySelectorAll('button')].find(b=>b.textContent==='Food · '+name);
test('a partial dish choice retains the exact complete budget and tasting question, and its reciprocal return',async()=>{
 const q=query('oysters'),u=await mount('?menu=listed&q='+encodeURIComponent(q));try{
  await until(()=>!u.$(group).hidden);const origin=u.win.location.href,b=choice(u,'Raw Oysters');assert.ok(b);assert.equal(u.$(jump).hidden,true);
  b.click();assert.equal(u.$('#searchInput').value,query('Raw Oysters'));await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.budget,prefix);assert.match(u.$(jump).textContent,/reviewed.*Raw Oysters.*Palate.*citrus/is);
  u.click(jump);assert.equal(u.$('#searchInput').value,prefix);assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Beer');assert.equal(new URL(u.win.location.href).searchParams.get('menu'),'listed');
  u.click('#pairingQuestionReturn');await until(()=>!u.$(choiceBack).hidden);u.click(choiceBack);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close()}
});
test('two partial dishes preserve the same price, stage and wording through both explicit name choices',async()=>{
 const q=query('oysters and roasted peach'),u=await mount('?q='+encodeURIComponent(q));try{
  await until(()=>!u.$(group).hidden);const origin=u.win.location.href,first=choice(u,'Frenchmen Fried Oysters');assert.ok(first);first.click();const mid=u.win.location.href;assert.equal(u.$('#searchInput').value,query('Frenchmen Fried Oysters and roasted peach'));assert.equal(u.$(jump).hidden,true);
  const second=choice(u,'Roasted Peach Salad');assert.ok(second);second.click();assert.equal(u.$('#searchInput').value,query('Frenchmen Fried Oysters and Roasted Peach Salad'));await until(()=>!u.$(jump).hidden);assert.equal(u.$(jump).dataset.budget,prefix);
  u.click(jump);assert.equal(u.$('#searchInput').value,prefix);assert.equal(u.$('#tablePairingSelect').value,'roasted-peach-salad');assert.equal(u.$('#dishSelect').value,'frenchmen-fried-oysters');
  u.click('#pairingQuestionReturn');await until(()=>!u.$(choiceBack).hidden);u.click(choiceBack);await until(()=>u.win.location.href===mid);u.click(choiceBack);await until(()=>u.win.location.href===origin);
 }finally{u.close()}
});
test('known conflicting family or invalid compound query never offers a broadened dish chooser',async()=>{
 for(const [q,params] of [[query('oysters'),'family=Wine&'],[query('oysters').replace('citrus','no citrus'),''],[query('oysters').replace('under $8','between $9 and $4'),'']]){
  const u=await mount('?'+params+'q='+encodeURIComponent(q));try{assert.equal(u.$(group).hidden,true);assert.equal(u.$(jump).hidden,true);}finally{u.close()}
 }
});
