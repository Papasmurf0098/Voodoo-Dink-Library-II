import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { root, pause, until, mount } from './app-fixture.mjs';

function delayedFoodRecovery(){
  let calls=0,complete;
  return {
    fetch:async(path)=>path.includes('food')
      ? ++calls===1 ? new Response('',{status:503}) : new Promise(resolve=>{complete=resolve;})
      : new Response(readFileSync(new URL(path,root),'utf8')),
    started:()=>typeof complete==='function',
    finish:(ok=true)=>complete(ok ? new Response(readFileSync(new URL('data/food.json',root),'utf8')) : new Response('',{status:503}))
  };
}

test('food retry resolving while reading preserves profile and active comparison without moving focus',async()=>{
  const recovery=delayedFoodRecovery();
  const ui=await mount('?q=verdita',{fetch:recovery.fetch});
  try{
    ui.click('[data-action="retry-food"]');
    ui.click('[data-drink-id="verdita"]');
    await pause();
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');
    input.value='Blackberry Lemonade';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="blackberry-lemonade"]');
    const compare=ui.$('#compareOutput');
    const scroll=ui.$('.profile-scroll');
    const action=ui.$('[data-action="compare-open-profile"]');
    assert.equal(ui.$('.pairing-explore').disabled,true);
    action.focus();scroll.scrollTop=480;
    recovery.finish();
    await until(()=>ui.$('#foodStatus').hidden);
    await pause();
    assert.equal(ui.$('.profile-scroll'),scroll);
    assert.equal(ui.$('#compareSearch'),input);
    assert.equal(input.value,'Blackberry Lemonade');
    assert.equal(ui.$('#compareOutput'),compare);
    assert.equal(compare.dataset.compareId,'blackberry-lemonade');
    assert.equal(ui.win.document.activeElement,action);
    assert.equal(scroll.scrollTop,480);
    assert.equal(ui.$('.pairing-explore').disabled,false);
  }finally{ui.close();}
});

test('recovering a pending dish updates exact contextual pairing without replacing comparison or source disclosures',async()=>{
  const recovery=delayedFoodRecovery();
  const ui=await mount('?dish=jambalaya&q=blackberry',{fetch:recovery.fetch});
  try{
    ui.click('[data-action="retry-food"]');
    ui.click('[data-drink-id="blackberry-lemonade"]');
    await pause();
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileCompare"]');
    const search=ui.$('#compareSearch');
    search.value='Acqua Panna';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('#compareResults .compare-option');
    const comparison=ui.$('#compareOutput');
    const other=ui.$('[data-action="compare-open-profile"]');
    const matching=ui.$('[data-dish="jambalaya"].pairing-explore').closest('.pairing-group');
    const disclosure=matching.querySelector('details');
    disclosure.open=true;
    const summary=disclosure.querySelector('summary');
    summary.focus();
    ui.$('.profile-scroll').scrollTop=650;
    recovery.finish();
    await until(()=>ui.$('#foodStatus').hidden);
    await pause();
    assert.equal(ui.$('#dishSelect').value,'jambalaya');
    assert.match(ui.$('#profileService').textContent,/Selected dish · Jambalaya/i);
    assert.equal(ui.$('.pairing-grid').firstElementChild,matching);
    assert.equal(matching.classList.contains('pairing-group--selected'),true);
    assert.equal(disclosure.open,true);
    assert.equal(ui.win.document.activeElement,summary);
    assert.equal(ui.$('#compareOutput'),comparison);
    assert.equal(ui.$('[data-action="compare-open-profile"]'),other);
    assert.match(comparison.textContent,/Selected dish · Jambalaya/);
    assert.equal(ui.$('.profile-scroll').scrollTop,650);
  }finally{ui.close();}
});

test('food retry does not steal active library search focus or resurrect a removed pending dish',async()=>{
  const recovery=delayedFoodRecovery();
  const ui=await mount('?dish=jambalaya',{fetch:recovery.fetch});
  try{
    ui.click('[data-action="retry-food"]');
    ui.click('[data-filter="dish"]');
    const search=ui.$('#searchInput');
    search.focus();search.value='blackberry';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(recovery.started);
    recovery.finish();
    await until(()=>ui.$('#foodStatus').hidden);
    await pause(130);
    assert.equal(ui.win.document.activeElement,search);
    assert.equal(search.value,'blackberry');
    assert.equal(ui.$('#dishSelect').value,'');
    assert.equal(new URL(ui.win.location.href).searchParams.has('dish'),false);
  }finally{ui.close();}
});

test('failed food retry cannot replace an active profile bookmark undo',async()=>{
  const recovery=delayedFoodRecovery();
  const ui=await mount('?q=verdita',{fetch:recovery.fetch,storage:{'nightcap:v2:favorites':['verdita']}});
  try{
    ui.click('[data-action="retry-food"]');
    ui.click('[data-drink-id="verdita"]');
    await pause();
    ui.click('#profilePanel [data-favorite-id="verdita"]');
    recovery.finish(false);
    await until(()=>!ui.$('[data-action="retry-food"]').disabled);
    assert.equal(ui.$('#toast [data-action="undo"]').hidden,false);
    assert.match(ui.$('#toastMessage').textContent,/Verdita/);
    assert.match(ui.$('#foodStatus').textContent,/still unavailable/);
    ui.click('#toast [data-action="undo"]');
    assert.equal(ui.$('#favoriteCount').textContent,'1');
  }finally{ui.close();}
});

test('source-backed style guide is optional, follows the selected category and preserves current filters',async()=>{
  const ui=await mount('?family=Whiskey');
  try{
    const guide=ui.$('#styleGuide');
    assert.ok(guide);
    assert.equal(guide.hidden,false);
    assert.equal(guide.open,false);
    ui.click('#styleGuide > summary');
    assert.equal(guide.open,true);
    assert.equal(guide.querySelectorAll('.style-guide-topic').length,4);
    const search=ui.$('#searchInput');search.value='oak';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await pause(150);
    assert.equal(guide.open,true);
    assert.equal(ui.$('#styleGuide'),guide);
    ui.click('.category-tab[data-category="Bourbon"]');
    assert.equal(guide.open,false);
    assert.equal(guide.querySelectorAll('.style-guide-topic').length,1);
    assert.match(guide.textContent,/51%.*corn/i);
    assert.match(guide.textContent,/straight designation, two years/i);
    assert.match(guide.textContent,/not.*bottle/i);
    assert.equal(ui.$('#searchInput').value,'oak');
    const url=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
    ui.click('#styleGuide > summary');
    assert.equal(ui.win.location.href,url);
    assert.equal(JSON.stringify(ui.win.localStorage),storage);
    ui.click('.category-tab[data-category="Japanese whisky"]');
    assert.equal(guide.hidden,true);
    assert.equal(guide.open,false);
  }finally{ui.close();}
});

test('agave style guide distinguishes tequila classes from mezcal methods using dated primary sources',async()=>{
  const ui=await mount('?family=Spirit&category=Tequila');
  try{
    const guide=ui.$('#styleGuide');
    ui.click('#styleGuide > summary');
    assert.equal(guide.querySelectorAll('.style-guide-topic').length,1);
    assert.match(guide.textContent,/reposado.*two months/i);
    assert.match(guide.textContent,/añejo.*one year/i);
    assert.match(guide.textContent,/ancestral/i);
    assert.ok(guide.querySelector('a[href*="dof.gob.mx"]'));
    assert.ok(guide.querySelector('a[href*="sidof.segob.gob.mx"]'));
    assert.match(guide.textContent,/2026-12-23/);
    const query=ui.win.location.search;
    ui.click('#styleGuide > summary');
    assert.equal(ui.win.location.search,query);
    ui.click('.family-tab[data-family="Cocktail"]');
    assert.equal(guide.hidden,true);
    assert.equal(guide.open,false);
  }finally{ui.close();}
});

test('wine guide separates still-wine production from sparkling labels and keeps the same collection',async()=>{
  const ui=await mount('?family=Wine');
  try{
    const guide=ui.$('#styleGuide');
    assert.equal(guide.hidden,false);
    ui.click('#styleGuide > summary');
    assert.equal(guide.querySelectorAll('.style-guide-topic').length,2);
    ui.click('.category-tab[data-category="Sparkling wine"]');
    assert.equal(guide.open,false);
    ui.click('#styleGuide > summary');
    assert.equal(guide.querySelectorAll('.style-guide-topic').length,1);
    assert.match(guide.textContent,/Champagne.*bottle/i);
    assert.match(guide.textContent,/extra dry.*brut/i);
    assert.match(guide.textContent,/non-vintage/i);
    assert.ok(guide.querySelector('a[href*="champagne.fr"]'));
    assert.equal(ui.win.location.search,'?family=Wine&category=Sparkling+wine');
    ui.click('.category-tab[data-category="Rose wine"]');
    assert.equal(guide.open,false);
    assert.match(guide.textContent,/skin contact/i);
    assert.ok(guide.querySelector('a[href*="oiv.int"]'));
    assert.doesNotMatch(guide.textContent,/extra dry/i);
  }finally{ui.close();}
});

test('beer and other spirit guides distinguish type, taste and label evidence without inventing bottle specifics',async()=>{
  const ui=await mount('?family=Beer');
  try{
    const guide=ui.$('#styleGuide');
    assert.equal(guide.hidden,false);
    ui.click('#styleGuide > summary');
    assert.match(guide.textContent,/IBU.*perceived bitterness/i);
    assert.match(guide.textContent,/hefeweizen/i);
    assert.ok(guide.querySelector('a[href*="brewersassociation.org"]'));
    ui.click('.family-tab[data-family="Spirit"]');
    ui.click('.category-tab[data-category="Gin"]');
    assert.match(guide.textContent,/juniper/i);
    assert.doesNotMatch(guide.textContent,/tequila/i);
    ui.click('.category-tab[data-category="Vodka"]');
    assert.match(guide.textContent,/not.*potatoes/i);
    ui.click('.category-tab[data-category="Rum"]');
    assert.match(guide.textContent,/color.*age/i);
    assert.match(guide.textContent,/sugarcane/i);
    ui.click('.category-tab[data-category="Aperitif"]');
    assert.equal(guide.hidden,true);
  }finally{ui.close();}
});

test('style recall uses existing practice controls and reveals exact sourced guide answers without writing data',async()=>{
  const ui=await mount('?family=Whiskey&category=Bourbon');
  try{
    const guide=ui.$('#styleGuide');
    ui.click('#styleGuide > summary');
    const start=ui.$('[data-action="study-start-style"]');
    assert.ok(start);
    assert.match(start.textContent,/8/);
    const route=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
    const answers=[...guide.querySelectorAll('dd')].map(node=>node.textContent);
    ui.click('[data-action="study-start-style"]');
    assert.equal(guide.hidden,true);
    assert.equal(ui.$('#catalogDeck').hidden,true);
    assert.equal(ui.$('#studyAnswer'),null);
    assert.equal(ui.win.document.activeElement,ui.$('#studyQuestion'));
    const questions=new Set(),seen=new Set();
    const {getStyleStudyCards}=await import('../js/style-guides.js');
    const cards=getStyleStudyCards('Whiskey','Bourbon');
    for(let i=0;i<8;i++){
      questions.add(ui.$('#studyQuestion').textContent);
      ui.click('[data-action="study-reveal"]');
      const answer=ui.$('#studyAnswer p').textContent;
      assert.ok(answers.includes(answer));
      seen.add(answer);
      const expected=cards.find(card=>card.question===ui.$('#studyQuestion').textContent);
      assert.equal(answer,expected.answer);
      assert.deepEqual([...ui.$('#studyAnswer').querySelectorAll('a')].map(link=>link.getAttribute('href')),expected.sources.map(source=>source.url));
      assert.match(ui.$('#studyAnswer').textContent,/2026-12-23/);
      assert.equal(ui.win.document.activeElement,ui.$('#studyAnswer'));
      ui.click('[data-action="study-next"]');
    }
    assert.equal(questions.size,8);
    assert.equal(seen.size,8);
    assert.equal(ui.$('#studyQuestion').textContent,'Round complete');
    ui.click('[data-action="study-exit"]');
    assert.equal(guide.hidden,false);
    assert.equal(guide.open,true);
    assert.equal(ui.win.document.activeElement,start);
    assert.equal(ui.win.location.href,route);
    assert.equal(JSON.stringify(ui.win.localStorage),storage);
  }finally{ui.close();}
});

