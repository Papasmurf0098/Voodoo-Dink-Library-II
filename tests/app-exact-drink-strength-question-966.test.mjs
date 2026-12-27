import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
const jump='#drinkQuestionJump';
test('named reference strength question lands on exact strength and bottle qualification',async()=>{
 const ui=await mount('?family=Whiskey');try{
  const words='How strong is Monkey Shoulder?';submit(ui,words);const origin=ui.win.location.href;assert.match(ui.$(jump).textContent,/Reference ABV.*Monkey Shoulder/);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profileServiceStrength');assert.match(ui.$('#profileServiceStrength').textContent,/40\.0% ABV.*venue label has not been inspected/i);ui.click('[data-action="close-profile"]');await until(()=>ui.win.location.href===origin);await until(()=>ui.win.document.activeElement.id==='drinkQuestionJump');assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
test('cocktail and wine questions retain recipe and vintage uncertainty, no calculated ABV',async()=>{
 for(const [query,expected,scope] of [['ABV of Black Magic Lemonade',/ABV not published.*Base spirit ABV is not the finished drink ABV/i,/Recipe dependent/],['How strong is Meiomi Pinot Noir?',/Check bottle vintage.*No exact ABV assigned/i,/Vintage \/ label needed/]]){
  const ui=await mount();try{submit(ui,query);assert.match(ui.$(jump).textContent,scope);ui.click(jump);await until(()=>ui.win.document.activeElement.id==='profileServiceStrength');assert.match(ui.$('#profileServiceStrength').textContent,expected);}finally{ui.close();}
 }
});
