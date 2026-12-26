import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const groups=[
 ['Bottles & Cans','$7 each',['bud-light','michelob-ultra','corona-light','victory-golden-monkey','abita-andygator','high-noon-black-cherry']],
 ['Drafts','$7 each',['stella','singin-in-havana','funky-buddha-floridian','abita-purple-haze','funky-buddha-hop-gun','spearfish-amber','la-fin-du-monde','voodoo-ranger']],
 ['Mocktails','$12 each',['vicki-vallencourt','blackberry-lemonade']],
 ['Non-Alcoholic','$4.60',['iced-tea','southern-sweet-tea']],
 ['Non-Alcoholic','$6.60',['bottled-coca-cola','abita-root-beer']],
 ['Non-Alcoholic','$6.50',['aqua-panna','san-pellegrino','red-bull','sugar-free-red-bull','red-bull-watermelon']],
 ['Whiskey flights','$35',['membership-flight']],
 ['Whiskey flights','$65',['private-barrel-flight']],
 ['Whiskey flights','$110',['pappy-flight']]
];
test('28 exact noncocktail price references retain original source category and canonical IDs only',()=>{
 assert.equal(typeof cat.getPublishedOtherMenuPrice,'function');
 const expected=new Map(groups.flatMap(([heading,rate,ids])=>ids.map(id=>[id,{heading,rate}])));
 assert.equal(expected.size,28);
 for(const e of entries){
   const ref=cat.getPublishedOtherMenuPrice(e),want=expected.get(e.id);
   if(!want){assert.equal(ref,null,e.id);continue;}
   assert.deepEqual({heading:ref?.heading,rate:ref?.rate},want,e.id);
   assert.equal(ref.checkedAt,'2026-12-26');assert.equal(ref.sourceUrl,'https://voodoobayou.com/menu/');
   for(const family of ['Beer','RTD','Mocktail','Soft Drink','Water','Whiskey','Wine','Spirit','Cocktail'].filter(f=>f!==e.family))assert.equal(cat.getPublishedOtherMenuPrice({...e,family}),null);
   assert.equal(cat.getPublishedOtherMenuPrice({...e,duplicateOf:'different'}),null);
   assert.equal(cat.getPublishedOtherMenuPrice({...e,menu:{status:'not-found'}}),null);
 }
 assert.equal(cat.getPublishedOtherMenuPrice(null),null);
 assert.equal(cat.getPublishedOtherMenuPrice({menu:{status:'listed'}}),null);
 assert.equal(cat.getPublishedOtherMenuPrice({...get('bud-light'),id:'constructor'}),null);
 const ledger=JSON.parse(readFileSync(new URL('audits/noncocktail-menu-prices-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.distinct,28);
 assert.deepEqual(ledger.groups.map(({heading,rate,ids})=>[heading,rate,ids]),groups);
});
test('exact noncocktail service prices preserve group, daily distinction and unknown details',async()=>{
 const examples=[
 ['high-noon-black-cherry',/\$7 each.*Bottles & Cans/is],
 ['stella',/\$7 each.*Drafts/is],
 ['blackberry-lemonade',/\$12 each.*Mocktails/is],
 ['iced-tea',/\$4\.60.*Non-Alcoholic/is],
 ['san-pellegrino',/\$6\.50.*Non-Alcoholic/is],
 ['pappy-flight',/\$110.*Whiskey flights/is]
 ];
 for(const [id,re] of examples){const ui=await mount('?drink='+id);try{
  const field=ui.$('#profileService .profile-other-price');assert.ok(field,id);
  assert.match(field.textContent,re);assert.match(field.textContent,/2026-12-26.*confirm/i);
  assert.equal(field.querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
  if(id==='pappy-flight')assert.match(field.textContent,/not.*contents/i);
 }finally{ui.close();}}
 for(const id of ['meiomi','black-magic-lemonade','old-forester-house-bourbon']){const ui=await mount('?drink='+id);try{assert.equal(ui.$('#profileService .profile-other-price'),null,id);}finally{ui.close();}}
});
test('ordinary beer and nonalcoholic catalog cards remain unpriced until a profile is opened',async()=>{
 const ui=await mount('?family=Beer');try{
  assert.equal(ui.$('#resultCount').textContent,'13 profiles');
  assert.equal(ui.win.document.querySelectorAll('.card-program-rate,.profile-other-price').length,0);
  ui.click('[data-card-id="bud-light"] .card-open');
  assert.match(ui.$('#profileService .profile-other-price').textContent,/\$7 each.*Bottles & Cans/is);
 }finally{ui.close();}
});