test('style practice is capped, remains category-scoped during search and exits on category change',async()=>{
  const ui=await mount('?family=Whiskey');
  try{
    const guide=ui.$('#styleGuide');
    ui.click('#styleGuide > summary');
    ui.click('[data-action="study-start-style"]');
    assert.match(ui.$('#studyProgress').textContent,/1 of 10/);
    const question=ui.$('#studyQuestion').textContent;
    const search=ui.$('#searchInput');
    search.value='impossible-search-fixture';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await pause(130);
    assert.equal(ui.$('#studyQuestion').textContent,question);
    const seen=new Set();
    for(let i=0;i<10;i++){
      seen.add(ui.$('#studyQuestion').textContent);
      assert.equal(ui.$('#studyAnswer'),null);
      ui.click('[data-action="study-next"]');
    }
    assert.equal(seen.size,10);
    ui.click('[data-action="study-exit"]');
    assert.equal(guide.open,true);
    ui.click('[data-action="study-start-style"]');
    ui.click('.category-tab[data-category="Bourbon"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(guide.hidden,false);
    assert.equal(guide.open,false);
    assert.match(guide.textContent,/Bourbon vs. rye/);
  }finally{ui.close();}
});

test('Escape returns to the style guide and existing tasting practice remains independent',async()=>{
  const ui=await mount('?family=Whiskey&category=Bourbon');
  try{
    ui.click('#styleGuide > summary');
    ui.click('[data-action="study-start-style"]');
    ui.$('#studyQuestion').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.win.document.activeElement,ui.$('[data-action="study-start-style"]'));
    ui.click('[data-action="study-start"]');
    assert.notEqual(ui.$('#studyTitle').textContent,'Style practice');
    assert.equal(ui.$('[data-action="study-start-style"]').disabled,true);
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.$('[data-action="study-start-style"]').disabled,false);
  }finally{ui.close();}
});

test('flavor-filtered cards show the actual matching note, including texture and conditional recipe scope',async()=>{
  const ui=await mount('?family=Whiskey&flavor=Creamy&q=redbreast+12');
  try{
    const card=ui.$('[data-card-id="redbreast-12-year"]');
    assert.ok(card);
    assert.match(card.querySelector('.card-flavor-match').textContent,/Creamy.*Body.*Silky/is);
    ui.click('[data-filter="flavor"]');
    assert.equal(ui.$('.card-flavor-match'),null);
  }finally{ui.close();}
  const recipe=await mount('?family=Cocktail&flavor=Citrus&q=happy+hour+margarita');
  try{
    const card=recipe.$('[data-card-id="happy-hour-margarita"]');
    assert.ok(card);
    assert.match(card.querySelector('.card-flavor-match').textContent,/expectation/i);
    assert.match(card.querySelector('.card-flavor-match').textContent,/only if conventional recipe/i);
  }finally{recipe.close();}
});

test('flavor context rerenders even when the result identities are exactly unchanged',async()=>{
  const ui=await mount('?q=redbreast+12');
  try{
    const first=ui.$('[data-card-id="redbreast-12-year"]');
    assert.ok(first);
    assert.equal(first.querySelector('.card-flavor-match'),null);
    const select=ui.$('#flavorSelect');select.value='Creamy';
    select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    const filtered=ui.$('[data-card-id="redbreast-12-year"]');
    assert.ok(filtered);
    assert.match(filtered.querySelector('.card-flavor-match').textContent,/Body.*Silky/is);
    assert.notEqual(first,filtered);
    ui.click('[data-filter="flavor"]');
    assert.equal(ui.$('[data-card-id="redbreast-12-year"] .card-flavor-match'),null);
  }finally{ui.close();}
});

test('explicit header search submission immediately reaches results without dropping filters', async()=>{
  const ui=await mount('?family=Whiskey');
  try {
    const input=ui.$('#searchInput');
    const form=input.closest('form');
    assert.ok(form,'search is a submit-capable form');
    assert.equal(input.getAttribute('enterkeyhint'),'search');
    const scrolls=[];
    ui.$('#resultCount').scrollIntoView=options=>scrolls.push(options);
    input.focus(); input.value='verdita';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.equal(ui.win.document.activeElement,input);
    assert.equal(scrolls.length,0,'typing never navigates');
    form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    assert.equal(scrolls.length,1);
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Whiskey');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'verdita');
    await pause(120);
    assert.equal(scrolls.length,1,'no second deferred navigation');
  } finally {ui.close();}
});

test('widening a scoped search retains the words and search mode, not restrictive filters', async()=>{
  const ui=await mount('?family=Whiskey&scope=favorites&confidence=High&flavor=Smoke&training=1&q=verdita&sort=name-desc');
  try {
    const widen=ui.$('[data-action="search-all"]');
    assert.ok(widen && !widen.closest('[hidden]'));
    assert.match(widen.textContent,/all training sheets/i);
    ui.click('[data-action="search-all"]');
    const params=new URL(ui.win.location.href).searchParams;
    assert.equal(params.get('q'),'verdita'); assert.equal(params.get('training'),'1');
    assert.equal(params.get('sort'),'name-desc');
    for(const key of ['family','category','scope','confidence','flavor','dish','menu','strength','pairings','caveats']) assert.equal(params.has(key),false,key);
    assert.equal(ui.$('#searchInput').value,'verdita');
    assert.ok(ui.$('[data-drink-id="verdita"]'));
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    assert.equal(ui.$('#searchScopeNotice').hidden,true);
  } finally {ui.close();}
});

test('scoped search widening is available even for nonempty results and commits pending words', async()=>{
  const ui=await mount('?family=Cocktail&q=old%20fashioned');
  try {
    assert.ok(parseInt(ui.$('#resultCount').textContent)>0);
    assert.equal(ui.$('#searchScopeNotice').hidden,false);
    const input=ui.$('#searchInput'); input.value='elijah craig';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-action="search-all"]');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'elijah craig');
    assert.ok(parseInt(ui.$('#resultCount').textContent)>0);
    assert.equal(ui.$('#searchScopeNotice').hidden,true);
    await pause(120);
    assert.equal(ui.$('#searchInput').value,'elijah craig');
  } finally {ui.close();}
});

test('submitting during IME composition does not commit partial text or steal focus', async()=>{
  const ui=await mount('?family=Spirit');
  try {
    const input=ui.$('#searchInput'); input.focus();
    input.dispatchEvent(new ui.win.CompositionEvent('compositionstart',{bubbles:true}));
    input.value='partial'; input.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true,isComposing:true}));
    const form=input.closest('form'); assert.ok(form);
    form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
    assert.equal(ui.win.document.activeElement,input);
    assert.equal(new URL(ui.win.location.href).searchParams.has('q'),false);
    input.value='grey goose'; input.dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true}));
    form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'grey goose');
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  } finally {ui.close();}
});

test('explicit search button returns from practice without changing saved or recent data', async()=>{
  const ui=await mount('?family=Whiskey&category=Bourbon');
  try {
    ui.click('[data-action="study-start"]');
    assert.equal(ui.$('#catalogDeck').hidden,true);
    const input=ui.$('#searchInput'); input.value='elijah craig';
    const before=[...Array(ui.win.localStorage.length)].map((_,i)=>ui.win.localStorage.key(i)).sort().map(key=>[key,ui.win.localStorage.getItem(key)]);
    ui.click('#librarySearch button[type="submit"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.$('#catalogDeck').hidden,false);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'elijah craig');
    const after=[...Array(ui.win.localStorage.length)].map((_,i)=>ui.win.localStorage.key(i)).sort().map(key=>[key,ui.win.localStorage.getItem(key)]);
    assert.deepEqual(after,before);
  } finally {ui.close();}
});

test('pending query cannot open an outdated result or create a recent record',async()=>{
  const ui=await mount('?family=Cocktail');
  try {
    const stale=ui.$('.card-open');
    assert.notEqual(stale.dataset.drinkId,'the-grinch');
    const input=ui.$('#searchInput');input.value='grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    stale.focus();stale.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(el=>el.dataset.drinkId),['the-grinch']);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    assert.equal(ui.win.localStorage.getItem('nightcap:v2:recent'),null);
  }finally{ui.close();}
});

test('pending query cannot bookmark an outdated card, but an exact remaining target still saves',async()=>{
  const ui=await mount('?family=Cocktail');
  try {
    const stale=ui.$('.card-save');
    const input=ui.$('#searchInput');input.value='grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    stale.focus();stale.click();
    assert.equal(ui.$('#favoriteCount').textContent,'0');
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    const exact=ui.$('.card-save');assert.equal(exact.dataset.favoriteId,'the-grinch');
    input.value='the grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    exact.focus();exact.click();
    assert.equal(ui.$('#favoriteCount').textContent,'1');
    assert.equal(ui.$('.card-save').getAttribute('aria-pressed'),'true');
    assert.equal(ui.win.document.activeElement,ui.$('.card-save'));
  }finally{ui.close();}
});

test('a pending query that still contains the clicked drink opens it and restores the refreshed collection',async()=>{
  const ui=await mount('?family=Cocktail');
  try {
    const target=ui.$('[data-drink-id="the-grinch"]');
    assert.ok(target);
    const input=ui.$('#searchInput');input.value='grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    target.focus();target.click();
    assert.equal(ui.$('#profileTitle').textContent,'The Grinch');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    await pause();
    assert.equal(ui.win.document.activeElement,ui.$('.card-open'));
    assert.equal(ui.$('.card-open').dataset.drinkId,'the-grinch');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'grinch');
  }finally{ui.close();}
});

test('Discover commits pending search results before opening, including empty selection',async()=>{
  const ui=await mount();
  try {
    const input=ui.$('#searchInput');input.value='absolutely-no-such-drink-12345';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('.stage-header [data-action="random"]');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    input.value='grinch';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    // Keyboard Discover is still available with the currently empty deck.
    ui.$('#resultCount').focus();
    ui.$('#resultCount').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'r',bubbles:true}));
    assert.equal(ui.$('#profileTitle').textContent,'The Grinch');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
  }finally{ui.close();}
});

test('family navigation during an unfinished debounce retains the query on Back',async()=>{
  const ui=await mount('?family=Cocktail');
  try {
    const input=ui.$('#searchInput'); input.value='grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('.family-tab[data-family="Whiskey"]');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    ui.win.history.back();
    await until(()=>new URL(ui.win.location.href).searchParams.get('family')==='Cocktail');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'grinch');
    assert.equal(ui.$('#searchInput').value,'grinch');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
  }finally{ui.close();}
});

test('pending search prevents an obsolete dish example from opening outside the current selection',async()=>{
  const ui=await mount('?dish=roast-chicken');
  try {
    const details=ui.$('#dishExamples');
    assert.equal(details.hidden,false);
    details.open=true;
    const example=ui.$('.dish-example-open');assert.ok(example);
    const input=ui.$('#searchInput');input.value='grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    example.focus();example.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(details.hidden,true);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  }finally{ui.close();}
});

test('an exact whiskey name exposes only matching educational label terms with scoped sources, not a bottle claim', async()=>{
  const ui=await mount('?drink=henry-mckenna-single-barrel-bottled-in-bond-10-year');
  try {
    const details=ui.$('#profileLabelTerms');
    assert.ok(details); assert.equal(details.open,false);
    ui.click('#profileLabelTerms > summary');
    assert.equal(details.open,true);
    assert.deepEqual([...details.querySelectorAll('dt')].map(n=>n.textContent),['Bottled in bond','Age statement','Single barrel vs. small batch']);
    assert.match(details.textContent,/library name.*not.*bottle/i);
    assert.match(details.textContent,/100 proof/i);
    assert.ok(details.querySelector('a[href*="subpartF"]'));
    assert.ok(details.querySelector('a[href*="sec5-74"]'));
    assert.ok(details.querySelector('a[href*="fourrosesbourbon.com"]'));
    assert.doesNotMatch(details.textContent,/Distilled vs. bottled by/);
    const route=ui.win.location.href;
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileLabelTerms"]');
    assert.equal(ui.win.document.activeElement,details);
    assert.equal(ui.win.location.href,route);
    ui.click('.related-card');
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent.includes('Henry McKenna'));
    assert.equal(ui.$('#profileLabelTerms').open,true);
  }finally{ui.close();}
});

test('irrelevant label education is absent from unrelated whiskey and cocktail profiles',async()=>{
  for(const id of ['redbreast-12-year','verdita']){
    const ui=await mount('?drink='+id);
    try {
      assert.ok(ui.$('#profileTitle'));
      assert.equal(ui.$('#profileLabelTerms'),null);
      assert.equal(ui.$('[data-profile-section="profileLabelTerms"]'),null);
    }finally{ui.close();}
  }
});

test('service brief separates explicit recipe differences from the original training lines',async()=>{
  for(const [id,menu,training] of [['the-big-lebowski',/coconut cream/i,/1 oz Whipped Cream/],['breakfast-old-fashioned',/maple syrup/i,/1 Brown Sugar Cube/]]){
    const ui=await mount('?drink='+id);
    try{
      const contrast=ui.$('#profileService .recipe-contrast');
      assert.ok(contrast);assert.equal(contrast.dataset.kind,'difference');
      assert.match(contrast.querySelector('.recipe-menu').textContent,menu);
      assert.doesNotMatch(contrast.querySelector('.recipe-menu').textContent,training);
      assert.match(contrast.querySelector('.recipe-training').textContent,training);
      assert.doesNotMatch(contrast.querySelector('.recipe-training').textContent,menu);
      assert.equal(contrast.querySelector('.recipe-menu a').getAttribute('href'),'https://voodoobayou.com/menu/');
      assert.match(contrast.querySelector('.recipe-training a').getAttribute('href'),new RegExp(id+'\\.pdf$'));
      assert.match(contrast.textContent,/confirm/i);
    }finally{ui.close();}
  }
});

