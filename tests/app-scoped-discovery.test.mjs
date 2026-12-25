import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const discover='.stage-header [data-action="random"]';
test('Discover opens the requested tasting or ingredient source and returns to the exact discovery control',async()=>{
 for(const [url,target] of [
  ['?q=chicory+ginger+nuts&tasting=1&tastingStage=Additional+references','profileIndependentTasting'],
  ['?q=yuzu&tasting=1&family=Cocktail','profileTasting'],
  ['?q=yuzu&ingredients=1','profileIngredients'],
 ]){
  const ui=await mount(url);
  try{
   const before=ui.win.location.href,count=ui.$('#resultCount').textContent;
   assert.notEqual(count,'0 profiles');
   const button=ui.$(discover);ui.click(discover);
   await until(()=>ui.win.document.activeElement?.id===target);
   assert.ok(ui.$('#'+target));
   ui.click('.profile-back');
   await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===button);
   assert.equal(ui.win.location.href,before);
   assert.equal(ui.$('#resultCount').textContent,count);
  }finally{ui.close();}
 }
});
test('keyboard Discover settles a pending query and goes to the new exact additional note, not a stale result',async()=>{
 const ui=await mount('?q=chicory+ginger+nuts&tasting=1&tastingStage=Additional+references');
 try{
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  const input=ui.$('#searchInput');input.value='ginseng';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.$('#resultCount').focus();ui.$('#resultCount').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'r',bubbles:true}));
  await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');
  assert.equal(ui.$('#profileTitle').textContent,'WhistlePig PiggyBack 6 Year Rye');
  assert.match(ui.$('#profileIndependentTasting').textContent,/ginseng/);
  assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'ginseng');
 }finally{ui.close();}
});
