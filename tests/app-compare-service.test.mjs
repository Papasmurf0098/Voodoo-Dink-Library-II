import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,until,mount} from './app-fixture.mjs';

function compare(ui,query,id){
  ui.$('#profileCompare').open=true;
  const input=ui.$('#compareSearch');input.value=query;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('[data-compare-id="'+id+'"]');
}
test('comparison jumps to the exact selected dish evidence and returns to the original control without changing the comparison',async()=>{
  const calls=[];
  const ui=await mount('?drink=makers-mark&dish=roast-chicken',{onScrollIntoView:id=>calls.push(id)});
  try{
    compare(ui,'Woodford Reserve Rye','woodford-reserve-rye');
    const jump=ui.$('[data-action="compare-jump-pairings"]'),select=ui.$('#compareDishSelect'),output=ui.$('#compareOutput');
    assert.ok(jump);assert.equal(jump.hidden,false);
    assert.match(jump.textContent,/Brick Oven Roasted Chicken/);
    const route=ui.win.location.href,stored=JSON.stringify(ui.win.localStorage);
    const primary=[...output.querySelectorAll('.compare-row')].slice(0,5).map(r=>r.querySelector('h4').textContent);
    jump.click();const title=ui.$('#comparePairingRow h4');
    assert.equal(ui.win.document.activeElement,title);
    assert.equal(title.textContent,'Selected dish · Brick Oven Roasted Chicken');
    assert.ok(ui.$('#comparePairingRow [data-action="compare-return-overview"]'));
    ui.click('[data-action="compare-return-overview"]');assert.equal(ui.win.document.activeElement,jump);
    select.value='waffles';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('[data-action="compare-jump-pairings"]'),jump);
    assert.match(jump.textContent,/Chicken and Waffles/);
    jump.click();assert.equal(ui.win.document.activeElement,ui.$('#comparePairingRow h4'));
    assert.match(ui.win.document.activeElement.textContent,/Chicken and Waffles/);
    assert.equal(ui.$('#compareDishSelect'),select);
    assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),stored);
    assert.deepEqual([...output.querySelectorAll('.compare-row')].slice(0,5).map(r=>r.querySelector('h4').textContent),primary);
    ui.click('[data-action="compare-return-overview"]');assert.equal(ui.win.document.activeElement,jump);
    ui.click('[data-action="compare-clear"]');assert.equal(ui.$('[data-action="compare-jump-pairings"]'),null);
    assert.ok(calls.length>=4);
  }finally{ui.close();}
});
test('comparison pairing jump exposes recorded names when food metadata is unavailable without pretending a dish is verified',async()=>{
  const ui=await mount('?drink=makers-mark&dish=roast-chicken',{fetch:async path=>{
    if(path.endsWith('food.json'))return new Response('offline',{status:503});
    return new Response(readFileSync(new URL(path,root),'utf8'));
  }});
  try{
    compare(ui,'Woodford Reserve Rye','woodford-reserve-rye');
    assert.equal(ui.$('#compareDishSelect').disabled,true);
    const jump=ui.$('[data-action="compare-jump-pairings"]');assert.ok(jump);assert.equal(jump.hidden,false);
    assert.match(jump.textContent,/Food pairing/i);
    jump.click();
    assert.equal(ui.win.document.activeElement,ui.$('#comparePairingRow h4'));
    assert.match(ui.$('#comparePairingRow').textContent,/Food pairing suggestions/);
    ui.click('[data-action="compare-return-overview"]');assert.equal(ui.win.document.activeElement,jump);
  }finally{ui.close();}
});

