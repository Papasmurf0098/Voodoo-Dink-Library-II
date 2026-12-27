import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('explicit generic specials submission scrolls to the first displayed source option, not past it',async()=>{
 const scroll=[];const ui=await mount('',{onScrollIntoView:(id,options)=>scroll.push({id,options})});try{
  const f=ui.$('#searchInput');f.value="Today's specials";f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(ui.$('#venueDayQueryJump').hidden,false);assert.equal(ui.$('#foodProgramQueryJump').hidden,false);
  assert.equal(ui.win.document.activeElement.id,'venueDayQueryJump');assert.equal(scroll.at(-1).id,'venueDayQueryJump');
  assert.equal(ui.$('#venueDayQueryJump').compareDocumentPosition(ui.$('#foodProgramQueryJump'))&ui.win.Node.DOCUMENT_POSITION_FOLLOWING,ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
 }finally{ui.close();}
});
