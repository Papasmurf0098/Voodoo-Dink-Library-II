import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { root, pause, until, mount } from './app-fixture.mjs';
import { normalizeCatalog } from '../js/catalog.js';
import { getTermStudyCards } from '../js/build-sheets.js';

test('remote display preferences preserve active route sort and open profile history',async()=>{
  const key='nightcap:v2:preferences';
  const ui=await mount('?q=old+fashioned&sort=name',{storage:{[key]:{sort:'abv-desc',density:'comfortable',shortcuts:true}}});
  try{
    const order=()=>[...ui.win.document.querySelectorAll('.catalog-card')].map(card=>card.dataset.cardId);
    const before=order();
    assert.equal(before[0],'breakfast-old-fashioned');
    ui.click('.card-open');await pause();
    const scroll=ui.$('.profile-scroll');
    scroll.scrollTop=472;
    scroll.dispatchEvent(new ui.win.Event('scroll'));
    const url=ui.win.location.href;
    ui.win.localStorage.setItem(key,JSON.stringify({sort:'relevance',density:'compact',shortcuts:false}));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.win.location.href,url);
    assert.equal(ui.$('#sortSelect').value,'name');
    assert.equal(ui.win.document.body.dataset.density,'compact');
    assert.equal(ui.$('#shortcutToggle').checked,false);
    assert.equal(ui.$('.profile-scroll'),scroll);
    assert.equal(scroll.scrollTop,472);
    assert.deepEqual(order(),before);
    ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#sortSelect').value,'name');
    assert.deepEqual(order(),before);
  }finally{ui.close();}
});

test('only an explicit sort change changes the stored default; other preference edits merge newest fields',async()=>{
  const key='nightcap:v2:preferences';
  const ui=await mount('?q=old+fashioned&sort=name',{storage:{[key]:{sort:'abv-desc',density:'comfortable',shortcuts:true}}});
  try{
    // No storage event delivered yet: local edit must read newest saved fields.
    ui.win.localStorage.setItem(key,JSON.stringify({sort:'abv-asc',density:'comfortable',shortcuts:false}));
    ui.click('[data-density="compact"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),{sort:'abv-asc',density:'compact',shortcuts:false});
    assert.equal(ui.$('#sortSelect').value,'name');
    assert.equal(ui.$('#shortcutToggle').checked,false);
    const select=ui.$('#sortSelect');select.value='relevance';
    select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),{sort:'relevance',density:'compact',shortcuts:false});
    assert.equal(ui.$('.card-open').dataset.drinkId,'house-old-fashioned');
  }finally{ui.close();}
});

test('failed preference writes stay session-only and merge on the next explicit edit',async()=>{
  const key='nightcap:v2:preferences';
  const ui=await mount('?sort=name',{storage:{[key]:{sort:'abv-desc',density:'comfortable',shortcuts:true}}});
  try{
    const prototype=ui.win.Storage.prototype,write=prototype.setItem;
    prototype.setItem=function(k,v){if(k===key)throw new Error('disabled');return write.call(this,k,v);};
    ui.click('[data-density="compact"]');
    assert.equal(ui.win.document.body.dataset.density,'compact');
    assert.equal(ui.$('#storageStatus').hidden,false);
    assert.match(ui.$('#storageMessage').textContent,/preference/i);
    assert.equal(JSON.parse(ui.win.localStorage.getItem(key)).density,'comfortable');
    prototype.setItem=write;
    ui.win.localStorage.setItem(key,JSON.stringify({sort:'abv-asc',density:'comfortable',shortcuts:true}));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.win.document.body.dataset.density,'compact');
    assert.equal(ui.$('#sortSelect').value,'name');
    ui.$('#shortcutToggle').click();
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),{sort:'abv-asc',density:'compact',shortcuts:false});
    assert.equal(ui.$('#storageStatus').hidden,true);
  }finally{ui.close();}
});

test('closing the originating profile after dish exploration focuses its own collection card, not the later drink',async()=>{
  const ui=await mount('?dish=redfish');
  try{
    const first=ui.$('.card-open'), id=first.dataset.drinkId;
    first.click();await pause();
    ui.click('[data-action="pair-dish"][data-dish="redfish"]');
    const second=[...ui.win.document.querySelectorAll('.card-open')].find(node=>node.dataset.drinkId!==id);
    second.click();await pause();
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true' && ui.win.document.activeElement===second);
    ui.click('[data-action="return-pairing-profile"]');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    await pause(50);
    assert.equal(ui.win.document.activeElement.dataset.drinkId,id);
    assert.equal(ui.win.document.activeElement,ui.$('.card-open'));
  }finally{ui.close();}
});

test('returning to a recreated dish example restores its original disclosure and exact control',async()=>{
  const ui=await mount('?dish=roast-chicken');
  try{
    ui.click('#dishExamples summary');
    const example=ui.$('.dish-example-open'),id=example.dataset.drinkId;
    example.click();await pause();
    const alternative=[...ui.win.document.querySelectorAll('.pairing-explore')].find(node=>node.dataset.dish!=='roast-chicken');
    assert.ok(alternative,'fixture should offer a different dish');
    alternative.click();
    assert.notEqual(ui.$('#dishSelect').value,'roast-chicken');
    ui.click('[data-action="return-pairing-profile"]');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    await pause(50);
    assert.equal(ui.$('#dishExamples').open,true);
    assert.equal(ui.win.document.activeElement.dataset.drinkId,id);
    assert.ok(ui.win.document.activeElement.matches('.dish-example-open'));
  }finally{ui.close();}
});

test('initial slow optional food request does not block catalog lookup and late completion preserves open profile',async()=>{
  let finishFood,calls=0,ui;
  const delayed=new Promise(resolve=>{finishFood=resolve;});
  try{
    ui=await mount('?q=verdita',{fetch:async path=>{
      if(path.endsWith('food.json')){calls++;return delayed;}
      return new Response(readFileSync(new URL(path,root),'utf8'));
    }});
    assert.equal(calls,1);
    assert.equal(ui.$('#dishSelect').disabled,true);
    assert.match(ui.$('#foodStatus').textContent,/loading/i);
    assert.equal(ui.$('[data-action="retry-food"]').disabled,true);
    ui.click('.card-open');
    await pause();
    const scroll=ui.$('.profile-scroll');scroll.scrollTop=385;
    const bookmark=ui.$('.profile-toolbar [data-favorite-id]');bookmark.focus();
    finishFood(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
    await until(()=>!ui.$('#dishSelect').disabled);
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'false');
    assert.equal(ui.$('.profile-scroll'),scroll);
    assert.equal(scroll.scrollTop,385);
    assert.equal(ui.win.document.activeElement,bookmark);
    assert.equal(ui.$('#foodStatus').hidden,true);
    assert.equal(calls,1);
  }finally{finishFood(new Response('',{status:503}));ui?.close();}
});

test('pending initial dish is applied only if still selected and menu failure offers retry',async()=>{
  let finishFood,calls=0,ui;
  const delayed=new Promise(resolve=>{finishFood=resolve;});
  try{
    ui=await mount('?dish=redfish',{fetch:async path=>{
      if(path.endsWith('food.json')&&++calls===1)return delayed;
      return new Response(readFileSync(new URL(path,root),'utf8'));
    }});
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'redfish');
    assert.equal(ui.$('#dishSelect').disabled,true);
    ui.click('[data-action="remove-filter"][data-filter="dish"]');
    assert.equal(new URL(ui.win.location.href).searchParams.has('dish'),false);
    finishFood(new Response('',{status:503}));
    await until(()=>!ui.$('[data-action="retry-food"]').disabled);
    assert.match(ui.$('#foodStatus').textContent,/unavailable/i);
    ui.click('[data-action="retry-food"]');
    await until(()=>!ui.$('#dishSelect').disabled);
    assert.equal(ui.$('#dishSelect').value,'');
    assert.equal(new URL(ui.win.location.href).searchParams.has('dish'),false);
    assert.equal(calls,2);
  }finally{finishFood(new Response('',{status:503}));ui?.close();}
});

test('pending deep-linked dish resolves to exact filtered pairings without a second request',async()=>{
  let finishFood,ui,calls=0;
  const delayed=new Promise(resolve=>{finishFood=resolve;});
  try{
    ui=await mount('?dish=redfish',{fetch:async path=>{
      if(path.endsWith('food.json')){calls++;return delayed;}
      return new Response(readFileSync(new URL(path,root),'utf8'));
    }});
    assert.ok(ui.$('[data-action="remove-filter"][data-filter="dish"]'));
    finishFood(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
    await until(()=>ui.$('#dishSelect').value==='redfish');
    assert.equal(calls,1);
    assert.match(ui.$('#selectedDish').textContent,/braised green beans/i);
    const cards=[...ui.win.document.querySelectorAll('.catalog-card')];
    assert.ok(cards.length);
    assert.ok(cards.every(card=>card.querySelector('.catalog-card__pairing--selected')));
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'redfish');
  }finally{finishFood(new Response('',{status:503}));ui?.close();}
});

test('service brief retains the exact conditional pairing reasons of narrower verified wine references',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  for(const id of ['thomas-schmitt','chalk-hill','barone-fini']){
    const entry=catalog.find(item=>item.id===id);
    const pair=entry.pairings.restaurant[0];
    const ui=await mount('?drink='+id+'&dish='+pair.dishId);
    try{
      const brief=ui.$('.service-pairings');
      assert.equal(brief.querySelector('p').textContent,pair.reason);
      assert.match(brief.textContent,/Confirm reference bottle or recipe/);
      assert.doesNotMatch(brief.textContent,/No reviewed suggestion/);
      assert.match(ui.$('.service-scope').textContent,new RegExp(entry.research.profileLevel));
      assert.equal(ui.$('.pairing-group--selected p').textContent,pair.reason);
    }finally{ui.close();}
  }
});

test('lower-confidence existing suggestions are acknowledged without promoting their rationale to a confirmed match',async()=>{
  for(const id of ['red-bull','sugar-free-red-bull']){
    const ui=await mount('?drink='+id+'&dish=gator');
    try{
      const brief=ui.$('.service-pairings');
      assert.match(brief.textContent,/Recorded suggestion.*confirm/is);
      assert.doesNotMatch(brief.textContent,/No reviewed suggestion|sweet-tart carbonation contrasts/i);
      assert.match(ui.$('.pairing-group--selected').textContent,/Sweet-tart carbonation contrasts.*Confirm the bottle or recipe/is);
    }finally{ui.close();}
  }
  const absent=await mount('?drink=red-bull&dish=redfish');
  try{assert.match(absent.$('.service-pairings').textContent,/No reviewed suggestion for/);}
  finally{absent.close();}
});

test('a conditional reference retains recorded dish names when no dish is selected',async()=>{
  const ui=await mount('?drink=chalk-hill');
  try{
    assert.match(ui.$('.service-pairings').textContent,/Conditional suggestions/i);
    assert.match(ui.$('.service-pairings').textContent,/Brick Oven Roasted Chicken/i);
    assert.match(ui.$('.service-pairings').textContent,/Confirm reference bottle or recipe/);
  }finally{ui.close();}
});

test('full tasting profile clearly labels unresolved identity text without deleting original notes',async()=>{
  const ui=await mount('?drink=the-macallan-12-year');
  try{
    const tasting=ui.$('#profileTasting');
    assert.match(tasting.querySelector('.tasting-evidence-scope').textContent,/Recorded context only.*specific tasting not established/is);
    assert.match(tasting.textContent,/Unspecified Macallan 12-year cask range/);
    assert.match(tasting.textContent,/Recorded palate context.*Oak, dried fruit and spice.*cask range must be checked/is);
    assert.match(tasting.textContent,/Recorded aroma context.*Bottle expression unconfirmed/is);
  }finally{ui.close();}
});

test('comparison puts exact conditional scope and unresolved context beside the original tasting cells',async()=>{
  const ui=await mount('?drink=the-macallan-12-year');
  try{
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');
    field.value='Chalk Hill';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="chalk-hill"]');
    const scopes=[...ui.win.document.querySelectorAll('.compare-name-row .tasting-evidence-scope')];
    assert.equal(scopes.length,2);
    assert.match(scopes[0].textContent,/Recorded context only.*not established/is);
    assert.match(scopes[1].textContent,/Conditional reference.*2024 Sonoma Coast/i);
    const palate=[...ui.win.document.querySelectorAll('.compare-row')].find(row=>row.querySelector('h4').textContent==='Palate');
    const cells=palate.querySelectorAll('p');
    assert.match(cells[0].textContent,/Recorded context only: Oak, dried fruit and spice · cask range must be checked/i);
    assert.match(cells[1].textContent,/Fuji apple · lemon curd/);
    assert.equal(ui.$('#compareOutput').querySelectorAll('.compare-row').length,7);
  }finally{ui.close();}
});

test('full tasting preserves narrower wine reference and distinguishes recipe and style expectations',async()=>{
  for(const [id,scope,notes] of [
    ['chalk-hill',/Conditional reference.*2024 Sonoma Coast/i,/Fuji apple.*lemon curd/is],
    ['verdita',/Ingredient-based expectation/i,/Palate/i],
    ['red-bull',/Style expectation/i,/sweet-tart energy-drink character/i],
  ]){
    const ui=await mount('?drink='+id);
    try{
      const tasting=ui.$('#profileTasting');
      assert.match(tasting.querySelector('.tasting-evidence-scope').textContent,scope);
      assert.match(tasting.textContent,notes);
    }finally{ui.close();}
  }
});

test('cocktail comparison shows exact recorded ingredient versions and keeps seven other rows',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  const ui=await mount('?drink=the-big-lebowski');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Breakfast Old Fashioned';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="breakfast-old-fashioned"]');
    const row=ui.$('#compareIngredientRow');
    assert.match(row.textContent,/incomplete.*different versions.*not allergen verification/is);
    const columns=row.querySelectorAll('.compare-columns > div');
    assert.equal(columns.length,2);
    for(const [i,id] of ['the-big-lebowski','breakfast-old-fashioned'].entries()){
      assert.deepEqual([...columns[i].querySelectorAll('li')].map(li=>li.textContent),catalog.find(e=>e.id===id).ingredients);
    }
    assert.match(columns[0].textContent,/coconut cream \(menu\) OR whipped cream \(training sheet\)/i);
    assert.match(columns[1].textContent,/maple syrup \(menu\) OR brown sugar cube \(training\)/i);
    assert.equal(ui.$('#compareOutput').querySelectorAll('.compare-row').length,8);
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>ui.$('#profileTitle').textContent.includes('Breakfast'));
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#compareIngredientRow'));
    assert.match(ui.$('#compareIngredientRow').textContent,/coconut cream \(menu\) OR whipped cream \(training sheet\)/i);
  }finally{ui.close();}
});

test('ingredient comparison distinguishes an absent list from an explicit menu warning',async()=>{
  const ui=await mount('?drink=blanche-devereaux-vol-3');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Casamigos Blanco';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="casamigos-blanco"]');
    const columns=ui.$('#compareIngredientRow').querySelectorAll('.compare-columns > div');
    assert.match(columns[0].textContent,/Menu warning.*Nut Allergy.*amaretto and orgeat/is);
    assert.match(columns[0].textContent,/confirm.*venue/i);
    assert.match(columns[1].textContent,/No ingredient list recorded/i);
    assert.doesNotMatch(columns[1].textContent,/allergen-free|no allergens/i);
  }finally{ui.close();}
});

test('distinct Rockefeller lookup with a synthetic no-review roster offers a real clear-dish action',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
  for(const entry of catalog.entries)entry.pairings.restaurant=entry.pairings.restaurant.filter(pair=>pair.dishId!=='oysters-rockefeller');
  const ui=await mount('?family=Wine',{fetch:async path=>path.includes('drinks')?new Response(JSON.stringify(catalog)):new Response(readFileSync(new URL(path,root),'utf8'))});
  try{
    ui.click('#dishLookup summary');
    const field=ui.$('#dishLookupInput');
    field.value='rockefeller';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
    const result=ui.$('[data-action="choose-dish"][data-dish="oysters-rockefeller"]');
    assert.match(result.textContent,/Oysters Rockefeller.*garlic bread.*topping not specified.*Lunch \/ Dinner.*0 reviewed drink suggestions/is);
    result.click();
    assert.equal(ui.$('#dishSelect').value,'oysters-rockefeller');
    assert.match(ui.$('.empty-state').textContent,/No reviewed pairings for Oysters Rockefeller/i);
    assert.equal(ui.$('[data-action="study-start-pairing"]').disabled,true);
    assert.equal(ui.$('.empty-state [data-action="browse-dish-all"]'),null);
    ui.click('.empty-state [data-action="remove-filter"][data-filter="dish"]');
    assert.equal(ui.$('#dishSelect').value,'');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
    assert.ok(ui.$('.card-open'));
    field.value='oyster';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    const ids=[...ui.win.document.querySelectorAll('#dishLookupResults [data-dish]')].map(node=>node.dataset.dish);
    for(const id of ['oysters-rockefeller','raw-oysters','wood-oysters','frenchmen-fried-oysters'])assert.ok(ids.includes(id),id);
  }finally{ui.close();}
});

