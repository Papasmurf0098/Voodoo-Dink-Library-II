import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import {getPublishedRegularDishRates} from '../js/catalog.js';
import {mount,until,pause,root} from './app-fixture.mjs';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const group='#tableSecondRegularPrices',box=group+' details',summary=box+' summary';
const opts='#tableSecondRegularOptions .dish-regular-options';
const select=ui=>ui.$('#tablePairingSelect'),state=ui=>ui.win.history.state.voodoo.tablePairing;
const open=async ui=>{ui.click('#tablePairing > summary');await until(()=>select(ui).options.length>1);};
const choose=(ui,id)=>{select(ui).value=id;select(ui).dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const expandPrice=async ui=>{ui.click(summary);await until(()=>ui.$(box).open&&state(ui)?.regularPricesOpen===select(ui).value);};
const expandOptions=async ui=>{ui.click(opts+' summary');await until(()=>ui.$(opts).open&&state(ui)?.regularOptionsOpen===select(ui).value);};
const rowText=ui=>ui.$(box+' .dish-regular-prices').textContent;
const cards=ui=>[...ui.$('#tablePairingResults').querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId);
test('second published base prices appear for exact no-shared dish with separate ordering context',async()=>{
 const ui=await mount('?family=Wine&dish=caesar');
 try{
  await open(ui);const before=ui.$('#selectedDish .dish-regular-prices').textContent;const url=ui.win.location.href;
  choose(ui,'roast-chicken');assert.match(ui.$('#tablePairingCount').textContent,/No shared reviewed pairings in the full library/);
  assert.equal(ui.$(group).hidden,false);assert.equal(ui.$(box).open,false);assert.match(ui.$(summary).textContent,/Second dish.*regular menu prices/i);
  assert.match(ui.$(summary).getAttribute('aria-label'),/Brick Oven Roasted Chicken/);
  assert.ok(ui.$(opts));assert.doesNotMatch(ui.$(opts).textContent,/\$/);assert.match(ui.$(opts).textContent,/High Life/);
  await expandPrice(ui);assert.match(rowText(ui),/Brick Oven Roasted Chicken.*Lunch.*\$19\.99.*Dinner.*\$24\.99/is);
  assert.match(rowText(ui),/Checked 2026-12-26.*confirm current price and portion/is);
  assert.equal(ui.$(box+' a').getAttribute('href'),'https://voodoobayou.com/menu/');
  assert.match(ui.$(box+' a').getAttribute('aria-label'),/Brick Oven Roasted Chicken/);
  assert.match(ui.$(box).textContent,/not.*special.*total/is);
  assert.doesNotMatch(rowText(ui),/High Life|\$14\.99|\$15\.99/);assert.equal(ui.$('#selectedDish .dish-regular-prices').textContent,before);
  assert.equal(ui.$(opts).open,false);assert.equal(ui.win.location.href,url);assert.equal(ui.win.localStorage.length,0);
  assert.equal(ui.$('#tablePairingResults .dish-regular-prices'),null);
 }finally{ui.close();}
});
test('all listed second dishes expose exactly scoped regular rates, four without exact rate remain absent',async()=>{
 const ui=await mount('?dish=caesar&family=Wine');try{
  await open(ui);
  const active=food.filter(d=>d.status==='listed');assert.equal(active.length,67);
  assert.equal(active.filter(d=>getPublishedRegularDishRates(d).length).length,63);
  assert.equal(active.flatMap(getPublishedRegularDishRates).length,116);
  for(const dish of active.filter(d=>d.id!=='caesar')){
   choose(ui,dish.id);const rates=getPublishedRegularDishRates(dish);
   if(!rates.length){assert.equal(ui.$(group).hidden,true,dish.id);assert.equal(ui.$(box),null,dish.id);continue;}
   assert.equal(ui.$(group).hidden,false,dish.id);assert.equal(ui.$(box).open,false);
   assert.ok(ui.$(summary).getAttribute('aria-label').includes(dish.name));
   const actual=rowText(ui);
   for(const rate of rates){assert.ok(actual.includes(rate.service),dish.id);assert.ok(actual.includes(rate.rate),dish.id);if(rate.portion)assert.ok(actual.includes(rate.portion),dish.id);}
   assert.equal(ui.$(box+' a').getAttribute('href'),rates[0].sourceUrl);
  }
 }finally{ui.close();}
});
test('preserve daypart groups, exact oyster and gumbo sizes, and Brunch bacon surcharge only as published',async()=>{
 const ui=await mount('?dish=caesar&family=Wine');try{
  await open(ui);choose(ui,'gator');assert.match(rowText(ui),/Lunch \/ Dinner.*\$16\.99/is);assert.equal((rowText(ui).match(/\$16\.99/g)||[]).length,1);
  choose(ui,'raw-oysters');assert.match(rowText(ui),/Lunch.*\$15\.99 half dozen.*\$24\.99 dozen.*Dinner.*\$16\.99 half dozen.*\$24\.99 dozen/is);assert.match(rowText(ui),/not per-oyster special price/i);assert.doesNotMatch(rowText(ui),/\$1\.55/);
  choose(ui,'gumbo');assert.match(rowText(ui),/\$11\.99 small.*\$21\.99 large.*\$12\.99 small.*\$22\.99 large/is);assert.match(rowText(ui),/not cup\/bowl equivalence/i);
  choose(ui,'wings');assert.match(rowText(ui),/Lunch.*\$14\.99.*Dinner.*\$16\.99.*8 wings/is);assert.doesNotMatch(rowText(ui),/\$1\.30/);
  choose(ui,'avocado-toast');assert.match(rowText(ui),/Brunch.*\$20.*Optional 2 bacon pieces \+\$3, not included in base/is);assert.doesNotMatch(rowText(ui),/Lunch|Dinner|\$23/);
 }finally{ui.close();}
});
test('lunch combination program price stays separate from ordinary second rate',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  await open(ui);choose(ui,'caesar');assert.equal(ui.$('#tablePairingPriceScope').hidden,false);
  const combo=ui.$('#tablePairingPriceScope').textContent;
  assert.match(combo,/You Pick 2/);await expandPrice(ui);assert.match(rowText(ui),/Lunch.*\$14\.99.*Dinner.*\$15\.99/is);
  assert.doesNotMatch(rowText(ui),/You Pick 2|standard combination/);assert.equal(ui.$('#tablePairingPriceScope').textContent,combo);
  assert.match(ui.$('#tablePairingProgram').textContent,/regular preparation, not the special/);
 }finally{ui.close();}
});
test('both independent disclosures retain exact node, native toggle race, focus, and private checkpoint',async()=>{
 const ui=await mount('?family=Wine&dish=caesar');try{
  await open(ui);choose(ui,'roast-chicken');await expandOptions(ui);
  const a=ui.$(opts),p=ui.$(box);ui.click(summary);assert.equal(p.open,true);
  ui.win.dispatchEvent(new ui.win.Event('storage'));assert.equal(ui.$(box),p);assert.equal(p.open,true);assert.equal(a.open,true);
  await until(()=>state(ui).regularPricesOpen==='roast-chicken');
  const source=ui.$(box+' a');source.focus();ui.win.dispatchEvent(new ui.win.Event('storage'));assert.equal(ui.win.document.activeElement,source);
  const q=ui.$('#tablePairingSearch');q.value='synthetic unmatched';q.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(select(ui).value,'roast-chicken');assert.equal(ui.$(box),p);assert.equal(ui.$(opts),a);
  ui.click(summary);await until(()=>!state(ui).regularPricesOpen);assert.equal(a.open,true);assert.equal(state(ui).regularOptionsOpen,'roast-chicken');
  await expandPrice(ui);assert.equal(a.open,true);assert.equal(p.open,true);
 }finally{ui.close();}
});
test('valid same-tab checkpoint restores both independent disclosures, invalid or copied scope does not',async()=>{
 const route='?family=Wine&dish=caesar';let checkpoint;let ui=await mount(route);
 try{await open(ui);choose(ui,'roast-chicken');await expandOptions(ui);await expandPrice(ui);checkpoint=structuredClone(ui.win.history.state);assert.equal(checkpoint.voodoo.tablePairing.regularPricesOpen,'roast-chicken');}
 finally{ui.close();}
 ui=await mount(route,{initialHistory:checkpoint});try{assert.equal(ui.$(box).open,true);assert.equal(ui.$(opts).open,true);assert.equal(ui.win.document.activeElement,ui.win.document.body);}finally{ui.close();}
 const wrong=structuredClone(checkpoint);wrong.voodoo.tablePairing.regularPricesOpen='mushroom';
 ui=await mount(route,{initialHistory:wrong});try{assert.equal(ui.$(box).open,false);assert.equal(ui.$(opts).open,true);}finally{ui.close();}
 ui=await mount(route);try{assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);}finally{ui.close();}
});
test('paired profile Back and study suspend then restore exact second price and ordering options',async()=>{
 const route='?family=Whiskey&dish=cornbread';const ui=await mount(route);
 try{await open(ui);choose(ui,'roast-chicken');await expandOptions(ui);await expandPrice(ui);
  const id=cards(ui)[0],card='[data-drink-id="'+id+'"].table-pairing-open';
  ui.click(card);ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$(card));
  assert.equal(ui.$(box).open,true);assert.equal(ui.$(opts).open,true);
  const study='[data-action="study-start-table-pairing"]';ui.click(study);assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);
  ui.click('[data-action="study-exit"]');assert.equal(ui.$(box).open,true);assert.equal(ui.$(opts).open,true);assert.equal(ui.win.document.activeElement,ui.$(study));assert.equal(select(ui).value,'roast-chicken');
 }finally{ui.close();}
});
test('different or missing second dish invalidates price, stale detached toggle cannot write old scope',async()=>{
 const ui=await mount('?family=Wine&dish=caesar');try{
  await open(ui);choose(ui,'roast-chicken');await expandPrice(ui);const old=ui.$(box);
  ui.$(box+' a').focus();choose(ui,'mushroom');assert.equal(ui.win.document.activeElement,select(ui));assert.equal(ui.$(box).open,false);assert.equal(old.isConnected,false);
  old.dispatchEvent(new ui.win.Event('toggle',{bubbles:true}));await pause();assert.notEqual(state(ui).regularPricesOpen,'roast-chicken');
  await expandPrice(ui);choose(ui,'fried-chicken-lunch-special');assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);
  choose(ui,'roast-chicken');assert.equal(ui.$(box).open,false);await expandPrice(ui);
  ui.click('[data-action="table-pairing-swap"]');assert.equal(select(ui).value,'caesar');assert.equal(ui.$(box).open,false);assert.match(rowText(ui),/\$14\.99.*\$15\.99/is);assert.doesNotMatch(rowText(ui),/\$19\.99|\$24\.99/);
 }finally{ui.close();}
});
test('unavailable optional menu keeps price context hidden until exact second dish is restored',async()=>{
 let finish;const delayed=new Promise(resolve=>{finish=resolve;});
 const history={voodoo:{tablePairing:{primary:'caesar',second:'roast-chicken',open:true,visible:6,regularPricesOpen:'roast-chicken',regularOptionsOpen:'roast-chicken'}}};
 const ui=await mount('?family=Wine&dish=caesar',{initialHistory:history,fetch:async path=>path.endsWith('food.json')?delayed:new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$(group).hidden,true);assert.equal(ui.$(box),null);
  finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
  await until(()=>!ui.$(group).hidden&&ui.$(box)?.open);
  assert.equal(select(ui).value,'roast-chicken');assert.match(rowText(ui),/\$19\.99.*\$24\.99/is);assert.equal(ui.$(opts).open,true);
 }finally{ui.close();}
});
