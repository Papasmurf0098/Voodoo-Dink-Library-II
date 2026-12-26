import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const by=id=>food.find(d=>d.id===id);
const openingRows=[
 ['cornbread','$9.50','$13.50'],['cajun-crab-hushpuppies','$12.99','$14.99'],['gator','$16.99','$16.99'],['biscuits','$14.99','$14.99'],['wings','$14.99','$16.99','8 wings'],['eggs','$14.99','$14.99'],['tomato','$16.99','$16.99'],['bbq-shrimp','$16.99','$18.99'],['corn-ribs','$8.99','$9.99'],['garden-district-ceviche','$16.99','$17.99'],['salmon-tartare','$17.99','$18.99'],['caesar','$14.99','$15.99'],['pear','$14.99','$16.99'],['roasted-peach-salad','$14.99','$16.99'],['gumbo','$11.99 small / $21.99 large','$12.99 small / $22.99 large','Small/Large labels as listed; not cup/bowl equivalence.']
];
const mainRows=[
  ["fried-chicken", "$19.99", "$24.99"],
  ["waffles", "$26.99", "$29.99"],
  ["carbonara", "$19.99", "$24.99"],
  ["voodoo-krewe-snapper", "$34.99", "$34.99"],
  ["etouffee", "$22.99", "$24.99"],
  ["jambalaya", "$24.99", "$34.99"],
  ["mushroom", "$21.99", "$24.99"],
  ["roast-chicken", "$19.99", "$24.99"],
  ["redfish", "$39.99", "$44.99"],
  ["salmon", "$19.99", "$29.99"],
  ["crab", "$38.99", "$39.99"],
  ["hanger-steak", "$30.99", "$34.99"],
  ["ribeye", "$54.99", "$64.99"],
  ["filet", "$49.99", "$49.99"],
  ["cajun-tomahawk", "$125.99", "$149.99"],
  ["blackened-chicken-po-boy", "$14.99", "$17.99"],
  ["shrimp-po-boy", "$15.99", "$19.99"],
  ["fried-oyster-po-boy", "$14.99", "$18.99"],
  ["prime-rib-po-boy", "$22.99", "$23.99"],
  ["fried-chicken-sandwich", "$15.99", "$19.99"],
  ["burger", "$15.99", "$17.99"],
];
const remainingRows=[
  ["raw-oysters", "$15.99 half dozen / $24.99 dozen", "$16.99 half dozen / $24.99 dozen", "Half dozen/dozen labels as listed; not per-oyster special price."],
  ["wood-oysters", "$18.99", "$18.99", "5 oysters"],
  ["oysters-rockefeller", "$17.99", "$18.99", "5 oysters"],
  ["frenchmen-fried-oysters", "$16.99", "$16.99", "5 oysters"],
  ["tasso-ham-mac-cheese", "$13", "$13", null],
  ["crawfish-cornbread-stuffing", "$8", "$8", null],
  ["smokey-collards", "$9", "$9", null],
  ["scalloped-potatoes", "$11", "$11", null],
  ["braised-green-beans", "$9", "$9", null],
  ["cajun-waffle-fries", "$8", "$8", null],
  ["red-beans-rice", "$11", "$11", null],
  ["charred-broccolini-cauliflower", "$14", "$14", null],
  ["beignets", "$12.99", "$12.99", null],
  ["chocolate", "$14.99", "$14.99", null],
  ["date-cake", "$12.99", "$12.99", null],
  ["holy-sunday", "$15.99", "$15.99", null],
  ["elvis", "$13.99", "$13.99", null],
];
const rows=[...openingRows,...mainRows,...remainingRows];
const brunchRows=[
  ["bayou-breakfast-slam", "$20", null],
  ["avocado-toast", "$20", "Optional 2 bacon pieces +$3, not included in base."],
  ["steak-eggs", "$30", null],
  ["eggs-sardou", "$19", null],
  ["gravy", "$16", null],
  ["voodoo-brunch-burger", "$19", null],
  ["banana-french-toast-sticks", "$13", null],
  ["crab-benedict", "$26", null],
  ["crawfish-benedict", "$20", null],
  ["bacon-benedict", "$19", null],
];
const brunchById=new Map(brunchRows.map(r=>[r[0],r]));

