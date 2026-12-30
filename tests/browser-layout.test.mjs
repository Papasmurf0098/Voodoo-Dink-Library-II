import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classifyLayoutBox,VIEWPORTS,SCENARIOS} from './browser/layout-probe.mjs';

test('narrow QA fixture exposes only fixed public-library routes and supported viewport sizes',()=>{
  assert.deepEqual(VIEWPORTS,[320,390,768]);
  assert.deepEqual(Object.keys(SCENARIOS),['library','cocktails','profile','long-profile','dish','catalog-pairing-source','comparison','palate-dish','special-oysters','availability-roster','availability-profile','availability-comparison','historical-availability','named-study','study-proof-source','study-price-source','study-tasting-source','study-original-source','study-pairing-source','choice-availability','choice-proof','choice-tasting','choice-original','choice-component','choice-comparison-proof','choice-comparison-independent','choice-comparison-original','choice-pairing-single','choice-pairing-compare','choice-price-ambiguous','choice-mixed-price','choice-mixed-wording','choice-food-detail','choice-two-proof','choice-two-tasting','choice-pairing-dish','choice-budget-dish','choice-two-wording','choice-identity-mixed','choice-two-pairing','choice-dish-drink','choice-two-dishes','choice-budget-two-dishes','choice-price-difference','choice-proof-difference','choice-general-one','choice-general-two','manual-strength-difference','manual-price-difference','table-separate-wine','table-separate-budget','table-separate-large','table-separate-scan-beer','table-separate-scan-brunch','named-brunch-price','brunch-price-profile','named-nonalcoholic-pairing','named-nonalcoholic-price','priced-recorded-ingredient','collection-price-recovery','section-price-search','section-price-table-recovery','priced-ingredient-table-recovery','compound-table-price-recovery','named-nonalcoholic-budget-separate','regular-placement-brunch','alternate-proof-two','regular-extrema-brunch','regular-extrema-table','food-wording-budget','food-wording-price-recovery','food-named-meal-price','food-meal-price-roster','food-pair-price-drinks','food-two-phrase-budget','strength-tasting-primary','strength-tasting-limit-recovery','strength-tasting-stage-recovery','strength-pairing-single','strength-pairing-separate','strength-pairing-limit-single','strength-pairing-limit-shared','strength-tasting-pairing-single','strength-tasting-pairing-separate','strength-tasting-pairing-limit','strength-tasting-pairing-stage','natural-pairing','natural-named-pairing','named-primary-stage','named-independent-stage','word-tasting-pairing-single','word-tasting-pairing-shared','word-tasting-pairing-separate','numeric-separate-aroma-reader','word-stage-collection','word-stage-single','word-stage-shared','word-stage-independent','word-pairing-group-shared','word-pairing-group-independent','word-pairing-group-recipe','named-two-stage-primary','named-two-stage-independent','named-two-stage-missing','two-stage-comparison-primary','two-stage-comparison-review','two-stage-comparison-gap','cross-stage-primary','cross-stage-independent','cross-stage-shared','cross-stage-separate','cross-stage-empty-primary','cross-stage-empty-independent','cross-stage-empty-shared','regular-serving-question','regular-serving-price','regular-serving-gap','special-serving-gap','serving-pair-regular-special','serving-pair-combination','serving-raw-oysters','serving-combo-wings','serving-brunch-egg','label-candidate-checklist','label-identity-checklist','meal-listing-brunch','meal-wording-brunch','meal-price-pair','meal-price-same-dish','meal-serving-overlap','priced-tasting-beer','priced-tasting-cocktail','priced-tasting-brunch','priced-tasting-table-recovery','price-taste-pair-single','price-taste-pair-stage-recovery','price-taste-practice','compare-price-taste-library','compare-price-taste-study','conflict-checklist','profile-label-checklist','whiskey-category-comparison','special-combo-copy','special-detail-copy','related-ribeye-reader','related-large-roster','vintage-strength-profile','vintage-strength-question','nonvintage-strength-question','unvintaged-producer-strength-question']);
  assert.ok(Object.values(SCENARIOS).every(route=>route.startsWith('../../')&&!route.includes('http')));
  assert.equal(SCENARIOS['whiskey-category-comparison'],'../../?q=Bourbon+vs+Scotch');
  assert.ok(Object.values(SCENARIOS).every(route=>!new URL(route,'https://example.com/library/tests/browser/layout.html').searchParams.has('scope')));
  const entries=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
  const food=JSON.parse(readFileSync(new URL('../data/food.json',import.meta.url),'utf8'));
  for(const route of Object.values(SCENARIOS)){
    const params=new URL(route,'https://example.com/library/tests/browser/layout.html').searchParams;
    if(params.has('drink'))assert.ok(entries.some(entry=>entry.id===params.get('drink')));
    if(params.has('compare'))assert.ok(entries.some(entry=>entry.id===params.get('compare'))&&params.get('compare')!==params.get('drink'));
    if(params.has('dish'))assert.ok(food.dishes.some(dish=>dish.id===params.get('dish')));
  }
  const html=readFileSync(new URL('./browser/layout.html',import.meta.url),'utf8');
  assert.match(html,/id="viewportWidth"/);
  assert.match(html,/id="scenario"/);
  assert.match(html,/<iframe[^>]+title="Library test viewport"/);
  assert.match(html,/id="measureLayout"/);
  assert.doesNotMatch(html,/localStorage|sessionStorage|postMessage|https?:\/\//);
});

test('geometry probe flags clipped overrun and viewport escape without flagging intentional contained scrolling',()=>{
  const sample=(patch={})=>({left:0,right:320,clientWidth:320,scrollWidth:320,overflowX:'visible',...patch});
  assert.deepEqual(classifyLayoutBox(sample(),320),{exceedsViewport:false,contentOverrun:false,intentionalScroll:false,issue:false});
  assert.deepEqual(classifyLayoutBox(sample({scrollWidth:390,overflowX:'auto'}),320),{exceedsViewport:false,contentOverrun:true,intentionalScroll:true,issue:false});
  assert.equal(classifyLayoutBox(sample({scrollWidth:390,overflowX:'hidden'}),320).issue,true);
  assert.equal(classifyLayoutBox(sample({left:-5,right:315,overflowX:'auto'}),320).issue,true);
  assert.equal(classifyLayoutBox(sample({right:321,scrollWidth:321}),320).issue,false);
});

test('mobile profile strength stays shrinkable inside its hero and two narrow service controls have full touch height',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // The real 320 CSS-px browser regression was a 265px hero with a 288px
  // non-shrinking ABV/qualifier item, causing a horizontal reading scrollbar.
  assert.match(css,/@media \(max-width: 560px\)\s*\{[\s\S]*?\.profile-hero__strength\s*\{[^}]*max-width:\s*100%[^}]*min-width:\s*0[^}]*flex-shrink:\s*1[^}]*\}/);
  assert.match(css,/\.profile-hero__strength\s+(?:strong|small)[^{]*\{[^}]*min-width:\s*0/);
  assert.match(css,/\.pairing-finder\s+\.menu-link\s*\{[^}]*min-height:\s*44px/);
  assert.match(css,/\.build-sheet\s+summary\s*\{[^}]*min-height:\s*44px/);
});