test('recipe specificity is not presented as a conflicting ingredient or measured heat',async()=>{
  for(const [id,menu,training] of [['saint-vallencourt',/orange blossom honey/i,/Honey Syrup/],['snake-oil-saloon',/Ancho Reyes/i,/Ancho Reyes Verde/],['gris-gris-rita',/Tony Chachere/i,/Gris Gris Rim/]]){
    const ui=await mount('?drink='+id);
    try{
      const contrast=ui.$('#profileService .recipe-contrast');
      assert.ok(contrast);
      assert.equal(contrast.dataset.kind,'specificity');
      assert.match(contrast.querySelector('.recipe-menu').textContent,menu);
      assert.match(contrast.querySelector('.recipe-training').textContent,training);
      assert.doesNotMatch(contrast.textContent,/definitely|guaranteed/i);
      assert.match(contrast.textContent,/confirm/i);
    }finally{ui.close();}
  }
});

test('the explicit nut warning belongs to Blanche Vol. 3 only, including training practice reveal',async()=>{
  const ui=await mount('?training=1&q=blanche%20devereaux%20vol%203');
  try{
    ui.click('[data-action="study-start-build"]');
    assert.equal(ui.$('#studyQuestion').textContent,'Blanche Devereaux Vol. 3');
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer .recipe-menu-context').textContent,/nut allergy/i);
    assert.match(ui.$('#studyAnswer .recipe-menu-context').textContent,/confirm/i);
    assert.doesNotMatch(ui.$('#studyAnswer [data-training-field="ingredients"]').textContent,/nut allergy/i);
    ui.click('[data-action="study-exit"]');
    ui.click('[data-drink-id="blanche-devereaux-vol-3"]');
    const contrast=ui.$('#profileService .recipe-contrast');
    assert.equal(contrast.dataset.kind,'menu-warning');
    assert.match(contrast.querySelector('.recipe-menu').textContent,/nut allergy/i);
    assert.match(contrast.querySelector('.recipe-training').textContent,/Blk Walnut/);
    assert.match(contrast.textContent,/not.*allergen|allergen.*not/i);
  }finally{ui.close();}
  const old=await mount('?drink=blanche-devereaux-vol-2');
  try{assert.equal(old.$('#profileService .recipe-contrast'),null);}finally{old.close();}
});

test('training field selector narrows results, exposes exact field lines, and opens that source section',async()=>{
  const ui=await mount('?training=1&q=mint');
  try{
    const select=ui.$('#trainingFieldSelect');assert.ok(select);assert.equal(select.closest('[hidden]'),null);
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    select.value='ingredients';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(ui.$('[data-filter="trainingField"]').textContent,/Ingredients/i);
    select.value='presentation';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    for(const card of ui.win.document.querySelectorAll('.card-training-match')){
      assert.match(card.textContent,/Glass \/ garnish/);
      assert.doesNotMatch(card.textContent,/Ingredients:/);
    }
    ui.click('.card-open');
    await until(()=>ui.win.document.activeElement?.dataset?.trainingField==='presentation');
    assert.equal(ui.$('#profileTraining').open,true);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#trainingFieldSelect').value,'presentation');
    assert.equal(new URL(ui.win.location.href).searchParams.get('trainingField'),'presentation');
    ui.click('[data-filter="trainingOnly"]');
    assert.equal(ui.$('#trainingFieldControl').hidden,true);
    assert.equal(ui.$('#trainingFieldSelect').disabled,true);
    assert.equal(new URL(ui.win.location.href).searchParams.has('trainingField'),false);
    assert.equal(ui.$('#searchInput').value,'mint');
  }finally{ui.close();}
});

test('training field preview refreshes even when all matching profile IDs stay identical',async()=>{
  const ui=await mount('?training=1&trainingField=build&q=pellet');
  try{
    const old=[...ui.win.document.querySelectorAll('.catalog-card')].map(c=>c.dataset.cardId);
    assert.equal(old.length,4);
    assert.match(ui.$('.card-training-match').textContent,/Build:/);
    const field=ui.$('#trainingFieldSelect');field.value='ice';field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.deepEqual([...ui.win.document.querySelectorAll('.catalog-card')].map(c=>c.dataset.cardId),old);
    assert.match(ui.$('.card-training-match').textContent,/Ice \/ method:/);
    assert.doesNotMatch(ui.$('.card-training-match').textContent,/Build:/);
    assert.equal(ui.$('#resultCount').textContent,'4 profiles');
    ui.click('[data-filter="trainingField"]');
    assert.equal(field.value,'');
    assert.equal(ui.$('#resultCount').textContent,'4 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.has('trainingField'),false);
  }finally{ui.close();}
});

test('widening a filtered training query preserves the chosen field, words and mode',async()=>{
  const ui=await mount('?family=Whiskey&training=1&trainingField=build&q=black+tape');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    ui.click('[data-action="search-all"]');
    assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(n=>n.dataset.drinkId),['espresso-old-fashioned']);
    assert.equal(ui.$('#trainingFieldSelect').value,'build');
    assert.equal(ui.$('#searchScopeNotice').hidden,true);
    assert.equal(new URL(ui.win.location.href).searchParams.get('trainingField'),'build');
    ui.click('[data-action="toggle-filters"]');
    ui.click('#trainingOnly');
    assert.equal(ui.$('#trainingFieldControl').hidden,true);
    ui.click('#trainingOnly');
    assert.equal(ui.$('#trainingFieldSelect').value,'');
    assert.equal(new URL(ui.win.location.href).searchParams.has('trainingField'),false);
  }finally{ui.close();}
});

test('family and category counts predict filtered navigation without replacing focused controls', async () => {
  const ui = await mount('?family=Cocktail&training=1&trainingField=presentation&q=mint');
  try {
    const family = ui.$('.family-tab[data-family="Cocktail"]');
    const all = ui.$('.family-tab[data-family="All"]');
    const category = ui.$('[data-category="All"]');
    assert.equal(family.querySelector('.family-tab__count').textContent,'3');
    assert.equal(all.querySelector('.family-tab__count').textContent,'3');
    assert.match(category.getAttribute('aria-label'),/3 matching profiles/);
    assert.equal(ui.$('.family-tab[data-family="Wine"] .family-tab__count').textContent,'0');
    assert.equal(ui.$('#familyCountHint').hidden,false);
    family.focus();
    ui.$('#trainingFieldSelect').value='ingredients';
    ui.$('#trainingFieldSelect').dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('.family-tab[data-family="Cocktail"]'),family);
    assert.equal(ui.$('[data-category="All"]'),category);
    assert.equal(ui.win.document.activeElement,family);
    assert.equal(family.querySelector('.family-tab__count').textContent,'0');
    assert.match(category.getAttribute('aria-label'),/0 matching profiles/);
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('.family-tab[data-family="Wine"]').getAttribute('aria-pressed'),'true');
    assert.match(ui.$('#resultCount').textContent,/^0 profiles/);
    ui.win.history.back();
    await until(()=>ui.$('.family-tab[data-family="Cocktail"]').getAttribute('aria-pressed')==='true');
    assert.equal(ui.$('.family-tab[data-family="Cocktail"]'),family);
    assert.equal(family.querySelector('.family-tab__count').textContent,'0');
  } finally { ui.close(); }
});

test('navigation counts stay accurate for private groups and cross-tab Saved changes', async () => {
  const favoriteKey='nightcap:v2:favorites', groupKey='nightcap:v2:saved-groups';
  const ui=await mount('?scope=favorites&family=Cocktail',{storage:{
    [favoriteKey]:['verdita','bourbon-peach-tea','the-grinch'],
    [groupKey]:[{name:'Subset',ids:['verdita','chopin-potato-vodka']}],
  }});
  try {
    const all=ui.$('.family-tab[data-family="All"]'), spirit=ui.$('.family-tab[data-family="Spirit"]');
    const count=button=>Number(button.querySelector('[data-nav-count]').textContent);
    assert.equal(count(all),3);
    const select=ui.$('#savedGroupSelect');
    select.value='subset';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(count(all),1);
    assert.equal(count(spirit),0); // dormant membership is not a saved profile
    ui.win.localStorage.setItem(favoriteKey,JSON.stringify(['verdita','chopin-potato-vodka']));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:favoriteKey,storageArea:ui.win.localStorage}));
    assert.equal(count(all),2);
    assert.equal(count(spirit),1);
    ui.click('.family-tab[data-family="Spirit"]');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.match(ui.$('[data-category="Vodka"]').getAttribute('aria-label'),/1 matching profile$/);
    assert.match(ui.$('[data-category="Gin"]').getAttribute('aria-label'),/0 matching profiles$/);
    ui.click('[data-category="Gin"]');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(count(spirit),1); // selecting the family again resets category
    ui.click('.family-tab[data-family="Spirit"]');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('.family-tab[data-family="All"]'),all);
    assert.ok(!ui.win.location.search.includes('subset'));
  } finally {ui.close();}
});

test('opening a profile merges fresh recent history rather than overwriting unseen tab views', async()=>{
  const key='nightcap:v2:recent';
  const ui=await mount('',{storage:{[key]:['verdita']}});
  try {
    ui.win.localStorage.setItem(key,JSON.stringify(['unavailable-future-id','the-grinch','verdita']));
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),['bourbon-peach-tea','unavailable-future-id','the-grinch','verdita']);
  }finally{ui.close();}
});

test('clear recent uses newest history and Undo keeps visits made after the clear',async()=>{
  const key='nightcap:v2:recent';
  const ui=await mount('?scope=recent',{storage:{[key]:['verdita']}});
  try {
    ui.win.localStorage.setItem(key,JSON.stringify(['the-grinch','verdita','unknown-future-id']));
    ui.click('[data-action="clear-recent"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),[]);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    ui.win.localStorage.setItem(key,JSON.stringify(['bourbon-peach-tea','the-grinch']));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    ui.click('[data-action="undo"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),['bourbon-peach-tea','the-grinch','verdita','unknown-future-id']);
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  }finally{ui.close();}
});

test('failed history clear is not reported as cleared and can be explicitly retried',async()=>{
  const key='nightcap:v2:recent';
  const ui=await mount('?scope=recent',{storage:{[key]:['verdita']}});
  try {
    const proto=ui.win.Storage.prototype, original=proto.setItem;
    let blocked=true;
    proto.setItem=function(k,v){if(blocked&&k===key)throw Error('quota');return original.call(this,k,v);};
    ui.click('[data-action="clear-recent"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),['verdita']);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('#toast [data-action="undo"]').hidden,true);
    assert.match(ui.$('#toastMessage').textContent,/could not clear/i);
    assert.equal(ui.$('#recentStatus').hidden,false);
    assert.equal(ui.$('[data-action="clear-recent"]').disabled,false);
    blocked=false;
    ui.click('[data-action="clear-recent"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),[]);
    assert.equal(ui.$('#recentStatus').hidden,true);
  }finally{ui.close();}
});

test('unreadable recent history is never replaced by a guessed list',async()=>{
  const key='nightcap:v2:recent';
  const ui=await mount('',{storage:{[key]:['verdita']}});
  try {
    ui.win.localStorage.setItem(key,'{broken');
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    assert.equal(ui.win.localStorage.getItem(key),'{broken');
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    ui.click('.view-chip[data-scope="recent"]');
    assert.equal(ui.$('#resultCount').textContent,'2 profiles');
    assert.match(ui.$('#recentStatus').textContent,/could not be read/i);
    ui.click('[data-action="clear-recent"]');
    assert.equal(ui.win.localStorage.getItem(key),'{broken');
    assert.match(ui.$('#toastMessage').textContent,/could not clear/i);
  }finally{ui.close();}
});

test('session-only views recover when storage returns, but a remote clear wins over old session history',async()=>{
  const key='nightcap:v2:recent';
  const ui=await mount('',{storage:{[key]:['verdita']}});
  try {
    const proto=ui.win.Storage.prototype, original=proto.setItem;
    let blocked=true;
    proto.setItem=function(k,v){if(blocked&&k===key)throw Error('quota');return original.call(this,k,v);};
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),['verdita']);
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    ui.click('.view-chip[data-scope="recent"]');
    assert.equal(ui.$('#resultCount').textContent,'2 profiles');
    assert.match(ui.$('#recentStatus').textContent,/session/);
    blocked=false;
    ui.click('[data-drink-id="verdita"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),['verdita','bourbon-peach-tea']);
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    blocked=true;
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    original.call(ui.win.localStorage,key,'[]');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(ui.$('#recentStatus').hidden,true);
    blocked=false;
    ui.click('.view-chip[data-scope="all"]');
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),['bourbon-peach-tea']);
  }finally{ui.close();}
});