test('Rockefeller shows only two newly sourced choices and exact conditional evidence in pairing practice',async()=>{
  const ui=await mount('?dish=oysters-rockefeller');
  try{
    assert.equal(ui.$('#resultCount').textContent,'2 profiles');
    const ids=[...ui.win.document.querySelectorAll('.card-open')].map(node=>node.dataset.drinkId).sort();
    assert.deepEqual(ids,['laurent-perrier-brut-champagne','santa-margherita']);
    const card=ui.$('[data-card-id="laurent-perrier-brut-champagne"]');
    assert.match(card.querySelector('.catalog-card__pairing--selected').textContent,/Oysters Rockefeller.*Reference-dependent.*topping/is);
    ui.click('[data-drink-id="laurent-perrier-brut-champagne"]');
    const pairing=ui.$('.pairing-group--selected');
    assert.match(pairing.textContent,/2026-12-24.*topping not specified/is);
    assert.ok(pairing.querySelector('a[href="https://www.laurent-perrier.com/en/champagnes/la-cuvee/"]'));
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.match(ui.$('[data-action="study-start-pairing"]').textContent,/\(2\)/);
    ui.click('[data-action="study-start-pairing"]');ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/topping/i);
  }finally{ui.close();}
});

test('dish lookup shows the exact recorded alias and avoids an embedded-word false ingredient match',async()=>{
  const ui=await mount('?family=Wine');
  try{
    ui.click('#dishLookup summary');
    await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
    const field=ui.$('#dishLookupInput');
    const search=query=>{
      field.value=query;
      field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    };
    search('ham');
    assert.match(ui.$('#dishLookupCount').textContent,/0 dishes/);
    assert.equal(ui.$('#dishLookupResults').children.length,0);
    search('Frenchman Fried Oysters');
    assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
    const result=ui.$('[data-action="choose-dish"][data-dish="frenchmen-fried-oysters"]');
    assert.match(result.textContent,/Frenchmen Fried Oysters/);
    assert.match(result.textContent,/Recorded alias: Frenchman Fried Oysters/);
    ui.click('[data-action="choose-dish"][data-dish="frenchmen-fried-oysters"]');
    assert.equal(ui.$('#dishSelect').value,'frenchmen-fried-oysters');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'frenchmen-fried-oysters');
  }finally{ui.close();}
});

test('comparison aligns the exact original training versions, sources and warnings without merging recipes',async()=>{
  const {COCKTAIL_BUILD_SHEETS:sheets}=await import('../js/build-sheets.js');
  const ids=['blanche-devereaux-vol-3','blanche-devereaux-vol-2'];
  const ui=await mount('?drink='+ids[0]);
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Blanche Devereaux Vol 2';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="'+ids[1]+'"]');
    const detail=ui.$('#compareTraining');
    assert.ok(detail);
    assert.equal(detail.open,false);
    ui.click('#compareTraining > summary');
    assert.equal(detail.open,true);
    assert.match(detail.textContent,/not confirmed current house recipes/i);
    assert.match(detail.textContent,/ingredient measures and batch pours are separate/i);
    const headers=detail.querySelectorAll('.compare-build-sources > div');
    assert.equal(headers.length,2);
    for(const [i,id] of ids.entries()){
      assert.match(headers[i].textContent,new RegExp('Original training page '+sheets[id].page));
      assert.equal(headers[i].querySelector('.training-source-link').getAttribute('href'),sheets[id].href);
      for(const key of ['ingredients','build','ice','presentation']){
        const cells=detail.querySelectorAll('[data-build-field="'+key+'"] .compare-columns > div');
        assert.deepEqual([...cells[i].querySelectorAll('li')].map(li=>li.textContent),sheets[id].text[key]);
      }
    }
    assert.match(headers[0].textContent,/Nut Allergy/);
    assert.ok(headers[0].querySelector('a[href="https://voodoobayou.com/menu/"]'));
    assert.match(headers[0].textContent,/confirm.*venue/i);
    assert.match(headers[1].textContent,/Historical reference/);
    assert.match(headers[1].textContent,/not Vol\. 3/i);
    assert.equal(ui.$('#compareOutput').querySelectorAll('.compare-row').length,8);
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>ui.$('#profileTitle').textContent.includes('Vol. 2'));
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#compareTraining'));
    assert.equal(ui.$('#compareTraining').open,true);
    await until(()=>ui.win.document.activeElement===ui.$('[data-action="compare-open-profile"]'));
  }finally{ui.close();}
});

test('training comparison is optional and absent when either original is unavailable',async()=>{
  const ui=await mount('?drink=the-big-lebowski');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');
    const choose=(query,id)=>{
      field.value=query;field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
      ui.click('[data-compare-id="'+id+'"]');
    };
    choose('Breakfast Old Fashioned','breakfast-old-fashioned');
    ui.click('#compareTraining > summary');
    const detail=ui.$('#compareTraining');
    assert.equal(detail.open,true);
    assert.match(detail.textContent,/whipped cream/i);
    assert.match(detail.textContent,/brown sugar cube/i);
    const dish=ui.$('#compareDishSelect');dish.value='all';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#compareTraining'),detail);
    assert.equal(detail.open,true);
    choose('Casamigos Blanco','casamigos-blanco');
    assert.equal(ui.$('#compareTraining'),null);
    choose('Breakfast Old Fashioned','breakfast-old-fashioned');
    assert.equal(ui.$('#compareTraining').open,false);
    ui.click('[data-action="compare-clear"]');
    assert.equal(ui.$('#compareTraining'),null);
  }finally{ui.close();}
});

test('legacy food links name the old and replacement dishes throughout collection and profile navigation',async()=>{
  const ui=await mount('?dish=mac&family=Wine');
  try{
    assert.equal(ui.$('#dishSelect').value,'corn-ribs');
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'mac');
    const notice=ui.$('#selectedDish .legacy-dish-note');
    assert.match(notice.textContent,/Stuffed Mac & Cheese.*not found.*Corn Ribs.*separate dish/is);
    ui.click('[data-action="browse-dish-all"]');
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'mac');
    assert.match(ui.$('#selectedDish .legacy-dish-note').textContent,/Stuffed Mac & Cheese/);
    ui.click('[data-drink-id="funky-buddha-hop-gun"]');
    assert.match(ui.$('.service-pairings .legacy-dish-note').textContent,/Stuffed Mac & Cheese.*Corn Ribs/is);
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'mac');
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Gris Gris Rita';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="gris-gris-rita"]');
    assert.match(ui.$('#compareDishHint').textContent,/Stuffed Mac & Cheese.*Corn Ribs/is);
    const compareDish=ui.$('#compareDishSelect');compareDish.value='all';compareDish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.doesNotMatch(ui.$('#compareDishHint').textContent,/Stuffed Mac & Cheese/);
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'mac');
    ui.click('[data-action="close-profile"]');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.match(ui.$('#selectedDish .legacy-dish-note').textContent,/Stuffed Mac & Cheese/);
    const select=ui.$('#dishSelect');select.value='corn-ribs';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#selectedDish .legacy-dish-note'),null);
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'corn-ribs');
    ui.click('[data-action="remove-filter"][data-filter="dish"]');
    assert.equal(new URL(ui.win.location.href).searchParams.has('dish'),false);
  }finally{ui.close();}
});

test('a delayed historical menu link resolves once and its separate recipe notice reaches the open profile',async()=>{
  let release,ui,calls=0;
  const delayed=new Promise(resolve=>release=resolve);
  try{
    ui=await mount('?drink=laurent-perrier-brut-champagne&dish=fried-oysters',{fetch:async path=>{
      if(path.endsWith('food.json')){calls++;return delayed;}
      return new Response(readFileSync(new URL(path,root),'utf8'));
    }});
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'fried-oysters');
    release(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
    await until(()=>ui.$('#dishSelect').value==='frenchmen-fried-oysters');
    assert.equal(calls,1);
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'fried-oysters');
    assert.match(ui.$('.service-pairings .legacy-dish-note').textContent,/Fried Oysters.*not found.*Frenchmen Fried Oysters.*separate dish/is);
  }finally{release(new Response('',{status:503}));ui?.close();}
});

test('generic house cocktail related choices show specific ingredient-reference evidence and only one named close button',async()=>{
  const ui=await mount('?drink=the-big-lebowski');
  try{
    const panel=ui.$('#profilePanel');
    const related=panel.querySelectorAll('.related-card');
    const ids=[...related].map(b=>b.dataset.drinkId);
    assert.ok(ids.includes('turbo-lover-espresso-martini'));
    assert.ok(ids.includes('hooo-lawd'));
    assert.doesNotMatch([...related].map(b=>b.textContent).join(' '),/Same recorded subtype/);
    assert.ok(!ids.includes('aperol-spritz'));
    assert.match(panel.querySelector('.related-reason').textContent,/Shared ingredient-reference terms/);
    const scrim=ui.$('.profile-scrim');
    assert.equal(scrim.getAttribute('aria-hidden'),'true');
    assert.equal(scrim.matches('button,[role="button"],[tabindex]'),false);
    assert.equal(ui.win.document.querySelectorAll('[aria-label="Close profile"]').length,1);
    assert.match(ui.$('.library-footer').textContent,/item-level check dates/i);
    assert.doesNotMatch(ui.$('.library-footer').textContent,/September 7, 2026/);
    ui.click('.profile-scrim');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  }finally{ui.close();}
});

test('specific espresso cocktail comparison defaults use shared ingredient references rather than generic spice',async()=>{
  const ui=await mount('?drink=turbo-lover-espresso-martini');
  try{
    const panel=ui.$('#profilePanel');
    assert.equal(panel.querySelector('.related-card').dataset.drinkId,'the-big-lebowski');
    assert.match(panel.querySelector('.related-reason').textContent,/espresso, borghetti/i);
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const first=ui.$('#compareResults').firstElementChild;
    assert.equal(first.dataset.compareId,'the-big-lebowski');
    assert.match(first.textContent,/Shared ingredient-reference terms: espresso, borghetti/i);
    assert.equal(ui.$('#compareResults [data-compare-id="shakeys-cajun-bloody-mary"]'),null);
    const field=ui.$('#compareSearch');
    field.value='Shakey Cajun Bloody Mary';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.ok(ui.$('#compareResults [data-compare-id="shakeys-cajun-bloody-mary"]'),'explicit compare may still select any drink');
  }finally{ui.close();}
});