test('116 exact regular daypart rates preserve recorded dish scope and previous specials',()=>{
 assert.equal(typeof cat.getPublishedRegularDishRate,'function');
 const expected=new Map(rows.map(r=>[r[0],r]));
 for(const dish of food){const match=expected.get(dish.id);
  for(const [i,service] of [[1,'Lunch'],[2,'Dinner']]){
   const rate=cat.getPublishedRegularDishRate(dish,service);
   if(!match){assert.equal(rate,null,dish.id);continue;}
   assert.equal(rate.rate,match[i],dish.id);assert.equal(rate.service,service);assert.equal(rate.sourceUrl,'https://voodoobayou.com/menu/');assert.equal(rate.checkedAt,'2026-12-26');assert.equal(rate.portion,match[3]||null,dish.id);
  }
  const b=brunchById.get(dish.id),brunch=cat.getPublishedRegularDishRate(dish,'Brunch');
  if(b){assert.equal(brunch?.rate,b[1],dish.id);assert.equal(brunch.portion,b[2]);assert.equal(brunch.service,'Brunch');assert.equal(brunch.sourceUrl,'https://voodoobayou.com/menu/');assert.equal(brunch.checkedAt,'2026-12-26');}else assert.equal(brunch,null,dish.id);
  for(const service of ['', 'Dessert','program:happy-hour','program:you-pick-2'])assert.equal(cat.getPublishedRegularDishRate(dish,service),null,dish.id);
 }
 for(const dish of [null,{}, {...by('wings'),status:'not-found'},{...by('wings'),service:'Brunch'},{...by('wings'),sourceUrl:'https://example.com'},{...by('wings'),id:'constructor'}])assert.equal(cat.getPublishedRegularDishRate(dish,'Lunch'),null);
 const ledger=JSON.parse(readFileSync(new URL('audits/regular-food-opening-price-2026-12-26.json',root),'utf8'));assert.equal(ledger.placements,30);assert.equal(ledger.distinct,15);assert.deepEqual(ledger.items.map(x=>[x.id,x.Lunch,x.Dinner,x.portion]),openingRows.map(r=>[...r.slice(0,3),r[3]||null]));
 const mains=JSON.parse(readFileSync(new URL('audits/regular-food-mains-price-2026-12-26.json',root),'utf8'));assert.equal(mains.distinct,21);assert.equal(mains.placements,42);assert.deepEqual(mains.items.map(x=>[x.id,x.Lunch,x.Dinner,x.portion]),mainRows.map(r=>[...r,null]));
 const remaining=JSON.parse(readFileSync(new URL('audits/regular-food-remaining-price-2026-12-26.json',root),'utf8'));assert.equal(remaining.distinct,17);assert.equal(remaining.placements,34);assert.deepEqual(remaining.items.map(x=>[x.id,x.Lunch,x.Dinner,x.portion]),remainingRows);
 assert.deepEqual([...expected.keys()].sort(),food.filter(d=>d.status==='listed'&&cat.dishServiceMatches(d,'Lunch')&&cat.dishServiceMatches(d,'Dinner')).map(d=>d.id).sort());
 const brunchLedger=JSON.parse(readFileSync(new URL('audits/regular-food-brunch-price-2026-12-26.json',root),'utf8'));assert.equal(brunchLedger.distinct,10);assert.equal(brunchLedger.placements,10);assert.deepEqual(brunchLedger.items.map(x=>[x.id,x.Brunch,x.portion]),brunchRows);assert.equal(expected.size+brunchRows.length,63);
 assert.deepEqual(food.filter(d=>d.status==='listed'&&cat.dishServiceMatches(d,'Brunch')&&!brunchById.has(d.id)).map(d=>d.id),['watermelon']);
 assert.equal(cat.getPublishedDishLookupRate(by('wings'),'wings','Lunch'),null);
 assert.match(cat.getPublishedDishLookupRate(by('wings'),'wings','program:happy-hour').rate,/1\.30/);
});
const choose=(ui,selector,value)=>{const n=ui.$(selector);n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const query=(ui,value)=>{const n=ui.$('#dishLookupInput');n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('explicit Lunch to Dinner same dish changes regular price, ordinary lookup and Happy Hour stay independent',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');query(ui,'cornbread');
  const rate=()=>ui.$('[data-dish="cornbread"] .dish-regular-rate');assert.equal(rate(),null);
  choose(ui,'#dishServiceSelect','Lunch');assert.match(rate().textContent,/\$9\.50.*Lunch/i);assert.match(ui.$('#dishRegularPriceScope').textContent,/Lunch.*regular.*2026-12-26/i);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);assert.equal(ui.$('.dish-program-rate'),null);
  ui.$('[data-dish="cornbread"]').focus();choose(ui,'#dishServiceSelect','Dinner');assert.match(rate().textContent,/\$13\.50.*Dinner/i);assert.equal(ui.win.document.activeElement.dataset.dish,'cornbread');assert.doesNotMatch(rate().textContent,/\$9\.50|special/i);
  choose(ui,'#dishServiceSelect','');assert.equal(rate(),null);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);assert.equal(ui.$('#dishRegularPriceScope').hidden,true);
  choose(ui,'#dishServiceSelect','program:happy-hour');assert.equal(rate(),null);assert.equal(ui.$('#dishRegularPriceScope').hidden,true);assert.match(ui.$('[data-dish="cornbread"] .dish-program-rate').textContent,/\$9\.99.*special/i);
 }finally{ui.close();}
});
test('regular selected dish evidence preserves two dayparts, exact size, one source and special notes',async()=>{
 const ui=await mount('?dish=wings');try{
  const p=ui.$('#selectedDish .dish-regular-prices');assert.ok(p);assert.match(p.textContent,/Lunch.*\$14\.99.*Dinner.*\$16\.99/is);assert.match(p.textContent,/8 wings.*2026-12-26.*confirm/is);assert.equal(p.querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);assert.ok(ui.$('#selectedDish .dish-service-evidence'));assert.doesNotMatch(p.textContent,/\$1\.30/);
  choose(ui,'#dishSelect','gumbo');const g=ui.$('#selectedDish .dish-regular-prices');assert.match(g.textContent,/Lunch.*\$11\.99 small.*\$21\.99 large.*Dinner.*\$12\.99 small.*\$22\.99 large/is);assert.doesNotMatch(g.textContent,/\$9\.99/);
  choose(ui,'#dishSelect','gator');const t=ui.$('#selectedDish .dish-regular-prices');assert.match(t.textContent,/Lunch \/ Dinner.*\$16\.99/is);assert.equal((t.textContent.match(/\$16\.99/g)||[]).length,1);
  choose(ui,'#dishSelect','fried-chicken-lunch-special');assert.equal(ui.$('#selectedDish .dish-regular-prices'),null);
 }finally{ui.close();}
});
test('stale regular daypart row cannot select until rerender and ordinary direct pairing stays unchanged',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');query(ui,'cornbread');choose(ui,'#dishServiceSelect','Lunch');const row=ui.$('[data-dish="cornbread"]');assert.ok(row.querySelector('.dish-regular-rate'));
  ui.$('#dishServiceSelect').value='Dinner';row.click();assert.equal(ui.$('#dishSelect').value,'');assert.match(ui.$('[data-dish="cornbread"] .dish-regular-rate').textContent,/\$13\.50/);assert.equal(ui.win.document.activeElement.id,'dishLookupInput');
  ui.click('[data-dish="cornbread"]');await until(()=>ui.$('#selectedDishTitle')?.textContent==='Famous Cornbread');assert.equal(ui.$('#dishSelect').value,'cornbread');assert.equal(ui.$('#searchInput').value,'');assert.equal(ui.win.location.search,'?family=Wine&dish=cornbread');
 }finally{ui.close();}
});