test('smallest-phone long profile heading keeps scalable hierarchy without consuming the narrow reader',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Live 320×568/200% Veuve Rosé title was 330px of a 431px reader,
  // with no overflow. Keep it wrap-only but reduce excessive display type.
  const rule=css.match(/@media \(max-width: 380px\)\s*\{[\s\S]*?\.profile-hero h1\s*\{[^}]*font-size:\s*clamp\(([\d.]+)rem,\s*([\d.]+)vw,\s*([\d.]+)rem\)/);
  assert.ok(rule);const [,floor,viewport,ceiling]=rule.map(Number);
  const size=root=>Math.min(ceiling*root,Math.max(floor*root,viewport*3.2));
  assert.ok(Math.abs(size(16)-27.2)<0.001);
  assert.equal(size(32),48);
  assert.ok(size(32)>=1.5*32,'preserve larger text scaling and heading hierarchy');
  assert.match(css,/\.profile-hero h1\s*\{[^}]*overflow-wrap:\s*anywhere/);
});


test('a vertical reader with automatic overflow is not an intentional horizontal scroller',()=>{
  const box={left:0,right:320,clientWidth:305,scrollWidth:308,overflowX:'auto'};
  assert.deepEqual(classifyLayoutBox(box,320,{allowHorizontalScroll:false}),{exceedsViewport:false,contentOverrun:true,intentionalScroll:false,issue:true});
});

test('mobile breadcrumbs wrap within the viewport while redundant profile-only current title retains semantic markup',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // At 320px the list was 265px wide but 447px of scrolling content.
  // Both navigation trails must wrap; only the duplicated profile title
  // is visually concealed, never the library's selected-category crumb.
  const mobile=css.match(/@media \(max-width: 700px\)\s*\{\s*\.breadcrumbs \{[\s\S]*?\n\}/)?.[0];
  assert.ok(mobile);
  assert.match(mobile,/\.breadcrumbs ol\s*\{[^}]*flex-wrap:\s*wrap/);
  assert.doesNotMatch(mobile,/overflow-x:\s*auto|white-space:\s*nowrap/);
  assert.match(mobile,/\.profile-scroll \.breadcrumbs li:last-child\s*\{[^}]*position:\s*absolute[^}]*clip-path:\s*inset\(50%\)/);
  assert.doesNotMatch(mobile,/display:\s*none|visibility:\s*hidden/);
});

