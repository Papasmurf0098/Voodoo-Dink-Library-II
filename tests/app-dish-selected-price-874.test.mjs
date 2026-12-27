import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const query=(ui,q)=>{const el=ui.$('#dishLookupInput');el.value=q;el.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const service=(ui,v)=>{const el=ui.$('#dishServiceSelect');el.value=v;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const open=async ui=>{ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);};
const choice=(ui,id)=>ui.click('#dishLookupResults [data-dish="'+id+'"]');
const cue='#selectedDish .dish-selected-price-match';
test('selected dish retains exact matched amount and service, not its other published portions',async()=>{
 const ui=await mount();try{await open(ui);query(ui,'under $12');choice(ui,'gumbo');const match=ui.$(cue);assert.ok(match);assert.match(match.textContent,/Lunch.*\$11.99 small/);assert.deepEqual([...match.querySelectorAll('strong')].map(n=>n.textContent),['$11.99 small']);assert.match(ui.$('#selectedDish .dish-regular-prices').textContent,/\$21.99 large/);assert.match(ui.$('#selectedDish .dish-regular-prices a').href,/https:/);assert.equal(new URL(ui.win.location.href).searchParams.get('q'),null);assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'gumbo');assert.equal(ui.win.document.activeElement.id,'selectedDishTitle');
 await open(ui);query(ui,'gumbo');choice(ui,'gumbo');assert.equal(ui.$(cue),null);assert.match(ui.$('#selectedDish .dish-regular-prices').textContent,/\$11.99 small.*\$21.99 large/);
 }finally{ui.close();}
});
test('selected dish regular budget evidence does not appear in a shared route or after another selection',async()=>{
 let shared;const ui=await mount();try{await open(ui);query(ui,'$19.99');service(ui,'Lunch');choice(ui,'roast-chicken');assert.match(ui.$(cue).textContent,/Lunch.*\$19.99/);assert.doesNotMatch(ui.$(cue).textContent,/Dinner|\$24.99/);shared=new URL(ui.win.location.href).search;const el=ui.$('#dishSelect');el.value='gumbo';el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));el.value='roast-chicken';el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(cue),null);
 }finally{ui.close();}
 const fresh=await mount(shared);try{assert.equal(fresh.$(cue),null);assert.match(fresh.$('#selectedDish .dish-regular-prices').textContent,/Lunch.*\$19.99.*Dinner.*\$24.99/s);}finally{fresh.close();}
});