test('interrupted training practice resumes its exact revealed card and deferred queue',async()=>{
  const ui=await mount('');
  try{
    const start=ui.$('[data-action="study-start-build"]');
    const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.href;
    ui.click('[data-action="study-start-build"]');
    const deferred=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-mark"]');
    const name=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-reveal"]');
    const answer=ui.$('#studyAnswer').textContent;
    ui.click('[data-action="study-exit"]');
    assert.match(start.textContent,/Resume.*2 of 10/);
    assert.equal(ui.win.document.activeElement,start);
    assert.equal(ui.$('#studyPanel').hidden,true);
    start.click();
    assert.equal(ui.$('#studyQuestion').textContent,name);
    assert.equal(ui.$('#studyAnswer').textContent,answer);
    assert.match(ui.$('#studyProgress').textContent,/2 of 10/);
    ui.click('[data-action="study-next"]');
    for(let i=2;i<10;i++){ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');}
    assert.match(ui.$('[data-action="study-repeat"]').textContent,/Review 1 card again/);
    ui.click('[data-action="study-exit"]');
    assert.match(start.textContent,/Resume/);start.click();
    assert.equal(ui.$('#studyQuestion').textContent,'Round complete');
    assert.match(ui.$('[data-action="study-continue"]').textContent,/Next 10 new cards/);
    ui.click('[data-action="study-repeat"]');
    assert.equal(ui.$('#studyQuestion').textContent,deferred);
    assert.equal(ui.$('#studyAnswer'),null);
    assert.equal(ui.win.location.href,route);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
  }finally{ui.close();}
});

test('practice detours retain matching selections and another mode does not discard them',async()=>{
  const ui=await mount('?family=Cocktail');
  try{
    const build=ui.$('[data-action="study-start-build"]'),tasting=ui.$('[data-action="study-start"]');
    build.click();ui.click('[data-action="study-next"]');
    const card=ui.$('#studyQuestion').textContent;
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(build.hidden,true);
    tasting.click();ui.click('[data-action="study-next"]');
    const wine=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-exit"]');
    assert.match(tasting.textContent,/Resume.*2 of 10/);
    ui.click('.family-tab[data-family="Cocktail"]');
    assert.match(build.textContent,/Resume.*2 of 10/);
    assert.doesNotMatch(tasting.textContent,/Resume/);
    build.click();
    assert.equal(ui.$('#studyQuestion').textContent,card);
    ui.click('[data-action="study-end"]');
    assert.match(build.textContent,/^Study builds \(25\)$/);
    ui.click('.family-tab[data-family="Wine"]');tasting.click();
    assert.equal(ui.$('#studyQuestion').textContent,wine);
    assert.match(ui.$('#studyProgress').textContent,/2 of 10/);
  }finally{ui.close();}
});

test('pairing resume never reuses an answer for a different dish and completed practice starts fresh',async()=>{
  const ui=await mount('?dish=roast-chicken');
  try{
    const start=ui.$('[data-action="study-start-pairing"]'),dish=ui.$('#dishSelect');
    start.click();ui.click('[data-action="study-next"]');
    const card=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-reveal"]');
    const answer=ui.$('#studyAnswer').textContent;
    ui.click('[data-action="study-exit"]');
    dish.value='jambalaya';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.doesNotMatch(start.textContent,/Resume/);
    dish.value='roast-chicken';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(start.textContent,/Resume.*2 of 10/);
    start.click();assert.equal(ui.$('#studyQuestion').textContent,card);
    assert.equal(ui.$('#studyAnswer').textContent,answer);
    ui.click('[data-action="study-end"]');
    dish.value='jambalaya';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    start.click();
    for(let i=0;i<3;i++){ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');}
    assert.equal(ui.$('#studyQuestion').textContent,'Round complete');
    ui.click('[data-action="study-exit"]');assert.doesNotMatch(start.textContent,/Resume/);
  }finally{ui.close();}
});

test('style practice pause preserves exact question, revealed source, and guide focus in matching category',async()=>{
  const ui=await mount('?family=Whiskey');
  try{
    const guide=ui.$('#styleGuide'),start=ui.$('[data-action="study-start-style"]');
    guide.open=true;start.click();ui.click('[data-action="study-next"]');
    const question=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-reveal"]');
    const answer=ui.$('#studyAnswer').textContent;
    ui.$('#studyAnswer').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.equal(guide.open,true);assert.equal(guide.hidden,false);
    assert.equal(ui.win.document.activeElement,start);
    assert.match(start.textContent,/Resume styles \(2 of 10\)/);
    start.click();assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.equal(ui.$('#studyAnswer').textContent,answer);
    assert.equal(ui.win.document.activeElement.id,'studyAnswer');
    ui.click('[data-action="study-end"]');
    assert.match(start.textContent,/^Practice styles/);
  }finally{ui.close();}
});

test('a stale Resume button cannot discard the paused round when a new eligible search is pending',async()=>{
  const ui=await mount('?family=Cocktail');
  try{
    const start=ui.$('[data-action="study-start-build"]'),input=ui.$('#searchInput');
    start.click();ui.click('[data-action="study-next"]');
    const original=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-exit"]');
    assert.match(start.textContent,/Resume/);
    input.value='big lebowski';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    start.click();
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.match(start.textContent,/^Study builds \(1\)$/);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    input.value='';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>/Resume/.test(start.textContent));
    start.click();assert.equal(ui.$('#studyQuestion').textContent,original);
    assert.match(ui.$('#studyProgress').textContent,/2 of 10/);
  }finally{ui.close();}
});

const STUDY_CHECKPOINT_KEY='voodoo:study-session:v1';
test('same-tab reload offers exact active practice recovery without saving answers or permanent history',async()=>{
  const original=await mount('?family=Cocktail');
  let checkpoint,card,answer,prior;
  try{
    original.click('[data-action="study-start-build"]');prior=original.$('#studyQuestion').textContent;
    original.click('[data-action="study-next"]');card=original.$('#studyQuestion').textContent;
    original.click('[data-action="study-reveal"]');answer=original.$('#studyAnswer').textContent;
    checkpoint=original.win.sessionStorage.getItem(STUDY_CHECKPOINT_KEY);
    assert.ok(checkpoint);assert.doesNotMatch(checkpoint,/Original training reference|oz |https:/);
  }finally{original.close();}
  const reopened=await mount('?family=Cocktail',{sessionStorage:{[STUDY_CHECKPOINT_KEY]:checkpoint}});
  try{
    const before=JSON.stringify(reopened.win.localStorage),start=reopened.$('[data-action="study-start-build"]');
    assert.equal(reopened.$('#studyPanel').hidden,true);
    assert.match(start.textContent,/Resume builds \(2 of 10\)/);
    start.click();assert.equal(reopened.$('#studyQuestion').textContent,card);
    assert.equal(reopened.$('#studyAnswer').textContent,answer);
    reopened.click('[data-action="study-next"]');
    for(let i=2;i<10;i++){reopened.click('[data-action="study-reveal"]');reopened.click('[data-action="study-next"]');}
    reopened.click('[data-action="study-repeat"]');
    assert.equal(reopened.$('#studyQuestion').textContent,prior);
    reopened.click('[data-action="study-end"]');
    assert.equal(reopened.win.sessionStorage.getItem(STUDY_CHECKPOINT_KEY),null);
    assert.equal(JSON.stringify(reopened.win.localStorage),before);
  }finally{reopened.close();}
});

test('same-tab checkpoint restores only the matching eligible source scope and ignores malformed records',async()=>{
  const original=await mount('?dish=roast-chicken');
  let saved,expected;
  try{
    original.click('[data-action="study-start-pairing"]');original.click('[data-action="study-next"]');
    expected=original.$('#studyQuestion').textContent;
    original.click('[data-action="study-exit"]');
    saved=original.win.sessionStorage.getItem(STUDY_CHECKPOINT_KEY);
    assert.ok(saved);
  }finally{original.close();}
  const reopened=await mount('?dish=jambalaya',{sessionStorage:{[STUDY_CHECKPOINT_KEY]:saved}});
  try{
    const start=reopened.$('[data-action="study-start-pairing"]'),dish=reopened.$('#dishSelect');
    assert.doesNotMatch(start.textContent,/Resume/);
    dish.value='roast-chicken';dish.dispatchEvent(new reopened.win.Event('change',{bubbles:true}));
    assert.match(start.textContent,/Resume pairings \(2 of 10\)/);
    start.click();assert.equal(reopened.$('#studyQuestion').textContent,expected);
  }finally{reopened.close();}
  const broken=JSON.parse(saved);
  broken.rounds.pairing.cards[0]='nonexistent-drink';
  const invalid=await mount('?dish=roast-chicken',{sessionStorage:{[STUDY_CHECKPOINT_KEY]:JSON.stringify(broken)}});
  try{
    assert.equal(invalid.$('.fatal-state'),null);
    const start=invalid.$('[data-action="study-start-pairing"]');
    assert.doesNotMatch(start.textContent,/Resume/);
    start.click();assert.match(invalid.$('#studyProgress').textContent,/1 of 10/);
  }finally{invalid.close();}
});

test('blocked tab storage leaves in-page pause usable and explains reload recovery limitation',async()=>{
  const ui=await mount('?family=Whiskey',{configureSessionStorage(win){
    Object.defineProperty(win,'sessionStorage',{get(){throw new Error('test denied');}});
  }});
  try{
    assert.equal(ui.$('.fatal-state'),null);
    ui.click('[data-action="study-start"]');ui.click('[data-action="study-next"]');
    const card=ui.$('#studyQuestion').textContent;
    assert.match(ui.$('#studyPanel').textContent,/Reload recovery unavailable/);
    ui.click('[data-action="study-exit"]');
    assert.match(ui.$('[data-action="study-start"]').textContent,/Resume/);
    ui.click('[data-action="study-start"]');
    assert.equal(ui.$('#studyQuestion').textContent,card);
    assert.match(ui.$('#studyProgress').textContent,/2 of 10/);
  }finally{ui.close();}
});

test('completed study clears temporary checkpoint but preserves other practice mode',async()=>{
  const ui=await mount('?q=verdita');
  try{
    ui.click('[data-action="study-start-build"]');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');
    ui.click('[data-action="study-start"]');ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');
    assert.equal(ui.$('#studyQuestion').textContent,'Round complete');
    ui.click('[data-action="study-exit"]');
    const snapshot=JSON.parse(ui.win.sessionStorage.getItem(STUDY_CHECKPOINT_KEY));
    assert.deepEqual(Object.keys(snapshot.rounds),['build']);
    ui.click('[data-action="study-start-build"]');assert.equal(ui.$('#studyQuestion').textContent,'Verdita');
    assert.ok(ui.$('#studyAnswer'));
    ui.click('[data-action="study-end"]');assert.equal(ui.win.sessionStorage.getItem(STUDY_CHECKPOINT_KEY),null);
  }finally{ui.close();}
});

test('failed checkpoint removal reports that ended practice may reappear after reload without changing Saved',async()=>{
  let deny=false;
  const ui=await mount('?q=verdita',{configureSessionStorage(win){
    const store=win.sessionStorage;
    Object.defineProperty(win,'sessionStorage',{get(){if(deny)throw new Error('quota');return store;}});
  }});
  try{
    const before=JSON.stringify(ui.win.localStorage);
    ui.click('[data-action="study-start-build"]');
    assert.ok(ui.win.sessionStorage.getItem(STUDY_CHECKPOINT_KEY));
    deny=true;ui.click('[data-action="study-end"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.match(ui.$('#studyRecoveryNotice').textContent,/could not clear.*reappear after reload/i);
    assert.equal(ui.$('#studyRecoveryNotice').hidden,false);
    assert.doesNotMatch(ui.$('[data-action="study-start-build"]').textContent,/Resume/);
    deny=false;ui.click('[data-action="study-start-build"]');ui.click('[data-action="study-end"]');
    assert.equal(ui.$('#studyRecoveryNotice').hidden,true);
    assert.equal(ui.win.sessionStorage.getItem(STUDY_CHECKPOINT_KEY),null);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
  }finally{ui.close();}
});

test('a pending deep-linked dish lands once at the collection without jumping again when food arrives',async()=>{
  let finish;
  const foodPromise=new Promise(resolve=>{finish=resolve});
  const scrolls=[];
  const ui=await mount('?dish=roast-chicken',{
    fetch:async path=>path.includes('food')?foodPromise:new Response(readFileSync(new URL(path,root),'utf8')),
    onScrollIntoView:id=>scrolls.push(id)
  });
  try{
    assert.equal(ui.win.document.activeElement.id,'stageTitle');
    assert.deepEqual(scrolls,['stageTitle']);
    ui.$('#searchInput').focus();
    finish(new Response(readFileSync(new URL('data/food.json',root),'utf8')));
    await until(()=>ui.$('#dishSelect').value==='roast-chicken');
    assert.equal(ui.win.document.activeElement.id,'searchInput');
    assert.deepEqual(scrolls,['stageTitle']);
  }finally{ui.close();}
});

test('expanded result pagination and current reading position survive a fresh mount with the saved history entry',async()=>{
  const route='?q=vanilla&dish=roast-chicken&flavor=Fruit';
  let checkpoint;
  const ui=await mount(route);
  try{
    assert.equal(ui.$('#catalogDeck').children.length,42);
    ui.win.scrollTo({top:11400});
    ui.click('[data-action="load-more"]');
    assert.equal(ui.$('#catalogDeck').children.length,72);
    assert.ok(ui.win.history.state.voodoo.visible>=72,'pagination is checkpointed immediately');
    ui.win.scrollTo({top:11913});
    ui.win.dispatchEvent(new ui.win.Event('pagehide'));
    checkpoint=JSON.parse(JSON.stringify(ui.win.history.state));
    assert.equal(checkpoint.voodoo.collectionCheckpoint,true);
    assert.equal(checkpoint.voodoo.scrollY,11913);
  }finally{ui.close();}
  const reloaded=await mount(route,{initialHistory:checkpoint});
  try{
    assert.equal(reloaded.$('#catalogDeck').children.length,72);
    assert.equal(reloaded.win.scrollY,11913);
    assert.equal(reloaded.$('#resultCount').textContent,'72 profiles');
    assert.equal(reloaded.win.document.activeElement,reloaded.win.document.body);
  }finally{reloaded.close();}
});

test('collection checkpoint is bounded to current route and does not write repeatedly on unchanged visibility',async()=>{
  const ui=await mount('?family=Whiskey');
  try{
    const writes=[];
    const real=ui.win.history.replaceState.bind(ui.win.history);
    ui.win.history.replaceState=(...args)=>{writes.push(args);return real(...args);};
    ui.win.scrollTo({top:4400});
    Object.defineProperty(ui.win.document,'visibilityState',{value:'hidden',configurable:true});
    ui.win.document.dispatchEvent(new ui.win.Event('visibilitychange'));
    assert.equal(ui.win.history.state.voodoo.collectionCheckpoint,true);
    assert.equal(ui.win.history.state.voodoo.scrollY,4400);
    assert.equal(writes.length,1);
    ui.win.document.dispatchEvent(new ui.win.Event('visibilitychange'));
    ui.win.dispatchEvent(new ui.win.Event('pagehide'));
    assert.equal(writes.length,1);
    const prior=JSON.stringify(ui.win.history.state);
    const input=ui.$('#searchInput');input.value='pear';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.win.scrollTo({top:120});
    ui.win.dispatchEvent(new ui.win.Event('pagehide'));
    assert.equal(JSON.stringify(ui.win.history.state),prior,'do not checkpoint against an old URL during debounce');
    await until(()=>ui.win.location.search.includes('q=pear'));
    assert.equal(ui.win.history.state.voodoo.collectionCheckpoint,false,'a changed selection cannot reuse previous checkpoint');
  }finally{ui.close();}
});

test('collection reload restore ignores invalid checkpoints or a pending optional dish',async()=>{
  for(const [route,historyState,fetch] of [
    ['?family=Whiskey',{voodoo:{visible:84,scrollY:Infinity,collectionCheckpoint:true}},undefined],
    ['?family=Whiskey',{voodoo:{visible:84,scrollY:1200,collectionCheckpoint:'yes'}},undefined],
    ['?dish=roast-chicken',{voodoo:{visible:84,scrollY:8000,collectionCheckpoint:true}},
      async path=>path.includes('food')?new Response('',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))],
  ]){
    const ui=await mount(route,{initialHistory:historyState,fetch});
    try{
      assert.equal(ui.win.scrollY,0);
      if(route.includes('dish=')){
        const before=JSON.stringify(ui.win.history.state);
        ui.win.scrollTo({top:1800});
        ui.win.dispatchEvent(new ui.win.Event('pagehide'));
        assert.equal(JSON.stringify(ui.win.history.state),before,'do not replace position with pending unfiltered results');
      }
    }finally{ui.close();}
  }
});

test('dish finder shows prospective filtered counts and can omit zero-match dishes without changing drink filters',async()=>{
  const ui=await mount('?family=Wine&flavor=Citrus&dish=crab-benedict');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const url=ui.win.location.href;
    ui.click('#dishLookup summary');
    await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
    const field=ui.$('#dishLookupInput');
    const setQuery=value=>{field.value=value;field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
    setQuery('brunch crab');
    assert.match(ui.$('[data-dish="crab-benedict"][data-action="choose-dish"]').textContent,/0 in your selection.*4 reviewed drink suggestions overall/s);
    const only=ui.$('#dishMatchesOnly');
    assert.ok(only);
    assert.equal(only.checked,false);
    ui.click('#dishMatchesOnly');
    assert.match(ui.$('#dishLookupCount').textContent,/0 dishes/);
    assert.equal(ui.$('#dishLookupResults').children.length,0);
    assert.match(ui.$('#dishLookupEmpty').textContent,/turn off/i);
    assert.equal(ui.$('#dishLookupEmpty').hidden,false);
    assert.equal(ui.win.location.href,url);
    setQuery('');
    assert.match(ui.$('#dishLookupCount').textContent,/16 dishes/);
    assert.equal(ui.$('#dishLookupResults').children.length,8);
    setQuery('redfish');
    const choice=ui.$('[data-action="choose-dish"][data-dish="redfish"]');
    assert.match(choice.textContent,/2 in your selection/);
    ui.click('[data-action="choose-dish"][data-dish="redfish"]');
    assert.equal(ui.$('#resultCount').textContent,'2 profiles');
    assert.equal(ui.$('#dishSelect').value,'redfish');
    assert.equal(ui.$('#flavorSelect').value,'Citrus');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
    assert.equal(ui.$('#dishMatchesOnly').checked,true);
    ui.click('#dishLookup summary');
    await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
    setQuery('brunch crab');
    assert.equal(ui.$('#dishLookupResults').children.length,0);
    ui.click('#dishMatchesOnly');
    assert.match(ui.$('[data-action="choose-dish"][data-dish="crab-benedict"]').textContent,/0 in your selection/);
  }finally{ui.close();}
});

test('dish lookup updates prospective counts after drink filters change and restores focused dish identity',async()=>{
  const ui=await mount('?family=Wine&flavor=Citrus');
  try{
    ui.click('#dishLookup summary');
    await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
    const field=ui.$('#dishLookupInput');
    field.value='brunch crab';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    const old=ui.$('[data-action="choose-dish"][data-dish="crab-benedict"]');
    assert.match(old.textContent,/0 in your selection/);
    old.focus();
    const flavor=ui.$('#flavorSelect');
    flavor.value='';flavor.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    const replacement=ui.$('[data-action="choose-dish"][data-dish="crab-benedict"]');
    const expected=Number(replacement.textContent.match(/(\d+) in your selection/)[1]);
    assert.equal(ui.win.document.activeElement,replacement);
    ui.click('[data-action="choose-dish"][data-dish="crab-benedict"]');
    assert.equal(parseInt(ui.$('#resultCount').textContent),expected);
  }finally{ui.close();}
});

test('a queued drink query cannot select a newly empty dish from matching-only lookup',async()=>{
  const ui=await mount('?family=Wine&flavor=Citrus');
  try{
    ui.click('#dishLookup summary');
    await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
    const field=ui.$('#dishLookupInput');
    field.value='redfish';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('#dishMatchesOnly');
    const old=ui.$('[data-action="choose-dish"][data-dish="redfish"]');
    assert.match(old.textContent,/2 in your selection/);
    const search=ui.$('#searchInput');
    search.value='unmatchable query';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    old.click();
    assert.equal(ui.$('#dishSelect').value,'');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(ui.$('#dishLookup').open,true);
    assert.equal(ui.$('#dishLookupResults').children.length,0);
    assert.equal(ui.win.document.activeElement,field);
  }finally{ui.close();}
});

test('tasting-reference search narrows broad lookup, preserves filters and opens the exact existing tasting section',async()=>{
  const ui=await mount('?q=pear&family=Whiskey');
  try{
    const broad=parseInt(ui.$('#resultCount').textContent);
    ui.click('[data-action="tasting-search"]');
    assert.equal(ui.$('[data-action="tasting-search"]').getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('[data-action="ingredient-search"]').getAttribute('aria-pressed'),'false');
    assert.equal(ui.$('#searchInput').value,'pear');
    assert.equal(ui.$('#searchInput').getAttribute('aria-label'),'Search recorded tasting notes');
    assert.equal(new URL(ui.win.location.href).searchParams.get('tasting'),'1');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Whiskey');
    assert.ok(parseInt(ui.$('#resultCount').textContent)<broad);
    const first=ui.$('.card-tasting-match');
    assert.ok(first);
    assert.match(first.textContent,/Palate|Aroma|Finish|Body/);
    assert.match(first.textContent,/pear/i);
    assert.doesNotMatch(first.textContent,/Paired dish name|Pairing reason/);
    const card=first.closest('.catalog-card'),id=card.dataset.cardId;
    ui.click('[data-card-id="'+id+'"] .card-open');
    await until(()=>ui.win.document.activeElement.id==='profileTasting');
    assert.match(ui.$('#profileTasting').textContent,/pear/i);
    ui.click('[data-action="close-profile"]');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(new URL(ui.win.location.href).searchParams.get('tasting'),'1');
    ui.click('[data-action="search-all"]');
    assert.equal(new URL(ui.win.location.href).searchParams.has('family'),false);
    assert.equal(new URL(ui.win.location.href).searchParams.get('tasting'),'1');
    ui.click('[data-action="ingredient-search"]');
    assert.equal(new URL(ui.win.location.href).searchParams.has('tasting'),false);
    assert.equal(new URL(ui.win.location.href).searchParams.get('ingredients'),'1');
    ui.click('[data-action="tasting-search"]');
    assert.equal(new URL(ui.win.location.href).searchParams.get('tasting'),'1');
    assert.equal(new URL(ui.win.location.href).searchParams.has('ingredients'),false);
    ui.click('[data-action="toggle-filters"]');
    ui.click('#trainingOnly');
    assert.equal(new URL(ui.win.location.href).searchParams.has('tasting'),false);
    assert.equal(new URL(ui.win.location.href).searchParams.get('training'),'1');
  }finally{ui.close();}
});

test('empty tasting search recovery retains its corpus and broad search remains available',async()=>{
  const ui=await mount('?q=unmatchable&tasting=1&family=Wine');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(ui.$('[data-action="recover-selection"]').textContent,/with tasting notes/);
    ui.click('[data-action="recover-selection"]');
    assert.equal(new URL(ui.win.location.href).searchParams.get('tasting'),'1');
    assert.ok(parseInt(ui.$('#resultCount').textContent)>0);
    assert.equal(ui.$('#searchInput').value,'');
    ui.click('[data-action="remove-filter"][data-filter="tastingOnly"]');
    assert.equal(new URL(ui.win.location.href).searchParams.has('tasting'),false);
    assert.equal(ui.$('#resultCount').textContent,'359 profiles');
  }finally{ui.close();}
});