test('empty training search clears restrictive filters but retains the selected source field',async()=>{
  const ui=await mount('?family=Wine&training=1&trainingField=ingredients&q=mint&sort=name-desc');
  try {
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const action=ui.$('.empty-state [data-action="recover-selection"]');
    assert.match(action.textContent,/25 training sheets/);
    ui.click('.empty-state [data-action="recover-selection"]');
    assert.equal(ui.$('#resultCount').textContent,'25 profiles');
    assert.equal(ui.win.location.search,'?sort=name-desc&training=1&trainingField=ingredients');
    assert.equal(ui.$('#trainingFieldSelect').value,'ingredients');
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    assert.ok(ui.$('.card-training-match'));
    ui.click('[data-action="toggle-filters"]');
    ui.click('#filterDrawer [data-action="clear-filters"]');
    assert.equal(ui.$('#resultCount').textContent,'359 profiles');
    assert.equal(ui.$('#trainingOnly').checked,false);
  }finally{ui.close();}
});

test('empty group search recovery preserves the private group and training corpus',async()=>{
  const ui=await mount('?scope=favorites&training=1&trainingField=presentation&q=impossible',{storage:{
    'nightcap:v2:favorites':['verdita','bourbon-peach-tea','the-grinch'],
    'nightcap:v2:saved-groups':[{name:'Private practice',ids:['verdita','the-grinch']}],
  }});
  try {
    const group=ui.$('#savedGroupSelect');
    group.value='private practice';group.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(ui.$('.empty-state [data-action="recover-selection"]').textContent,/1 training sheet in this group/);
    ui.click('.empty-state [data-action="recover-selection"]');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('#savedGroupSelect').value,'private practice');
    assert.equal(ui.$('.card-open').textContent,'Verdita');
    assert.equal(ui.$('#trainingFieldSelect').value,'presentation');
    assert.ok(!ui.win.location.search.includes('private'));
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  }finally{ui.close();}
});

test('empty training group can widen to saved sheets, not to all drinks',async()=>{
  const ui=await mount('?scope=favorites&training=1&trainingField=build',{storage:{
    'nightcap:v2:favorites':['verdita','the-grinch'],
    'nightcap:v2:saved-groups':[{name:'Seasonal',ids:['the-grinch']}],
  }});
  try {
    const group=ui.$('#savedGroupSelect');
    group.value='seasonal';group.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(ui.$('.empty-state p').textContent,/no original training sheet/i);
    assert.match(ui.$('.empty-state [data-action="recover-selection"]').textContent,/1 saved training sheet/i);
    ui.click('.empty-state [data-action="recover-selection"]');
    assert.equal(ui.$('#savedGroupSelect').value,'');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('.card-open').textContent,'Verdita');
    assert.equal(ui.win.location.search,'?scope=favorites&training=1&trainingField=build');
  }finally{ui.close();}
});

test('dormant private group offers all Saved, and empty training scope offers all training sheets',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?scope=favorites',{storage:{
    [key]:['verdita','the-grinch'],
    'nightcap:v2:saved-groups':[{name:'Seasonal',ids:['the-grinch']}],
  }});
  try {
    const group=ui.$('#savedGroupSelect');
    group.value='seasonal';group.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    ui.win.localStorage.setItem(key,JSON.stringify(['verdita']));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.match(ui.$('.empty-state h2').textContent,/No saved profiles in this group/);
    assert.match(ui.$('.empty-state [data-action="recover-selection"]').textContent,/1 saved profile/i);
    ui.click('.empty-state [data-action="recover-selection"]');
    assert.equal(ui.$('#savedGroupSelect').value,'');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('.card-open').textContent,'Verdita');
    ui.click('.card-save');
    ui.click('[data-action="toggle-filters"]');
    ui.$('#trainingOnly').click();
    assert.match(ui.$('.empty-state [data-action="recover-selection"]').textContent,/all 25 training sheets/i);
    ui.click('.empty-state [data-action="recover-selection"]');
    assert.equal(ui.$('#resultCount').textContent,'25 profiles');
    assert.equal(ui.win.location.search,'?training=1');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),[]);
  }finally{ui.close();}
});

test('marked tasting card can be reviewed again without a score, spoilers or storage changes',async()=>{
  const ui=await mount('?q=belle+glos+clark');
  try {
    const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.search;
    ui.click('[data-action="study-start"]');
    const question=ui.$('#studyQuestion').textContent;
    assert.equal(ui.$('[data-action="study-mark"]'),null);
    ui.click('[data-action="study-reveal"]');
    const answer=ui.$('#studyAnswer').textContent;
    ui.click('[data-action="study-mark"]');
    assert.equal(ui.$('#studyQuestion').textContent,'Round complete');
    assert.match(ui.$('[data-action="study-repeat"]').textContent,/Review 1 card again/);
    ui.click('[data-action="study-repeat"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.equal(ui.$('#studyAnswer'),null);
    assert.equal(ui.win.document.activeElement,ui.$('#studyQuestion'));
    ui.click('[data-action="study-reveal"]');
    assert.equal(ui.$('#studyAnswer').textContent,answer);
    ui.click('[data-action="study-next"]');
    assert.equal(ui.$('[data-action="study-repeat"]'),null);
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.win.location.search,route);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    assert.equal(ui.win.document.activeElement.dataset.action,'study-start');
  }finally{ui.close();}
});

test('build review subset contains only skipped and marked sheets once in original order',async()=>{
  const ui=await mount('?training=1&trainingField=build&q=pellet');
  try {
    const before=JSON.stringify(ui.win.localStorage);
    ui.click('[data-action="study-start-build"]');
    const first=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-next"]');
    const second=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-reveal"]');
    const secondAnswer=ui.$('#studyAnswer').textContent;
    ui.click('[data-action="study-mark"]');
    for(let i=0;i<2;i++){
      ui.click('[data-action="study-reveal"]');
      ui.click('[data-action="study-next"]');
    }
    assert.match(ui.$('[data-action="study-repeat"]').textContent,/Review 2 cards again/);
    ui.click('[data-action="study-repeat"]');
    assert.equal(ui.$('#studyQuestion').textContent,first);
    assert.match(ui.$('#studyProgress').textContent,/1 of 2/);
    assert.equal(ui.$('#studyAnswer'),null);
    ui.click('[data-action="study-reveal"]');
    assert.ok(ui.$('#studyAnswer a[href$=".pdf"]'));
    ui.click('[data-action="study-next"]');
    assert.equal(ui.$('#studyQuestion').textContent,second);
    assert.match(ui.$('#studyProgress').textContent,/2 of 2/);
    ui.click('[data-action="study-reveal"]');
    assert.equal(ui.$('#studyAnswer').textContent,secondAnswer);
    ui.click('[data-action="study-next"]');
    assert.equal(ui.$('[data-action="study-repeat"]'),null);
    ui.click('[data-action="study-exit"]');
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    assert.equal(ui.$('#trainingFieldSelect').value,'build');
  }finally{ui.close();}
});

test('pairing and style practice use the same optional review subset and restore their origins',async()=>{
  const pairing=await mount('?dish=garden-district-ceviche&q=casamigos+blanco');
  try{
    pairing.click('[data-action="study-start-pairing"]');
    const question=pairing.$('#studyQuestion').textContent;
    pairing.click('[data-action="study-next"]');
    pairing.click('[data-action="study-repeat"]');
    assert.equal(pairing.$('#studyQuestion').textContent,question);
    assert.match(pairing.$('#studyPanel').textContent,/Garden District Ceviche/);
    pairing.click('[data-action="study-reveal"]');
    assert.match(pairing.$('#studyAnswer').textContent,/Recorded pairing reason/);
    pairing.click('[data-action="study-exit"]');
    assert.equal(pairing.win.document.activeElement.dataset.action,'study-start-pairing');
  }finally{pairing.close();}
  const ui=await mount('?family=Whiskey&category=Bourbon');
  try {
    ui.$('#styleGuide').open=true;
    ui.click('[data-action="study-start-style"]');
    const first=ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-next"]');
    for(let i=1;i<8;i++){
      ui.click('[data-action="study-reveal"]');
      ui.click('[data-action="study-next"]');
    }
    assert.match(ui.$('[data-action="study-repeat"]').textContent,/Review 1 card again/);
    ui.click('[data-action="study-repeat"]');
    assert.equal(ui.$('#studyQuestion').textContent,first);
    assert.equal(ui.$('#styleGuide').hidden,true);
    ui.click('[data-action="study-reveal"]');
    assert.ok(ui.$('#studyAnswer a'));
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.$('#styleGuide').hidden,false);
    assert.equal(ui.$('#styleGuide').open,true);
    assert.equal(ui.win.document.activeElement.dataset.action,'study-start-style');
  }finally{ui.close();}
});

test('retrying a finished practice round first settles a pending changed search',async()=>{
  const ui=await mount('?q=belle+glos+clark');
  try{
    ui.click('[data-action="study-start"]');
    ui.click('[data-action="study-next"]');
    const input=ui.$('#searchInput');
    input.value='unmatchable';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-action="study-repeat"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(ui.$('#catalogDeck').hidden,false);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  }finally{ui.close();}
});

test('comparison identity search finds producer and category terms without searching tasting prose',async()=>{
  const ui=await mount('?drink=makers-mark');
  try {
    ui.$('#profileCompare').open=true;
    const input=ui.$('#compareSearch');
    const set=q=>{input.value=q;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
    set('suntory japanese');
    assert.match(ui.$('#compareStatus').textContent,/5 of 5 matches/);
    assert.match(ui.$('#compareResults').textContent,/Hakushu 12 Year/);
    assert.match(ui.$('#compareResults').textContent,/Suntory/);
    set('red wine');
    assert.match(ui.$('#compareStatus').textContent,/8 of 16 matches/);
    set('ripe cherry');
    assert.match(ui.$('#compareStatus').textContent,/No matching/);
  }finally{ui.close();}
});

test('comparison paging reaches every identity match and restores expanded search on Back',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    ui.$('#profileCompare').open=true;
    const input=ui.$('#compareSearch');
    input.value='buffalo trace';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    const choices=()=>[...ui.win.document.querySelectorAll('#compareResults .compare-option')];
    assert.equal(choices().length,8);
    assert.match(ui.$('#compareStatus').textContent,/8 of 26 matches/);
    const first=choices()[0];
    assert.match(first.textContent,/Buffalo Trace/);
    ui.click('[data-action="compare-more"]');
    assert.equal(choices().length,16);
    assert.equal(choices()[0],first);
    assert.equal(ui.win.document.activeElement,choices()[8]);
    ui.click('[data-action="compare-more"]');
    assert.equal(choices().length,24);
    ui.click('[data-action="compare-more"]');
    assert.equal(choices().length,26);
    assert.equal(new Set(choices().map(el=>el.dataset.compareId)).size,26);
    assert.equal(ui.$('[data-action="compare-more"]').hidden,true);
    const last=choices().at(-1), id=last.dataset.compareId;
    ui.click(`[data-compare-id="${id}"]`);
    assert.equal(ui.$('#compareOutput').dataset.compareId,id);
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>new URL(ui.win.location.href).searchParams.get('drink')===id);
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent.includes('Maker'));
    assert.equal(ui.$('#compareSearch').value,'buffalo trace');
    assert.equal(choices().length,26);
    assert.equal(ui.$('#compareOutput').dataset.compareId,id);
    assert.equal(ui.$('#compareStatus').textContent,'26 of 26 matches');
    assert.equal(ui.$('#favoriteCount').textContent,'0');
    const restored=ui.$('#compareSearch');
    restored.value='four roses';restored.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.equal(choices().length,4);
    assert.equal(ui.$('[data-action="compare-more"]').hidden,true);
  }finally{ui.close();}
});

test('comparison paging never commits partial composed text',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    ui.$('#profileCompare').open=true;
    const input=ui.$('#compareSearch');
    input.value='buffalo trace';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    input.dispatchEvent(new ui.win.CompositionEvent('compositionstart',{bubbles:true}));
    input.value='four roses';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-action="compare-more"]');
    assert.match(ui.$('#compareStatus').textContent,/8 of 26 matches/);
    input.dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true}));
    assert.match(ui.$('#compareStatus').textContent,/4 of 4 matches/);
    assert.equal(ui.$('[data-action="compare-more"]').hidden,true);
  }finally{ui.close();}
});

