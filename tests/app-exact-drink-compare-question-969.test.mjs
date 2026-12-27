import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
const jump='#drinkQuestionJump';
test('exact named comparison opens existing pair in correct order, preserves filter and original question with exact return focus',async()=>{
 const ui=await mount('?family=Whiskey');try{
  const words='Compare Monkey Shoulder and The Glenlivet 12 Year';submit(ui,words);const original=ui.win.location.href;assert.match(ui.$(jump).textContent,/Compare Monkey Shoulder.*The Glenlivet 12 Year/i);assert.equal(ui.win.document.activeElement.id,'drinkQuestionJump');ui.click(jump);await until(()=>ui.win.document.activeElement.id==='compareHeading');assert.equal(ui.$('#profileTitle').textContent,'Monkey Shoulder');assert.match(ui.$('#compareOutput').textContent,/Monkey Shoulder.*The Glenlivet 12 Year/s);assert.equal(ui.$('#profileCompare').open,true);assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Whiskey');ui.click('[data-action="close-profile"]');await until(()=>ui.win.location.href===original);await until(()=>ui.win.document.activeElement.id==='drinkQuestionJump');assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
test('exact versus order opens cross-family comparison only when existing filters allow both',async()=>{
 const words='Meiomi Pinot Noir vs Black Magic Lemonade';const ui=await mount();try{submit(ui,words);assert.match(ui.$(jump).textContent,/Meiomi Pinot Noir.*Black Magic Lemonade/i);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='compareHeading');assert.equal(ui.$('#profileTitle').textContent,'Meiomi Pinot Noir');assert.match(ui.$('#compareOutput').textContent,/Black Magic Lemonade/);}finally{ui.close();}
 for(const route of ['?family=Wine&q='+encodeURIComponent(words),'?q=Compare%20Monkey%20Shoulder%20and%20Monkey%20Shoulder','?q=Compare%20Monkey%20Shoulder%20and%20Glenlivet','?scope=favorites&q='+encodeURIComponent(words)]){
  const u=await mount(route);try{assert.equal(u.$(jump).hidden,true);}finally{u.close();}
 }
});
test('comparison question has recoverable per-entry pair and rejects tampered second identity',async()=>{
 let snapshot,route;const ui=await mount('?family=Whiskey&q='+encodeURIComponent('Compare Monkey Shoulder with The Glenlivet 12 Year'));try{
  const b=ui.$(jump);const second=b.dataset.second;assert.equal(second,'the-glenlivet-12-year');b.dataset.second='meiomi';ui.click(jump);assert.equal(ui.$('#profileLayer').classList.contains('is-open'),false);b.dataset.second=second;ui.click(jump);await until(()=>ui.win.document.activeElement.id==='compareHeading');route=ui.win.location.search;snapshot=structuredClone(ui.win.history.state);assert.equal(snapshot.voodoo.compareId,second);assert.equal(new URL(ui.win.location.href).searchParams.has('compare'),false);
 }finally{ui.close();}
 const recovered=await mount(route,{initialHistory:snapshot});try{await until(()=>!recovered.$('#compareOutput').hidden);assert.match(recovered.$('#compareOutput').textContent,/The Glenlivet 12 Year/);}finally{recovered.close();}
});