test('tasting stage selector predicts exact scope, shows only that stage and changes no other filters',async()=>{
  const ui=await mount('?q=smoke&tasting=1');
  try{
    assert.equal(ui.$('#resultCount').textContent,'26 profiles');
    const select=ui.$('#tastingStageSelect');
    assert.ok(select);
    assert.equal(ui.$('#tastingStageControl').hidden,false);
    assert.equal(select.value,'');
    const options=()=>[...select.options].map(o=>o.textContent);
    assert.deepEqual(options(),['All stages (26)','Palate (9)','Aroma (16)','Body (0)','Finish (7)']);
    select.value='Palate';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'9 profiles');
    assert.deepEqual(options(),['All stages (26)','Palate (9)','Aroma (16)','Body (0)','Finish (7)']);
    assert.ok([...ui.win.document.querySelectorAll('.card-tasting-match li b')].every(b=>b.textContent==='Palate:'));
    assert.equal(new URL(ui.win.location.href).searchParams.get('tastingStage'),'Palate');
    select.value='Body';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(ui.$('[data-action="recover-selection"]').textContent,/with body notes/i);
    ui.click('[data-action="recover-selection"]');
    assert.ok(parseInt(ui.$('#resultCount').textContent)>0);
    assert.equal(new URL(ui.win.location.href).searchParams.get('tastingStage'),'Body');
    assert.equal(ui.$('#searchInput').value,'');
    ui.click('[data-action="remove-filter"][data-filter="tastingStage"]');
    assert.equal(select.value,'');
    assert.equal(new URL(ui.win.location.href).searchParams.get('tasting'),'1');
    assert.equal(ui.$('#resultCount').textContent,'349 profiles');
    ui.click('[data-action="tasting-search"]');
    assert.equal(ui.$('#tastingStageControl').hidden,true);
    assert.equal(select.disabled,true);
  }finally{ui.close();}
});

test('cocktail ingredient reference links open scoped product profiles and restore the original exact ingredient focus',async()=>{
  const ui=await mount('?family=Cocktail&q=espresso&drink=espresso-old-fashioned');
  try{
    const links=[...ui.win.document.querySelectorAll('#profileIngredients .ingredient-reference-link')];
    assert.deepEqual(links.map(el=>el.dataset.drinkId),['old-forester-rye','licor-43-original']);
    assert.match(links[0].textContent,/Old Forester Rye.*Library reference/s);
    assert.match(links[1].textContent,/Licor 43.*Name-level.*Licor 43 Original/s);
    assert.match(ui.$('#profileIngredientScope').textContent,/not.*confirmation/i);
    assert.match(ui.$('#profileIngredients').textContent,/Pierre Ferrand Cognac/);
    const scroll=ui.$('.profile-scroll');scroll.scrollTop=432;
    ui.click('#profileIngredients [data-drink-id="old-forester-rye"]');
    assert.equal(ui.$('#profileTitle').textContent,'Old Forester Rye');
    assert.match(ui.$('#recipeReferences').textContent,/Espresso Old Fashioned/);
    assert.match(ui.$('#recipeReferences').textContent,/Old Forester Rye/);
    assert.match(ui.$('#recipeReferences').textContent,/not.*confirmed current/i);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Espresso Old Fashioned');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='old-forester-rye');
    assert.equal(ui.$('.profile-scroll').scrollTop,432);
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Cocktail');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'espresso');
  }finally{ui.close();}
});

test('reverse cocktail references preserve name-level scope, source text, and stable Back focus without speculative alternatives',async()=>{
  const ui=await mount('?drink=licor-43-original');
  try{
    const refs=ui.$('#recipeReferences');
    assert.ok(refs);
    assert.deepEqual([...refs.querySelectorAll('[data-drink-id]')].map(el=>el.dataset.drinkId).sort(),['espresso-old-fashioned','frozen-bourbon-milk-punch']);
    assert.equal(refs.querySelectorAll('[data-reference-kind="name"]').length,2);
    assert.match(refs.textContent,/Name-level/);
    ui.click('#recipeReferences [data-drink-id="frozen-bourbon-milk-punch"]');
    assert.equal(ui.$('#profileTitle').textContent,'Frozen Bourbon Milk Punch');
    assert.match(ui.$('#profileIngredients').textContent,/Licor 43 Original/);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Licor 43 Original');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='frozen-bourbon-milk-punch');
  }finally{ui.close();}
  const none=await mount('?drink=blantons-private-barrel-old-fashioned');
  try{
    assert.equal(none.$('#profileIngredients .ingredient-reference-link'),null);
    assert.match(none.$('#profileIngredients').textContent,/Blanton/);
  }finally{none.close();}
});

test('original training product links preserve source lines and restore the training occurrence rather than the menu occurrence',async()=>{
  const ui=await mount('?drink=espresso-old-fashioned');
  try{
    const training=ui.$('#profileTraining');training.open=true;
    assert.match(ui.$('#profileTraining [data-training-field="ingredients"]').textContent,/1 oz Old Forester Rye/);
    const original=ui.$('#profileTraining .ingredient-reference-link[data-drink-id="old-forester-rye"]');
    assert.ok(original);
    assert.equal(original.dataset.referenceSource,'training');
    assert.match(original.textContent,/1 oz Old Forester Rye/);
    ui.$('.profile-scroll').scrollTop=640;
    ui.click('#profileTraining .ingredient-reference-link[data-drink-id="old-forester-rye"]');
    assert.equal(ui.$('#profileTitle').textContent,'Old Forester Rye');
    const reverse=ui.$('#recipeReferences [data-drink-id="espresso-old-fashioned"]');
    assert.match(reverse.textContent,/Recorded: Old Forester Rye.*Original training page 2: 1 oz Old Forester Rye/s);
    assert.equal(ui.win.document.querySelectorAll('#recipeReferences [data-drink-id="espresso-old-fashioned"]').length,1);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Espresso Old Fashioned');
    await until(()=>ui.win.document.activeElement.dataset.referenceSource==='training');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.equal(ui.$('.profile-scroll').scrollTop,640);
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'old-forester-rye');
  }finally{ui.close();}
});

test('a training-only spirit reference opens its original build and never adds a link to a conflicting menu ingredient',async()=>{
  const ui=await mount('?drink=corazon-tequila-blanco');
  try{
    const reverse=ui.$('#recipeReferences [data-drink-id="snake-oil-saloon"]');
    assert.ok(reverse);
    assert.match(reverse.textContent,/Original training page 11: 1.0 oz Corazon Blanco/);
    assert.doesNotMatch(reverse.textContent,/Recorded: Coraz/);
    assert.equal(reverse.dataset.trainingOnly,'true');
    ui.click('#recipeReferences [data-drink-id="snake-oil-saloon"]');
    assert.equal(ui.$('#profileTitle').textContent,'Snake Oil Salesman');
    assert.match(ui.$('#profileIngredients').textContent,/Corazón Silver Tequila/);
    assert.equal(ui.$('#profileIngredients [data-drink-id="corazon-tequila-blanco"]'),null);
    assert.equal(ui.$('#profileTraining').open,true);
    await until(()=>ui.win.document.activeElement.id==='profileTraining');
    assert.match(ui.$('#profileTraining .ingredient-reference-link[data-drink-id="corazon-tequila-blanco"]').textContent,/1.0 oz Corazon Blanco/);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Corazón Tequila Blanco');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='snake-oil-saloon');
  }finally{ui.close();}
});

test('existing strength selector predicts reference ABV bands and excludes menu-designated and unresolved entries',async()=>{
  const ui=await mount('');
  try{
    ui.click('[data-action="toggle-filters"]');
    const select=ui.$('#strengthScopeSelect');
    const getText=key=>select.querySelector('[value="'+key+'"]').textContent;
    assert.match(getText('reference-up-to-15'),/15%.*\(15\)/);
    assert.match(getText('reference-15-to-40'),/40%.*\(78\)/);
    assert.match(getText('reference-over-40'),/40%.*\(130\)/);
    select.value='reference-up-to-15';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'15 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.get('strength'),'reference-up-to-15');
    assert.equal(ui.$('#strengthSortNote').hidden,false);
    assert.match(ui.$('#strengthSortNote').textContent,/menu-designated.*unknown.*not.*venue pour/is);
    assert.equal(ui.$('[data-card-id="iced-tea"]'),null);
    assert.equal(ui.$('[data-card-id="aperol"]')!==null,true);
    assert.ok([...ui.win.document.querySelectorAll('.card-strength small')].every(el=>el.textContent==='Reference ABV'));
    assert.match(getText('reference-over-40'),/\(130\)/);
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(getText('reference-up-to-15'),/\(0\)/);
    assert.match(getText('unconfirmed'),/\(36\)/);
    assert.match(ui.$('[data-action="show-unconfirmed-strength"]').textContent,/36.*unconfirmed strength/);
    ui.click('[data-action="show-unconfirmed-strength"]');
    assert.equal(ui.$('#resultCount').textContent,'36 profiles');
    ui.click('[data-filter="strengthScope"]');
    assert.equal(select.value,'');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  }finally{ui.close();}
});

test('compact search-mode group makes broad scope explicit and preserves every remaining restriction',async()=>{
  const ui=await mount('?q=pear&family=Whiskey&dish=roast-chicken');
  try{
    const group=ui.$('.search-mode-buttons');
    assert.ok(group);
    assert.equal(group.getAttribute('role'),'group');
    const modes=()=>[...group.querySelectorAll('button')].map(el=>[el.dataset.action,el.getAttribute('aria-pressed')]);
    assert.deepEqual(modes(),[['broad-search','true'],['ingredient-search','false'],['tasting-search','false']]);
    assert.deepEqual([...group.querySelectorAll('button .search-mode-label')].map(el=>el.textContent),['All text','Ingredients','Tasting']);
    for(const button of group.querySelectorAll('button'))assert.ok(button.getAttribute('aria-label').toLowerCase().includes(button.querySelector('.search-mode-label').textContent.toLowerCase()));
    const broad=ui.$('#resultCount').textContent;
    ui.click('[data-action="tasting-search"]');
    assert.deepEqual(modes(),[['broad-search','false'],['ingredient-search','false'],['tasting-search','true']]);
    const stage=ui.$('#tastingStageSelect');stage.value='Palate';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    ui.click('[data-action="broad-search"]');
    assert.deepEqual(modes(),[['broad-search','true'],['ingredient-search','false'],['tasting-search','false']]);
    const params=new URL(ui.win.location.href).searchParams;
    assert.equal(params.get('q'),'pear');
    assert.equal(params.get('family'),'Whiskey');
    assert.equal(params.get('dish'),'roast-chicken');
    assert.equal(params.has('tasting'),false);
    assert.equal(params.has('tastingStage'),false);
    assert.equal(ui.$('#resultCount').textContent,broad);
    ui.click('[data-action="ingredient-search"]');
    assert.deepEqual(modes(),[['broad-search','false'],['ingredient-search','true'],['tasting-search','false']]);
    ui.click('[data-action="ingredient-search"]');
    assert.equal(ui.$('[data-action="broad-search"]').getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('#resultCount').textContent,broad);
  }finally{ui.close();}
});

test('recipe-only ingredient notes are a compact optional disclosure with separate source lines and unchanged catalog',async()=>{
  const ui=await mount('?drink=turbo-lover-espresso-martini');
  try{
    const notes=ui.$('#profileIngredientNotes');
    assert.ok(notes);
    assert.equal(notes.open,false);
    assert.match(notes.querySelector('summary').textContent,/Ingredient product notes.*2/);
    notes.open=true;
    assert.match(notes.textContent,/not separate menu listings or confirmation of current bottles/i);
    const borghetti=notes.querySelector('[data-product-note="caffe-borghetti"]');
    assert.match(borghetti.textContent,/Recorded ingredient: Borghetti/);
    assert.match(borghetti.textContent,/Original training page 13: 0.5 Borghetti/);
    assert.match(borghetti.textContent,/espresso/i);
    assert.match(borghetti.querySelector('a').href,/brancadistillerie\.com/);
    const cacao=notes.querySelector('[data-product-note="tempus-fugit-cacao"]');
    assert.doesNotMatch(cacao.textContent,/Recorded ingredient:/);
    assert.match(cacao.textContent,/Original training page 13: 0.5 oz Creme de Cacao \(Tempus F\)/);
    assert.equal(ui.$('#profileIngredients [data-drink-id="tempus-fugit-cacao"]'),null);
    assert.equal(ui.$('#profileIngredients [data-drink-id="ketel-one-vodka"]')!==null,true);
    ui.click('#profileIngredients [data-drink-id="ketel-one-vodka"]');
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Turbo Lover Espresso Martini');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
  }finally{ui.close();}
  const snake=await mount('?drink=snake-oil-saloon');
  try{
    assert.match(snake.$('#profileIngredientNotes').textContent,/Original training page 11: 0.50 oz Ancho Reyes Verde/);
    assert.doesNotMatch(snake.$('#profileIngredientNotes').textContent,/Recorded ingredient: Ancho Reyes/);
    assert.match(snake.$('#profileIngredients').textContent,/Ancho Reyes/);
  }finally{snake.close();}
});

test('training and section chooser jump directly to the single ingredient notes disclosure without changing routes or study content',async()=>{
  const ui=await mount('?drink=grasshopper');
  try{
    const url=ui.win.location.href;
    const disclosure=ui.$('#profileIngredientNotes');
    const chooser=ui.$('#profileSections');chooser.open=true;
    assert.equal(chooser.querySelectorAll('[data-profile-section="profileIngredientNotes"]').length,1);
    ui.click('#profileSections [data-profile-section="profileIngredientNotes"]');
    assert.equal(chooser.open,false);
    assert.equal(disclosure.open,true);
    assert.equal(ui.win.document.activeElement,disclosure);
    assert.equal(ui.win.location.href,url);
    disclosure.open=false;
    const training=ui.$('#profileTraining');training.open=true;
    const direct=training.querySelector('[data-training-field="ingredients"] [data-profile-section="profileIngredientNotes"]');
    assert.ok(direct);
    assert.match(direct.textContent,/2 ingredient product notes/i);
    direct.click();
    assert.equal(disclosure.open,true);
    assert.equal(training.open,true);
    assert.equal(ui.win.document.activeElement,disclosure);
    assert.equal(ui.win.location.href,url);
    assert.equal(ui.win.document.querySelectorAll('#profileIngredientNotes').length,1);
    assert.equal(ui.$('#profileCompare [data-profile-section="profileIngredientNotes"]'),null);
  }finally{ui.close();}
  const unrelated=await mount('?drink=saint-vallencourt');
  try{
    assert.equal(unrelated.$('[data-profile-section="profileIngredientNotes"]'),null);
    assert.equal(unrelated.$('#profileIngredientNotes'),null);
  }finally{unrelated.close();}
});

test('consolidated Brancamenta links use exact original lines and preserve producer/menu context on canonical profile',async()=>{
  const ui=await mount('?drink=hooo-lawd');
  try{
    const notes=ui.$('#profileIngredientNotes');notes.open=true;
    assert.match(notes.querySelector('summary').textContent,/1/);
    assert.equal(notes.querySelector('[data-product-note="brancamenta"]'),null);
    const catalog=ui.$('#profileIngredients [data-drink-id="branca-menta"]');
    assert.match(catalog.textContent,/Brancamenta/);
    ui.$('#profileTraining').open=true;
    const training=ui.$('#profileTraining [data-drink-id="branca-menta"]');
    assert.match(training.textContent,/1 oz Fernet Menta/);
    training.click();
    assert.equal(ui.$('#profileTitle').textContent,'Branca Menta');
    const menta=ui.$('[data-product-note="brancamenta"]');
    assert.match(menta.textContent,/Retrieved menu.*Fernet-Menta/s);
    assert.match(menta.querySelector('a[href="https://voodoobayou.com/menu/"]').textContent,/Menu/);
    assert.match(menta.textContent,/not.*bottle/i);
    assert.match(menta.querySelector('a').href,/brancamenta-en/);
    const reverse=ui.$('#recipeReferences [data-drink-id="hooo-lawd"]');
    assert.match(reverse.textContent,/Recorded: Brancamenta.*Original training page 24: 1 oz Fernet Menta/s);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.referenceSource==='training');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'branca-menta');
  }finally{ui.close();}
});