test('comparison dish selector groups exact shared and individual suggestions without changing the library dish',async()=>{
  const ui=await mount('?drink=makers-mark&dish=roast-chicken');
  try{
    const route=ui.win.location.search, before=JSON.stringify(ui.win.localStorage);
    ui.$('#profileCompare').open=true;
    const search=ui.$('#compareSearch');search.value='Woodford Reserve Rye';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="woodford-reserve-rye"]');
    const select=ui.$('#compareDishSelect'), output=ui.$('#compareOutput');
    assert.ok(select);
    const groups=[...select.querySelectorAll('optgroup')];
    assert.deepEqual(groups.map(group=>[group.label,[...group.children].map(o=>o.value)]),[
      ['Both drinks · 1',['roast-chicken']],
      ["Only Maker's Mark · 1",['waffles']],
      ['Only Woodford Reserve Rye · 1',['cornbread']],
    ]);
    assert.equal(select.value,'library');
    assert.match(ui.$('#comparePairingRow').textContent,/Selected dish · Brick Oven Roasted Chicken/);
    select.focus();select.value='waffles';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    const row=ui.$('#comparePairingRow');
    assert.match(row.textContent,/Selected dish · Chicken and Waffles/);
    assert.match(row.querySelectorAll('p')[0].textContent,/reference vanilla and fruit impressions/);
    assert.match(row.querySelectorAll('p')[1].textContent,/No reviewed suggestion for this dish/);
    assert.equal(ui.$('#compareOutput'),output);
    assert.equal(ui.$('#compareDishSelect'),select);
    assert.equal(ui.win.document.activeElement,select);
    assert.match(ui.$('#profileService').textContent,/Selected dish · Brick Oven Roasted Chicken/);
    assert.equal(ui.win.location.search,route);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    select.value='all';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(ui.$('#comparePairingRow').textContent,/Food pairing suggestions/);
    assert.match(ui.$('#comparePairingRow').textContent,/Famous Cornbread/);
    select.value='library';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(ui.$('#comparePairingRow').textContent,/Selected dish · Brick Oven Roasted Chicken/);
  }finally{ui.close();}
});

test('comparison-only dish survives a new second drink and Back but clear restores library context',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    ui.$('#profileCompare').open=true;
    const search=ui.$('#compareSearch');
    const choose=(q,id)=>{search.value=q;search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.click(`[data-compare-id="${id}"]`);};
    choose('Woodford Reserve Rye','woodford-reserve-rye');
    const select=ui.$('#compareDishSelect');
    select.value='cornbread';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    choose('Verdita','verdita');
    assert.equal(ui.$('#compareDishSelect').value,'cornbread');
    assert.match(ui.$('#comparePairingRow').textContent,/Selected dish · Famous Cornbread/);
    assert.equal((ui.$('#comparePairingRow').textContent.match(/No reviewed suggestion for this dish/g)||[]).length,2);
    const row=ui.$('#comparePairingRow').textContent;
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Verdita');
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent.includes('Maker'));
    assert.equal(ui.$('#compareDishSelect').value,'cornbread');
    assert.equal(ui.$('#comparePairingRow').textContent,row);
    assert.equal(ui.win.location.search,'?drink=makers-mark');
    ui.click('[data-action="compare-clear"]');
    const input=ui.$('#compareSearch');input.value='Woodford Reserve Rye';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="woodford-reserve-rye"]');
    assert.equal(ui.$('#compareDishSelect').value,'library');
    assert.match(ui.$('#comparePairingRow').textContent,/Food pairing suggestions/);
  }finally{ui.close();}
});

test('compare dish selector becomes available after a food retry without rebuilding comparison',async()=>{
  const recovery=delayedFoodRecovery();
  const ui=await mount('?q=verdita',{fetch:recovery.fetch});
  try{
    ui.click('[data-action="retry-food"]');
    ui.click('[data-drink-id="verdita"]');
    ui.$('#profileCompare').open=true;
    const search=ui.$('#compareSearch');search.value='Casamigos Blanco';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="casamigos-blanco"]');
    const output=ui.$('#compareOutput'), select=ui.$('#compareDishSelect');
    assert.equal(select.disabled,true);
    await until(recovery.started);
    recovery.finish();
    await until(()=>ui.$('#foodStatus').hidden);
    assert.equal(ui.$('#compareOutput'),output);
    assert.equal(ui.$('#compareDishSelect'),select);
    assert.equal(select.disabled,false);
    select.value='garden-district-ceviche';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(ui.$('#comparePairingRow').textContent,/Selected dish · Garden District Ceviche/);
    assert.match(ui.$('#comparePairingRow').textContent,/Lime and fresh herbs/);
    assert.match(ui.$('#comparePairingRow').textContent,/grapefruit and citrus/);
    assert.equal(ui.win.location.search.includes('dish='),false);
  }finally{ui.close();}
});

test('offline check reports no controller instead of implying the library is cached',async()=>{
  const ui=await mount('');
  try{
    Object.defineProperty(ui.win.navigator,'onLine',{value:false,configurable:true});
    ui.win.dispatchEvent(new ui.win.Event('offline'));
    assert.match(ui.$('#connectionStatus').textContent,/some resources may be unavailable/i);
    ui.click('[data-action="offline-check"]');
    assert.match(ui.$('#offlineCheckStatus').textContent,/not verified/i);
    assert.equal(ui.$('[data-action="offline-check"]').disabled,false);
  }finally{ui.close();}
});

test('offline check reports exact counts and ignores replies after the controlling worker changes',async()=>{
  let sw,reply;
  const ui=await mount('',{serviceWorker(win){
    win.MessageChannel=class{
      constructor(){this.port1={onmessage:null,close(){}};this.port2={send:data=>this.port1.onmessage?.({data})};}
    };
    sw=new win.EventTarget();
    sw.controller={postMessage:(data,ports)=>{assert.equal(data.type,'voodoo:offline-check');reply=result=>ports[0].send(result);}};
    const reg=new win.EventTarget();reg.waiting=null;reg.installing=null;sw.register=async()=>reg;
    return sw;
  }});
  try{
    const button=ui.click('[data-action="offline-check"]');
    assert.equal(button.disabled,true);
    reply({type:'voodoo:offline-status',ok:true,coreVerified:19,coreTotal:19,foodVerified:true,pdfVerified:2,pdfTotal:25});
    assert.match(ui.$('#offlineCheckStatus').textContent,/19\/19 core/);
    assert.match(ui.$('#offlineCheckStatus').textContent,/food menu verified/i);
    assert.match(ui.$('#offlineCheckStatus').textContent,/2\/25 original PDFs/);
    assert.equal(button.disabled,false);
    ui.click('[data-action="offline-check"]');
    reply({type:'voodoo:offline-status',ok:true,coreVerified:18,coreTotal:19,foodVerified:false,pdfVerified:0,pdfTotal:25});
    assert.match(ui.$('#offlineCheckStatus').textContent,/18\/19 core/);
    assert.match(ui.$('#offlineCheckStatus').textContent,/not fully verified/i);
    ui.click('[data-action="offline-check"]');
    const oldReply=reply;
    sw.controller={postMessage:()=>{}};
    sw.dispatchEvent(new ui.win.Event('controllerchange'));
    oldReply({type:'voodoo:offline-status',ok:true,coreVerified:19,coreTotal:19,foodVerified:true,pdfVerified:25,pdfTotal:25});
    assert.match(ui.$('#offlineCheckStatus').textContent,/check again/i);
    assert.doesNotMatch(ui.$('#offlineCheckStatus').textContent,/25\/25/);
    assert.equal(button.disabled,false);
  }finally{ui.close();}
});

test('save original PDF stays in profile and only confirms a matching controlling worker reply',async()=>{
  let sw,reply,requested;
  const ui=await mount('?q=verdita',{serviceWorker(win){
    win.MessageChannel=class{
      constructor(){this.port1={onmessage:null,close(){}};this.port2={send:data=>this.port1.onmessage?.({data})};}
    };
    sw=new win.EventTarget();sw.controller={postMessage:(data,ports)=>{requested=data;reply=result=>ports[0].send(result);}};
    const reg=new win.EventTarget();reg.waiting=null;reg.installing=null;sw.register=async()=>reg;
    return sw;
  }});
  try{
    ui.click('[data-drink-id="verdita"]');
    const button=ui.$('[data-action="save-pdf"]'),status=ui.$('#pdfSaveStatus'),route=ui.win.location.search;
    assert.ok(button);assert.ok(status);assert.equal(status.hidden,true);
    ui.click('[data-action="save-pdf"]');assert.equal(button.disabled,true);
    assert.equal(requested.type,'voodoo:save-pdf');assert.equal(requested.path,'assets/build-sheets/verdita.pdf');
    reply({type:'voodoo:pdf-status',path:requested.path,ok:false});
    assert.match(status.textContent,/not verified/i);assert.equal(button.disabled,false);
    ui.click('[data-action="save-pdf"]');
    reply({type:'voodoo:pdf-status',path:'assets/build-sheets/grasshopper.pdf',ok:true});
    assert.match(status.textContent,/not verified/i);
    ui.click('[data-action="save-pdf"]');
    reply({type:'voodoo:pdf-status',path:requested.path,ok:true});
    assert.match(status.textContent,/verified.*saved/i);assert.equal(ui.win.location.search,route);
    ui.click('[data-action="save-pdf"]');const oldReply=reply;
    sw.controller={postMessage:()=>{}};sw.dispatchEvent(new ui.win.Event('controllerchange'));
    oldReply({type:'voodoo:pdf-status',path:requested.path,ok:true});
    assert.match(status.textContent,/check again/i);assert.equal(button.disabled,false);
  }finally{ui.close();}
});

test('saving an original with no controlling worker never promises offline availability',async()=>{
  const ui=await mount('?q=verdita');
  try{
    ui.click('[data-drink-id="verdita"]');
    ui.click('[data-action="save-pdf"]');
    assert.match(ui.$('#pdfSaveStatus').textContent,/not verified offline/i);
    assert.equal(ui.$('[data-action="save-pdf"]').disabled,false);
    assert.ok(ui.$('.build-sheet-link[href="./assets/build-sheets/verdita.pdf"]'));
  }finally{ui.close();}
});

test('related and initial comparison cards explain documented overlap without implying substitution',async()=>{
  const ui=await mount('?drink=the-grinch');
  try{
    const grasshopper=ui.$('.related-card[data-drink-id="grasshopper"]');
    assert.ok(grasshopper);
    assert.match(grasshopper.querySelector('.related-reason').textContent,/Shared profile themes: Herbal, Creamy/);
    assert.match(ui.$('.related-section').textContent,/not interchangeable/i);
    const choice=ui.$('[data-compare-id="grasshopper"]');
    assert.match(choice.querySelector('.related-reason').textContent,/Herbal, Creamy/);
    const search=ui.$('#compareSearch');
    search.value='Grasshopper';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.equal(ui.$('[data-compare-id="grasshopper"] .related-reason'),null);
    search.value='';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.ok(ui.$('[data-compare-id="grasshopper"] .related-reason'));
  }finally{ui.close();}
});

test('sole RTD profile has no automatic cross-family suggestions but explicit comparison still works',async()=>{
  const ui=await mount('?drink=high-noon-black-cherry');
  try{
    assert.equal(ui.$('.related-card'),null);
    assert.equal(ui.$('#compareResults').children.length,0);
    assert.match(ui.$('#compareStatus').textContent,/No closely related RTD reference/i);
    const search=ui.$('#compareSearch');
    search.value='Verdita';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="verdita"]');
    assert.match(ui.$('#compareOutput').textContent,/Verdita/);
  }finally{ui.close();}
});

test('ingredient-only lookup toggles from broad results and shows exact recorded words',async()=>{
  const ui=await mount('?q=mint');
  try{
    assert.equal(ui.$('#resultCount').textContent,'40 profiles');
    ui.click('[data-action="ingredient-search"]');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('[data-action="ingredient-search"]').getAttribute('aria-pressed'),'true');
    assert.match(ui.$('#ingredientSearchControl').textContent,/not allergen verification/i);
    assert.equal(ui.$('#catalogDeck .catalog-card').dataset.cardId,'verdita');
    assert.match(ui.$('.card-ingredient-match').textContent,/mint/);
    assert.doesNotMatch(ui.$('.card-ingredient-match').textContent,/pear/);
    assert.match(ui.win.location.search,/ingredients=1/);
    ui.click('[data-action="ingredient-search"]');
    assert.equal(ui.$('#resultCount').textContent,'40 profiles');
    assert.equal(ui.win.location.search.includes('ingredients=1'),false);
  }finally{ui.close();}
});

test('ingredient search keeps corpus when widening filters and preserves alternative source wording',async()=>{
  const ui=await mount('?q=cream&family=Whiskey&ingredients=1');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(ui.$('[data-action="search-all"]').textContent,/ingredient references/i);
    ui.click('[data-action="search-all"]');
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    assert.match(ui.$('[data-card-id="the-big-lebowski"] .card-ingredient-match').textContent,/coconut cream \(menu\) OR whipped cream \(training sheet\)/);
    assert.match(ui.win.location.search,/ingredients=1/);
    ui.click('[data-drink-id="the-big-lebowski"]');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.match(ui.win.location.search,/ingredients=1/);
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  }finally{ui.close();}
});

