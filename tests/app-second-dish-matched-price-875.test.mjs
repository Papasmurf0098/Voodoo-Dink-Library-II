import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const field=ui=>ui.$('#tablePairingSearch'),select=ui=>ui.$('#tablePairingSelect');
const query=(ui,q)=>{const el=field(ui);el.value=q;el.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const choose=(ui,id)=>{const el=select(ui);el.value=id;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const summary='#tableSecondRegularPrices summary',cue='#tableSecondRegularPrices .dish-selected-price-match';
test('second dish shows the exact regular price match before opening full separate rates, then removes it outside active search',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine');try{ui.click('#tablePairing summary');await until(()=>select(ui).options.length>1);const route=ui.win.location.href;query(ui,'under $12');choose(ui,'gumbo');assert.match(ui.$(summary).textContent,/Lunch.*\$11.99 small/);assert.doesNotMatch(ui.$(summary).textContent,/\$21.99|Dinner/);assert.deepEqual([...ui.$(cue).querySelectorAll('strong')].map(n=>n.textContent),['$11.99 small']);assert.match(ui.$('#tableSecondRegularPrices').textContent,/\$21.99 large.*Dinner.*\$12.99 small/s);ui.click(summary);assert.equal(ui.$('#tableSecondRegularPrices details').open,true);query(ui,'$20');assert.equal(ui.$(cue),null);assert.equal(ui.$('#tableSecondRegularPrices details').open,true);assert.match(ui.$(summary).textContent,/regular menu prices/);assert.equal(select(ui).value,'gumbo');assert.equal(ui.win.location.href,route);query(ui,'');assert.equal(ui.$(cue),null);
 }finally{ui.close();}
});
test('same-tab second dish budget restores matched portion while public link never retains private budget',async()=>{
 let saved,route;let ui=await mount('?dish=raw-oysters&family=Wine');try{ui.click('#tablePairing summary');await until(()=>select(ui).options.length>1);query(ui,'$19.99');choose(ui,'roast-chicken');assert.match(ui.$(summary).textContent,/Lunch.*\$19.99/);saved=structuredClone(ui.win.history.state);route=new URL(ui.win.location.href).search;assert.equal(new URL(ui.win.location.href).searchParams.has('tablePairingSearch'),false);}finally{ui.close();}
 ui=await mount(route,{initialHistory:saved});try{assert.equal(field(ui).value,'$19.99');assert.match(ui.$(summary).textContent,/Lunch.*\$19.99/);assert.doesNotMatch(ui.$(summary).textContent,/Dinner|\$24.99/);}finally{ui.close();}
 ui=await mount(route);try{assert.equal(ui.$(cue),null);assert.equal(field(ui).value,'');}finally{ui.close();}
});