test('comparison does not offer a pairing jump when neither drink has a recorded suggestion and no dish is selected',async()=>{
  const ui=await mount('?drink=four-roses-private-selection');
  try{
    compare(ui,'The Macallan 12 Year','the-macallan-12-year');
    const jump=ui.$('[data-action="compare-jump-pairings"]');
    const back=ui.$('[data-action="compare-return-overview"]');
    assert.equal(jump.hidden,true);assert.equal(back.hidden,true);
    assert.equal(ui.$('#compareDishControl').hidden,true);
    jump.click();
    assert.notEqual(ui.win.document.activeElement,ui.$('#comparePairingRow h4'));
    assert.match(ui.$('#comparePairingRow').textContent,/Not documented/);
  }finally{ui.close();}
});

test('comparison dish scope limits only candidate search, paginates exact existing matches and restores on Back',async()=>{
  const ui=await mount('?drink=boneshaker&dish=ribeye');
  try{
    ui.$('#profileCompare').open=true;
    const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
    const eligible=new Set(entries.filter(e=>!e.duplicateOf&&e.id!=='boneshaker'&&e.pairings?.restaurant?.some(p=>p.dishId==='ribeye')).map(e=>e.id));
    assert.equal(eligible.size,31);
    const scope=ui.$('[data-action="compare-dish-scope"]'),search=ui.$('#compareSearch'),route=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
    assert.ok(scope);assert.equal(scope.hidden,false);assert.equal(scope.getAttribute('aria-pressed'),'false');
    assert.match(scope.textContent,/Cajun Ribeye.*31/);
    scope.click();
    assert.equal(scope.getAttribute('aria-pressed'),'true');
    assert.match(ui.$('#compareStatus').textContent,/31.*Cajun Ribeye|Cajun Ribeye.*31/);
    const shown=()=>[...ui.$('#compareResults').querySelectorAll('button[data-compare-id]')].map(b=>b.dataset.compareId);
    assert.ok(shown().every(id=>eligible.has(id)));
    const n=shown().length;assert.ok(n>=6&&n<31);
    ui.click('[data-action="compare-more"]');assert.ok(shown().length>n);assert.ok(shown().every(id=>eligible.has(id)));
    search.value='Verdita';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.equal(shown().length,0);assert.match(ui.$('#compareStatus').textContent,/No.*Cajun Ribeye/i);
    scope.click();assert.equal(scope.getAttribute('aria-pressed'),'false');
    assert.equal(search.value,'Verdita');assert.deepEqual(shown(),['verdita']);
    scope.click();assert.equal(shown().length,0);
    search.value='Compass Box Peat Monster';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.deepEqual(shown(),['compass-box-peat-monster']);
    ui.click('[data-compare-id="compass-box-peat-monster"]');
    assert.equal(ui.$('#compareDishSelect').value,'library');
    assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),storage);
    const pairRow=ui.$('#comparePairingRow').textContent;
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Compass Box Peat Monster');
    ui.click('[data-action="previous-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Boneshaker Old Vine Zinfandel');
    assert.equal(ui.$('[data-action="compare-dish-scope"]').getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('#compareSearch').value,'Compass Box Peat Monster');
    assert.equal(ui.$('#comparePairingRow').textContent,pairRow);
  }finally{ui.close();}
});
test('comparison dish scope stays absent for unavailable food and appears after retry without replacing an existing comparison',async()=>{
  let calls=0;
  const ui=await mount('?drink=boneshaker&dish=ribeye',{fetch:async path=>{
    if(path.endsWith('food.json')&&++calls===1)return new Response('offline',{status:503});
    return new Response(readFileSync(new URL(path,root),'utf8'));
  }});
  try{
    ui.$('#profileCompare').open=true;
    const scope=ui.$('[data-action="compare-dish-scope"]');assert.ok(scope);assert.equal(scope.hidden,true);
    const input=ui.$('#compareSearch');input.value='Compass Box Peat Monster';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="compass-box-peat-monster"]');
    const output=ui.$('#compareOutput'),before=output.dataset.compareId;
    input.focus();ui.click('[data-action="retry-food"]');
    // The retry control may live in the workspace; the existing programmatic click is deterministic.
    await until(()=>scope.hidden===false);
    assert.equal(ui.$('#compareOutput'),output);assert.equal(output.dataset.compareId,before);
    assert.equal(input.value,'Compass Box Peat Monster');assert.equal(scope.getAttribute('aria-pressed'),'false');
    scope.click();assert.equal(scope.getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('#compareOutput'),output);assert.equal(ui.$('#comparePairingRow h4').textContent,'Selected dish · Cajun Ribeye');
  }finally{ui.close();}
});