test('empty ingredient results recover to source-listed profiles and switching training clears ingredient mode',async()=>{
  const ui=await mount('?q=ginger&ingredients=1');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(ui.$('[data-action="recover-selection"]').textContent,/34 profiles with ingredient references/);
    ui.click('[data-action="recover-selection"]');
    assert.equal(ui.$('#resultCount').textContent,'34 profiles');
    assert.match(ui.win.location.search,/ingredients=1/);
    ui.click('[data-action="toggle-filters"]');
    const checkbox=ui.$('#trainingOnly');checkbox.checked=true;checkbox.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'25 profiles');
    assert.equal(ui.$('#ingredientSearchControl').hidden,true);
    assert.equal(ui.win.location.search.includes('ingredients=1'),false);
    assert.match(ui.win.location.search,/training=1/);
  }finally{ui.close();}
});

test('revealed tasting card can inspect a profile and nested references without losing its round or writing history',async()=>{
  const ui=await mount('?q=belle+glos+clark');
  try{
    const route=ui.win.location.search,before=JSON.stringify(ui.win.localStorage);
    ui.click('[data-action="study-start"]');
    const question=ui.$('#studyQuestion').textContent;
    assert.equal(ui.$('[data-action="study-open-profile"]'),null);
    ui.click('[data-action="study-reveal"]');
    const answer=ui.$('#studyAnswer').textContent,progress=ui.$('#studyProgress').textContent;
    const trigger=ui.click('[data-action="study-open-profile"]');
    assert.equal(ui.$('#profileTitle').textContent,question);
    assert.match(ui.$('.profile-back').textContent,/Back to practice/i);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    ui.click('.related-card');
    assert.notEqual(ui.$('#profileTitle').textContent,question);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent===question);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===trigger);
    assert.equal(ui.win.location.search,route);
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.equal(ui.$('#studyAnswer').textContent,answer);
    assert.equal(ui.$('#studyProgress').textContent,progress);
    ui.click('[data-action="study-mark"]');
    ui.click('[data-action="study-repeat"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.equal(ui.$('#studyAnswer'),null);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
  }finally{ui.close();}
});

test('revealed build and pairing references open their relevant existing profile section',async()=>{
  const build=await mount('?q=verdita');
  try{
    build.click('[data-action="study-start-build"]');
    build.click('[data-action="study-reveal"]');
    build.click('[data-action="study-open-profile"]');
    await until(()=>build.win.document.activeElement===build.$('#profileTraining'));
    assert.equal(build.$('#profileTraining').open,true);
    build.win.document.activeElement.dispatchEvent(new build.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    await until(()=>build.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.ok(build.$('#studyAnswer'));
  }finally{build.close();}
  const pairing=await mount('?dish=garden-district-ceviche&q=casamigos+blanco');
  try{
    pairing.click('[data-action="study-start-pairing"]');
    pairing.click('[data-action="study-reveal"]');
    pairing.click('[data-action="study-open-profile"]');
    await until(()=>pairing.win.document.activeElement===pairing.$('#profilePairings'));
    assert.match(pairing.$('#profilePairings').textContent,/Garden District Ceviche/);
    pairing.win.history.back();
    await until(()=>pairing.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.match(pairing.$('#studyAnswer').textContent,/Recorded pairing reason/);
  }finally{pairing.close();}
});

test('general style card never offers an individual drink profile',async()=>{
  const ui=await mount('?family=Whiskey&category=Bourbon');
  try{
    ui.$('#styleGuide').open=true;
    ui.click('[data-action="study-start-style"]');
    ui.click('[data-action="study-reveal"]');
    assert.equal(ui.$('[data-action="study-open-profile"]'),null);
  }finally{ui.close();}
});

test('if a Saved practice selection disappears during inspection, closing returns safely to results',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?scope=favorites',{storage:{[key]:['the-grinch']}});
  try{
    ui.click('[data-action="study-start"]');
    ui.click('[data-action="study-reveal"]');
    ui.click('[data-action="study-open-profile"]');
    assert.match(ui.$('.profile-back').textContent,/Back to practice/i);
    ui.win.localStorage.setItem(key,'[]');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.match(ui.$('.profile-back').textContent,/Library/);
    assert.equal(ui.$('#profileTitle').textContent,'The Grinch');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#catalogDeck').hidden,false);
    assert.match(ui.$('.empty-state h2').textContent,/Nothing saved yet/);
    assert.equal(ui.win.localStorage.getItem('nightcap:v2:recent'),null);
  }finally{ui.close();}
});

test('broad matching cards expose exact ingredient and contextual pairing excerpts without inferred contents',async()=>{
  const ui=await mount('?q=coconut+cream');
  try{
    const actual=ui.$('[data-card-id="the-big-lebowski"] .card-search-excerpts');
    assert.match(actual.textContent,/Ingredient reference: coconut cream \(menu\) OR whipped cream \(training sheet\)/);
    const incidental=ui.$('[data-card-id="appleton-estate-12-year-old-rare-casks"] .card-search-excerpts');
    assert.match(incidental.textContent,/Pairing reason: .*dessert’s vanilla cream/);
    assert.doesNotMatch(incidental.textContent,/Ingredient reference:/);
    const input=ui.$('#searchInput');input.value='lychee';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>ui.$('[data-card-id="opera-prima"] .card-search-excerpts'));
    assert.match(ui.$('[data-card-id="opera-prima"] .card-search-excerpts').textContent,/lychee/i);
    assert.equal(ui.$('[data-card-id="the-big-lebowski"]'),null);
  }finally{ui.close();}
});

test('opening an ingredient-filtered result focuses the existing full ingredient list and returns to the exact card',async()=>{
  const ui=await mount('?q=gin+lime&ingredients=1');
  try{
    const trigger=ui.click('[data-drink-id="verdita"]');
    await until(()=>ui.win.document.activeElement===ui.$('#profileIngredients'));
    assert.match(ui.$('#profileIngredients').textContent,/Breckenridge Gin.*lime/s);
    assert.match(ui.$('#profileIngredients').textContent,/not allergen verification/i);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===trigger);
    assert.match(ui.win.location.search,/ingredients=1/);
  }finally{ui.close();}
});

test('malformed nested catalog is rejected before a selected dish or profile can break the UI',async()=>{
  const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
  data.entries.find(e=>e.pairings.restaurant.length).pairings.restaurant[0].reason=19;
  const ui=await mount('?dish=jambalaya',{fetch:async path=>path.includes('drinks')?new Response(JSON.stringify(data)):new Response(readFileSync(new URL(path,root),'utf8'))});
  try{
    assert.ok(ui.$('.fatal-state'));
    assert.equal(ui.$('#catalogDeck'),null);
    assert.match(ui.$('.fatal-state').textContent,/Try again/);
  }finally{ui.close();}
});

test('malformed menu is recoverable and never shown as a successful empty menu',async()=>{
  let foodCalls=0;
  const ui=await mount('?dish=jambalaya',{fetch:async path=>{
    if(path.includes('food')&&++foodCalls===1)return new Response(JSON.stringify({dishes:[{id:'jambalaya',name:'Jambalaya',components:[],status:'listed'}]}));
    return new Response(readFileSync(new URL(path,root),'utf8'));
  }});
  try{
    assert.equal(ui.$('#foodStatus').hidden,false);
    assert.equal(ui.$('#dishSelect').disabled,true);
    assert.ok(ui.$('.catalog-card'));
    ui.click('[data-action="retry-food"]');
    await until(()=>ui.$('#foodStatus').hidden);
    assert.equal(ui.$('#dishSelect').value,'jambalaya');
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  }finally{ui.close();}
});

test('nested related profiles offer a one-step return that restores the exact reading trigger',async()=>{
  const ui=await mount('?q=makers+mark');
  try {
    assert.equal(ui.$('[data-action="previous-profile"]'),null);
    ui.click('.card-open');
    const first=ui.$('#profileTitle').textContent;
    await pause();
    ui.$('.profile-scroll').scrollTop=480;
    const related=ui.$('.related-card'), id=related.dataset.drinkId;
    ui.click('.related-card');
    const second=ui.$('#profileTitle').textContent;
    assert.notEqual(first,second);
    assert.ok(ui.$('[data-action="previous-profile"]').textContent.includes(first));
    ui.click('.related-card');
    assert.ok(ui.$('[data-action="previous-profile"]').textContent.includes(second));
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent===second);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent===first);
    await until(()=>ui.win.document.activeElement?.dataset.drinkId===id);
    assert.equal(ui.$('.profile-scroll').scrollTop,480);
    assert.equal(ui.$('[data-action="previous-profile"]'),null);
    ui.win.history.forward();
    await until(()=>ui.$('#profileTitle').textContent===second);
    assert.ok(ui.$('[data-action="previous-profile"]').textContent.includes(first));
    ui.click('[aria-label="Close profile"]');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.win.location.search,'?q=makers+mark');
  }finally{ui.close();}
});

test('direct linked comparison previous profile restores exact selection and still closes to library',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    assert.equal(ui.$('[data-action="previous-profile"]'),null);
    ui.$('#profileCompare').open=true;
    const input=ui.$('#compareSearch');
    input.value='Buffalo Trace';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-action="compare-more"]');
    const last=ui.$('#compareResults').lastElementChild;
    last.click();
    const id=last.dataset.compareId;
    ui.click('[data-action="compare-open-profile"]');
    assert.ok(ui.$('[data-action="previous-profile"]').textContent.includes("Maker's Mark"));
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#compareOutput')?.dataset.compareId===id);
    await until(()=>ui.win.document.activeElement?.dataset.action==='compare-open-profile');
    assert.equal(ui.$('#compareResults').children.length,16);
    assert.equal(ui.$('[data-action="previous-profile"]'),null);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.win.location.search,'');
  }finally{ui.close();}
});

test('one-step previous profile inside practice does not skip history on repeated taps or save recents',async()=>{
  const ui=await mount('?q=belle+glos+clark');
  try{
    const storage=JSON.stringify(ui.win.localStorage);
    ui.click('[data-action="study-start"]');
    ui.click('[data-action="study-reveal"]');
    const question=ui.$('#studyQuestion').textContent;
    const answer=ui.$('#studyAnswer').textContent;
    const practiceTrigger=ui.click('[data-action="study-open-profile"]');
    const related=ui.click('.related-card'), id=related.dataset.drinkId;
    const previous=ui.$('[data-action="previous-profile"]');
    previous.focus();previous.click();previous.click();
    await until(()=>ui.$('#profileTitle').textContent===question);
    await until(()=>ui.win.document.activeElement?.dataset.drinkId===id);
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'false');
    assert.equal(ui.$('[data-action="previous-profile"]'),null);
    assert.match(ui.$('.profile-back').textContent,/Back to practice/);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===practiceTrigger);
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.equal(ui.$('#studyAnswer').textContent,answer);
    assert.equal(JSON.stringify(ui.win.localStorage),storage);
  }finally{ui.close();}
});

test('offline repair is offered after incomplete check, reports readback and ignores changed controller',async()=>{
  let sw,reply,requested;
  const ui=await mount('',{serviceWorker(win){
    win.MessageChannel=class{constructor(){this.port1={onmessage:null,close(){}};this.port2={send:data=>this.port1.onmessage?.({data})};}};
    sw=new win.EventTarget();
    sw.controller={postMessage:(data,ports)=>{requested=data.type;reply=result=>ports[0].send(result);}};
    const reg=new win.EventTarget();reg.waiting=null;reg.installing=null;sw.register=async()=>reg;return sw;
  }});
  try{
    const repair=ui.$('[data-action="offline-repair"]');
    assert.equal(repair.hidden,true);
    ui.click('[data-action="offline-check"]');
    assert.equal(requested,'voodoo:offline-check');
    reply({type:'voodoo:offline-status',ok:true,coreVerified:18,coreTotal:19,foodVerified:false,pdfVerified:2,pdfTotal:25});
    assert.equal(repair.hidden,false);
    assert.match(ui.$('#offlineCheckStatus').textContent,/repair/i);
    ui.click('[data-action="offline-repair"]');
    assert.equal(requested,'voodoo:offline-repair');
    assert.equal(repair.disabled,true);
    assert.equal(ui.$('[data-action="offline-check"]').disabled,true);
    const good={type:'voodoo:offline-repair-status',ok:true,coreVerified:19,coreTotal:19,foodVerified:true,pdfVerified:2,pdfTotal:25};
    reply({...good,coreVerified:18});
    assert.equal(repair.hidden,false);
    assert.match(ui.$('#offlineCheckStatus').textContent,/not fully verified/i);
    ui.click('[data-action="offline-repair"]');
    reply(good);
    assert.equal(repair.hidden,true);
    assert.match(ui.$('#offlineCheckStatus').textContent,/19\/19 core/);
    assert.equal(ui.win.document.activeElement,ui.$('[data-action="offline-check"]'));
    ui.click('[data-action="offline-check"]');
    reply({type:'voodoo:offline-status',ok:true,coreVerified:18,coreTotal:19,foodVerified:false,pdfVerified:2,pdfTotal:25});
    ui.click('[data-action="offline-repair"]');
    const oldReply=reply;
    sw.controller={postMessage:()=>{}};
    sw.dispatchEvent(new ui.win.Event('controllerchange'));
    oldReply(good);
    assert.equal(repair.hidden,true);
    assert.match(ui.$('#offlineCheckStatus').textContent,/check again/i);
    assert.doesNotMatch(ui.$('#offlineCheckStatus').textContent,/19\/19/);
  }finally{ui.close();}
});