test('supplemental source links have distinct accessible names, preserve exact URLs and roomy wrapping targets',async()=>{
  const ui=await mount('?drink=gris-gris-rita');
  try{
    const note=ui.$('#profileIngredientNotes');assert.equal(note.open,false);note.open=true;
    const product=note.querySelector('[data-product-note="munyons-paw-paw"]');
    const group=product.querySelector('.ingredient-note-links');
    assert.ok(group);
    const links=[...group.querySelectorAll('a')];
    assert.equal(links.length,3);
    assert.equal(links[0].href,'https://www.wineenthusiast.com/buying-guide/munyons-paw-paw-liqueur/');
    assert.match(links[0].getAttribute('aria-label'),/Independent blind review.*Munyon.*new tab/);
    assert.equal(links[1].href,'https://munyonspawpaw.com/our-recipe/');
    assert.match(links[1].getAttribute('aria-label'),/Product details.*new tab/);
    assert.match(links[2].href,/gris-gris-rita\.pdf$/);
    assert.match(links[2].getAttribute('aria-label'),/Original PDF.*Gris-Gris Rita.*new tab/i);
    for(const link of links){
      assert.equal(link.target,'_blank');
      assert.match(link.rel,/noopener/);
      assert.match(link.rel,/noreferrer/);
    }
    assert.match(product.textContent,/checked 2026-12-24/);
    assert.equal(product.querySelectorAll('a').length,3);
    const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
    assert.match(css,/\.ingredient-note-links\s*\{[^}]*flex-wrap:\s*wrap/);
    assert.match(css,/\.ingredient-note-links\s+a\s*\{[^}]*min-height:\s*44px/);
    assert.match(css,/\.ingredient-note-links\s+a\s*\{[^}]*overflow-wrap:\s*anywhere/);
  }finally{ui.close();}
});

test('shared product note shortcuts open the exact destination note and restore the originating control on Previous',async()=>{
  const ui=await mount('?drink=turbo-lover-espresso-martini');
  try{
    ui.$('#profileIngredientNotes').open=true;
    const borghetti=ui.$('[data-product-note="caffe-borghetti"]');
    const links=[...borghetti.querySelectorAll('[data-ingredient-note-jump]')];
    assert.deepEqual(links.map(e=>e.dataset.drinkId).sort(),['hooo-lawd','the-big-lebowski']);
    assert.match(links.find(e=>e.dataset.drinkId==='the-big-lebowski').textContent,/Original training page 23: 1.5 oz Borghetti/);
    assert.match(borghetti.textContent,/not.*current recipe/i);
    const cacao=ui.$('[data-product-note="tempus-fugit-cacao"]');
    assert.deepEqual([...cacao.querySelectorAll('[data-ingredient-note-jump]')].map(e=>e.dataset.drinkId),['grasshopper']);
    ui.$('.profile-scroll').scrollTop=567;
    ui.click('[data-product-note="caffe-borghetti"] [data-drink-id="hooo-lawd"]');
    assert.equal(ui.$('#profileTitle').textContent,'Hooo Lawd');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    await until(()=>ui.win.document.activeElement.dataset.productNote==='caffe-borghetti');
    assert.match(ui.win.document.activeElement.textContent,/Original training page 24: 1 oz Borghetti/);
    assert.equal(ui.$('[data-product-note="brancamenta"]'),null);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Turbo Lover Espresso Martini');
    await until(()=>ui.win.document.activeElement.dataset.ingredientNoteJump==='caffe-borghetti');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'hooo-lawd');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    assert.equal(ui.$('.profile-scroll').scrollTop,567);
  }finally{ui.close();}
});

test('full producer name lookup offers separate exact notes and restores its control even with no catalog matches',async()=>{
  const ui=await mount('?q=Caff%C3%A8+Borghetti');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    assert.match(ui.$('#resultCount').textContent,/^0 profiles$/);
    assert.match(panel.textContent,/Caffè Borghetti/);
    assert.match(panel.textContent,/not.*drink profile count/i);
    assert.equal(panel.querySelector('details').open,true);
    const links=[...panel.querySelectorAll('[data-ingredient-note-jump]')];
    assert.equal(links.length,3);
    assert.match(links.find(e=>e.dataset.drinkId==='hooo-lawd').textContent,/Original training page 24: 1 oz Borghetti/);
    ui.click('#supplementalProductResults [data-drink-id="hooo-lawd"]');
    assert.equal(ui.$('#profileTitle').textContent,'Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.productNote==='caffe-borghetti');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    await until(()=>ui.win.document.activeElement.dataset.ingredientNoteJump==='caffe-borghetti');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'hooo-lawd');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'Caffè Borghetti');
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(panel.hidden,true);
  }finally{ui.close();}
});

test('supplemental lookup preserves source corpus and rejects obsolete shortcuts during search debounce',async()=>{
  const ui=await mount('?q=Tempus+Fugit+Cr%C3%A8me+de+Cacao&training=1&trainingField=ingredients');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(panel.querySelectorAll('[data-ingredient-note-jump]').length,2);
    panel.querySelector('details').open=true;
    const stale=panel.querySelector('[data-drink-id="grasshopper"]');
    const input=ui.$('#searchInput');input.value='Caffè Borghetti';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    stale.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    assert.equal(panel.querySelectorAll('[data-ingredient-note-jump]').length,3);
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const select=ui.$('#trainingFieldSelect');select.value='ice';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(panel.hidden,true);
  }finally{ui.close();}
});

test('ingredient term explanations reuse existing note disclosure without product or allergen inference',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    const panel=ui.$('#profileIngredientNotes');
    assert.ok(panel);
    assert.match(panel.querySelector('summary').textContent,/Ingredient product notes · 1 · 1 term/);
    panel.open=true;
    const orgeat=panel.querySelector('[data-ingredient-term="orgeat"]');
    assert.ok(orgeat);
    assert.match(orgeat.textContent,/General ingredient term/);
    assert.match(orgeat.textContent,/allerg/i);
    assert.match(orgeat.textContent,/Recorded ingredient: orgeat/);
    assert.match(orgeat.textContent,/Original training page 15: 0.75 oz Almond Orgeat/);
    assert.deepEqual([...panel.querySelectorAll('[data-product-note]')].map(note=>note.dataset.productNote),['angostura-aromatic-bitters']);
    assert.equal(ui.$('#profileIngredients [data-drink-id]'),null);
    ui.$('#profileTraining').open=true;
    ui.click('#profileTraining [data-profile-section="profileIngredientNotes"]');
    assert.equal(ui.win.document.activeElement,panel);
  }finally{ui.close();}
  const mix=await mount('?drink=the-mixtress');
  try{
    const notes=mix.$('#profileIngredientNotes');notes.open=true;
    assert.match(notes.querySelector('summary').textContent,/1.*1 term/);
    assert.equal(notes.querySelectorAll('[data-product-note]').length,1);
    assert.equal(notes.querySelectorAll('[data-ingredient-term]').length,1);
    assert.match(notes.querySelector('[data-ingredient-term="li-hing-mui"]').textContent,/0.25 oz Li Hing Mua/);
    assert.match(notes.querySelector('[data-ingredient-term="li-hing-mui"]').textContent,/preparation/i);
  }finally{mix.close();}
});

test('original build technique vocabulary is optional and keeps field-specific original lines unchanged',async()=>{
  const ui=await mount('?drink=pimp-chalice');
  try{
    const training=ui.$('#profileTraining');training.open=true;
    const notes=ui.$('#profileTrainingTerms');
    assert.ok(notes);
    assert.equal(notes.open,false);
    assert.match(notes.querySelector('summary').textContent,/Technique terms.*3/);
    notes.open=true;
    assert.match(notes.textContent,/General bartending meanings.*not.*current house/i);
    const dry=notes.querySelector('[data-technique-term="dry-shake"]');
    const wet=notes.querySelector('[data-technique-term="wet-shake"]');
    assert.match(dry.textContent,/without ice/i);
    assert.match(wet.textContent,/with ice/i);
    assert.match(dry.textContent,/Original build: Dry Shake, Wet Shake, Strain/);
    assert.match(ui.$('#profileTraining [data-training-field="build"]').textContent,/Dry Shake, Wet Shake, Strain/);
    assert.equal(ui.win.document.querySelectorAll('#profileTrainingTerms').length,1);
    ui.click('#profileIngredients [data-drink-id="gray-whale-gin"]');
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Pimp Chalice');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.equal(ui.$('#profileTrainingTerms').open,true);
  }finally{ui.close();}
  const other=await mount('?drink=frozen-hurricane');
  try{assert.equal(other.$('#profileTrainingTerms'),null);}finally{other.close();}
});

test('vocabulary study uses source-backed terms from selected profiles with independent pause and resume',async()=>{
  const ui=await mount('?q=Fortunate+Son');
  try{
    const button=ui.$('[data-action="study-start-terms"]');
    assert.ok(button);
    assert.equal(button.hidden,false);assert.match(button.textContent,/Study terms \(4\)/);
    ui.click('[data-action="study-start-terms"]');
    assert.match(ui.$('#studyTitle').textContent,/Ingredient & technique terms/);
    const question=ui.$('#studyQuestion').textContent;
    assert.match(question,/What does/);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/General education/i);
    assert.match(ui.$('#studyAnswer').textContent,/Fortunate Son/);
    assert.equal(ui.$('[data-action="study-open-profile"]'),null);
    assert.ok(ui.$('#studyAnswer a[href^="https://"]'));
    ui.click('[data-action="study-exit"]');
    assert.match(button.textContent,/Resume terms/);
    assert.equal(ui.win.document.activeElement,button);
    const saved=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1'));
    assert.ok(saved.rounds.terms.revealed);
    assert.equal(saved.rounds.terms.cards.length,4);
    ui.click('[data-action="study-start-terms"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.ok(ui.$('#studyAnswer'));
    ui.click('[data-action="study-end"]');
    assert.doesNotMatch(button.textContent,/Resume/);
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(button.hidden,true);
  }finally{ui.close();}
  const home=await mount('');
  try{assert.equal(home.$('[data-action="study-start-terms"]').hidden,true);}finally{home.close();}
});

test('all sixteen vocabulary cards continue without duplicates and recover the exact round after reload',async()=>{
  const first=await mount('?family=Cocktail');
  let checkpoint,question;
  try{
    assert.match(first.$('[data-action="study-start-terms"]').textContent,/\(16\)/);
    first.click('[data-action="study-start-terms"]');
    first.click('[data-action="study-reveal"]');
    question=first.$('#studyQuestion').textContent;
    checkpoint=first.win.sessionStorage.getItem('voodoo:study-session:v1');
  }finally{first.close();}
  const ui=await mount('?family=Cocktail',{sessionStorage:{'voodoo:study-session:v1':checkpoint}});
  try{
    assert.match(ui.$('[data-action="study-start-terms"]').textContent,/Resume terms/);
    ui.click('[data-action="study-start-terms"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.ok(ui.$('#studyAnswer'));
    const seen=new Set();
    for(let i=0;i<10;i++){
      seen.add(ui.$('#studyQuestion').textContent);
      if(ui.$('[data-action="study-reveal"]'))ui.click('[data-action="study-reveal"]');
      ui.click('[data-action="study-next"]');
    }
    assert.equal(seen.size,10);
    assert.match(ui.$('[data-action="study-continue"]').textContent,/Next 6 new cards/);
    ui.click('[data-action="study-continue"]');
    for(let i=0;i<6;i++){
      seen.add(ui.$('#studyQuestion').textContent);
      ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');
    }
    assert.equal(seen.size,16);
    assert.match(ui.$('#studyPanel').textContent,/No new cards remaining/);
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
  }finally{ui.close();}
});

test('training field technique shortcuts reveal the original field terms directly without duplicate notes',async()=>{
  const ui=await mount('?drink=depeache-mode&training=1&trainingField=ice');
  try{
    const training=ui.$('#profileTraining');
    assert.equal(training.open,true);
    const notes=ui.$('#profileTrainingTerms');
    assert.equal(notes.open,false);
    const ice=training.querySelector('[data-training-field="ice"] [data-profile-section="profileTrainingTerms"]');
    const build=training.querySelector('[data-training-field="build"] [data-profile-section="profileTrainingTerms"]');
    assert.ok(ice);assert.ok(build);
    assert.match(ice.textContent,/1 technique term/);
    assert.match(build.textContent,/2 technique terms/);
    assert.equal(training.querySelector('[data-training-field="presentation"] [data-profile-section="profileTrainingTerms"]'),null);
    ice.click();
    assert.equal(notes.open,true);
    assert.equal(ui.win.document.activeElement,notes);
    assert.match(notes.textContent,/Original ice: Dirty Dump/);
    assert.match(notes.textContent,/Original build: Wet Shake/);
    assert.equal(ui.win.document.querySelectorAll('#profileTrainingTerms').length,1);
    assert.equal(new URL(ui.win.location.href).searchParams.get('trainingField'),'ice');
  }finally{ui.close();}
});

test('stale vocabulary button cannot start a round when a pending search returns to unfiltered home',async()=>{
  const ui=await mount('?q=Fortunate+Son');
  try{
    const button=ui.$('[data-action="study-start-terms"]');
    assert.equal(button.hidden,false);
    const input=ui.$('#searchInput');input.value='';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    button.click();
    assert.equal(button.disabled,true);assert.equal(button.hidden,true);
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
  }finally{ui.close();}
});

test('supplemental note links distinguish listed and historical recipe versions before opening',async()=>{
  const ui=await mount('?q=Corazon+Reposado');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    panel.querySelector('details').open=true;
    const links=[...panel.querySelectorAll('[data-ingredient-note-jump="corazon-reposado"]')];
    assert.deepEqual(links.map(e=>e.dataset.drinkId),['blanche-devereaux-vol-3','blanche-devereaux-vol-2']);
    assert.match(links[0].textContent,/Menu listed/);
    assert.match(links[1].textContent,/Historical reference/);
    assert.match(links[0].getAttribute('aria-label'),/Menu listed/);
    assert.match(links[1].getAttribute('aria-label'),/Historical reference/);
    links[0].click();
    const reverse=ui.$('#profileIngredientNotes [data-ingredient-note-jump="corazon-reposado"][data-drink-id="blanche-devereaux-vol-2"]');
    assert.match(reverse.textContent,/Historical reference/);
    assert.match(reverse.getAttribute('aria-label'),/Historical reference/);
    reverse.click();
    assert.equal(ui.$('#profileTitle').textContent,'Blanche Devereaux Vol. 2');
    const forward=ui.$('#profileIngredientNotes [data-ingredient-note-jump="corazon-reposado"][data-drink-id="blanche-devereaux-vol-3"]');
    assert.match(forward.textContent,/Menu listed/);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Blanche Devereaux Vol. 3');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='blanche-devereaux-vol-2');
  }finally{ui.close();}
});

test('exact Blanche recipe versions can open their original build comparison directly from the Service brief',async()=>{
  for(const [from,to,pageA,pageB] of [
    ['blanche-devereaux-vol-3','blanche-devereaux-vol-2',4,29],
    ['blanche-devereaux-vol-2','blanche-devereaux-vol-3',29,4],
  ]){
    const ui=await mount('?drink='+from);
    try{
      const url=ui.win.location.href;
      const jump=ui.$('#profileService [data-action="compare-recipe-version"]');
      assert.ok(jump,'missing direct original-version comparison');
      assert.equal(jump.dataset.versionId,to);
      assert.match(jump.textContent,from.endsWith('3')?/Historical reference/:/Menu listed/);
      assert.equal(ui.$('#profileCompare').open,false);
      jump.click();
      assert.equal(ui.$('#profileCompare').open,true);
      assert.equal(ui.$('#compareOutput').dataset.compareId,to);
      assert.equal(ui.$('#compareTraining').open,true);
      assert.equal(ui.win.document.activeElement,ui.$('#compareTraining > summary'));
      assert.equal(ui.win.location.href,url);
      const headers=[...ui.$('#compareTraining').querySelectorAll('.compare-build-sources > div')];
      assert.match(headers[0].textContent,new RegExp('Original training page '+pageA));
      assert.match(headers[1].textContent,new RegExp('Original training page '+pageB));
      assert.match(ui.$('#compareTraining').textContent,/Nut Allergy/);
      assert.match(ui.$('#compareTraining').textContent,/Historical reference/);
      ui.click('[data-action="compare-open-profile"]');
      await until(()=>ui.$('#profileTitle').textContent.includes(from.endsWith('3')?'Vol. 2':'Vol. 3'));
      ui.click('[data-action="previous-profile"]');
      await until(()=>ui.$('#compareTraining')?.open);
      assert.equal(ui.$('#compareOutput').dataset.compareId,to);
    }finally{ui.close();}
  }
  const ui=await mount('?drink=fortunate-son');
  try{assert.equal(ui.$('[data-action="compare-recipe-version"]'),null);}finally{ui.close();}
});

test('Service brief shows source-dated overlapping cocktail menu sections without assigning historical recipes',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    const sections=ui.$('#profileMenuSections');
    assert.ok(sections);
    assert.match(sections.textContent,/Frozen.*After-dinner.*Happy hour/s);
    assert.match(sections.textContent,/2026-12-24/);
    assert.match(sections.textContent,/not.*stock|not.*availability/i);
    assert.match(sections.querySelector('a').href,/voodoobayou.com\/menu/);
  }finally{ui.close();}
  const old=await mount('?drink=blanche-devereaux-vol-2');
  try{assert.equal(old.$('#profileMenuSections'),null);}finally{old.close();}
});

