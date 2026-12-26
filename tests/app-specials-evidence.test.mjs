import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {normalizeCatalog,searchDishes} from '../js/catalog.js';
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const raw=read('data/food.json'),food=validateFood(raw),byId=new Map(food.map(d=>[d.id,d]));
const web='https://voodoobayou.com/menu/',pdf='https://voodoobayou.com/wp-content/uploads/2026/10/VB-MENU-Happy-Hour-10.12.26.pdf';
const oysters=['raw-oysters','wood-oysters','oysters-rockefeller','frenchmen-fried-oysters'];
test('Thursday prime rib is a distinct sourced dine-in special, not a meal-menu item or inherited pairing',()=>{
 const d=byId.get('thursday-prime-rib');assert.ok(d);
 assert.equal(d.name,'House-Smoked Angus Prime Rib');assert.equal(d.service,'Thursday special (Dine-in only)');assert.equal(d.menuSection,'Daily Specials');
 assert.equal(d.checkedAt,'2026-12-25');assert.equal(d.sourceUrl,web);assert.match(d.components,/12 oz.*house-smoked Angus prime rib.*not specified/i);
 assert.deepEqual(d.legacyIds,[]);
 assert.deepEqual(searchDishes(food,'prime rib').map(e=>e.id).sort(),['prime-rib-po-boy','thursday-prime-rib']);
 assert.deepEqual(searchDishes(food,'Thursday prime rib').map(e=>e.id),['thursday-prime-rib']);
 assert.deepEqual(searchDishes(food,'daily specials').map(e=>e.id),['thursday-prime-rib']);
 assert.deepEqual(searchDishes(food,'prime rib','Lunch').map(e=>e.id),['prime-rib-po-boy']);
 assert.deepEqual(searchDishes(food,'prime rib','Dinner').map(e=>e.id),['prime-rib-po-boy']);
 assert.deepEqual(normalizeCatalog(read('data/drinks.json')).filter(e=>e.pairings.restaurant.some(p=>p.dishId===d.id)).map(e=>e.id).sort(),['abita-root-beer','caymus','darioush','martin-ray','mise-en-place','silver-oak']);
 assert.equal(d.serviceEvidence[0].sourceUrl,pdf+'#page=2');
});
test('dated special service evidence never changes regular oyster components or independently assigns a pork marker',()=>{
 const components={'raw-oysters':'Daily oyster selection with accompaniments','wood-oysters':'Chili butter and garlic bread','oysters-rockefeller':'Oysters with garlic bread; topping not specified in the retrieved menu.','frenchmen-fried-oysters':'Fried oysters with compressed honeydew, white balsamic vinegar and green goddess'};
 for(const id of oysters){
  const d=byId.get(id);assert.equal(d.components,components[id]);assert.equal(d.service,'Lunch / Dinner');assert.equal(d.checkedAt,'2026-12-24');
  const notes=d.serviceEvidence;assert.ok(notes,id);assert.equal(notes[0].label,'Happy Hour oysters');assert.equal(notes[0].sourceUrl,web);assert.match(notes[0].detail,/4–7 PM.*bar only.*minimum three/i);
  assert.equal(notes[1].label,'Wednesday oyster special');assert.match(notes[1].detail,/dine-in.*minimum three of the same/i);
  if(['wood-oysters','oysters-rockefeller'].includes(id)){
   assert.equal(notes.length,3);assert.equal(notes[2].sourceUrl,pdf);assert.match(notes[2].label,/October 12, 2026/);
   assert.match(notes[2].detail,/pork marker.*combined.*chili-butter or Rockefeller.*cannot assign.*regular/i);
  }else{assert.equal(notes.length,2);assert.doesNotMatch(JSON.stringify(notes),/pork marker/i);}
 }
 const collards=byId.get('smokey-collards'),beans=byId.get('red-beans-rice');
 assert.match(collards.serviceEvidence[0].detail,/ham hock/i);assert.match(collards.serviceEvidence[0].label,/You Pick 2 lunch special/i);
 assert.doesNotMatch(collards.components,/ham hock/i);
 assert.match(beans.serviceEvidence[0].detail,/pork/i);assert.match(beans.serviceEvidence[0].label,/You Pick 2 lunch special/i);
});
test('remaining dated food specials remain contextual notes, not new recipes or duplicate menu identities',()=>{
 const wings=byId.get('wings');assert.equal(wings.serviceEvidence.length,3);
 assert.equal(wings.serviceEvidence[0].label,'Fat Tuesday wings special');assert.match(wings.serviceEvidence[0].detail,/Tuesday dine-in.*minimum order of three/i);
 assert.equal(wings.serviceEvidence[1].label,'Happy Hour wings');assert.match(wings.serviceEvidence[1].detail,/bar-only.*minimum order of three/i);
 for(const id of ['blackened-chicken-po-boy','shrimp-po-boy','fried-oyster-po-boy','prime-rib-po-boy']){
  const d=byId.get(id);assert.equal(d.service,'Lunch / Dinner');assert.equal(d.serviceEvidence.length,id==='prime-rib-po-boy'?1:2);
  assert.equal(d.serviceEvidence[0].label,'Fat Tuesday po’ boy special');assert.match(d.serviceEvidence[0].detail,/dine-in.*as a group/i);
 }
 const tom=byId.get('cajun-tomahawk');assert.equal(tom.service,'Lunch / Dinner');assert.match(tom.serviceEvidence[0].detail,/Thursday dine-in.*does not restate.*size/i);
});
test('optional service evidence rejects malformed entries and unsafe sources before rendering',()=>{
 for(const invalid of [{label:'Special'},[null],[{label:'a',detail:'b',sourceUrl:'javascript:alert(1)',checkedAt:'2026-12-25'}],[{label:'a',detail:[],sourceUrl:web,checkedAt:'2026-12-25'}],[{label:'a',detail:'b',sourceUrl:web,checkedAt:'2026-12-25',aliases:'wrong'}],[{label:'a',detail:'b',sourceUrl:web,checkedAt:'2026-12-25',aliases:['']}],[{label:'a',detail:'b',sourceUrl:web,checkedAt:'2026-12-25',aliases:[3]}]]){
  const broken=structuredClone(raw);broken.dishes[0].serviceEvidence=invalid;assert.throws(()=>validateFood(broken),/invalid dishes/i);
 }
});
test('selected dish shows regular details first, optional special evidence and exact source links; same-dish redraw retains disclosure and focus',async()=>{
 const ui=await mount('?dish=oysters-rockefeller&family=Wine');
 try{
  const wrap=ui.$('#selectedDish'),details=wrap.querySelector('.dish-service-evidence');assert.ok(details);assert.equal(details.open,false);
  assert.match(wrap.querySelector(':scope > p').textContent,/garlic bread.*topping not specified/i);
  assert.match(details.querySelector('summary').textContent,/Special service notes \(3\)/);
  ui.click('#selectedDish .dish-service-evidence > summary');assert.equal(details.open,true);
  const urls=[...details.querySelectorAll('a')].map(a=>a.getAttribute('href'));assert.deepEqual(urls,[web,web,pdf]);
  assert.match(details.textContent,/not confirmation of current service/i);
  const source=details.querySelector('a');source.focus();
  const field=ui.$('#searchInput');field.value='Laurent Perrier';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>ui.$('#resultCount').textContent==='1 profile');
  assert.equal(ui.$('#selectedDish .dish-service-evidence'),details);assert.equal(details.open,true);
  // A query redraw preserves the exact disclosure, source link and focus.
  assert.equal(details.querySelector('a'),source);assert.equal(ui.win.document.activeElement,source);
  ui.click('.card-open');
  const brief=ui.$('#profileService .service-pairings .dish-service-evidence');assert.ok(brief);
  assert.equal(brief.open,false);assert.match(brief.textContent,/combined.*chili-butter or Rockefeller/i);
 }finally{ui.close();}
});
test('Cajun Fries lunch special has three exact conditional wine references and separate regular fries keep their own two wine references',async()=>{
 const ui=await mount('?dish=cajun-fries-lunch-special&family=Wine');
 try{
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  assert.match(ui.$('#selectedDish').textContent,/Lunch Special.*Monday–Friday special (?:\(Open–3 PM\))/is);
  assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId).sort(),['laurent-perrier-brut-champagne','moet-chandon','opera-prima']);
  const primary=ui.$('#dishSelect');primary.value='cajun-waffle-fries';primary.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId).sort(),['laurent-perrier-brut-champagne','opera-prima']);
  assert.equal(ui.$('#selectedDish .dish-service-evidence'),null);
  primary.value='braised-green-beans';primary.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.match(ui.$('.empty-state').textContent,/No reviewed pairings for Braised Green Beans/);
  assert.match(ui.$('[data-action="clear-dish-only"]').textContent,/Clear dish only \(36\)/);
  ui.click('[data-action="clear-dish-only"]');assert.equal(ui.$('#resultCount').textContent,'36 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});