test('a failed catalog load can repair the controlled release without a forced reload or saved data loss',async()=>{
  let requested,reply,sw;
  const ui=await mount('?drink=verdita',{
    storage:{'nightcap:v2:favorites':['verdita']},
    fetch:async path=>path.includes('drinks')?new Response('{}'):new Response(readFileSync(new URL(path,root),'utf8')),
    serviceWorker(win){
      win.MessageChannel=class{constructor(){this.port1={onmessage:null,close(){}};this.port2={send:data=>this.port1.onmessage?.({data})};}};
      sw=new win.EventTarget();
      sw.controller={postMessage:(message,ports)=>{requested=message.type;reply=data=>ports[0].send(data);}};
      return sw;
    },
  });
  try{
    const route=ui.win.location.href,before=JSON.stringify(ui.win.localStorage);
    assert.ok(ui.$('.fatal-state'));
    const repair=ui.$('[data-action="offline-repair"]');
    assert.equal(repair.hidden,false);
    ui.click('[data-action="offline-repair"]');
    assert.equal(requested,'voodoo:offline-repair');
    assert.equal(repair.disabled,true);
    reply({type:'voodoo:offline-repair-status',ok:true,coreVerified:19,coreTotal:19,foodVerified:true,pdfVerified:0,pdfTotal:25});
    assert.match(ui.$('#offlineCheckStatus').textContent,/Reload when ready/);
    assert.equal(repair.disabled,false);
    assert.ok(ui.$('.fatal-state'));
    assert.equal(ui.win.location.href,route);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
  }finally{ui.close();}
});

test('study continues through all 25 distinct original builds in short batches without replacement',async()=>{
  const ui=await mount('');
  try{
    const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.href;
    ui.click('[data-action="study-start-build"]');
    const seen=[];
    for(const size of [10,10,5]){
      for(let i=0;i<size;i++){
        assert.match(ui.$('#studyProgress').textContent,new RegExp((i+1)+' of '+size));
        seen.push(ui.$('#studyQuestion').textContent);
        assert.equal(ui.$('#studyAnswer'),null);
        ui.click('[data-action="study-reveal"]');
        ui.click('[data-action="study-next"]');
      }
      assert.equal(ui.$('#studyQuestion').textContent,'Round complete');
      if(seen.length<25){
        const remaining=25-seen.length;
        const next=ui.$('[data-action="study-continue"]');
        assert.match(next.textContent,new RegExp('Next '+Math.min(remaining,10)+' new cards'));
        assert.match(ui.$('#studyPanel').textContent,new RegExp(remaining+' new cards remaining'));
        next.click();
      }
    }
    assert.equal(new Set(seen).size,25);
    assert.equal(ui.$('[data-action="study-continue"]'),null);
    assert.equal(ui.$('[data-action="study-repeat"]'),null);
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.win.location.href,route);
    assert.equal(JSON.stringify(ui.win.localStorage),before);
  }finally{ui.close();}
});

test('new study batches retain the bounded set-aside queue across multiple rounds and review subsets',async()=>{
  const ui=await mount('');
  try{
    ui.click('[data-action="study-start-build"]');
    const skipped=[];
    for(let i=0;i<10;i++){
      skipped.push(ui.$('#studyQuestion').textContent);
      ui.click('[data-action="study-next"]');
    }
    ui.click('[data-action="study-continue"]');
    for(let i=0;i<10;i++){
      const name=ui.$('#studyQuestion').textContent;
      assert.ok(!skipped.includes(name));
      if(i<3){skipped.push(name);ui.click('[data-action="study-next"]');}
      else{ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');}
    }
    assert.match(ui.$('[data-action="study-repeat"]').textContent,/Review 10 of 13 cards/);
    assert.match(ui.$('[data-action="study-continue"]').textContent,/Next 5 new cards/);
    ui.click('[data-action="study-repeat"]');
    for(let i=0;i<10;i++){
      assert.equal(ui.$('#studyQuestion').textContent,skipped[i]);
      ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');
    }
    assert.match(ui.$('[data-action="study-repeat"]').textContent,/Review 3 cards again/);
    assert.match(ui.$('[data-action="study-continue"]').textContent,/Next 5 new cards/);
    ui.click('[data-action="study-repeat"]');
    for(let i=10;i<13;i++){
      assert.equal(ui.$('#studyQuestion').textContent,skipped[i]);
      ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');
    }
    assert.equal(ui.$('[data-action="study-repeat"]'),null);
    ui.click('[data-action="study-continue"]');
    assert.match(ui.$('#studyProgress').textContent,/1 of 5/);
    assert.ok(!skipped.includes(ui.$('#studyQuestion').textContent));
  }finally{ui.close();}
});

test('new study batch first settles a changed selection and does not continue stale cards',async()=>{
  const ui=await mount('');
  try{
    ui.click('[data-action="study-start-build"]');
    for(let i=0;i<10;i++){ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');}
    const next=ui.$('[data-action="study-continue"]');
    const input=ui.$('#searchInput');input.value='verdita';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    next.click();
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    assert.equal(ui.$('#studyQuestion'),null);
  }finally{ui.close();}
});

test('all whiskey style questions can be visited in two batches with sources and no study history',async()=>{
  const ui=await mount('?family=Whiskey');
  try{
    const before=JSON.stringify(ui.win.localStorage);
    ui.$('#styleGuide').open=true;
    ui.click('[data-action="study-start-style"]');
    const seen=[];
    for(const size of [10,8]){
      for(let i=0;i<size;i++){
        assert.match(ui.$('#studyProgress').textContent,new RegExp((i+1)+' of '+size));
        seen.push(ui.$('#studyQuestion').textContent);
        ui.click('[data-action="study-reveal"]');
        assert.ok(ui.$('#studyAnswer a[href^="https:"]'));
        ui.click('[data-action="study-next"]');
      }
      if(size===10)ui.click('[data-action="study-continue"]');
    }
    assert.equal(new Set(seen).size,18);
    assert.equal(ui.$('[data-action="study-continue"]'),null);
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.$('#styleGuide').open,true);
    assert.equal(ui.win.document.activeElement.dataset.action,'study-start-style');
    assert.equal(JSON.stringify(ui.win.localStorage),before);
  }finally{ui.close();}
});

test('tasting and selected-dish practice both continue with new drinks under the original scope',async()=>{
  const ui=await mount('?dish=roast-chicken');
  try{
    const route=ui.win.location.href,before=JSON.stringify(ui.win.localStorage);
    for(const action of ['study-start','study-start-pairing']){
      ui.click('[data-action="'+action+'"]');
      const seen=[];
      for(let i=0;i<10;i++){
        seen.push(ui.$('#studyQuestion').textContent);
        ui.click('[data-action="study-reveal"]');
        ui.click('[data-action="study-next"]');
      }
      ui.click('[data-action="study-continue"]');
      assert.ok(!seen.includes(ui.$('#studyQuestion').textContent));
      assert.equal(ui.$('#studyAnswer'),null);
      ui.click('[data-action="study-reveal"]');
      if(action==='study-start-pairing'){
        assert.match(ui.$('#studyPanel').textContent,/Brick Oven Roasted Chicken/);
        assert.match(ui.$('#studyAnswer').textContent,/Recorded pairing reason/);
      }
      ui.click('[data-action="study-exit"]');
      assert.equal(ui.win.location.href,route);
      assert.equal(JSON.stringify(ui.win.localStorage),before);
    }
  }finally{ui.close();}
});

test('backup exports and restores the latest unavailable favorites and private groups without displaying phantom profiles',async()=>{
  const {resolveObjectURL}=await import('node:buffer');
  const favorites='nightcap:v2:favorites',groups='nightcap:v2:saved-groups';
  const ui=await mount('?scope=favorites',{storage:{[favorites]:['verdita'],[groups]:[{name:'Original',ids:['verdita']}]}});
  try{
    let blob;
    ui.win.document.addEventListener('click',event=>{if(event.target.download){event.preventDefault();blob=resolveObjectURL(event.target.href);}});
    // Simulate writes that arrive before the storage event.
    ui.win.localStorage.setItem(favorites,JSON.stringify(['verdita','future-release']));
    ui.win.localStorage.setItem(groups,JSON.stringify([{name:'Mixed',ids:['verdita','future-release']},{name:'Future only',ids:['future-release']}]));
    ui.click('[data-action="backup-saved"]');
    const exported=JSON.parse(await blob.text());
    assert.deepEqual(exported.favorites,['verdita','future-release']);
    assert.deepEqual(exported.groups,[{name:'Mixed',ids:['verdita','future-release']},{name:'Future only',ids:['future-release']}]);
    assert.equal(ui.$('#favoriteCount').textContent,'1');
    assert.match(ui.$('#savedAvailability').textContent,/1 saved reference unavailable/i);
    assert.doesNotMatch(ui.$('#savedGroupSelect').textContent,/Future only/);
    const input=ui.$('#backupInput'),text=JSON.stringify({format:'voodoo-saved-profiles',version:1,favorites:['another-future'],groups:[{name:'Newer',ids:['another-future']}]});
    Object.defineProperty(input,'files',{configurable:true,value:[{size:text.length,text:async()=>text}]});
    input.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    await until(()=>ui.$('#savedAvailability').textContent.includes('2 saved references'));
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(favorites)),['verdita','future-release','another-future']);
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[...exported.groups,{name:'Newer',ids:['another-future']}]);
    assert.equal(ui.$('#favoriteCount').textContent,'1');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.match(ui.$('#toastMessage').textContent,/1 unavailable.*retained/i);
  }finally{ui.close();}
});

test('unknown-only saved references remain exportable and pending unknown imports survive storage failure',async()=>{
  const {resolveObjectURL}=await import('node:buffer');
  const favorites='nightcap:v2:favorites',groups='nightcap:v2:saved-groups';
  const ui=await mount('?scope=favorites',{storage:{[favorites]:['future-release'],[groups]:[{name:'Future',ids:['future-release']}]}});
  try{
    assert.equal(ui.$('#favoriteCount').textContent,'0');
    assert.match(ui.$('.empty-state h2').textContent,/No saved profiles in this release/);
    assert.equal(ui.$('[data-action="backup-saved"]').disabled,false);
    let blob;
    ui.win.document.addEventListener('click',event=>{if(event.target.download){event.preventDefault();blob=resolveObjectURL(event.target.href);}});
    const proto=ui.win.Storage.prototype,set=proto.setItem;
    let blocked=true;
    proto.setItem=function(k,v){if(blocked&&(k===favorites||k===groups))throw Error('quota');return set.call(this,k,v);};
    const text=JSON.stringify({format:'voodoo-saved-profiles',version:1,favorites:['imported-future'],groups:[{name:'Imported',ids:['imported-future']}]});
    const input=ui.$('#backupInput');
    Object.defineProperty(input,'files',{configurable:true,value:[{size:text.length,text:async()=>text}]});
    input.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    await until(()=>ui.$('#storageStatus').hidden===false&&ui.$('#savedAvailability').textContent.includes('2 saved references'));
    ui.click('[data-action="backup-saved"]');
    const backup=JSON.parse(await blob.text());
    assert.deepEqual(backup.favorites,['future-release','imported-future']);
    assert.deepEqual(backup.groups,[{name:'Future',ids:['future-release']},{name:'Imported',ids:['imported-future']}]);
    set.call(ui.win.localStorage,favorites,JSON.stringify(['remote-future']));
    set.call(ui.win.localStorage,groups,JSON.stringify([{name:'Remote',ids:['remote-future']}]));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:null,storageArea:ui.win.localStorage}));
    blocked=false;
    ui.click('[data-action="retry-saved"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(favorites)),['remote-future','imported-future']);
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),[{name:'Remote',ids:['remote-future']},{name:'Imported',ids:['imported-future']}]);
    assert.equal(ui.$('#storageStatus').hidden,true);
    assert.equal(ui.$('#favoriteCount').textContent,'0');
  }finally{ui.close();}
});