test('regular mains and sandwich daypart prices do not stand in for special portions',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');query(ui,'Smash Burger');choose(ui,'#dishServiceSelect','Lunch');
  const row=()=>ui.$('[data-dish="burger"]');assert.match(row().querySelector('.dish-regular-rate').textContent,/\$15\.99.*Lunch/i);assert.equal(row().querySelector('.dish-program-rate'),null);
  choose(ui,'#dishServiceSelect','Dinner');assert.match(row().querySelector('.dish-regular-rate').textContent,/\$17\.99.*Dinner/i);
  choose(ui,'#dishServiceSelect','program:happy-hour');assert.equal(row().querySelector('.dish-regular-rate'),null);assert.match(row().querySelector('.dish-program-rate').textContent,/\$9\.99.*single patty/i);
  choose(ui,'#dishServiceSelect','');query(ui,'tomahawk');choose(ui,'#dishServiceSelect','Dinner');assert.match(ui.$('[data-dish="cajun-tomahawk"] .dish-regular-rate').textContent,/\$149\.99.*Dinner/i);
  choose(ui,'#dishServiceSelect','program:prime-rib-thursday');assert.equal(ui.$('[data-dish="cajun-tomahawk"] .dish-regular-rate'),null);assert.match(ui.$('[data-dish="cajun-tomahawk"] .dish-program-rate').textContent,/\$99/);
 }finally{ui.close();}
 const selected=await mount('?dish=fried-chicken');try{
  assert.match(selected.$('#selectedDish .dish-regular-prices').textContent,/Lunch.*\$19\.99.*Dinner.*\$24\.99/is);
  choose(selected,'#dishSelect','fried-chicken-lunch-special');assert.equal(selected.$('#selectedDish .dish-regular-prices'),null);
 }finally{selected.close();}
});