test('responsive fixture offers short and tall viewports and reports remaining reading-pane height',async()=>{
  const {HEIGHTS}=await import('./browser/layout-probe.mjs');
  assert.deepEqual(HEIGHTS,[568,720,844]);
  const html=readFileSync(new URL('./browser/layout.html',import.meta.url),'utf8');
  assert.match(html,/id="viewportHeight"/);
  assert.match(html,/frame\.style\.height=value\+'px'/);
  assert.match(html,/layout-probe\.mjs\?v=81/);
  const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
  assert.match(probe,/viewportHeight:\s*win\.innerHeight/);
  assert.match(probe,/readerHeight/);
  assert.match(probe,/\.breadcrumbs ol/);
});

test('small-phone service filters stack rather than compressing native selection text into unusably narrow columns',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Observed at 320px: controls only 114px and 87px wide,
  // truncating the selected dish and even the Fruit label.
  assert.match(css,/@media \(max-width: 380px\)\s*\{[^}]*\.pairing-finder\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css,/@media \(max-width: 560px\)\s*\{[\s\S]*?\.pairing-finder\s*\{[^}]*grid-template-columns:\s*minmax\(0,1\.3fr\)\s*minmax\(0,1fr\)/);
});

test('dish matching-only option has a flexible full-height touch label',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/\.dish-lookup\s+label\.switch-row\s*\{[^}]*display:\s*flex[^}]*min-height:\s*44px/);
  assert.match(css,/\.dish-lookup\s+\.switch-row\s+input\s*\{[^}]*flex-shrink:\s*0/);
});

test('compact search scopes have one responsive three-column group and visible non-color selected marker',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/\.search-mode-buttons\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:/);
  assert.match(css,/\.search-mode-buttons\s+\.text-button\s*\{[^}]*min-height:\s*44px/);
  assert.match(css,/\.search-mode-buttons\s+\.text-button\[aria-pressed="true"\]\s*\{[^}]*border-color:/);
  assert.match(css,/\.search-mode-buttons\s+\.text-button\[aria-pressed="true"\]\s+\.search-mode-check\s*\{[^}]*display:\s*inline/);
});

test('hidden controls cannot be resurrected by authored component display styles',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/\[hidden\](?:\:not\(\[hidden="until-found"\]\))?\s*\{[^}]*display:\s*none\s*!important/i);
});

test('measured warning and profile evidence hyperlinks have full-height touch targets without clipping wrapped text',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Real 320px original-version comparison: 17px warning menu link,
  // 20px live-menu link in the profile source history.
  assert.match(css,/#compareIngredientRow \.compare-menu-warning a\s*\{[^}]*display:\s*inline-flex[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css,/\.profile-scroll \.source-links a\s*\{[^}]*display:\s*inline-flex[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css,/\.profile-scroll \.source-links li\s*\{[^}]*padding:\s*4px 0/);
});

test('the two measured footer links have a full-height target, and native filter glyphs do not shrink',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/\.library-footer a\s*\{[^}]*min-height:\s*44px/);
  assert.match(css,/\.switch-row input\[type="checkbox"\]\s*\{[^}]*flex-shrink:\s*0/);
});

test('geometry probe preserves raw short counts and distinguishes labelled and genuinely short targets',async()=>{
  const {JSDOM}=await import('jsdom');
  const {measureLayout}=await import('./browser/layout-probe.mjs');
  const dom=new JSDOM('<main id="catalogDeck"><label id="large"><input id="covered" type="checkbox">Label</label><label id="small"><input id="uncovered" type="radio">Small</label><input id="hidden-label-input" type="checkbox"><label for="hidden-label-input" id="hidden-label" hidden>Hidden</label><button id="short">Short</button><button id="thin">Thin</button><button id="full">Full</button></main>');
  try{
    const doc=dom.window.document;
    const rect=(width,height)=>({width,height,left:0,right:width,top:0,bottom:height});
    for(const [id,width,height] of [['large',215,44],['covered',17,17],['small',150,30],['uncovered',17,17],['hidden-label-input',17,17],['hidden-label',215,44],['short',100,32],['thin',25,44],['full',44,44]]){
      const el=doc.getElementById(id);
      el.getBoundingClientRect=()=>rect(width,height);el.getClientRects=()=>[rect(width,height)];
    }
    const measurement=measureLayout({contentDocument:doc,contentWindow:dom.window});
    assert.equal(measurement.shortControlCount,4);
    assert.equal(measurement.labelCoveredControlCount,1);
    assert.deepEqual(measurement.labelCoveredControls.map(x=>[x.control,x.labelWidth,x.labelHeight]),[['covered',215,44]]);
    assert.deepEqual(measurement.effectiveShortTargets.map(x=>x.control),['uncovered','hidden-label-input','short','thin']);
    assert.equal(measurement.effectiveShortTargetCount,4);
  }finally{dom.window.close();}
});