test('cocktail menu section filter scopes search, persists across profile return, and clears without losing explicit family',async()=>{
  const ui=await mount('?family=Cocktail&menuSection=after-dinner');
  try{
    const select=ui.$('#menuSectionSelect');
    assert.ok(select);
    assert.equal(select.value,'after-dinner');
    assert.equal(ui.$('#resultCount').textContent,'5 profiles');
    const ids=[...ui.win.document.querySelectorAll('.catalog-card')].map(e=>e.dataset.cardId);
    assert.equal(ids.length,5);
    assert.ok(ids.includes('hooo-lawd')&&ids.includes('frozen-bourbon-milk-punch'));
    assert.ok(ui.$('[data-filter="menuSection"]'));
    ui.click('.card-open[data-drink-id="hooo-lawd"]');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(select.value,'after-dinner');
    assert.equal(new URL(ui.win.location.href).searchParams.get('menuSection'),'after-dinner');
    select.value='brunch';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'7 profiles');
    ui.click('[data-filter="menuSection"]');
    assert.equal(select.value,'');
    assert.equal(ui.$('#resultCount').textContent,'34 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Cocktail');
    assert.equal(new URL(ui.win.location.href).searchParams.has('menuSection'),false);
  }finally{ui.close();}
});

test('direct menu-section browsing returns to the exact origin profile, reading position and prior search',async()=>{
  const ui=await mount('?q=Hooo+Lawd');
  try{
    const first=ui.$('.card-open');first.click();await pause();
    const originURL=ui.win.location.href;
    const target=ui.$('[data-action="browse-menu-section"][data-section="after-dinner"]');
    assert.ok(target);
    ui.$('.profile-scroll').scrollTop=521;
    target.click();
    const ret=ui.$('[data-action="return-pairing-profile"]');
    assert.equal(ret.hidden,false);
    assert.match(ret.textContent,/Hooo Lawd/);
    assert.equal(ui.$('#resultCount').textContent,'5 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.get('menuSection'),'after-dinner');
    assert.equal(new URL(ui.win.location.href).searchParams.has('q'),false);
    ui.click('.card-open[data-drink-id="grasshopper"]');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ret.hidden,false);
    ret.click();
    await until(()=>ui.$('#profileTitle').textContent==='Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.action==='browse-menu-section');
    assert.equal(ui.win.document.activeElement.dataset.section,'after-dinner');
    assert.equal(ui.$('.profile-scroll').scrollTop,521);
    assert.equal(ui.win.location.href,originURL);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#searchInput').value,'Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='hooo-lawd');
  }finally{ui.close();}
});

test('menu section exploration validates direct links and clears contextual return when section is changed',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    const controls=[...ui.win.document.querySelectorAll('[data-action="browse-menu-section"]')];
    assert.deepEqual(controls.map(e=>e.dataset.section),['frozen','after-dinner','happy-hour']);
    const link=controls[0];link.dataset.section='brunch';link.click();
    assert.equal(ui.$('#profileTitle').textContent,'Frozen Bourbon Milk Punch');
    controls[1].click();
    assert.equal(ui.$('[data-action="return-pairing-profile"]').hidden,false);
    const select=ui.$('#menuSectionSelect');select.value='brunch';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('[data-action="return-pairing-profile"]').hidden,true);
    assert.equal(ui.$('#resultCount').textContent,'7 profiles');
  }finally{ui.close();}
});

test('a multi-section profile restores the exact activated menu-section button rather than the first one',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    ui.click('[data-action="browse-menu-section"][data-section="happy-hour"]');
    ui.click('[data-action="return-pairing-profile"]');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');
    await until(()=>ui.win.document.activeElement.dataset.action==='browse-menu-section');
    assert.equal(ui.win.document.activeElement.dataset.section,'happy-hour');
  }finally{ui.close();}
});

test('menu-only named product results and source notes do not invent a training page or PDF',async()=>{
  const ui=await mount('?q=Irvine+Vodka');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    panel.querySelector('details').open=true;
    assert.match(panel.textContent,/Recorded menu ingredient: Irvine Vodka/);
    assert.doesNotMatch(panel.textContent,/Original training page/);
    ui.click('#supplementalProductResults [data-ingredient-note-jump="irvines-vodka"]');
    const note=ui.$('[data-product-note="irvines-vodka"]');
    assert.match(note.textContent,/Recorded menu ingredient: Irvine Vodka/);
    assert.doesNotMatch(note.textContent,/Original training page|null|undefined/);
    assert.deepEqual([...note.querySelectorAll('a')].map(a=>a.href),['https://www.irvinespirits.com/spirits','https://boardroomspirits.com/product/irvines-vodka/','https://voodoobayou.com/menu/']);
    assert.equal(note.querySelector('a[href="https://voodoobayou.com/menu/"]')!==null,true);
    assert.equal(note.querySelector('a[href$=".pdf"]'),null);
    assert.equal(ui.$('#profileTraining'),null);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    await until(()=>ui.win.document.activeElement.dataset.ingredientNoteJump==='irvines-vodka');
  }finally{ui.close();}
  const sh=await mount('?q=Charleston&training=1&trainingField=ingredients');
  try{
    assert.equal(sh.$('#supplementalProductResults').hidden,true);
    sh.click('.card-open[data-drink-id="shakeys-cajun-bloody-mary"]');
    assert.ok(sh.$('[data-product-note="charleston-fresh-veggie"]'));
    assert.equal(sh.$('#profileTraining [data-profile-section="profileIngredientNotes"]'),null);
    assert.match(sh.$('#profileTraining').textContent,/Top with Charleston Bloody Mary Mix/);
  }finally{sh.close();}
});

test('exact recorded ingredient names jump to their own in-profile product note without opening a second drink',async()=>{
  const ui=await mount('?drink=endless-bloody-mary');
  try{
    const url=ui.win.location.href;
    const controls=[...ui.$('#profileIngredients').querySelectorAll('[data-profile-note]')];
    assert.deepEqual(controls.map(e=>e.dataset.profileNote),['irvines-vodka','zing-zang-bloody-mary']);
    assert.match(controls[0].textContent,/Irvine Vodka/);
    assert.match(controls[1].textContent,/Zing Zang Bloody Mary Mix/);
    assert.equal(ui.$('#profileIngredientNotes').open,false);
    controls[1].click();
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    assert.equal(ui.win.document.activeElement,ui.$('[data-product-note="zing-zang-bloody-mary"]'));
    assert.equal(ui.win.location.href,url);
    assert.equal(ui.$('#profileTitle').textContent,'Endless Bloody Mary');
    controls[0].click();
    assert.equal(ui.win.document.activeElement,ui.$('[data-product-note="irvines-vodka"]'));
    assert.equal(ui.win.location.href,url);
    assert.equal(ui.$('#profileIngredients [data-drink-id]'),null);
  }finally{ui.close();}
  const sh=await mount('?drink=shakeys-cajun-bloody-mary');
  try{
    assert.ok(sh.$('#profileIngredients [data-drink-id="grey-goose-vodka"]'));
    const button=sh.$('#profileIngredients [data-profile-note="charleston-fresh-veggie"]');
    assert.ok(button);
    button.click();
    assert.equal(sh.win.document.activeElement,sh.$('[data-product-note="charleston-fresh-veggie"]'));
    assert.equal(sh.$('#profileTraining [data-profile-note]'),null);
    assert.match(sh.$('#profileTraining').textContent,/Top with Charleston Bloody Mary Mix/);
  }finally{sh.close();}
});

test('product note practice uses exact selected references, independently pauses and continues bounded unique batches',async()=>{
  const ui=await mount('?q=Endless+Bloody+Mary');
  try{
    const button=ui.$('[data-action="study-start-products"]');
    assert.ok(button);assert.equal(button.hidden,false);assert.match(button.textContent,/Study products \(2\)/);
    button.click();
    const question=ui.$('#studyQuestion').textContent;
    assert.match(question,/Irvine|Zing Zang/);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/Recorded menu ingredient/);
    assert.match(ui.$('#studyAnswer').textContent,/not.*venue/i);
    assert.doesNotMatch(ui.$('#studyAnswer').textContent,/Original training page/);
    assert.equal(ui.$('[data-action="study-open-profile"]'),null);
    ui.click('[data-action="study-exit"]');
    assert.match(button.textContent,/Resume products/);
    assert.ok(JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds.products.revealed);
    ui.click('[data-action="study-start-products"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    ui.click('[data-action="study-end"]');
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
  }finally{ui.close();}
  const all=await mount('?family=Cocktail');
  try{
    assert.match(all.$('[data-action="study-start-products"]').textContent,/\(19\)/);
    all.click('[data-action="study-start-products"]');
    const seen=new Set();
    for(const length of [10,9]){
      for(let i=0;i<length;i++){
        const question=all.$('#studyQuestion').textContent;assert.equal(seen.has(question),false);seen.add(question);
        all.click('[data-action="study-reveal"]');all.click('[data-action="study-next"]');
      }
      if(length===10)all.click('[data-action="study-continue"]');
    }
    assert.equal(seen.size,19);
    assert.equal(all.$('[data-action="study-continue"]'),null);
  }finally{all.close();}
  const home=await mount('');
  try{assert.equal(home.$('[data-action="study-start-products"]').hidden,true);}finally{home.close();}
});

test('multi-membership menu browse lists each section once, with descriptive actions and dated scope',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    const section=ui.$('#profileMenuSections');
    for(const label of ['Frozen cocktails','After-dinner drinks','Happy hour cocktails']){
      assert.equal(section.textContent.split(label).length-1,1,label);
    }
    const buttons=[...section.querySelectorAll('[data-action="browse-menu-section"]')];
    assert.equal(buttons.length,3);
    assert.ok(buttons.every(e=>e.getAttribute('aria-label')?.startsWith('Browse ')&&!e.textContent.startsWith('Browse ')));
    assert.match(section.textContent,/2026-12-24/);
    assert.match(section.textContent,/not.*stock/i);
    ui.click('[data-action="browse-menu-section"][data-section="happy-hour"]');
    assert.equal(ui.$('#resultCount').textContent,'8 profiles');
    ui.click('[data-action="return-pairing-profile"]');
    await until(()=>ui.win.document.activeElement.dataset.section==='happy-hour');
  }finally{ui.close();}
});

test('exact product-note searches support targeted practice even without matching ordinary drink profiles',async()=>{
  const ui=await mount('?q=Caff%C3%A8+Borghetti');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const button=ui.$('[data-action="study-start-products"]');
    assert.equal(button.hidden,false);
    assert.match(button.textContent,/Study products \(1\)/);
    button.click();
    assert.match(ui.$('#studyQuestion').textContent,/Caffè Borghetti/);
    ui.click('[data-action="study-reveal"]');
    const answer=ui.$('#studyAnswer');
    for(const name of ['Hooo Lawd','The Big Lebowski','Turbo Lover Espresso Martini'])assert.match(answer.textContent,new RegExp(name));
    assert.doesNotMatch(answer.textContent,/Tempus Fugit/);
    ui.click('[data-action="study-end"]');
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(button.hidden,true);
    assert.equal(ui.$('#supplementalProductResults').hidden,true);
  }finally{ui.close();}
  const named=await mount('?q=Irvine+Vodka');
  try{
    assert.match(named.$('[data-action="study-start-products"]').textContent,/\(1\)/);
    named.click('[data-action="study-start-products"]');
    assert.match(named.$('#studyQuestion').textContent,/Irvine/);
    named.click('[data-action="study-reveal"]');
    assert.doesNotMatch(named.$('#studyAnswer').textContent,/Zing Zang/);
  }finally{named.close();}
});

test('recorded ingredient comparison labels only exact common wording, never ingredient equivalence',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  const ui=await mount('?drink=blanche-devereaux-vol-3');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Blanche Devereaux';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="blanche-devereaux-vol-2"]');
    const row=ui.$('#compareIngredientRow');
    assert.match(row.textContent,/Same wording.*exact.*not.*equivalent/is);
    const columns=row.querySelectorAll('.compare-columns > div');
    for(const [i,id] of ['blanche-devereaux-vol-3','blanche-devereaux-vol-2'].entries()){
      const lines=[...columns[i].querySelectorAll('li')];
      assert.deepEqual(lines.map(li=>li.querySelector('.compare-source-line').textContent),catalog.find(e=>e.id===id).ingredients);
      assert.deepEqual(lines.filter(li=>li.querySelector('.compare-shared-wording')).map(li=>li.querySelector('.compare-source-line').textContent),['grapefruit','cinnamon']);
      assert.ok(lines.filter(li=>li.querySelector('.compare-shared-wording')).every(li=>li.querySelector('.compare-shared-wording').textContent==='Same wording'));
    }
    assert.match(columns[0].textContent,/Nut Allergy/i);
    field.value='Casamigos Blanco';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="casamigos-blanco"]');
    assert.equal(ui.$('#compareIngredientRow .compare-shared-wording'),null);
    assert.match(ui.$('#compareIngredientRow').textContent,/No ingredient list recorded/);
    assert.doesNotMatch(ui.$('#compareIngredientRow').textContent,/Same wording/);
  }finally{ui.close();}
});

test('recorded wording never merges different case, measures, punctuation or special characters',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
  const first=['lime','1 oz Lime','Shared <spice>','Shared <spice>','N/A'];
  const second=['Lime','2 oz Lime','Shared <spice>','N/A'];
  catalog.entries.find(e=>e.id==='blanche-devereaux-vol-3').ingredients=first;
  catalog.entries.find(e=>e.id==='blanche-devereaux-vol-2').ingredients=second;
  const ui=await mount('?drink=blanche-devereaux-vol-3',{fetch:async path=>path.includes('drinks')?new Response(JSON.stringify(catalog)):new Response(readFileSync(new URL(path,root),'utf8'))});
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Blanche Devereaux';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="blanche-devereaux-vol-2"]');
    const row=ui.$('#compareIngredientRow');
    const columns=row.querySelectorAll('.compare-columns > div');
    for(const [i,expected] of [first,second].entries()){
      const lines=[...columns[i].querySelectorAll('li')];
      assert.deepEqual(lines.map(li=>li.querySelector('.compare-source-line').textContent),expected);
      assert.deepEqual(lines.filter(li=>li.querySelector('.compare-shared-wording')).map(li=>li.querySelector('.compare-source-line').textContent),expected.filter(line=>line==='Shared <spice>'));
      assert.equal(columns[i].querySelector('spice'),null);
    }
  }finally{ui.close();}
});

test('original build comparison marks literal shared wording only inside the same source field',async()=>{
  const {getBuildSheet}=await import('../js/build-sheets.js');
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  const ui=await mount('?drink=the-big-lebowski');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Hooo Lawd';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="hooo-lawd"]');
    const training=ui.$('#compareTraining');training.open=true;
    assert.match(training.textContent,/Same wording.*exact.*same field/is);
    const expected={ingredients:['1 oz Whipped Cream'],build:['Stirred, Strained with Cream Layered on Top Using Bar Spoon'],ice:[],presentation:[]};
    for(const [key,matching] of Object.entries(expected)){
      const field=training.querySelector('[data-build-field="'+key+'"]');
      for(const [i,id] of ['the-big-lebowski','hooo-lawd'].entries()){
        const lines=[...field.querySelectorAll('.compare-columns > div')[i].querySelectorAll('li')];
        assert.deepEqual(lines.map(li=>li.querySelector('.compare-source-line').textContent),getBuildSheet(catalog.find(e=>e.id===id)).text[key]);
        assert.deepEqual(lines.filter(li=>li.querySelector('.compare-shared-wording')).map(li=>li.querySelector('.compare-source-line').textContent),matching);
      }
    }
    assert.equal(ui.$('#compareIngredientRow .compare-shared-wording'),null);
    assert.match(training.textContent,/not confirmed current house recipes.*Not allergen verification/is);
  }finally{ui.close();}
});

test('identical training wording in different fields is never labelled as a shared line',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Breakfast Old Fashioned';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="breakfast-old-fashioned"]');
    const training=ui.$('#compareTraining');training.open=true;
    const text='2 Dashes Angostura Bitters';
    for(const [field,column] of [['presentation',0],['ingredients',1]]){
      const lines=[...training.querySelector('[data-build-field="'+field+'"]').querySelectorAll('.compare-columns > div')[column].querySelectorAll('li')];
      const target=lines.find(li=>li.querySelector('.compare-source-line').textContent===text);
      assert.ok(target,field);
      assert.equal(target.querySelector('.compare-shared-wording'),null);
    }
  }finally{ui.close();}
});

test('ordinary drink comparison leads with palate and keeps strength ahead of long recipe references',async()=>{
  const ui=await mount('?drink=the-big-lebowski');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Hooo Lawd';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="hooo-lawd"]');
    const rows=[...ui.$('#compareOutput').querySelectorAll('.compare-row')].map(row=>row.querySelector('h4').textContent);
    assert.deepEqual(rows.slice(0,6),['Palate','Aroma','Body','Finish','Strength reference','Recorded ingredients']);
    assert.deepEqual(rows.slice(6),['Food pairing suggestions','Evidence and availability']);
    assert.ok(ui.$('#compareTraining'));
    assert.equal(ui.$('#compareTraining').open,false);
    assert.equal(ui.win.document.activeElement,ui.$('#compareHeading'));
  }finally{ui.close();}
});

