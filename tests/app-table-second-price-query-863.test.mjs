import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{validateFood}from'../js/data.js';import{searchDishLookup}from'../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const field=ui=>ui.$('#tablePairingSearch'),select=ui=>ui.$('#tablePairingSelect'),option=(ui,id)=>[...select(ui).options].find(o=>o.value===id);
const query=(ui,q)=>{const f=field(ui);f.value=q;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const choose=(ui,id)=>{select(ui).value=id;select(ui).dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>select(ui).options.length>1);};
test('second dish budget search retains exact regular dayparts, portion and shared counts without changing primary or drink filters',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{await open(ui);const route=ui.win.location.href,prior=ui.$('#resultCount').textContent;
 query(ui,'under $12');const expected=searchDishLookup(food.filter(d=>d.id!=='raw-oysters'),'under $12').map(d=>d.id);
 assert.deepEqual([...select(ui).options].slice(1).map(o=>o.value),expected);assert.match(ui.$('#tablePairingSearchCount').textContent,/regular.*price.*special/i);
 assert.match(option(ui,'gumbo').textContent,/Gumbo Ya Ya.*Lunch.*regular.*\$11\.99 small.*\(\d+\)/i);assert.doesNotMatch(option(ui,'gumbo').textContent,/\$21\.99|Dinner/);
 assert.equal(select(ui).value,'');assert.equal(ui.$('#resultCount').textContent,prior);assert.equal(ui.win.location.href,route);
 choose(ui,'gumbo');assert.match(ui.$('#tableSecondRegularPrices').textContent,/Lunch.*\$11\.99 small.*\$21\.99 large.*Dinner.*\$12\.99 small/s);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.location.href,route);
 query(ui,'$20');assert.equal(select(ui).value,'gumbo');assert.match(select(ui).querySelector('optgroup').label,/Current choice/);assert.match(ui.$('#tablePairingSearchCount').textContent,/current choice retained/i);assert.doesNotMatch(option(ui,'gumbo').textContent,/regular.*\$/);ui.click('[data-action="table-pairing-search-clear"]');assert.doesNotMatch(ui.$('#tablePairingSearchCount').textContent,/regular price/i);assert.equal(select(ui).value,'gumbo');
 }finally{ui.close();}
});
test('second dish price query does not infer individual lunch-special price; full regular choices stay distinctly scoped',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{await open(ui);query(ui,'$11');assert.match(option(ui,'red-beans-rice').textContent,/Lunch.*Dinner.*regular.*\$11/i);assert.match(ui.$('#tablePairingSearchCount').textContent,/special.*separate/i);assert.equal(option(ui,'cajun-fries-lunch-special'),undefined);choose(ui,'red-beans-rice');assert.match(ui.$('#tablePairingProgram').textContent,/regular preparation, not the special/i);assert.match(ui.$('#tablePairingPriceScope').textContent,/standard combination/i);assert.match(ui.$('#tableSecondRegularPrices').textContent,/Published regular menu prices.*\$11/s);
 }finally{ui.close();}
});
test('same-tab private search recovers exact price query after reopening without changing public route or pinned result',async()=>{
 let ui=await mount('?dish=raw-oysters&family=Wine');let saved;try{await open(ui);query(ui,'$19.99');choose(ui,'roast-chicken');saved=structuredClone(ui.win.history.state);assert.equal(saved.voodoo.tablePairing.query,'$19.99');assert.equal(new URL(ui.win.location.href).searchParams.has('tablePairingSearch'),false);}finally{ui.close();}
 ui=await mount('?dish=raw-oysters&family=Wine',{initialHistory:saved});try{assert.equal(field(ui).value,'$19.99');assert.equal(select(ui).value,'roast-chicken');assert.match(option(ui,'roast-chicken').textContent,/Lunch regular.*\$19\.99/);assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'raw-oysters');}finally{ui.close();}
});
