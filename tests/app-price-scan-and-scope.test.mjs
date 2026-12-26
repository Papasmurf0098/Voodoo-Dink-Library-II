import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const choose=(ui,selector,value)=>{const el=ui.$(selector);el.value=value;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const menu='https://voodoobayou.com/menu/';
test('same exact result changes price when the menu section changes, including ordinary listing',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour&q=Black+Magic+Lemonade');
 try{
  const price=()=>ui.$('#catalogDeck .card-program-rate');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.match(price().textContent,/\$8\.50/);
  ui.click('#filterToggle');choose(ui,'#menuSectionSelect','bourbon-bash-monday');
  assert.equal(ui.$('#resultCount').textContent,'1 profile');
  assert.match(price().textContent,/\$5/);assert.doesNotMatch(price().textContent,/\$8\.50/);
  choose(ui,'#menuSectionSelect','cocktails');assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(price(),null);
 }finally{ui.close();}
});
function sourceNote(ui,id,program,scope){
 const n=ui.$('#'+id);assert.ok(n);assert.equal(n.hidden,false);
 assert.match(n.textContent,new RegExp(program,'i'));assert.match(n.textContent,new RegExp(scope,'i'));
 assert.match(n.textContent,/2026-12-26.*confirm/i);assert.equal(n.querySelector('a').getAttribute('href'),menu);
}
test('scoped cocktail cards emphasize amount, with one visible source note and associated card description',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour');
 try{
  sourceNote(ui,'drinkProgramPriceScope','Happy Hour','bar only');
  for(const n of ui.win.document.querySelectorAll('#catalogDeck .card-program-rate')){
   assert.match(n.querySelector('strong').textContent,/^\$[89]\.\d+ each$/);
   assert.ok(n.textContent.length<=55);assert.doesNotMatch(n.textContent,/2026-12-26|confirm current price/);
   assert.match(n.closest('.catalog-card').querySelector('.card-open').getAttribute('aria-describedby'),/drinkProgramPriceScope/);
  }
  ui.click('#filterToggle');choose(ui,'#menuSectionSelect','bourbon-bash-monday');sourceNote(ui,'drinkProgramPriceScope','Bourbon Bash Monday','dine-in only');
  choose(ui,'#menuSectionSelect','cocktails');assert.equal(ui.$('#drinkProgramPriceScope').hidden,true);
  assert.equal(ui.$('.card-program-rate'),null);
 }finally{ui.close();}
});
test('dish rate rows preserve exact portion and group qualification with a single dated source notice',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  choose(ui,'#dishServiceSelect','program:fat-tuesdays');sourceNote(ui,'dishProgramPriceScope','Fat Tuesdays','dine-in only');
  const wing=ui.$('[data-dish="wings"]'),boy=ui.$('[data-dish="blackened-chicken-po-boy"]');
  const price=boy.querySelector('.dish-program-rate');assert.match(price.querySelector('strong').textContent,/Half off Po’ Boys \(group wording\)/);
  assert.match(price.textContent,/confirm.*choice/i);assert.ok(price.textContent.length<105);assert.doesNotMatch(price.textContent,/2026-12-26/);
  assert.match(boy.getAttribute('aria-describedby'),/dishProgramPriceScope/);
  assert.match(wing.querySelector('.dish-program-rate').textContent,/\$1\.30 listing.*minimum order 3 wings/i);
  assert.equal(boy.querySelector('.dish-context-match'),null);assert.ok(boy.querySelector('span.regular-dish-components').textContent.length>25);
  choose(ui,'#dishServiceSelect','program:happy-hour-oysters');sourceNote(ui,'dishProgramPriceScope','Happy Hour','bar only');
  const rock=ui.$('[data-dish="oysters-rockefeller"] .dish-program-rate');
  assert.match(rock.textContent,/\$2\.30 each.*4–7 PM.*minimum order 3.*wood-fired Rockefeller.*not.*standalone/i);
  choose(ui,'#dishServiceSelect','Lunch');assert.equal(ui.$('#dishProgramPriceScope').hidden,true);
  assert.equal(ui.$('.dish-program-rate'),null);
 }finally{ui.close();}
});
test('empty result hides both price notices and ordinary search stays unmodified',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour&q=not-a-real-drink');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$('#drinkProgramPriceScope').hidden,true);
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  choose(ui,'#dishServiceSelect','program:happy-hour');const input=ui.$('#dishLookupInput');input.value='no such dish';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/0 dishes/);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);
 }finally{ui.close();}
});