test('exact product search in presentation uses the matching original field and one scoped practice example',async()=>{
  const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    assert.match(panel.textContent,/1 product, 1 recipe reference/);
    assert.match(panel.textContent,/Fortunate Son.*Original training page 15 · Glass and garnish: 2 Dashes Angostura Bitters/is);
    assert.doesNotMatch(panel.textContent,/Breakfast Old Fashioned|Private Barrel/i);
    ui.click('[data-action="study-start-products"]');
    assert.match(ui.$('#studyQuestion').textContent,/Angostura Aromatic Bitters/i);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/Original training page 15 · Glass and garnish/);
    assert.doesNotMatch(ui.$('#studyAnswer').textContent,/Breakfast Old Fashioned|Private Barrel Old Fashioned/i);
    ui.click('[data-action="study-end"]');
    const select=ui.$('#trainingFieldSelect');select.value='ingredients';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(panel.textContent,/Breakfast Old Fashioned.*Original training page 22/is);
    assert.doesNotMatch(panel.textContent,/Fortunate Son|Private Barrel/i);
    select.value='ice';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(panel.hidden,true);
    assert.equal(ui.$('[data-action="study-start-products"]').hidden,true);
  }finally{ui.close();}
});

test('original garnish reference opens the named product note without changing field or route',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    const presentation=ui.$('#profileTraining [data-training-field="presentation"]');
    const button=presentation.querySelector('[data-profile-note="angostura-aromatic-bitters"]');
    assert.ok(button);
    assert.match(button.textContent,/2 Dashes Angostura Bitters/);
    assert.equal(ui.$('#profileTraining [data-training-field="ingredients"] [data-profile-note="angostura-aromatic-bitters"]'),null);
    button.click();
    const note=ui.$('[data-product-note="angostura-aromatic-bitters"]');
    assert.equal(ui.win.document.activeElement,note);
    assert.match(note.textContent,/Original training page 15 · Glass and garnish: 2 Dashes Angostura Bitters/);
    assert.ok(note.querySelector('a[href="./assets/build-sheets/fortunate-son.pdf"]'));
    assert.equal(ui.$('#profileTitle').textContent,'Fortunate Son');
  }finally{ui.close();}
  const p=await mount('?drink=blantons-private-barrel-old-fashioned');
  try{
    const note=p.$('[data-product-note="angostura-aromatic-bitters"]');
    assert.ok(note);
    assert.match(note.textContent,/Recorded menu ingredient: Angostura bitters/);
    assert.equal(note.querySelector('a[href$=".pdf"]'),null);
  }finally{p.close();}
});

test('opening an exact product note retries a browser-deferred first focus without losing the destination',async()=>{
  const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
  try{
    const original=ui.win.HTMLElement.prototype.focus;
    let attempts=0;
    ui.win.HTMLElement.prototype.focus=function(options){
      if(this.dataset.productNote==='angostura-aromatic-bitters'&&++attempts===1){
        // Simulate a real rendering engine rejecting focus while the
        // just-opened modal is becoming visible, not a lost route.
        ui.win.document.activeElement.blur();
        return;
      }
      return original.call(this,options);
    };
    ui.click('#supplementalProductResults [data-ingredient-note-jump="angostura-aromatic-bitters"]');
    const note=ui.$('[data-product-note="angostura-aromatic-bitters"]');
    await until(()=>ui.win.document.activeElement===note);
    assert.equal(attempts,2);
    assert.equal(ui.$('#profileTitle').textContent,'Fortunate Son');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
  }finally{ui.close();}
});

test('deferred profile focus never replaces a different intentional focus inside the dialog',async()=>{
  const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
  try{
    const original=ui.win.HTMLElement.prototype.focus;
    let attempts=0;
    ui.win.HTMLElement.prototype.focus=function(options){
      if(this.dataset.productNote==='angostura-aromatic-bitters'){
        attempts++;
        original.call(ui.$('.profile-back'),options);
        return;
      }
      return original.call(this,options);
    };
    ui.click('#supplementalProductResults [data-ingredient-note-jump="angostura-aromatic-bitters"]');
    await until(()=>ui.win.document.activeElement===ui.$('.profile-back'));
    await pause(400);
    assert.equal(attempts,1);
    assert.equal(ui.win.document.activeElement,ui.$('.profile-back'));
  }finally{ui.close();}
});

test('a twice-deferred note gets one bounded retry but never refocuses a closed profile',async()=>{
  for(const closeEarly of [false,true]){
    const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
    try{
      const original=ui.win.HTMLElement.prototype.focus;
      let attempts=0;
      ui.win.HTMLElement.prototype.focus=function(options){
        if(this.dataset.productNote==='angostura-aromatic-bitters'&&++attempts<=2){
          ui.win.document.activeElement.blur();
          return;
        }
        return original.call(this,options);
      };
      ui.click('#supplementalProductResults [data-ingredient-note-jump="angostura-aromatic-bitters"]');
      await until(()=>attempts===2);
      if(closeEarly){
        ui.click('.profile-back');
        await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
        await pause(400);
        assert.equal(attempts,2);
      }else{
        await until(()=>ui.win.document.activeElement===ui.$('[data-product-note="angostura-aromatic-bitters"]'));
        assert.equal(attempts,3);
      }
    }finally{ui.close();}
  }
});

test('canonical Gray Whale producer note adds exact botanical context without changing existing tasting or Pimp Chalice link',async()=>{
  const ui=await mount('?drink=gray-whale-gin');
  try{
    const details=ui.$('#profileIngredientNotes');
    assert.ok(details);
    assert.match(details.querySelector('summary').textContent,/Producer product reference/);
    assert.ok(ui.$('#profileSections [data-profile-section="profileIngredientNotes"]'));
    ui.click('#profileSections > summary');ui.click('#profileSections [data-profile-section="profileIngredientNotes"]');
    const note=ui.$('[data-product-note="gray-whale-gin"]');
    assert.ok(note);
    assert.equal(details.open,true);
    assert.match(note.textContent,/Gray Whale Gin.*citrus.*mint.*pine.*almond.*kombu.*dry/is);
    assert.ok(note.querySelector('a[href="https://graywhalespirits.com/pages/gin"]'));
    assert.ok(note.querySelector('a[href="https://voodoobayou.com/menu/"]'));
    assert.doesNotMatch(note.textContent,/Brancamenta/);
    assert.match(ui.$('#profileTasting').textContent,/Minty and slightly mineral/);
  }finally{ui.close();}
});

test('historical menu and training spellings open the canonical profile and keep original-source search separate',async()=>{
  const ui=await mount('?q=Grey+Whale+Gin');
  try{
    const first=ui.$('.catalog-card');
    assert.equal(first.dataset.cardId,'gray-whale-gin');
    assert.match(first.querySelector('.card-search-excerpts').textContent,/Original training spelling · p27: Grey Whale Gin/);
    assert.ok(ui.$('[data-card-id="pimp-chalice"]'));
    ui.click('[data-card-id="gray-whale-gin"] .card-open');
    await until(()=>ui.$('#profileTasting')?.textContent.includes('Minty and slightly mineral'));
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#searchInput').value,'Grey Whale Gin');
    assert.equal(ui.$('.catalog-card').dataset.cardId,'gray-whale-gin');
  }finally{ui.close();}
  const training=await mount('?q=Grey+Whale+Gin&training=1&trainingField=ingredients');
  try{
    assert.equal(training.$('.catalog-card').dataset.cardId,'pimp-chalice');
    assert.equal(training.$('[data-card-id="gray-whale-gin"]'),null);
    assert.match(training.$('.card-training-match').textContent,/0.75 oz Grey Whale Gin/);
  }finally{training.close();}
});

test('original mapped library products are directly actionable on the exact ingredient line, without a duplicate list',async()=>{
  const ui=await mount('?drink=pimp-chalice');
  try{
    const training=ui.$('#profileTraining');training.open=true;
    const lines=[...training.querySelectorAll('[data-training-field="ingredients"] li')];
    const grey=lines.find(li=>li.textContent==='0.75 oz Grey Whale Gin');
    assert.ok(grey,'original line remains byte-for-byte readable');
    const direct=grey.querySelector('.ingredient-reference-link[data-drink-id="gray-whale-gin"]');
    assert.ok(direct,'exact original line itself opens the library product');
    assert.equal(direct.dataset.referenceSource,'training');
    assert.match(direct.getAttribute('aria-label'),/Gray Whale Gin.*original training ingredient reference/);
    assert.equal(training.querySelectorAll('.ingredient-reference-link[data-drink-id="gray-whale-gin"]').length,1);
    assert.equal(training.querySelectorAll('[data-training-field="ingredients"] .ingredient-reference-link').length,2);
    assert.match(training.querySelector('[data-training-field="ingredients"]').textContent,/separate library references/i);
    ui.$('.profile-scroll').scrollTop=640;direct.focus();direct.click();
    assert.equal(ui.$('#profileTitle').textContent,'Gray Whale Gin');
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Pimp Chalice');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='gray-whale-gin');
    assert.equal(ui.win.document.activeElement.closest('li').textContent,'0.75 oz Grey Whale Gin');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.equal(ui.$('.profile-scroll').scrollTop,640);
  }finally{ui.close();}
});

test('every mapped supplemental ingredient is actionable at its original line and opens the exact note',async()=>{
  const ui=await mount('?drink=espresso-old-fashioned');
  try{
    ui.$('#profileTraining').open=true;
    const ingredients=ui.$('#profileTraining [data-training-field="ingredients"]');
    const {getBuildSheet}=await import('../js/build-sheets.js');
    const sheet=getBuildSheet({id:'espresso-old-fashioned',family:'Cocktail'});
    assert.deepEqual([...ingredients.querySelectorAll('li')].map(li=>li.textContent),sheet.text.ingredients);
    for(const [line,product] of [['.5 oz Hoodoo Chicory Liqueur','hoodoo-chicory'],['3 Drops Regans Orange Bitters','regans-orange-bitters']]){
      const row=[...ingredients.querySelectorAll('li')].find(li=>li.textContent===line);
      const direct=row.querySelector('button[data-profile-section="profileIngredientNotes"][data-profile-note="'+product+'"]');
      assert.ok(direct,line);
      direct.focus();direct.click();
      const note=ui.$('[data-product-note="'+product+'"]');
      await until(()=>ui.win.document.activeElement===note);
      assert.equal(ui.$('#profileIngredientNotes').open,true);
      assert.equal(ui.$('#profileTitle').textContent,'Espresso Old Fashioned');
      assert.match(note.textContent,/Original training page 2/);
    }
    assert.equal(ingredients.querySelectorAll('.training-inline-product-note[data-profile-note]').length,2);
    assert.match(ingredients.textContent,/underlined.*product notes/i);
  }finally{ui.close();}
});

test('product notes return directly to the exact original training field and line without changing routes',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    const note=ui.$('[data-product-note="angostura-aromatic-bitters"]');
    ui.$('#profileIngredientNotes').open=true;
    const direct=note.querySelector('button[data-profile-section="profileTraining"][data-training-note="angostura-aromatic-bitters"]');
    assert.ok(direct,'note can return to its exact source line');
    assert.equal(direct.dataset.trainingField,'presentation');
    const route=ui.win.location.href;
    direct.focus();direct.click();
    const target=ui.$('#profileTraining [data-training-field="presentation"] [data-profile-note="angostura-aromatic-bitters"]');
    await until(()=>ui.win.document.activeElement===target);
    assert.equal(target.textContent,'2 Dashes Angostura Bitters');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.equal(ui.win.location.href,route);
    assert.equal(ui.$('#profileTitle').textContent,'Fortunate Son');
    assert.equal(ui.$('#profileTraining [data-training-field="ingredients"] [data-profile-note="angostura-aromatic-bitters"]'),null);
  }finally{ui.close();}
  const menuOnly=await mount('?drink=blantons-private-barrel-old-fashioned');
  try{
    assert.equal(menuOnly.$('[data-product-note="angostura-aromatic-bitters"] [data-training-note]'),null);
  }finally{menuOnly.close();}
});

test('dated supplementary tastings remain visibly separate from the existing catalog and link the exact independent review',async()=>{
  const cases=[
    ['licor-43-original',/2012.*historical/i,/syrup.*vanilla.*toffee.*cocoa/is,'https://www.diffordsguide.com/beer-wine-spirits/1632/licor-43-original'],
    ['stgermain-elderflower-liqueur',/2023.*sample/i,/lychee.*syrup.*gooseberry/is,'https://www.diffordsguide.com/beer-wine-spirits/182/st-germain-elderflower-liqueur'],
    ['amaro-nonino-quintessentia',/March 2026.*sample date not stated/i,/apricot.*caramel.*gentian/is,'https://www.diffordsguide.com/beer-wine-spirits/6682/amaro-nonino-quintessentia'],
  ];
  for(const [id,date,notes,url] of cases){
    const ui=await mount('?drink='+id);
    try{
      const supplemental=ui.$('#profileTasting [data-independent-tasting]');
      assert.ok(supplemental,id);
      assert.match(supplemental.textContent,date);
      assert.match(supplemental.textContent,notes);
      assert.match(supplemental.textContent,/not.*venue bottle/i);
      assert.equal(supplemental.querySelector('a').href,url);
      assert.match(supplemental.querySelector('a').getAttribute('aria-label'),/Difford.*review/i);
      assert.ok(ui.$('#profileTasting .tasting-prose'),'existing catalog stages remain');
      assert.equal(ui.$('#profileIngredientNotes [data-independent-tasting]'),null);
    }finally{ui.close();}
  }
  const unrelated=await mount('?drink=gray-whale-gin');
  try{assert.equal(unrelated.$('[data-independent-tasting]'),null);}finally{unrelated.close();}
});

test('legacy capitalized whiskey category deep link selects the unified tab and restores eight-profile collection on Back',async()=>{
  const ui=await mount('?family=Whiskey&category=American+Whiskey');
  try{
    const tab=ui.$('[data-category="American whiskey"]');
    assert.ok(tab);
    assert.equal(tab.getAttribute('aria-pressed'),'true');
    assert.match(tab.getAttribute('aria-label'),/8 matching profiles/);
    assert.equal(ui.$('[data-category="American Whiskey"]'),null);
    assert.match(ui.$('#resultCount').textContent,/^8 profiles/);
    assert.equal(new URL(ui.win.location.href).searchParams.get('category'),'American whiskey');
    ui.click('[data-card-id="high-west-american-prairie"] .card-open');
    assert.ok(ui.$('#profileTitle').textContent.includes('High West American Prairie'));
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('[data-category="American whiskey"]').getAttribute('aria-pressed'),'true');
    assert.match(ui.$('#resultCount').textContent,/^8 profiles/);
    await until(()=>ui.win.document.activeElement.closest('[data-card-id]')?.dataset.cardId==='high-west-american-prairie');
    assert.equal(ui.win.document.activeElement.closest('[data-card-id]')?.dataset.cardId,'high-west-american-prairie');
  }finally{ui.close();}
});

test('additional dated market tastings and BTI source are visible without asserting venue strength',async()=>{
  for(const [id,label,href] of [
    ['campari',/2024 · 25% reference sample/,'https://www.diffordsguide.com/beer-wine-spirits/190/campari-bitter'],
    ['stoli-vanil',/2024 · 37.5% reference sample/,'https://www.diffordsguide.com/beer-wine-spirits/1178/stoli-vanilla-vodka'],
    ['santa-teresa-1796',/Beverage Testing Institute · March 25, 2026/,'https://www.tastings.com/Spirits-Review/Santa-Teresa-1796-Triple-Aged-Solera-Rum-Venezuela-05-01-2026.aspx'],
    ['amaro-di-angostura',/2015 historical sample/,'https://www.diffordsguide.com/beer-wine-spirits/5112/amaro-di-angostura'],
    ['luxardo-maraschino-originale',/June 2026 sample/,'https://www.diffordsguide.com/beer-wine-spirits/237/luxardo-maraschino-liqueur'],
  ]){
    const ui=await mount('?drink='+id);
    try{
      const note=ui.$('#profileTasting [data-independent-tasting]');
      assert.ok(note,id);assert.match(note.textContent,label);assert.equal(note.querySelector('a').href,href);
      assert.match(note.textContent,/not confirmation of the current venue bottle/);
      if(id==='campari'||id==='stoli-vanil')assert.match(ui.$('#profileService').textContent,/Check bottle label|Venue expression, release or market strength is not established/i);
      if(id==='santa-teresa-1796')assert.match(note.querySelector('a').getAttribute('aria-label'),/Beverage Testing Institute/);
    }finally{ui.close();}
  }
});

