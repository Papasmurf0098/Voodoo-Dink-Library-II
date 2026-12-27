import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
test('exact tasting question lands on documented tasting profile and returns original query',async()=>{
 const ui=await mount('?family=Wine');try{
  const words='What does Meiomi Pinot Noir taste like?';submit(ui,words);const route=ui.win.location.href;assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/Reference palate.*Meiomi Pinot Noir/);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profileTasting');assert.match(ui.$('#profileTasting').textContent,/Boysenberry.*Blackberry.*Dark cherry/i);ui.click('[data-action="close-profile"]');await until(()=>ui.win.location.href===route);await until(()=>ui.win.document.activeElement.id==='drinkQuestionJump');assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
test('cocktail expectation remains explicitly distinguished from recorded tasting and unqualified product questions',async()=>{
 const ui=await mount('?family=Cocktail');try{submit(ui,'Tasting notes for Black Magic Lemonade');assert.match(ui.$(jump).textContent,/Expected palate.*Black Magic Lemonade/);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profileTasting');assert.match(ui.$('#profileTasting').textContent,/blackberry.*tart lemon.*rosemary syrup/i);}finally{ui.close();}
 for(const route of ['?q=What%20does%20Meiomi%20taste%20like','?q=What%20does%20Meiomi%20Pinot%20Noir%20taste%20like%20without%20sulfites','?family=Beer&q=Tasting%20notes%20for%20Meiomi%20Pinot%20Noir','?scope=favorites&q=Tasting%20notes%20for%20Meiomi%20Pinot%20Noir']){const u=await mount(route);try{assert.equal(u.$(jump).hidden,true);}finally{u.close();}}
});
