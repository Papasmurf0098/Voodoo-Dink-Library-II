import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('natural difference, how-compare and compare-to questions resolve only an exact distinct pair',async()=>{
 const u=await mount('?family=Whiskey');try{
  for(const question of ["What's the difference between Monkey Shoulder and The Glenlivet 12 Year?",'How do Monkey Shoulder and The Glenlivet 12 Year compare?','Compare Monkey Shoulder to The Glenlivet 12 Year']){
   const b=submit(u,question);assert.equal(b.hidden,false,question);assert.equal(b.dataset.drink,'monkey-shoulder');assert.equal(b.dataset.second,'the-glenlivet-12-year');assert.equal(b.dataset.unit,'');assert.match(b.textContent,/Compare Monkey Shoulder and The Glenlivet 12 Year/);
  }
  const q="What's the difference between Monkey Shoulder and The Glenlivet 12 Year?";const b=submit(u,q),origin=u.win.location.href;b.click();await until(()=>u.win.document.activeElement.id==='compareHeading');assert.equal(u.$('#profileCompare').open,true);assert.match(u.$('#compareOutput').textContent,/Monkey Shoulder.*The Glenlivet 12 Year/s);u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
  for(const q of ['What is the difference between Monkey Shoulder and Glenlivet?','How do Monkey Shoulder and Monkey Shoulder compare?','Which is stronger Monkey Shoulder or The Glenlivet 12 Year?','What is the difference between whiskey and Scotch?'])assert.equal(submit(u,q).hidden,true,q);
 }finally{u.close();}
});