test('root text-scale simulation offers bounded percentages without changing storage or the outer viewport',async()=>{
  const {JSDOM}=await import('jsdom');
  const {TEXT_SCALES,applyRootFontScale}=await import('./browser/layout-probe.mjs');
  assert.deepEqual(TEXT_SCALES,[100,125,150,200]);
  const dom=new JSDOM('<main id="catalogDeck"></main>');
  try{
    const frame={contentDocument:dom.window.document};
    assert.equal(applyRootFontScale(frame,200),true);
    assert.equal(frame.contentDocument.documentElement.style.fontSize,'200%');
    assert.equal(applyRootFontScale(frame,999),false);
    assert.equal(frame.contentDocument.documentElement.style.fontSize,'200%');
    assert.equal(applyRootFontScale(frame,100),true);
    assert.equal(frame.contentDocument.documentElement.style.fontSize,'');
    const html=readFileSync(new URL('./browser/layout.html',import.meta.url),'utf8');
    assert.match(html,/id="rootFontScale"/);
    assert.match(html,/not.*Dynamic Type/i);
    assert.doesNotMatch(html,/localStorage|sessionStorage|postMessage/);
  }finally{dom.window.close();}
});

test('opt-in focus trace records safe element kinds and bounded event samples without content',async()=>{
  const {JSDOM}=await import('jsdom');
  const {startFocusTrace}=await import('./browser/layout-probe.mjs');
  const dom=new JSDOM('<button class="supplemental-result-link">PRIVATE TEXT</button><div id="profileLayer" class="is-open"><article data-product-note="secret-id" tabindex="-1">PRIVATE NOTE</article><button class="profile-back">Close</button></div>',{pretendToBeVisual:true});
  try{
    const doc=dom.window.document;
    const trace=startFocusTrace({contentDocument:doc,contentWindow:dom.window});
    assert.ok(trace);
    const trigger=doc.querySelector('button'),note=doc.querySelector('article');
    trigger.focus();trigger.click();note.focus();
    await new Promise(resolve=>dom.window.setTimeout(resolve,80));
    const info=trace.snapshot();
    assert.ok(info.some(e=>e.event==='click'&&e.target==='product-result'));
    assert.ok(info.some(e=>e.event==='focusin'&&e.active==='product-note'));
    assert.ok(info.some(e=>e.event==='frame'&&e.active==='product-note'));
    assert.ok(info.every(e=>e.elapsedMs>=0&&typeof e.layerOpen==='boolean'));
    assert.doesNotMatch(JSON.stringify(info),/PRIVATE|secret-id/);
    for(let i=0;i<100;i++){trigger.focus();note.focus();}
    assert.ok(trace.snapshot().length<=80);
    trace.stop();const before=trace.snapshot();
    trigger.click();trigger.focus();
    await new Promise(resolve=>dom.window.setTimeout(resolve,450));
    assert.deepEqual(trace.snapshot(),before);
  }finally{dom.window.close();}
});

test('opening a profile does not animate visibility away from an initially focusable dialog',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Real fixture trace: first animation frame still hidden even though
  // layer had open class and inert=false; the original trigger blurred later.
  assert.match(css,/\.profile-layer\s*\{[^}]*visibility:\s*hidden[^}]*transition:\s*opacity[^;]*visibility/);
  assert.match(css,/\.profile-layer\.is-open\s*\{[^}]*visibility:\s*visible[^}]*transition-property:\s*opacity\s*;/);
});

test('key reading text honors root font enlargement while preserving default sixteen-pixel equivalent sizes',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/body\s*\{[^}]*font:\s*1rem\/1\.55/);
  assert.match(css,/\.tasting-prose p\s*\{[^}]*font-size:\s*1rem/);
  assert.match(css,/\.training-build > p\s*\{[^}]*font-size:\s*\.875rem/);
  assert.match(css,/\.training-build-grid h3\s*\{[^}]*font-size:\s*\.875rem/);
  assert.match(css,/\.profile-hero h1\s*\{[^}]*font-size:\s*2\.25rem/);
  assert.match(css,/\.note-group span\s*\{[^}]*font-size:\s*\.875rem/);
});