test('comparison shows separate dated independent tasting sources without substituting primary rows or mislabeling missing evidence',async()=>{
  const ui=await mount('?drink=campari');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Amaro di ANGOSTURA';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="amaro-di-angostura"]');
    const section=ui.$('#compareIndependentTasting');
    assert.ok(section);
    assert.match(section.textContent,/Campari.*25% reference sample.*Amaro di ANGOSTURA.*2015 historical sample/is);
    assert.deepEqual([...section.querySelectorAll('a')].map(a=>a.href),[
      'https://www.diffordsguide.com/beer-wine-spirits/190/campari-bitter',
      'https://www.diffordsguide.com/beer-wine-spirits/5112/amaro-di-angostura',
    ]);
    const rows=[...ui.$('#compareOutput').querySelectorAll('.compare-row')];
    assert.deepEqual(rows.slice(0,5).map(row=>row.querySelector('h4').textContent),['Palate','Aroma','Body','Finish','Strength reference']);
    assert.match(rows[2].textContent,/Not separately established/);
    assert.match(rows[4].textContent,/Check bottle label|not established/i);
    input.value='Aperol';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="aperol"]');
    assert.match(ui.$('#compareIndependentTasting').textContent,/Aperol.*No additional independent tasting reference in this library/is);
    assert.equal(ui.$('#compareIndependentTasting').querySelectorAll('a').length,1);
  }finally{ui.close();}
  const none=await mount('?drink=aperol');
  try{
    none.click('#profileSections > summary');none.click('[data-profile-section="profileCompare"]');
    const source=none.$('#compareSearch');source.value='Cynar';source.dispatchEvent(new none.win.Event('input',{bubbles:true}));
    none.click('[data-compare-id="cynar-70-proof"]');
    assert.equal(none.$('#compareIndependentTasting'),null);
  }finally{none.close();}
});

test('technique evidence links return to the exact original field and line without changing the active profile',async()=>{
  const ui=await mount('?drink=depeache-mode&training=1&trainingField=ice');
  try{
    const url=ui.win.location.href, notes=ui.$('#profileTrainingTerms');notes.open=true;
    const dirty=notes.querySelector('[data-technique-term="dirty-dump"]');
    const links=[...dirty.querySelectorAll('button[data-technique-source-line]')];
    assert.equal(links.length,2);
    for(const [field,line] of [['ice','Dirty Dump'],['build','Wet Shake (1”x1”), Dirty Dump']]){
      const link=links.find(x=>x.dataset.techniqueSourceField===field);
      assert.equal(link.dataset.techniqueSourceLine,line);
      link.focus();link.click();
      const target=ui.win.document.activeElement;
      assert.equal(target.tagName,'LI');
      assert.equal(target.closest('[data-training-field]').dataset.trainingField,field);
      assert.equal(target.textContent,line);
      assert.equal(ui.$('#profileTraining').open,true);
      assert.equal(ui.win.location.href,url);
    }
  }finally{ui.close();}
});

test('additive vocabulary release resumes exact legacy term practice and queues only the four newly eligible cards',async()=>{
  const {normalizeCatalog}=await import('../js/catalog.js');
  const {getTermStudyCards}=await import('../js/build-sheets.js');
  const catalog=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const pool=getTermStudyCards(catalog.filter(e=>e.family==='Cocktail'));
  const additions=new Set(['technique:strain','technique:stir','technique:muddle','technique:build-in-glass']);
  const old=pool.filter(c=>!additions.has(c.id));assert.equal(old.length,12);
  const oldKey=JSON.stringify(old.map(card=>[card.id,card.examples.map(e=>e.recipeId).sort()]).sort())+':'+old.map(c=>c.id).sort().join('|');
  const snap={key:oldKey,cards:old.slice(0,10).map(c=>c.id),remaining:old.slice(10).map(c=>c.id),revisit:[old[0].id],index:2,revealed:true,styleGuideOpen:false};
  const saved=round=>({'voodoo:study-session:v1':JSON.stringify({version:1,rounds:{terms:round}})});
  const ui=await mount('?family=Cocktail',{sessionStorage:saved(snap)});
  try{
    assert.match(ui.$('[data-action="study-start-terms"]').textContent,/Resume terms/);
    ui.click('[data-action="study-start-terms"]');
    assert.equal(ui.$('#studyQuestion').textContent,old[2].question);
    assert.ok(ui.$('#studyAnswer'));
    const updated=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds.terms;
    assert.deepEqual(updated.cards,snap.cards);assert.deepEqual(updated.revisit,snap.revisit);assert.equal(updated.index,2);
    assert.deepEqual(updated.remaining.slice(0,2),snap.remaining);
    assert.deepEqual(new Set(updated.remaining.slice(2)),additions);
    assert.equal(updated.termVersion,2);
  }finally{ui.close();}
  const narrow=await mount('?q=Fortunate+Son',{sessionStorage:saved(snap)});
  try{assert.doesNotMatch(narrow.$('[data-action="study-start-terms"]').textContent,/Resume/);}finally{narrow.close();}
  const current=await mount('?family=Cocktail',{sessionStorage:saved({...snap,termVersion:2})});
  try{assert.doesNotMatch(current.$('[data-action="study-start-terms"]').textContent,/Resume/);}finally{current.close();}
});
const sourceAction='[data-action="study-open-training-line"]';
function revealDirtyDump(ui,skipStart=false){
  if(!skipStart)ui.click('[data-action="study-start-terms"]');
  assert.equal(ui.$(sourceAction),null);
  if(!/Dirty dump/i.test(ui.$('#studyQuestion').textContent))ui.click('[data-action="study-next"]');
  assert.match(ui.$('#studyQuestion').textContent,/Dirty dump/i);
  ui.click('[data-action="study-reveal"]');
}
test('revealed technique practice opens the exact original field line and returns to the same source button',async()=>{
  const ui=await mount('?q=DePeache+Mode');
  try{
    const originalRoute=ui.win.location.search,storage=JSON.stringify(ui.win.localStorage);
    revealDirtyDump(ui);
    const checkpoint=ui.win.sessionStorage.getItem('voodoo:study-session:v1');
    const progress=ui.$('#studyProgress').textContent,question=ui.$('#studyQuestion').textContent;
    assert.equal(ui.win.document.querySelectorAll(sourceAction).length,2);
    for(const [field,line] of [['ice','Dirty Dump'],['build','Wet Shake (1”x1”), Dirty Dump']]){
      const trigger=ui.$(sourceAction+'[data-study-training-field="'+field+'"]');
      assert.ok(trigger);assert.equal(trigger.dataset.studyTrainingLine,line);
      trigger.focus();trigger.click();
      await until(()=>ui.win.document.activeElement.matches('li[data-training-technique-line]'));
      assert.equal(ui.$('#profileTitle').textContent,'DePeache Mode');
      const active=ui.win.document.activeElement;
      assert.equal(active.textContent,line);
      assert.equal(active.closest('[data-training-field]').dataset.trainingField,field);
      assert.equal(ui.$('#profileTraining').open,true);
      assert.match(ui.$('.profile-back').textContent,/Back to practice/i);
      assert.equal(JSON.stringify(ui.win.localStorage),storage);
      ui.click('.profile-back');
      await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(sourceAction));
      assert.equal(ui.win.document.activeElement.dataset.studyTrainingField,field);
      assert.equal(ui.win.document.activeElement.dataset.studyTrainingLine,line);
      assert.equal(ui.win.location.search,originalRoute);
      assert.equal(ui.$('#studyProgress').textContent,progress);
      assert.equal(ui.$('#studyQuestion').textContent,question);
      assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),checkpoint);
    }
  }finally{ui.close();}
});

test('technique study rejects modified source targets and a stale source action after a pending search',async()=>{
  const ui=await mount('?q=DePeache+Mode');
  try{
    revealDirtyDump(ui);
    const source=ui.$(sourceAction+'[data-study-training-field="ice"]');
    assert.ok(source);
    for(const [key,value] of [['recipeId','pimp-chalice'],['studyTrainingField','presentation'],['studyTrainingLine','Not a recorded line']]){
      const original=source.dataset[key];source.dataset[key]=value;source.click();
      assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
      source.dataset[key]=original;
    }
    const input=ui.$('#searchInput');input.value='Campari';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    source.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    assert.equal(ui.$('#studyPanel').hidden,true);
  }finally{ui.close();}
});

test('losing a Saved technique practice selection during source inspection returns safely to results',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?scope=favorites',{storage:{[key]:['depeache-mode']}});
  try{
    revealDirtyDump(ui);
    ui.click(sourceAction+'[data-study-training-field="ice"]');
    await until(()=>ui.$('#profileTraining').open);
    ui.win.localStorage.setItem(key,'[]');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#studyPanel').hidden,true);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$('#resultCount'));
    assert.match(ui.$('.empty-state h2').textContent,/Nothing saved yet/);
    assert.equal(ui.win.localStorage.getItem('nightcap:v2:recent'),null);
  }finally{ui.close();}
});
const ingredientStudyAction='[data-action="study-open-ingredient-note"]';
test('named product practice opens exact menu-only or training-backed product note and returns to unchanged card',async()=>{
  for(const fixture of [
    {query:'?q=Endless+Bloody+Mary',name:'Endless Bloody Mary',source:/Recorded menu ingredient/,product:null},
    {query:'?q=Fortunate+Son',name:'Fortunate Son',source:/Original training page 15/,product:'angostura-aromatic-bitters'},
  ]){
    const ui=await mount(fixture.query);
    try{
      const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.search;
      ui.click('[data-action="study-start-products"]');assert.equal(ui.$(ingredientStudyAction),null);
      ui.click('[data-action="study-reveal"]');
      const question=ui.$('#studyQuestion').textContent,checkpoint=ui.win.sessionStorage.getItem('voodoo:study-session:v1');
      const source=ui.$(ingredientStudyAction);assert.ok(source);
      const product=source.dataset.studyNoteId;
      if(fixture.product)assert.equal(product,fixture.product);
      assert.equal(source.dataset.studyNoteType,'product');
      source.click();
      const note=ui.$('[data-product-note="'+product+'"]');
      await until(()=>ui.win.document.activeElement===note);
      assert.equal(ui.$('#profileTitle').textContent,fixture.name);
      assert.equal(ui.$('#profileIngredientNotes').open,true);
      assert.match(note.textContent,fixture.source);
      if(!fixture.product)assert.doesNotMatch(note.textContent,/Original training page/);
      assert.equal(JSON.stringify(ui.win.localStorage),before);
      ui.click('.profile-back');
      await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(ingredientStudyAction));
      assert.equal(ui.win.document.activeElement.dataset.studyNoteId,product);
      assert.equal(ui.$('#studyQuestion').textContent,question);assert.ok(ui.$('#studyAnswer'));
      assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),checkpoint);
      assert.equal(ui.win.location.search,route);
    }finally{ui.close();}
  }
});

test('ingredient vocabulary practice opens the exact general ingredient note without substituting another product',async()=>{
  const ui=await mount('?q=Pimp+Chalice');
  try{
    const before=JSON.stringify(ui.win.localStorage);
    ui.click('[data-action="study-start-terms"]');
    for(let i=0;i<4&&!/Yuzu/i.test(ui.$('#studyQuestion').textContent);i++)ui.click('[data-action="study-next"]');
    assert.match(ui.$('#studyQuestion').textContent,/Yuzu/i);
    ui.click('[data-action="study-reveal"]');
    const source=ui.$(ingredientStudyAction);assert.ok(source);
    assert.equal(source.dataset.studyNoteId,'yuzu');assert.equal(source.dataset.studyNoteType,'ingredient');
    for(const [key,value] of [['studyNoteId','orgeat'],['studyNoteType','product'],['recipeId','fortunate-son']]){
      const original=source.dataset[key];source.dataset[key]=value;source.click();
      assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');source.dataset[key]=original;
    }
    source.click();
    const note=ui.$('[data-ingredient-term="yuzu"]');
    await until(()=>ui.win.document.activeElement===note);
    assert.equal(ui.$('#profileTitle').textContent,'Pimp Chalice');
    assert.match(note.textContent,/General ingredient term.*0.50 oz Yuzu Juice/is);
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(ingredientStudyAction));
    assert.equal(ui.win.document.activeElement.dataset.studyNoteId,'yuzu');
    assert.match(ui.$('#studyQuestion').textContent,/Yuzu/i);assert.ok(ui.$('#studyAnswer'));
  }finally{ui.close();}
});

test('supplemental-only multi-recipe practice restores the exact recipe example after nested note inspection',async()=>{
  const ui=await mount('?q=Caff%C3%A8+Borghetti');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.search;
    ui.click('[data-action="study-start-products"]');ui.click('[data-action="study-reveal"]');
    const choices=[...ui.win.document.querySelectorAll(ingredientStudyAction)];
    assert.deepEqual(new Set(choices.map(x=>x.dataset.recipeId)),new Set(['hooo-lawd','the-big-lebowski','turbo-lover-espresso-martini']));
    ui.click(ingredientStudyAction+'[data-recipe-id="the-big-lebowski"]');
    await until(()=>ui.win.document.activeElement===ui.$('[data-product-note="caffe-borghetti"]'));
    assert.match(ui.$('[data-product-note="caffe-borghetti"]').textContent,/1.5 oz Borghetti/);
    const related=ui.$('[data-product-note="caffe-borghetti"] [data-drink-id="hooo-lawd"]');
    assert.ok(related);related.click();
    await until(()=>ui.$('#profileTitle').textContent==='Hooo Lawd');
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='The Big Lebowski');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.matches(ingredientStudyAction));
    assert.equal(ui.win.document.activeElement.dataset.recipeId,'the-big-lebowski');
    assert.equal(ui.win.location.search,route);
    assert.match(ui.$('#studyQuestion').textContent,/Caffè Borghetti/);
    assert.ok(ui.$('#studyAnswer'));
  }finally{ui.close();}
});

const toggleExamples='[data-action="study-toggle-examples"]';
const checkpointKey='voodoo:study-session:v1';
function strainCheckpoint(){
  const catalog=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const pool=getTermStudyCards(catalog.filter(e=>e.family==='Cocktail'));
  const strain=pool.find(c=>c.id==='technique:strain');
  assert.equal(strain.examples.length,12);
  const fullKey=JSON.stringify(pool.map(c=>[c.id,c.examples.map(e=>e.recipeId).sort()]).sort())+':'+pool.map(c=>c.id).sort().join('|');
  const other=pool.filter(c=>c!==strain);
  return {strain,checkpoint:{version:1,rounds:{terms:{key:fullKey,cards:[strain.id,...other.slice(0,9).map(c=>c.id)],remaining:other.slice(9).map(c=>c.id),revisit:[],index:0,revealed:true,styleGuideOpen:false,termVersion:2}}}};
}
test('revealed source examples can expand beyond three and retain the exact later source detour and checkpoint',async()=>{
  const {strain,checkpoint}=strainCheckpoint();
  const ui=await mount('?family=Cocktail',{sessionStorage:{[checkpointKey]:JSON.stringify(checkpoint)}});
  let expandedCheckpoint;
  try{
    ui.click('[data-action="study-start-terms"]');
    assert.match(ui.$('#studyQuestion').textContent,/Strain/);
    const examples=()=>[...ui.$('#studyAnswer').querySelectorAll('.note-group')];
    assert.equal(examples().length,3);
    const toggle=ui.$(toggleExamples);assert.ok(toggle);assert.equal(toggle.getAttribute('aria-expanded'),'false');
    ui.click(toggleExamples);
    assert.equal(examples().length,12);
    assert.equal(ui.$(toggleExamples).getAttribute('aria-expanded'),'true');
    assert.equal(ui.win.document.activeElement,ui.$(toggleExamples));
    assert.equal(ui.$('#studyProgress').textContent,'1 of 10 · General vocabulary');
    expandedCheckpoint=ui.win.sessionStorage.getItem(checkpointKey);
    assert.equal(JSON.parse(expandedCheckpoint).rounds.terms.examplesExpanded,true);
    const later=strain.examples[3],ref=later.lines[0];
    const link=[...examples()[3].querySelectorAll('[data-action="study-open-training-line"]')].find(b=>b.dataset.studyTrainingLine===ref.line);
    assert.ok(link);link.click();
    await until(()=>ui.win.document.activeElement.matches('li[data-training-technique-line]'));
    assert.equal(ui.$('#profileTitle').textContent,later.recipeName);
    assert.equal(ui.win.document.activeElement.textContent,ref.line);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement.dataset.recipeId===later.recipeId);
    assert.equal(examples().length,12);
    assert.equal(ui.win.sessionStorage.getItem(checkpointKey),expandedCheckpoint);
    ui.click(toggleExamples);
    assert.equal(examples().length,3);
    assert.equal(ui.$(toggleExamples).getAttribute('aria-expanded'),'false');
    assert.equal(JSON.parse(ui.win.sessionStorage.getItem(checkpointKey)).rounds.terms.examplesExpanded,undefined);
    // A disconnected old source cannot act; the current collapsed content remains unchanged.
    link.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
  }finally{ui.close();}
  const recovered=await mount('?family=Cocktail',{sessionStorage:{[checkpointKey]:expandedCheckpoint}});
  try{
    recovered.click('[data-action="study-start-terms"]');
    assert.equal(recovered.$(toggleExamples).getAttribute('aria-expanded'),'true');
    assert.equal(recovered.$('#studyAnswer').querySelectorAll('.note-group').length,12);
    recovered.click('[data-action="study-next"]');
    assert.equal(recovered.$('#studyAnswer'),null);
    assert.equal(JSON.parse(recovered.win.sessionStorage.getItem(checkpointKey)).rounds.terms.examplesExpanded,undefined);
  }finally{recovered.close();}
});