test('full raw group capacity is checked before importing any saved references',async()=>{
  const favorites='nightcap:v2:favorites',groups='nightcap:v2:saved-groups';
  const remote=Array.from({length:24},(_,i)=>({name:'Future '+i,ids:['future-release']}));
  const ui=await mount('?scope=favorites',{storage:{[favorites]:['future-release'],[groups]:remote}});
  try{
    const input=ui.$('#backupInput'),text=JSON.stringify({format:'voodoo-saved-profiles',version:1,favorites:['verdita'],groups:[{name:'New group',ids:['verdita']}]});
    Object.defineProperty(input,'files',{configurable:true,value:[{size:text.length,text:async()=>text}]});
    input.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    await until(()=>/limited to 24 groups/.test(ui.$('#toastMessage').textContent));
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(favorites)),['future-release']);
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(groups)),remote);
    assert.equal(ui.$('#favoriteCount').textContent,'0');
    assert.match(ui.$('#savedAvailability').textContent,/1 saved reference unavailable/);
  }finally{ui.close();}
});

test('profile scroll bursts coalesce history writes and immediate browser Forward restores the latest position',async()=>{
  const ui=await mount('?q=makers+mark');
  try{
    ui.click('.card-open');await pause();
    const name=ui.$('#profileTitle').textContent;
    const original=ui.win.history.replaceState.bind(ui.win.history);
    let writes=0;
    ui.win.history.replaceState=(...args)=>{writes++;return original(...args);};
    const scroller=ui.$('.profile-scroll');
    for(let i=1;i<=160;i++){
      scroller.scrollTop=i*5;
      scroller.dispatchEvent(new ui.win.Event('scroll'));
    }
    assert.equal(writes,0,'scroll bursts should not write every event');
    ui.win.history.back();
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    ui.win.history.forward();
    await until(()=>ui.$('#profileTitle').textContent===name&&ui.$('#profileLayer').getAttribute('aria-hidden')==='false');
    assert.equal(ui.$('.profile-scroll').scrollTop,800);
    const before=writes;
    const current=ui.$('.profile-scroll');
    for(let i=1;i<=160;i++){
      current.scrollTop=800+i*3;current.dispatchEvent(new ui.win.Event('scroll'));
    }
    await pause(600);
    assert.ok(writes-before<=1);
    assert.equal(ui.win.history.state.voodoo.profileScroll,1280);
  }finally{ui.close();}
});

test('profile reading snapshots are distinct for repeated visits to the same drink and nested returns',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    await pause();
    const a=ui.$('#profileTitle').textContent;
    const scrollTo=n=>{const scroll=ui.$('.profile-scroll');scroll.scrollTop=n;scroll.dispatchEvent(new ui.win.Event('scroll'));};
    scrollTo(111);
    ui.click('.related-card');
    const b=ui.$('#profileTitle').textContent;
    scrollTo(222);
    ui.$('#profileCompare').open=true;
    const search=ui.$('#compareSearch');search.value=a;search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="makers-mark"]');ui.click('[data-action="compare-open-profile"]');
    assert.equal(ui.$('#profileTitle').textContent,a);
    scrollTo(333);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent===b);
    assert.equal(ui.$('.profile-scroll').scrollTop,222);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent===a);
    assert.equal(ui.$('.profile-scroll').scrollTop,111);
    ui.win.history.forward();
    await until(()=>ui.$('#profileTitle').textContent===b);
    ui.win.history.forward();
    await until(()=>ui.$('#profileTitle').textContent===a);
    assert.equal(ui.$('.profile-scroll').scrollTop,333);
  }finally{ui.close();}
});

test('a rejected optional history checkpoint does not erase the in-memory profile reading position',async()=>{
  const ui=await mount('?q=makers+mark');
  try{
    ui.click('.card-open');await pause();
    const name=ui.$('#profileTitle').textContent;
    const original=ui.win.history.replaceState.bind(ui.win.history);
    let failures=0;
    ui.win.history.replaceState=(data,title,url)=>{
      if(url===undefined){failures++;throw new ui.win.DOMException('Too frequent','SecurityError');}
      return original(data,title,url);
    };
    const scroll=ui.$('.profile-scroll');
    scroll.scrollTop=765;scroll.dispatchEvent(new ui.win.Event('scroll'));
    await pause(600);
    assert.equal(failures,1);
    ui.win.history.back();
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    ui.win.history.forward();
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false'&&ui.$('#profileTitle').textContent===name);
    assert.equal(ui.$('.profile-scroll').scrollTop,765);
  }finally{ui.close();}
});

test('pagehide checkpoints the current reading state without waiting and unchanged position avoids another write',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    await pause();
    const scroll=ui.$('.profile-scroll'),original=ui.win.history.replaceState.bind(ui.win.history);
    let writes=0;
    ui.win.history.replaceState=(...args)=>{writes++;return original(...args);};
    scroll.scrollTop=999;scroll.dispatchEvent(new ui.win.Event('scroll'));
    assert.equal(writes,0);
    ui.win.dispatchEvent(new ui.win.Event('pagehide'));
    assert.equal(writes,1);
    assert.equal(ui.win.history.state.voodoo.profileScroll,999);
    scroll.dispatchEvent(new ui.win.Event('scroll'));
    await pause(500);
    assert.equal(writes,1);
  }finally{ui.close();}
});

test('cards present palate before aroma and keep conditional wine tasting scoped in the service brief',async()=>{
  const ui=await mount('?q=chalk+hill');
  try{
    const card=ui.$('[data-card-id="chalk-hill"]');
    assert.match(card.querySelector('.catalog-card__preview').textContent,/Conditional reference palate.*Fuji apple/is);
    assert.match(card.querySelector('.preview-reference').textContent,/2024 Sonoma Coast/);
    ui.click('[data-drink-id="chalk-hill"]');
    const service=ui.$('#profileService');
    assert.match(service.querySelector('.service-taste').textContent,/Conditional reference palate.*Fuji apple/is);
    assert.match(service.textContent,/Sonoma Coast vs Estate/);
    assert.doesNotMatch(service.textContent,/Suggested pairings/);
    assert.match(ui.$('#profileTasting').textContent,/Aroma/);
  }finally{ui.close();}
});

test('unresolved drinks do not gain invented palate and menu-only expectations are scoped on cards',async()=>{
  const ui=await mount('?q=membership+flight');
  try{
    const card=ui.$('[data-card-id="membership-flight"]');
    assert.match(card.querySelector('.catalog-card__preview').textContent,/Reference needs confirmation/);
    assert.doesNotMatch(card.querySelector('.catalog-card__preview').textContent,/Reference palate/);
    ui.click('[data-drink-id="membership-flight"]');
    assert.equal(ui.$('#profileService .service-taste'),null);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    const input=ui.$('#searchInput');input.value='red bull energy drink';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>ui.$('[data-card-id="red-bull"]'));
    assert.match(ui.$('[data-card-id="red-bull"] .catalog-card__preview').textContent,/Style expectation.*sweet-tart energy-drink/is);
  }finally{ui.close();}
});

test('reviewed dish examples and related drink cards use the same scoped palate-first summary',async()=>{
  const {normalizeCatalog}=await import('../js/catalog.js');
  const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const ui=await mount('?dish=roast-chicken');
  try{
    ui.$('#dishExamples').open=true;
    const examples=[...ui.win.document.querySelectorAll('.dish-example')];
    assert.ok(examples.length>=3);
    for(const card of examples){
      const entry=entries.find(e=>e.id===card.querySelector('[data-drink-id]').dataset.drinkId);
      assert.equal(card.querySelector('.preview-stage').textContent,entry._previewLabel+':');
      assert.ok(card.querySelector('.dish-example-flavor').textContent.includes(entry._preview));
      if(entry._previewScope)assert.equal(card.querySelector('.preview-reference').textContent,entry._previewScope);
    }
    ui.click('.dish-example-open');
    for(const card of ui.win.document.querySelectorAll('.related-card')){
      const entry=entries.find(e=>e.id===card.dataset.drinkId);
      assert.equal(card.querySelector('.preview-stage').textContent,entry._previewLabel+':');
      assert.ok(card.textContent.includes(entry._preview));
      if(entry._previewScope)assert.equal(card.querySelector('.preview-reference').textContent,entry._previewScope);
    }
  }finally{ui.close();}
});

test('flavor filter omits unresolved expressions while broad search still exposes their exact caveat text',async()=>{
  const ui=await mount('?q=macallan+12&flavor=Fruit');
  try{
    assert.equal(ui.$('[data-card-id="the-macallan-12-year"]'),null);
    ui.click('[data-filter="flavor"]');
    assert.ok(ui.$('[data-card-id="the-macallan-12-year"]'));
    const input=ui.$('#searchInput');input.value='macallan dried fruit';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>ui.$('[data-card-id="the-macallan-12-year"] .card-search-excerpts')?.textContent.includes('dried fruit'));
    const card=ui.$('[data-card-id="the-macallan-12-year"]');
    assert.match(card.querySelector('.card-search-excerpts').textContent,/Unresolved palate text.*Oak, dried fruit and spice/is);
    assert.match(card.querySelector('.catalog-card__preview').textContent,/Reference needs confirmation/);
  }finally{ui.close();}
});

test('conditional and aroma-only flavor matches display their actual scope and do not imply ingredient verification',async()=>{
  const wine=await mount('?q=chalk+hill&flavor=Fruit');
  try{
    const card=wine.$('[data-card-id="chalk-hill"]');
    assert.match(card.querySelector('.card-flavor-match').textContent,/Fruit match · Conditional reference/);
    assert.match(card.querySelector('.card-flavor-match').textContent,/Palate.*Fuji apple/is);
    assert.match(card.querySelector('.preview-reference').textContent,/2024 Sonoma Coast/);
  }finally{wine.close();}
  const champagne=await mount('?q=perrier+jouet&flavor=Fruit');
  try{
    const note=champagne.$('[data-card-id="perrier-jouet"] .card-flavor-match');
    assert.match(note.textContent,/Aroma.*fresh fruit/is);
    assert.doesNotMatch(note.textContent,/Palate|does not name/i);
  }finally{champagne.close();}
  const recipe=await mount('?q=lime&ingredients=1&flavor=Citrus');
  try{
    const notes=[...recipe.win.document.querySelectorAll('.card-flavor-match')];
    assert.ok(notes.length);
    assert.ok(notes.every(note=>note.textContent.includes('Profile, not ingredient list')));
  }finally{recipe.close();}
});

test('dish exploration offers a one-step named return to the exact profile and reading position',async()=>{
  const ui=await mount('?dish=redfish');
  try{
    const origin=ui.$('.card-open').dataset.drinkId;
    ui.click('.card-open');
    await pause();
    const button=ui.$('[data-action="pair-dish"][data-dish="redfish"]');
    const name=ui.$('.profile-scroll h1').textContent;
    ui.$('.profile-scroll').scrollTop=625;
    ui.click('[data-action="pair-dish"][data-dish="redfish"]');
    const ret=ui.$('[data-action="return-pairing-profile"]');
    assert.equal(ret.hidden,false);
    assert.ok(ret.textContent.includes(name));
    assert.equal(ui.$('#dishSelect').value,'redfish');
    assert.equal(new URL(ui.win.location.href).searchParams.has('drink'),false);
    // Browsing a second option does not destroy the collection's return.
    const other=[...ui.win.document.querySelectorAll('.card-open')].find(node=>node.dataset.drinkId!==origin);
    other.click();
    ui.click('.profile-back');
    await until(()=>!ui.$('.profile-layer').classList.contains('is-open'));
    assert.equal(ret.hidden,false);
    ret.click();ret.click();
    await until(()=>ui.$('.profile-layer').classList.contains('is-open'));
    await until(()=>ui.win.document.activeElement?.dataset?.action==='pair-dish');
    assert.equal(ui.$('.profile-scroll h1').textContent,name);
    assert.equal(ui.$('.profile-scroll').scrollTop,625);
    assert.equal(ui.win.document.activeElement.dataset.dish,button.dataset.dish);
    assert.equal(ret.hidden,true);
    ui.win.history.forward();
    await until(()=>!ui.$('.profile-layer').classList.contains('is-open'));
    assert.equal(ret.hidden,false);
    ui.click('[data-action="remove-filter"][data-filter="dish"]');
    assert.equal(ret.hidden,true);
  }finally{ui.close();}
});

test('ordinary dish URL has no contextual history return and direct drink links can explore and return',async()=>{
  const ui=await mount('?dish=redfish');
  try{
    assert.equal(ui.$('[data-action="return-pairing-profile"]').hidden,true);
    const origin=ui.$('.card-open').dataset.drinkId;
    ui.close();
    const direct=await mount('?drink='+encodeURIComponent(origin));
    try{
      await until(()=>direct.$('.profile-layer').classList.contains('is-open'));
      direct.click('[data-action="pair-dish"][data-dish="redfish"]');
      const ret=direct.$('[data-action="return-pairing-profile"]');
      assert.equal(ret.hidden,false);
      ret.click();
      await until(()=>direct.$('.profile-layer').classList.contains('is-open'));
      assert.equal(new URL(direct.win.location.href).searchParams.get('drink'),origin);
      direct.click('.profile-back');
      assert.equal(direct.$('.profile-layer').classList.contains('is-open'),false);
      assert.equal(ret.hidden,true);
    }finally{direct.close();}
  }finally{ui.close();}
});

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