test('comparison dish scope does not commit a partial composed query or act on stale results',async()=>{
  const ui=await mount('?drink=boneshaker&dish=ribeye');
  try{
    ui.$('#profileCompare').open=true;
    const scope=ui.$('[data-action="compare-dish-scope"]'),input=ui.$('#compareSearch');
    input.value='Compass Box';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    const prior=ui.$('#compareResults').textContent;
    input.dispatchEvent(new ui.win.CompositionEvent('compositionstart',{bubbles:true}));
    input.value='Ver';input.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true,isComposing:true}));
    scope.click();
    assert.equal(scope.getAttribute('aria-pressed'),'false');
    assert.equal(ui.$('#compareResults').textContent,prior);
    input.value='Verdita';input.dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true}));
    assert.ok(ui.$('[data-compare-id="verdita"]'));
    scope.click();assert.equal(scope.getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('[data-compare-id="verdita"]'),null);
  }finally{ui.close();}
});

test('candidate scope follows an explicit comparison-only dish while preserving the library and second drink',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
    const countFor=dish=>entries.filter(e=>!e.duplicateOf&&e.id!=='makers-mark'&&e.pairings?.restaurant?.some(p=>p.dishId===dish)).length;
    ui.$('#profileCompare').open=true;
    const scope=ui.$('[data-action="compare-dish-scope"]'),input=ui.$('#compareSearch');
    assert.equal(scope.hidden,true);
    input.value='Woodford Reserve Rye';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.click('[data-compare-id="woodford-reserve-rye"]');
    const output=ui.$('#compareOutput'),select=ui.$('#compareDishSelect'),route=ui.win.location.href,stored=JSON.stringify(ui.win.localStorage);
    select.value='cornbread';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(scope.hidden,false);assert.match(scope.textContent,new RegExp('Famous Cornbread.*'+countFor('cornbread')));
    scope.click();
    assert.equal(scope.getAttribute('aria-pressed'),'true');
    assert.deepEqual([...ui.$('#compareResults').children].map(b=>b.dataset.compareId),['woodford-reserve-rye']);
    select.focus();select.value='waffles';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(scope.getAttribute('aria-pressed'),'true');
    assert.match(scope.textContent,new RegExp('Chicken and Waffles.*'+countFor('waffles')));
    assert.equal(ui.$('#compareResults').children.length,0);
    assert.equal(ui.win.document.activeElement,select);assert.equal(ui.$('#compareOutput'),output);
    assert.equal(output.dataset.compareId,'woodford-reserve-rye');
    assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),stored);
    assert.match(ui.$('#comparePairingRow h4').textContent,/Chicken and Waffles/);
    // A different candidate route is not required to preserve the comparison-only selection.
    ui.click('[data-action="compare-open-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Woodford Reserve Rye');
    ui.click('[data-action="previous-profile"]');await until(()=>ui.$('#profileTitle').textContent==="Maker's Mark");
    assert.equal(ui.$('#compareDishSelect').value,'waffles');
    assert.equal(ui.$('[data-action="compare-dish-scope"]').getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('#compareResults').children.length,0);
    ui.click('[data-action="compare-clear"]');
    assert.equal(ui.$('[data-action="compare-dish-scope"]').hidden,true);
    assert.equal(ui.$('[data-action="compare-dish-scope"]').getAttribute('aria-pressed'),'false');
    assert.ok(ui.$('[data-compare-id="woodford-reserve-rye"]'));
  }finally{ui.close();}
});
