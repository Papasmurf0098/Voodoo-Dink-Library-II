import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const selector='#tablePairingSelect',status='#tablePairingCount',jump='#tablePairingResultsJump',context='#tablePairingMenuContext';
const prices='#tableSecondRegularPrices',options='#tableSecondRegularOptions',recovery='[data-action="table-pairing-browse-all"]';
const sharedNA='#tablePairingNonalcoholic',separateNA='#tablePairingSeparateNonalcoholic';
const swap='[data-action="table-pairing-swap"]',clear='[data-action="table-pairing-clear"]';
const open=async ui=>{ui.click('#tablePairingJump');await until(()=>ui.$(selector).options.length>1);};
const choose=(ui,id)=>{ui.$(selector).focus();ui.$(selector).value=id;ui.$(selector).dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const precedes=(ui,a,b)=>Boolean(ui.$(a).compareDocumentPosition(ui.$(b))&ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
const cards=ui=>[...ui.$('#tablePairingResults').querySelectorAll('.table-pairing-open')].map(n=>n.dataset.drinkId);
const count=ui=>ui.$(status).textContent;
function outcomeOrder(ui){
 const select=ui.$(selector),answer=ui.$(status);
 assert.equal(select.nextElementSibling,answer,'shared outcome is immediately after the native second selector');
 assert.equal(answer.getAttribute('role'),'status');assert.equal(answer.getAttribute('aria-atomic'),'true');
 assert.equal(ui.win.document.querySelectorAll(status).length,1);assert.equal(select.getAttribute('aria-describedby').split(' ')[0],'tablePairingCount');
 for(const action of [jump,recovery,sharedNA,'[data-action="study-start-table-pairing"]',swap,clear,separateNA]){
  assert.ok(precedes(ui,status,action),action+' follows exact result');
  for(const detail of [context,prices,options])assert.ok(precedes(ui,action,detail),action+' is before '+detail);
 }
}
test('outcome precedes optional details without changing no-shared evidence, exact status or focus',async()=>{
 const ui=await mount('?family=Wine&dish=caesar');try{
  await open(ui);outcomeOrder(ui);assert.match(count(ui),/Choose a second dish/);
  choose(ui,'roast-chicken');outcomeOrder(ui);assert.equal(ui.win.document.activeElement,ui.$(selector));
  const answer=ui.$(status);const text=count(ui);assert.equal(text,'No shared reviewed pairings in the full library. This does not mean a shared pairing is impossible.');
  assert.equal(ui.$(jump).hidden,true);assert.equal(ui.$(recovery).hidden,true);
  ui.click(prices+' summary');await until(()=>ui.$(prices+' details').open);ui.click(options+' summary');await until(()=>ui.$(options+' details').open);
  outcomeOrder(ui);assert.equal(ui.$(status),answer);assert.equal(count(ui),text);
  assert.match(ui.$(prices).textContent,/\$19\.99.*\$24\.99/is);assert.match(ui.$(options).textContent,/High Life/);
  assert.match(ui.$(context).textContent,/Both recorded under Lunch \/ Dinner/);
 }finally{ui.close();}
});
test('exact filter recovery and shared jump appear ahead of optional evidence without changing focus or pair',async()=>{
 const ui=await mount('?family=Water&dish=raw-oysters');try{
  await open(ui);choose(ui,'oysters-rockefeller');outcomeOrder(ui);
  assert.match(count(ui),/1 in the full library/);assert.equal(ui.$(recovery).hidden,false);assert.match(ui.$(recovery).textContent,/1 shared.*clear drink filters/i);assert.equal(cards(ui).length,0);
  ui.click(recovery);assert.deepEqual(cards(ui),['santa-margherita']);assert.equal(ui.$(recovery).hidden,true);assert.equal(ui.$(selector).value,'oysters-rockefeller');
  outcomeOrder(ui);assert.equal(count(ui),'1 reviewed profile for both dishes in this selection.');
  assert.equal(ui.$(jump).hidden,false);ui.click(jump);assert.equal(ui.win.document.activeElement.id,'tablePairingResultsTitle');
  ui.click('#tablePairingResultsBack');assert.equal(ui.win.document.activeElement,ui.$(selector));assert.equal(ui.$(selector).value,'oysters-rockefeller');
 }finally{ui.close();}
});
test('shared nonalcoholic and separate evidence-gap action are both adjacent to result before optional menu evidence',async()=>{
 let ui=await mount('?dish=gator');try{
  await open(ui);choose(ui,'burger');outcomeOrder(ui);assert.equal(ui.$(sharedNA).hidden,false);
  assert.match(ui.$(sharedNA+' button').textContent,/Non-alcoholic \(3\)/);
  ui.click(sharedNA+' button');assert.equal(ui.$(selector).value,'burger');assert.equal(ui.$(sharedNA).hidden,true);
  assert.equal(cards(ui).length,3);outcomeOrder(ui);
 }finally{ui.close();}
 ui=await mount('?menu=listed&strength=menu-nonalcoholic&dish=burger');try{
  await open(ui);choose(ui,'ribeye');outcomeOrder(ui);
  assert.equal(ui.$(separateNA).hidden,false);assert.match(ui.$(separateNA+' summary').textContent,/Separate non-alcoholic options \(6 \+ 1\)/);
  ui.click(separateNA+' summary');assert.equal(ui.$(separateNA).open,true);assert.match(ui.$('#tableSeparateScope').textContent,/not a claim that a shared pairing is impossible/);
  outcomeOrder(ui);
 }finally{ui.close();}
});
test('pending drink query updates same adjacent live status, hides stale recovery/jump, then exact count returns',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  await open(ui);choose(ui,'oysters-rockefeller');outcomeOrder(ui);
  const answer=ui.$(status);assert.equal(ui.$(jump).hidden,false);
  const f=ui.$('#searchInput');f.value='zzzxxyyzz';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(ui.$(selector).disabled,true);assert.equal(count(ui),'Updating shared pairing selection…');assert.equal(ui.$(jump).hidden,true);assert.equal(ui.$(recovery).hidden,true);
  assert.equal(ui.$(status),answer);assert.equal(ui.$(selector).nextElementSibling,answer);
  await until(()=>!ui.$(selector).disabled);outcomeOrder(ui);assert.match(count(ui),/No shared reviewed pairings.*1 in the full library/is);assert.equal(ui.$(recovery).hidden,false);assert.equal(ui.$(selector).value,'oysters-rockefeller');
  choose(ui,'braised-green-beans');outcomeOrder(ui);assert.match(count(ui),/has no reviewed drink suggestions/);assert.equal(ui.$(recovery).hidden,true);
 }finally{ui.close();}
});
test('lunch special caution and exact source context still described after the immediate result',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  await open(ui);choose(ui,'caesar');outcomeOrder(ui);
  const refs=ui.$(selector).getAttribute('aria-describedby').split(' ');assert.ok(refs.includes('tablePairingProgram'));assert.ok(refs.includes('tablePairingPriceScope'));assert.ok(refs.includes('tablePairingSearchCount'));
  assert.match(ui.$('#tablePairingProgram').textContent,/regular preparation, not the special/);
  assert.match(ui.$('#tablePairingPriceScope').textContent,/You Pick 2.*standard combination/is);
  assert.match(ui.$(context).textContent,/You Pick 2|Lunch/i);assert.ok(refs.includes('tablePairingMenuContext'));
  assert.ok(ui.$(prices+' details'));assert.ok(ui.$(options+' details'));assert.equal(ui.$(prices+' details').open,false);assert.equal(ui.$(options+' details').open,false);
 }finally{ui.close();}
});
test('swap and clear are offered before secondary evidence, preserve exact scope and focus',async()=>{
 const ui=await mount('?family=Wine&dish=caesar');try{
  await open(ui);choose(ui,'roast-chicken');outcomeOrder(ui);
  ui.click(prices+' summary');await until(()=>ui.$(prices+' details').open);
  assert.equal(ui.$(swap).hidden,false);assert.equal(ui.$(clear).hidden,false);ui.click(swap);outcomeOrder(ui);
  assert.equal(ui.$('#dishSelect').value,'roast-chicken');assert.equal(ui.$(selector).value,'caesar');assert.equal(ui.win.document.activeElement,ui.$(swap));assert.equal(ui.$(prices+' details').open,false);
  ui.click(clear);outcomeOrder(ui);assert.equal(ui.$(selector).value,'');assert.equal(ui.win.document.activeElement,ui.$(selector));assert.match(count(ui),/Choose a second dish/);assert.equal(ui.$(prices).hidden,true);
 }finally{ui.close();}
});
