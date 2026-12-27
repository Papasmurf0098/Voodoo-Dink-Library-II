import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));}
test('a named component answer takes one click to the exact dish source without selecting it or changing drink filters',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters');try{
  submit(u,'Does Gumbo Ya Ya contain shrimp?');const url=u.win.location.href;
  u.click('#foodProgramQueryJump');const row=u.$('.dish-lookup-choice[data-dish="gumbo"]');
  assert.ok(row);assert.equal(u.win.document.activeElement,row);assert.equal(u.win.location.href,url);assert.equal(u.$('#dishSelect').value,'raw-oysters');
  assert.equal(row.querySelector('[data-component-source-hit]').textContent,'Shrimp, andouille, chicken, okra and white rice');
  assert.match(row.textContent,/Menu wording only · not allergen verification/);
  u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement.id,'foodProgramQueryJump');
  submit(u,'Does Gumbo Ya Ya list shellfish?');u.click('#foodProgramQueryJump');const other=u.$('.dish-lookup-choice[data-dish="gumbo"]');
  assert.equal(u.win.document.activeElement,other);assert.equal(other.querySelector('[data-component-source-hit]'),null);assert.match(other.textContent,/not evidence of absence/i);
  submit(u,'How much does Gumbo Ya Ya cost?');assert.equal(u.$('.dish-lookup-choice [data-component-source-hit]'),null);
 }finally{u.close();}
});