test('enlarged comparisons stack at a relative capacity threshold and reveal existing drink column labels',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // 320px fixture still had 117.5px columns with 28px text at 200%.
  // Default width243 > 14rem (224); at root32 width243 < 14rem (448).
  assert.match(css,/#compareOutput\s*\{[^}]*container-type:\s*inline-size[^}]*container-name:\s*drink-comparison/);
  const compact=css.match(/@container drink-comparison\s*\(max-width:\s*14rem\)\s*\{[\s\S]*?\n\}/)?.[0];
  assert.ok(compact);
  assert.match(compact,/\.compare-columns\s*\{[^}]*grid-template-columns:\s*minmax\(0,1fr\)/);
  assert.match(compact,/\.comparison-sr\s*\{[^}]*position:\s*static[^}]*clip:\s*auto[^}]*white-space:\s*normal/);
  const source=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
  assert.match(source,/class="comparison-sr">\$\{escapeHtml\(entry\.name\)\}/);
});

test('measured Refine text, native selection labels, and switch rows honor root text enlargement',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Actual 320 × 568 root16→32: Refine 13→13, selects16→16,
  // filter labels13→13, switch rows14→14. Preserve those normal sizes.
  assert.match(css,/\.text-button\s*\{[^}]*font-size:\s*\.875rem/);
  assert.match(css,/\.text-button\s*\{[^}]*font-size:\s*\.8125rem/);
  assert.match(css,/\.pairing-finder label,\.filter-label\s*\{[^}]*font-size:\s*\.8125rem[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css,/\.select-control\s*\{[^}]*font-size:\s*\.875rem/);
  assert.match(css,/\.select-control\s*\{[^}]*font-size:\s*1rem/);
  assert.match(css,/\.switch-row\s*\{[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css,/\.stage-header\s*\{[^}]*flex-wrap:\s*wrap/);
});

test('measured catalog card typography honors enlarged root text without fixed-size labels',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Actual 320×568 root16→32: title28→28, preview16→16,
  // identity/meta/ABV12→12, search excerpts13→13, pairing14→14,
  // qualifier11→11. Preserve normal sizes while making them relative.
  assert.match(css,/\.catalog-card h2\s*\{[^}]*font:\s*600 1\.5rem\/1\.22/);
  assert.match(css,/\.catalog-card h2\s*\{[^}]*font-size:\s*1\.75rem/);
  assert.match(css,/\.catalog-card__category\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.catalog-card__family\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.catalog-card__meta\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.catalog-card__preview\s*\{[^}]*font-size:\s*1rem/);
  assert.match(css,/\.catalog-card__pairing\s*\{[^}]*font-size:\s*\.875rem/);
  assert.match(css,/\.catalog-card__footer strong\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.micro-tags span\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.card-strength small\s*\{[^}]*font-size:\s*\.6875rem/);
  assert.match(css,/\.card-training-match\s*\{[^}]*font-size:\s*\.8125rem/);
  assert.match(css,/\.card-search-context\s*\{[^}]*font-size:\s*\.8125rem/);
  assert.match(css,/\.catalog-card\s*\{[^}]*container-type:\s*inline-size[^}]*container-name:\s*catalog-readability/);
  assert.match(css,/@container catalog-readability\s*\(max-width:\s*11rem\)\s*\{[\s\S]*?\.catalog-card__footer\s*\{[^}]*flex-direction:\s*column/);
});

test('measured category and family navigation labels honor text enlargement with relative category capacity',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Actual 320×568 root16→32: family15→15/count12→12,
  // category13→13/count12→12, breadcrumb13→13, stage46→46.
  assert.match(css,/\.family-tab__name\s*\{[^}]*font-size:\s*\.9375rem/);
  assert.match(css,/\.family-tab__count\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.family-tab__index\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.category-tab\s*\{[^}]*font-size:\s*\.8125rem/);
  assert.match(css,/\.category-tab \[data-nav-count\]\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.category-browser__heading\s*\{[^}]*font-size:\s*\.6875rem/);
  assert.match(css,/\.breadcrumbs\s*\{[^}]*font-size:\s*\.8125rem/);
  assert.match(css,/\.stage-header h1\s*\{[^}]*font-size:\s*2\.875rem/);
  assert.match(css,/\.stage-kicker\s*\{[^}]*font-size:\s*\.75rem/);
  assert.match(css,/\.stage-summary\s*\{[^}]*font-size:\s*\.8125rem/);
  assert.match(css,/\.category-tabs\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,minmax\(min\(100%,max\(6\.5rem,calc\(\(100% - 8px\) \/ 2\)\)\),1fr\)\)/);
});
test('practice source example groups use a full-width single column rather than the tasting tag grid',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/#studyExamples \.note-group\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css,/#studyExamples \.note-group > p\s*\{[^}]*margin:\s*0/);
  assert.match(css,/#studyExamples \.note-group > button\s*\{[^}]*width:\s*100%[^}]*min-height:\s*44px/);
});
test('geometry probe reports content-free example group dimensions for visible practice only',async()=>{
  const {JSDOM}=await import('jsdom');const {measureLayout}=await import('./browser/layout-probe.mjs');
  const dom=new JSDOM('<main id="catalogDeck"></main><div id="studyExamples"><div class="note-group" style="grid-template-columns:217px"><strong>PRIVATE TITLE</strong><button>PRIVATE LINE</button></div></div>');
  try{
    const doc=dom.window.document;
    for(const [el,w,h] of [[doc.querySelector('.note-group'),217,170],[doc.querySelector('strong'),217,44],[doc.querySelector('button'),217,90]]){
      const r={width:w,height:h,left:0,right:w,top:0,bottom:h};el.getBoundingClientRect=()=>r;el.getClientRects=()=>[r];
    }
    const measured=measureLayout({contentDocument:doc,contentWindow:dom.window});
    assert.equal(measured.studyExampleMetrics.gridColumns,'217px');
    assert.equal(measured.studyExampleMetrics.width,217);
    assert.equal(measured.studyExampleMetrics.height,170);
    assert.deepEqual(measured.studyExampleMetrics.children.map(c=>[c.kind,c.width,c.height]),[['STRONG',217,44],['BUTTON',217,90]]);
    assert.doesNotMatch(JSON.stringify(measured.studyExampleMetrics),/PRIVATE/);
    doc.querySelector('#studyExamples').hidden=true;
    assert.equal(measureLayout({contentDocument:doc,contentWindow:dom.window}).studyExampleMetrics,null);
  }finally{dom.window.close();}
});

