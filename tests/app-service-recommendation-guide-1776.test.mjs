import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{mount,until}from'./app-fixture.mjs';
const cases=[['Recommend a wine for Raw Oysters',74,'raw-oysters',''],['Suggest beers under $8 for Frenchmen Fried Oysters',75,'frenchmen-fried-oysters','under $8']];
test('natural service recommendation examples are discoverable first in existing pairing guide, preserving every earlier runnable ID',async()=>{
 const u=await mount('?menu=listed');try{
  u.click('#searchQuestionHelp summary');const help=u.$('#searchQuestionHelp'),groups=[...help.querySelectorAll('.search-question-group')];
  assert.equal(groups.length,3);const all=[...help.querySelectorAll('[data-action="search-question-example"]')],prior=all.filter(b=>Number(b.dataset.example)<74).map(b=>[Number(b.dataset.example),b.textContent]).sort((a,b)=>a[0]-b[0]);
  assert.equal(prior.length,74);assert.equal(createHash('sha256').update(JSON.stringify(prior)).digest('hex'),'12f9b13e733de0a9b4aafa065d1af1a9249cd29794dfd932520dea647d715f32');
  assert.equal(all.length,76);assert.equal(new Set(all.map(b=>b.dataset.example)).size,76);
  assert.deepEqual([...groups[1].querySelectorAll('[data-action="search-question-example"]')].slice(0,2).map(b=>[b.textContent,Number(b.dataset.example)]),cases.map(([q,id])=>[q,id]));
  for(const [q,id,dish,budget] of cases){
   if(!help.open)u.click('#searchQuestionHelp summary');
   const b=groups[1].querySelector('[data-example="'+id+'"]');assert.equal(b.textContent,q);b.click();assert.equal(help.open,false);assert.equal(u.$('#searchInput').value,q);
   const jump=u.$('#pairingQuestionJump');await until(()=>!jump.hidden);assert.equal(jump.dataset.dish,dish);assert.equal(jump.dataset.budget,budget);assert.ok(Number(jump.dataset.count)>0,q);assert.equal(u.$('#dishSelect').value,'');
   const origin=u.win.location.href;u.click('#pairingQuestionJump');assert.equal(u.$('#dishSelect').value,dish);u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
  }
 }finally{u.close();}
});