test('ordinary oyster plate sizes, sides and desserts stay separate from per-oyster and combination prices',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');query(ui,'raw oysters');choose(ui,'#dishServiceSelect','Lunch');
  const raw=()=>ui.$('[data-dish="raw-oysters"]');assert.match(raw().querySelector('.dish-regular-rate').textContent,/\$15\.99 half dozen.*\$24\.99 dozen/i);
  choose(ui,'#dishServiceSelect','Dinner');assert.match(raw().querySelector('.dish-regular-rate').textContent,/\$16\.99 half dozen.*\$24\.99 dozen/i);
  choose(ui,'#dishServiceSelect','program:wild-oyster-wednesday');assert.equal(raw().querySelector('.dish-regular-rate'),null);assert.match(raw().querySelector('.dish-program-rate').textContent,/\$1\.55 each.*minimum order 3/i);
  choose(ui,'#dishServiceSelect','Lunch');query(ui,'Rockefeller');assert.match(ui.$('[data-dish="oysters-rockefeller"] .dish-regular-rate').textContent,/\$17\.99.*5 oysters/i);
  choose(ui,'#dishServiceSelect','program:happy-hour-oysters');assert.equal(ui.$('[data-dish="oysters-rockefeller"] .dish-regular-rate'),null);assert.match(ui.$('[data-dish="oysters-rockefeller"] .dish-program-rate').textContent,/\$2\.30 each.*not the standalone/i);
  choose(ui,'#dishServiceSelect','Lunch');query(ui,'fries');assert.match(ui.$('[data-dish="cajun-waffle-fries"] .dish-regular-rate').textContent,/\$8.*Lunch/i);
  choose(ui,'#dishServiceSelect','program:you-pick-2');assert.equal(ui.$('[data-dish="cajun-fries-lunch-special"] .dish-regular-rate'),null);assert.match(ui.$('#dishProgramPriceScope').textContent,/\$15\.99 standard combination/i);
 }finally{ui.close();}
 const selected=await mount('?dish=braised-green-beans');try{
  assert.match(selected.$('#selectedDish .dish-regular-prices').textContent,/Lunch \/ Dinner.*\$9/is);
  choose(selected,'#dishSelect','beignets');const p=selected.$('#selectedDish .dish-regular-prices');assert.match(p.textContent,/Lunch \/ Dinner.*\$12\.99/is);assert.equal((p.textContent.match(/\$12\.99/g)||[]).length,1);assert.doesNotMatch(p.textContent,/scoop/i);
 }finally{selected.close();}
});

test('regular brunch prices and optional add-on remain exact without pricing included side choices',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');query(ui,'avocado toast');choose(ui,'#dishServiceSelect','Brunch');
  const a=ui.$('[data-dish="avocado-toast"] .dish-regular-rate');assert.ok(a);assert.match(a.textContent,/\$20.*Brunch.*optional.*\+\$3/is);assert.match(ui.$('#dishRegularPriceScope').textContent,/Brunch.*regular.*2026-12-26/i);assert.equal(ui.$('#dishProgramPriceScope').hidden,true);
  choose(ui,'#dishServiceSelect','');assert.equal(ui.$('[data-dish="avocado-toast"] .dish-regular-rate'),null);
  choose(ui,'#dishServiceSelect','Brunch');query(ui,'watermelon');assert.ok(ui.$('[data-dish="watermelon"]'));assert.equal(ui.$('[data-dish="watermelon"] .dish-regular-rate'),null);
  query(ui,'burger');const brunch=ui.$('[data-dish="voodoo-brunch-burger"] .dish-regular-rate');assert.match(brunch.textContent,/\$19.*Brunch/);assert.equal(ui.$('[data-dish="burger"]'),null);
  choose(ui,'#dishServiceSelect','Lunch');assert.equal(ui.$('[data-dish="voodoo-brunch-burger"]'),null);assert.match(ui.$('[data-dish="burger"] .dish-regular-rate').textContent,/\$15\.99.*Lunch/);
 }finally{ui.close();}
 const direct=await mount('?dish=crab-benedict');try{
  assert.match(direct.$('#selectedDish .dish-regular-prices').textContent,/Brunch.*\$26.*2026-12-26/is);assert.equal(direct.$('#selectedDish .dish-regular-prices').querySelectorAll('a').length,1);
  assert.ok(direct.$('#selectedDish .dish-service-evidence'));
  choose(direct,'#dishSelect','watermelon');assert.equal(direct.$('#selectedDish .dish-regular-prices'),null);
 }finally{direct.close();}
});