test('long tasting and training selector options cannot force the result bar beyond narrow enlarged-text bounds',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  const label=css.match(/\.training-field-control\s*\{([^}]+)\}/)?.[1]||'';
  assert.match(label,/min-width:\s*0/);
  assert.match(label,/max-width:\s*100%/);
  assert.match(label,/flex:\s*1\s+1\s+100%/);
  assert.match(label,/overflow-wrap:\s*anywhere/);
  const select=css.match(/\.training-field-control\s+\.select-control\s*\{([^}]+)\}/)?.[1]||'';
  assert.match(select,/min-width:\s*0/);
  assert.match(select,/max-width:\s*100%/);
  assert.match(select,/min-height:\s*44px/);
  const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
  assert.match(probe,/['"]\.training-field-control['"]/);
});

test('pairing practice evidence links use full-height wrapping targets and scaled readable source text',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Live 320×568 at 200%: the same links had 17px hit heights in
  // study while their full-profile counterparts were already 44px.
  assert.match(css,/\.study-answer \.pairing-editorial-evidence \.source-links a\s*\{[^}]*display:\s*flex[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere[^}]*font-size:\s*\.875rem/);
  assert.match(css,/\.study-answer \.pairing-editorial-evidence \.source-links li\s*\{[^}]*padding:\s*4px 0/);
});

test('style practice source links share the full-height wrapping, scalable treatment of pairing practice',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Live 320×568/200% style question citation measured 17px height and
  // fixed 13px text, unlike the already improved pairing practice links.
  assert.match(css,/\.study-answer > \.source-links a,\s*\.study-answer \.pairing-editorial-evidence \.source-links a\s*\{[^}]*display:\s*flex[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere[^}]*font-size:\s*\.875rem/);
  assert.match(css,/\.study-answer > \.source-links li,\s*\.study-answer \.pairing-editorial-evidence \.source-links li\s*\{[^}]*padding:\s*4px 0/);
});

test('profile review, comparison and original-training citations share the 44px minimum and wrap within the reading pane',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 // Actual live198 at 320px/100%: independent profile review link 21px
 // high; the same review in study already has a 44px target.
 assert.match(css,/\.profile-scroll \.training-source-link,\s*\.profile-scroll \.source-links a\s*\{[^}]*display:\s*inline-flex[^}]*align-items:\s*center[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);
});

test('primary body or finish priority preserves readable spacing before retained aroma and palate rows',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.tasting-stage-order \+ \.tasting-prose\s*\{[^}]*margin-top:\s*12px[^}]*margin-bottom:\s*17px/);
});

test('menu recovery and strength evidence notices scale with root text and wrap narrow content',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  // Preserve the original 13px equivalent at root16; at root32 each
  // notice must be 26px, not a fixed 13px while the rest of the UI grows.
  assert.match(css,/\.search-scope-notice\s*\{[^}]*font-size:\s*\.8125rem[^}]*overflow-wrap:\s*anywhere/);
  assert.match(css,/\.strength-sort-note\s*\{[^}]*font-size:\s*\.8125rem[^}]*overflow-wrap:\s*anywhere/);
});


test('comparison share and clear have wrapping 44px targets and a scalable manual link label',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.compare-output-actions\s*\{[^}]*flex-wrap:\s*wrap[^}]*max-width:\s*100%/);
 assert.match(css,/\.compare-output-actions \.text-button\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*white-space:\s*normal/);
 assert.match(css,/\.share-link label\s*\{[^}]*font-size:\s*\.8125rem/);
});

test('palate exploration disclosure and choices have scalable wrapping full-size targets and probe coverage',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(css,/\.palate-exploration > summary\s*\{[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.palate-exploration__choices > button\s*\{[^}]*min-height:\s*44px[^}]*flex-wrap:\s*wrap[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(probe,/'\.palate-exploration','\.palate-exploration__choices'/);
});

test('dish-palate QA scenario is a fixed publicly documented drink and dish with a wrapping scope heading',()=>{
 const route=new URL(SCENARIOS['palate-dish'],'https://example.com/library/tests/browser/layout.html');
 assert.equal(route.searchParams.get('drink'),'makers-mark-46');
 assert.equal(route.searchParams.get('dish'),'roast-chicken');
 assert.equal(route.searchParams.get('family'),'Whiskey');
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.palate-exploration > h4\s*\{[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
});

test('service-palate shortcut and named return reuse full-height wrapping controls',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.service-palate-search,\s*\.service-palate-return\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*white-space:\s*normal[^}]*overflow-wrap:\s*anywhere/);
});

test('special service note disclosure, source links and fixture remain narrow-safe and distinct',()=>{
 const route=new URL(SCENARIOS['special-oysters'],'https://example.com/library/tests/browser/layout.html');
 assert.equal(route.searchParams.get('dish'),'oysters-rockefeller');
 assert.equal(route.searchParams.get('family'),'Wine');
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.dish-service-evidence > summary\s*\{[^}]*min-height:\s*44px[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.dish-service-evidence a\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);
 const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(probe,/'\.selected-dish','\.dish-service-evidence'/);
});

test('dish finder and selected dish ordinary text scale with root text, and source-context labels wrap',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.selected-dish p\s*\{[^}]*font-size:\s*1rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.selected-dish small\s*\{[^}]*font-size:\s*\.8125rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.dish-lookup-choice span,\s*\.dish-lookup-choice small\s*\{[^}]*font-size:\s*\.8125rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.dish-lookup-choice \.dish-context-match\s*\{[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
 const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(probe,/'\.selected-dish','\.dish-service-evidence','\.dish-lookup-choice'/);
 assert.match(probe,/'\.selected-dish > p','\.dish-lookup-choice span','\.dish-context-match'/);
});

test('shared dish context has wrapping relative text and full-height controls monitored by the probe',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.table-pairing \.select-control\s*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%[^}]*min-height:\s*44px[^}]*font-size:\s*1rem/);
 assert.match(css,/\.table-pairing-open\s*\{[^}]*min-height:\s*44px[^}]*min-width:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.table-pairing-reason\s*\{[^}]*font-size:\s*\.875rem/);
 const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(probe,/'\.table-pairing','\.table-pairing-card'/);assert.match(probe,/'\.table-pairing-reason p','#tablePairingCount'/);
});


test('lunch table grouping explanation and shared drink type remain scalable and geometry-monitored',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.table-pairing-note,\s*#tablePairingCount\s*\{[^}]*font-size:\s*\.875rem/);
 assert.match(css,/\.table-pairing-type\s*\{[^}]*font-size:\s*\.8125rem[^}]*overflow-wrap:\s*anywhere/);
 const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');assert.match(probe,/'#tablePairingProgram','\.table-pairing-type'/);
});

test('optional table swap uses wrapping full-height controls in the existing measured panel',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/#tablePairing \[data-action="table-pairing-swap"\]\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*white-space:\s*normal[^}]*overflow-wrap:\s*anywhere/);
 const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(probe,/'\.table-pairing','\.table-pairing-card'/);
});

test('regular ordering option disclosure and source links use scaled wrapping 44px targets monitored by the fixture',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.dish-regular-options > summary\s*\{[^}]*min-height:\s*44px[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.dish-regular-options a\s*\{[^}]*min-height:\s*44px[^}]*max-width:\s*100%[^}]*overflow-wrap:\s*anywhere/);
 const probe=readFileSync(new URL('./browser/layout-probe.mjs',import.meta.url),'utf8');
 assert.match(probe,/'\.dish-regular-options'/);
});

test('optional independent tasting dish scope uses a compact full-width scaled native selector',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.reference-explore-scope\s*\{[^}]*min-width:\s*0[^}]*font-size:\s*\.875rem[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/\.reference-explore-scope select\s*\{[^}]*width:\s*100%[^}]*min-width:\s*0[^}]*max-width:\s*100%[^}]*min-height:\s*44px[^}]*font:\s*inherit/);
});

test('shared review return and scope text wrap within the existing navigation row',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.table-pairing-results-navigation > \.pairing-return\s*\{[^}]*max-width:\s*100%[^}]*min-width:\s*0[^}]*overflow-wrap:\s*anywhere/);
 assert.match(css,/#tableReferenceScopeNote\s*\{[^}]*min-width:\s*0[^}]*overflow-wrap:\s*anywhere/);
});

test('independent card Label checks action sits above the full-card profile open overlay',()=>{
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  assert.match(css,/\.card-open::after\s*\{[^}]*position:\s*absolute[^}]*inset:\s*0/);
  assert.match(css,/\.card-label-check\s*\{[^}]*position:\s*relative[^}]*z-index:\s*[1-9]/);
});
test('geometry probe detects actual center interception for visible independent card controls without IDs, and ignores offscreen centers',async()=>{
  const {JSDOM}=await import('jsdom');const {measureLayout}=await import('./browser/layout-probe.mjs');
  const dom=new JSDOM('<main id="catalogDeck"><article class="catalog-card"><button class="card-open">OPEN NAME</button><button class="card-label-check" data-label-check-id="PRIVATE-ID">QUEUE NAME</button><button class="card-save" data-favorite-id="PRIVATE-OTHER">BOOKMARK</button><button class="card-label-check">OFFSCREEN NAME</button></article></main>');
  try{
    const doc=dom.window.document,win=dom.window,els=[...doc.querySelectorAll('button')];
    Object.defineProperty(win,'innerWidth',{value:320});Object.defineProperty(win,'innerHeight',{value:568});
    for(let i=0;i<els.length;i++){const y=[0,100,200,700][i],r={x:30,y,left:30,top:y,width:100,height:50,right:130,bottom:y+50};els[i].getBoundingClientRect=()=>r;els[i].getClientRects=()=>[r];}
    doc.elementFromPoint=(x,y)=>y<150?els[0]:els[2];
    const first=measureLayout({contentDocument:doc,contentWindow:win});
    assert.equal(first.cardActionHitSampleCount,2);assert.equal(first.blockedCardActionCount,1);assert.deepEqual(first.blockedCardActions,[{kind:'label-check',blockedBy:'profile-open'}]);
    assert.doesNotMatch(JSON.stringify(first.blockedCardActions),/PRIVATE|NAME|BOOKMARK/);
    doc.elementFromPoint=(x,y)=>y<150?els[1]:els[2];
    const fixed=measureLayout({contentDocument:doc,contentWindow:win});assert.equal(fixed.cardActionHitSampleCount,2);assert.equal(fixed.blockedCardActionCount,0);
  }finally{dom.window.close();}
});

test('manual checklist preview and its readonly textarea are included in narrow geometry checks',async()=>{
 const {JSDOM}=await import('jsdom');const {measureLayout}=await import('./browser/layout-probe.mjs');
 const dom=new JSDOM('<main id="catalogDeck"><div class="label-checklist-export"><div id="labelChecklistFallback"><textarea id="labelChecklistText" readonly>synthetic</textarea></div></div></main>');
 try{
   const doc=dom.window.document;
   for(const el of doc.querySelectorAll('.label-checklist-export,#labelChecklistFallback,#labelChecklistText')){const r={left:0,right:30,top:0,bottom:50,width:30,height:50};el.getBoundingClientRect=()=>r;el.getClientRects=()=>[r];}
   const result=measureLayout({contentDocument:doc,contentWindow:dom.window});
   assert.ok(result.boxes.some(b=>b.selector==='.label-checklist-export'));
   assert.ok(result.boxes.some(b=>b.selector==='#labelChecklistFallback'));
   assert.ok(result.effectiveShortTargets.some(b=>b.control==='labelChecklistText'&&b.width===30));
   doc.querySelector('#labelChecklistFallback').hidden=true;
   const hidden=measureLayout({contentDocument:doc,contentWindow:dom.window});
   assert.ok(!hidden.boxes.some(b=>b.selector==='#labelChecklistFallback'));
   assert.ok(!hidden.effectiveShortTargets.some(b=>b.control==='labelChecklistText'));
 }finally{dom.window.close();}
});
