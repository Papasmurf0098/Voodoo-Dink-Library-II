// Test-only geometry probe. The parent fixture reads rendered geometry,
// not storage, profile content, session IDs or network data.
// Cache provenance is independent of layout geometry. Only read the literal
// numeric application revision and the module's own revision query parameter.
export function readQaRevisions(frame,moduleUrl=import.meta.url){
  const numeric=text=>/^[1-9][0-9]*$/.test(text||'')&&Number.isSafeInteger(Number(text))?Number(text):null;
  let probeRevision=null,libraryRevision=null;
  try{probeRevision=numeric(new URL(moduleUrl).searchParams.get('revision'));}catch{}
  try{libraryRevision=numeric(/^Page revision ([1-9][0-9]*)$/.exec(frame.contentDocument?.querySelector('#libraryRevision')?.textContent?.trim()||'')?.[1]);}catch{}
  return {probeRevision,libraryRevision,revisionMatch:probeRevision!==null&&probeRevision===libraryRevision};
}
export const VIEWPORTS=Object.freeze([320,390,768]);
export const HEIGHTS=Object.freeze([568,720,844]);
export const SCENARIOS=Object.freeze({
  library:'../../',
  cocktails:'../../?family=Cocktail',
  profile:'../../?drink=the-big-lebowski',
  'long-profile':'../../?drink=angels-envy-kentucky-straight-bourbon-finished-in-port-wine-barrels',
  dish:'../../?dish=roast-chicken',
  'catalog-pairing-source':'../../?dish=garden-district-ceviche&q=beefeater',
  comparison:'../../?drink=lagavulin-16-year&compare=laphroaig-10-year',
  'palate-dish':'../../?drink=makers-mark-46&dish=roast-chicken&family=Whiskey',
  'special-oysters':'../../?dish=oysters-rockefeller&family=Wine',
  'availability-roster':'../../?q=Menu+availability+qualifiers',
  'availability-profile':'../../?drink=wl-weller-special-reserve',
  'availability-comparison':'../../?drink=eagle-rare-10-year&compare=wl-weller-special-reserve',
  'historical-availability':'../../?q=Is+Plymouth+Gin+available%3F',
  'named-study':'../../?q=Study+prices+of+Bellini+and+Aperol+Spritz',
  'study-proof-source':'../../?q=Which+has+higher+proof+Bernheim+Original+Wheat+Whiskey+or+Mellow+Corn%3F',
  'study-price-source':'../../?q=Which+is+cheaper+Bellini+or+Aperol+Spritz%3F',
  'study-tasting-source':'../../?q=Compare+independent+finish+of+Monkey+Shoulder+and+The+Glenlivet+12+Year',
  'study-original-source':'../../?q=Compare+original+glass+and+garnish+for+The+Big+Lebowski+and+Turbo+Lover+Espresso+Martini',
  'study-pairing-source':'../../?q=How+do+Monkey+Shoulder+and+Maker%27s+Mark+pair+with+Brick+Oven+Roasted+Chicken%3F',
  'choice-availability':'../../?q=Is+Weller+limited%3F',
  'choice-proof':'../../?q=What+proof+is+Weller%3F',
  'choice-tasting':'../../?q=What+does+Meiomi+taste+like%3F',
  'choice-original':'../../?q=Original+build+for+Turbo+Lover%3F',
  'choice-component':'../../?q=Does+Black+Magic+list+rosemary+syrup%3F',
  'choice-comparison-proof':'../../?q=Which+has+lower+proof+Weller+or+Bernheim+Original+Wheat+Whiskey%3F',
  'choice-comparison-independent':'../../?q=Compare+independent+finish+of+Monkey+Shoulder+and+Glenlivet',
  'choice-comparison-original':'../../?q=Compare+original+glass+and+garnish+for+The+Big+Lebowski+and+Turbo+Lover',
  'choice-pairing-single':'../../?q=Does+Meiomi+go+with+Raw+Oysters%3F',
  'choice-pairing-compare':'../../?q=Compare+pairings+for+Monkey+Shoulder+and+Weller+with+Brick+Oven+Roasted+Chicken',
  'choice-price-ambiguous':'../../?q=How+much+is+Cajun%3F',
  'choice-mixed-price':'../../?q=How+much+is+Watermelon%3F',
  'choice-mixed-wording':'../../?q=Does+Peach+list+lemon%3F',
  'choice-food-detail':'../../?q=What+is+in+Carbonara%3F',
  'choice-two-proof':'../../?q=Which+has+higher+proof+Weller+or+Bernheim%3F',
  'choice-two-tasting':'../../?q=Compare+independent+finish+of+Monkey+and+Glenlivet',
  'choice-pairing-dish':'../../?q=Does+Meiomi+Pinot+Noir+go+with+oysters%3F',
  'choice-budget-dish':'../../?q=Which+beers+under+%248+pair+with+oysters%3F',
  'choice-two-wording':'../../?q=Do+both+Black+Magic+and+Turbo+Lover+list+rosemary+syrup%3F',
  'choice-identity-mixed':'../../?q=What+is+Peach%3F',
  'choice-two-pairing':'../../?q=Compare+pairings+for+Monkey+and+Weller+with+Brick+Oven+Roasted+Chicken',
  'choice-dish-drink':'../../?q=Does+Meiomi+go+with+oysters%3F',
  'choice-two-dishes':'../../?q=Which+wines+pair+with+oysters+and+roasted+chicken%3F',
  'choice-budget-two-dishes':'../../?q=Which+beers+under+%248+pair+with+roasted+chicken+and+Frenchmen+Fried+Oysters%3F',
  'choice-price-difference':'../../?q=How+much+more+is+Turbo+Lover+than+Black+Magic+Lemonade%3F&menuSection=cocktails',
  'choice-proof-difference':'../../?q=What+is+the+proof+difference+between+Weller+and+Bernheim+Original+Wheat+Whiskey%3F',
  'choice-general-one':'../../?q=What%27s+the+difference+between+Monkey+Shoulder+and+Glenlivet%3F',
  'choice-general-two':'../../?q=Compare+Black+Magic+and+Turbo+Lover',
  'manual-strength-difference':'../../?drink=wl-weller-antique-107&compare=bernheim-original-wheat-whiskey',
  'manual-price-difference':'../../?drink=bellini&compare=aperol-spritz',
  'table-separate-wine':'../../?q=Which+wines+pair+with+Raw+Oysters+and+Brick+Oven+Roasted+Chicken%3F',
  'table-separate-budget':'../../?q=Which+beers+under+%248+pair+with+Brick+Oven+Roasted+Chicken+and+Frenchmen+Fried+Oysters%3F',
  'table-separate-large':'../../?family=Whiskey&menu=listed&dish=pear',
  'table-separate-scan-beer':'../../?family=Beer&dish=roast-chicken',
  'table-separate-scan-brunch':'../../?family=Cocktail&menuSection=brunch&dish=waffles',
  'named-brunch-price':'../../?q=How+much+is+Mimosa%3F',
  'brunch-price-profile':'../../?menuSection=brunch&drink=bottomless-mimosa',
  'named-nonalcoholic-pairing':'../../?q=Which+non-alcoholic+drinks+pair+with+Raw+Oysters+and+Filet%3F',
  'named-nonalcoholic-price':'../../?q=Which+non-alcoholic+drinks+under+%247%3F',
  'priced-recorded-ingredient':'../../?q=Which+cocktails+under+%2415+list+orgeat%3F',
  'collection-price-recovery':'../../?q=Which+cocktails+under+%241+list+orgeat%3F',
  'section-price-search':'../../?q=Which+brunch+cocktails+cost+under+%2420%3F',
  'section-price-table-recovery':'../../?dish=crab-benedict&q=Which+brunch+cocktails+under+%241%3F',
  'priced-ingredient-table-recovery':'../../?dish=voodoo-krewe-snapper&menu=listed&q=Which+cocktails+under+%241+list+orgeat%3F',
  'compound-table-price-recovery':'../../?dish=raw-oysters&q=Which+non-alcoholic+drinks+under+%241%3F',
  'named-nonalcoholic-budget-separate':'../../?q=Which+non-alcoholic+drinks+under+%248+pair+with+Shakey%27s+Gator+Tail+and+BBQ+Shrimp%3F',
  'regular-placement-brunch':'../../?family=Cocktail&menuSection=brunch',
  'alternate-proof-two':'../../?q=Which+has+higher+proof+Don+Julio+70+Cristalino+or+Don+Julio+1942%3F',
  'regular-extrema-brunch':'../../?q=What+are+the+cheapest+brunch+cocktails%3F',
  'regular-extrema-table':'../../?dish=burger&q=Which+soft+drinks+are+cheapest%3F',
  'food-wording-budget':'../../?q=Which+lunch+dishes+under+%2420+list+shrimp%3F',
  'food-wording-price-recovery':'../../?q=Which+dinner+dishes+under+%241+list+shrimp%3F',
  'food-named-meal-price':'../../?q=Compare+lunch+and+dinner+prices+for+Gumbo+Ya+Ya',
  'food-meal-price-roster':'../../?q=Which+dishes+cost+more+at+dinner+than+lunch%3F',
  'food-pair-price-drinks':'../../?family=Wine&dish=burger&q=Compare+dinner+prices+for+Gumbo+Ya+Ya+and+Raw+Oysters',
  'food-two-phrase-budget':'../../?q=Which+lunch+dishes+list+shrimp+and+chicken+under+%2420%3F',
  'strength-tasting-primary':'../../?q=Which+bourbons+under+100+proof+have+vanilla+on+the+palate%3F',
  'strength-tasting-limit-recovery':'../../?menu=listed&q=Which+bourbons+under+1+proof+have+vanilla+on+the+palate%3F',
  'strength-tasting-stage-recovery':'../../?menu=listed&q=Which+bourbons+under+100+proof+have+coffee+on+the+palate%3F',
  'strength-pairing-single':'../../?menu=listed&q=Which+bourbons+under+100+proof+pair+with+Filet%3F',
  'strength-pairing-separate':'../../?menu=listed&q=Which+bourbons+under+100+proof+pair+with+Filet+and+Brick+Oven+Roasted+Chicken%3F',
  'strength-pairing-limit-single':'../../?menu=listed&q=Which+bourbons+under+1+proof+pair+with+Filet%3F',
  'strength-pairing-limit-shared':'../../?menu=listed&q=Which+bourbons+under+1%25+ABV+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'strength-tasting-pairing-single':'../../?menu=listed&q=Which+bourbons+under+100+proof+have+vanilla+on+the+palate+and+pair+with+Filet%3F',
  'strength-tasting-pairing-separate':'../../?menu=listed&q=Which+bourbons+under+100+proof+have+vanilla+on+the+palate+and+pair+with+Filet+and+Brick+Oven+Roasted+Chicken%3F',
  'strength-tasting-pairing-limit':'../../?menu=listed&q=Which+bourbons+under+1+proof+have+vanilla+in+the+aroma+and+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'strength-tasting-pairing-stage':'../../?menu=listed&q=Which+bourbons+under+100+proof+have+vanilla+in+the+body+and+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'natural-pairing':'../../?menu=listed&q=What+bourbon+goes+with+the+filet%3F',
  'natural-named-pairing':'../../?menu=listed&q=Would+Monkey+Shoulder+and+Maker%27s+Mark+go+well+with+the+Brick+Oven+Roasted+Chicken%3F',
  'named-primary-stage':'../../?menu=listed&q=What+is+the+finish+of+Monkey+Shoulder%3F',
  'named-independent-stage':'../../?menu=listed&q=What+is+the+independent+finish+of+Monkey+Shoulder%3F',
  'word-tasting-pairing-single':'../../?menu=listed&q=Which+bourbons+have+vanilla+on+the+palate+and+pair+with+Filet%3F',
  'word-tasting-pairing-shared':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+independent+aroma+notes+and+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'word-tasting-pairing-separate':'../../?menu=listed&q=Which+bourbons+have+vanilla+on+the+palate+and+pair+with+Filet+and+Brick+Oven+Roasted+Chicken%3F',
  'numeric-separate-aroma-reader':'../../?menu=listed&q=Which+bourbons+under+100+proof+have+vanilla+in+the+aroma+and+pair+with+Filet+and+Brick+Oven+Roasted+Chicken%3F',
  'word-stage-collection':'../../?menu=listed&q=Which+bourbons+have+a+vanilla+body%3F',
  'word-stage-single':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+the+body+and+pair+with+Filet%3F',
  'word-stage-shared':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+the+body+and+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'word-stage-independent':'../../?menu=listed&q=Which+bourbons+have+apple+in+independent+aroma+notes+and+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'word-pairing-group-shared':'../../?menu=listed&q=Which+bourbons+have+vanilla+and+pepper+on+the+palate+and+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'word-pairing-group-independent':'../../?menu=listed&q=Which+bourbons+have+apple+and+vanilla+in+independent+aroma+notes+and+pair+with+Filet+and+Pear+%26+Pecan+Salad%3F',
  'word-pairing-group-recipe':'../../?menu=listed&q=Which+cocktails+have+blackberry+and+molasses+on+the+palate+and+pair+with+Brick+Oven+Roasted+Chicken%3F',
  'named-two-stage-primary':'../../?menu=listed&q=What+are+the+aroma+and+finish+of+Monkey+Shoulder%3F',
  'named-two-stage-independent':'../../?menu=listed&q=What+are+the+independent+finish+and+aroma+of+Monkey+Shoulder%3F',
  'named-two-stage-missing':'../../?menu=listed&family=Wine&q=What+are+the+palate+and+finish+of+Meiomi%3F',
  'two-stage-comparison-primary':'../../?menu=listed&q=Compare+aroma+and+finish+of+Monkey+Shoulder+and+Black+Magic+Lemonade',
  'two-stage-comparison-review':'../../?menu=listed&q=Compare+independent+finish+and+aroma+of+Monkey+Shoulder+and+The+Glenlivet+12+Year',
  'two-stage-comparison-gap':'../../?menu=listed&q=Compare+independent+finish+and+aroma+of+Monkey+Shoulder+and+Black+Magic+Lemonade',
  'cross-stage-primary':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+the+aroma+and+pepper+on+the+palate%3F',
  'cross-stage-independent':'../../?menu=listed&q=Which+whiskeys+have+pineapple+in+independent+aroma+notes+and+malt+in+independent+finish+notes%3F',
  'cross-stage-shared':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+the+aroma+and+pepper+on+the+palate+and+pair+with+Brick+Oven+Roasted+Chicken+and+Famous+Cornbread%3F',
  'cross-stage-separate':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+the+aroma+and+pepper+on+the+palate+and+pair+with+Brick+Oven+Roasted+Chicken+and+Cajun+Ribeye%3F',
  'cross-stage-empty-primary':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+the+aroma+and+mint+on+the+palate%3F',
  'cross-stage-empty-independent':'../../?menu=listed&q=Which+whiskeys+have+pineapple+in+independent+aroma+notes+and+cinnamon+in+independent+finish+notes%3F',
  'cross-stage-empty-shared':'../../?menu=listed&q=Which+bourbons+have+vanilla+in+the+aroma+and+mint+on+the+palate+and+pair+with+Brick+Oven+Roasted+Chicken+and+Famous+Cornbread%3F',
  'regular-serving-question':'../../?family=Wine&dish=raw-oysters&q=How+many+ounces+is+Cajun+Ribeye%3F',
  'regular-serving-price':'../../?family=Wine&dish=raw-oysters&q=How+much+is+Cajun+Tomahawk%3F',
  'regular-serving-gap':'../../?family=Wine&dish=raw-oysters&q=How+many+pieces+is+Filet%3F',
  'special-serving-gap':'../../?family=Wine&dish=raw-oysters&q=How+many+ounces+is+Thursday+Tomahawk%3F',
  'serving-pair-regular-special':'../../?family=Wine&dish=raw-oysters&q=Compare+portion+sizes+of+Cajun+Tomahawk+and+Thursday+Tomahawk',
  'serving-pair-combination':'../../?family=Wine&dish=raw-oysters&q=Compare+portion+sizes+of+Chicken+and+Biscuit+and+Two-piece+Fried+Chicken+%28You+Pick+2%29',
  'serving-raw-oysters':'../../?family=Wine&dish=raw-oysters&q=How+many+oysters+in+Raw+Oysters%3F',
  'serving-combo-wings':'../../?family=Wine&dish=raw-oysters&q=Compare+portion+sizes+of+Hickory+Smoked+Chicken+Wings+and+You+Pick+2+wings',
  'serving-brunch-egg':'../../?family=Wine&dish=raw-oysters&q=How+many+eggs+in+Avocado+Toast%3F',
  'label-candidate-checklist':'../../?family=Beer&strength=label-check-needed&sort=label-check-priority',
  'label-identity-checklist':'../../?family=Wine&strength=label-check-needed&sort=label-check-priority',
  'meal-listing-brunch':'../../?family=Wine&dish=raw-oysters&q=Is+Avocado+Toast+on+the+brunch+menu%3F',
  'meal-wording-brunch':'../../?family=Wine&dish=raw-oysters&q=Does+Avocado+Toast+list+bacon+at+brunch%3F',
  'meal-price-pair':'../../?family=Wine&dish=raw-oysters&q=Compare+prices+of+Filet+at+dinner+and+Avocado+Toast+at+brunch',
  'meal-price-same-dish':'../../?family=Wine&dish=raw-oysters&q=Compare+prices+of+Raw+Oysters+at+lunch+and+Raw+Oysters+at+dinner',
  'meal-serving-overlap':'../../?family=Wine&dish=raw-oysters&q=Compare+portion+sizes+of+Filet+and+Filet+at+dinner',
  'priced-tasting-beer':'../../?q=Which+beers+under+%248+have+citrus+on+the+palate%3F',
  'priced-tasting-cocktail':'../../?q=Which+cocktails+under+%2415+have+lime+on+the+palate%3F',
  'priced-tasting-brunch':'../../?q=Which+brunch+cocktails+under+%2420+have+orange+on+the+palate%3F',
  'priced-tasting-table-recovery':'../../?dish=fried-chicken&q=Which+beers+under+%245+have+citrus+on+the+palate%3F',
  'price-taste-pair-single':'../../?q=Which+beers+under+%248+have+citrus+on+the+palate+and+pair+with+Chicken+and+Biscuit%3F',
  'price-taste-pair-stage-recovery':'../../?q=Which+beers+under+%248+have+citrus+in+the+body+and+pair+with+Chicken+and+Biscuit+and+Famous+Cornbread%3F',
  'price-taste-practice':'../../?q=Which+beers+under+%248+have+citrus+in+the+aroma%3F',
  'compare-price-taste-library':'../../?drink=funky-buddha-floridian&q=Which+beers+under+%248+have+citrus+on+the+palate%3F',
  'compare-price-taste-study':'../../?drink=la-fin-du-monde&q=Which+beers+under+%248+have+honey+in+the+aroma%3F',
  'conflict-checklist':'../../?strength=menu-strength-conflict',
  'profile-label-checklist':'../../?drink=bud-light',
  'whiskey-category-comparison':'../../?q=Bourbon+vs+Scotch',
  'special-combo-copy':'../../?dish=cajun-fries-lunch-special',
  'special-detail-copy':'../../?dish=raw-oysters&q=What+is+in+House-Smoked+Angus+Prime+Rib%3F',
  'related-ribeye-reader':'../../?drink=eagle-rare-10-year&dish=ribeye',
  'related-large-roster':'../../?drink=woodford-reserve-kentucky-straight-bourbon-whiskey&dish=roast-chicken',
  'vintage-strength-profile':'../../?drink=chalk-hill',
  'vintage-strength-question':'../../?q=ABV+of+Martin+Ray+Cabernet+Sauvignon',
  'nonvintage-strength-question':'../../?q=ABV+of+Perrier-Jouet+Grand+Brut+Champagne+NV',
  'unvintaged-producer-strength-question':'../../?q=ABV+of+Opera+Prima+Brut+Sparkling+Wine',
});
// Test-only root text scaling. It is not iOS Dynamic Type, page zoom, or
// a guarantee that px-based app text responds to this simulation.
export const TEXT_SCALES=Object.freeze([100,125,150,200]);
export function applyRootFontScale(frame,value){
  if(!TEXT_SCALES.includes(value))return false;
  const root=frame.contentDocument?.documentElement;
  if(!root)return false;
  if(value===100)root.style.removeProperty('font-size');
  else root.style.fontSize=value+'%';
  return true;
}

// Capture only fixed element kinds and rendered modal state, never typed
// text, profile IDs, arbitrary element IDs/classes, or stored user data.
function focusKind(el){
  if(!el?.matches)return 'none';
  if(el.matches('body'))return 'body';
  for(const [selector,kind] of [
    ['[data-product-note]','product-note'],
    ['.supplemental-result-link','product-result'],
    ['.card-open','catalog-card'],
    ['[data-action="choose-availability-name"]','name-choice'],
    ['[data-action="choose-menu-price-name"]','menu-name-choice'],
    ['[data-action="choose-comparison-first-name"]','comparison-first-choice'],
    ['#nameChoiceReturn','name-choice-return'],
    ['#foodProgramQueryJump','food-answer'],
    ['#pairingQuestionJump','pairing-answer'],
    ['#dishStrengthLimitClear','dish-strength-recovery'],
    ['#tableStrengthLimitClear','table-strength-recovery'],
    ['#strengthTastingRecoveryReturn','strength-recovery-return'],
    ['#tablePairingSeparateNonalcoholic > summary','table-separate-summary'],
    ['#tableSeparateOptions .table-separate-open','table-separate-option'],
    ['#tableSeparateSearch','table-separate-search'],
    ['#tableSeparateOptions [data-action="table-separate-more"]','table-separate-more'],
    ['#tableSeparateSecondJump','table-separate-second-jump'],
    ['#tableSeparateFirstReturn','table-separate-first-return'],
    ['#tableSeparateFirstPriceJump','table-first-price-jump'],
    ['#tableSeparateFirstPriceReturn','table-first-price-return'],
    ['#tableSeparateDish0','table-separate-first-heading'],
    ['#tableSeparateDish1','table-separate-second-heading'],
    ['#tableSeparateOptions .table-separate-reason > summary','table-separate-reason'],
    ['#tableRegularPriceToggle[aria-controls="tableSeparateOptions"]','table-separate-price-scan'],
    ['#separateTableBudgetMatch','separate-budget-cue'],
    ['#separateTableBudgetReturn','separate-budget-return'],
    ['[data-named-study-adjacent]','named-study-action'],
    ['#drinkQuestionJump','direct-answer'],
    ['#foodProgramQueryRetry','menu-retry'],
    ['.profile-back','profile-close'],
    ['[data-profile-note]','product-note-link'],
    ['.related-card','related-card'],
    ['[data-action="show-more-reviewed-related"]','related-more'],
    ['[data-action="show-first-reviewed-related"]','related-first'],
    ['[data-action="related-return-copy"]','related-return-copy'],
    ['[data-action="copy-reviewed-related"]','related-copy'],
    ['[data-action="jump-requested-pairing"]','requested-pairing-jump'],
    ['[data-action="toggle-related-compact"]','related-compact'],
    ['[data-action="show-all-reviewed-related"]','related-all'],
    ['#relatedNameJumpSelect','related-name-picker'],
    ['[data-action="jump-related-name"]','related-name-jump'],
    ['[data-action="profile-strength-source-jump"],[data-action="service-strength-source-jump"]','strength-source-jump'],
    ['[data-action="profile-strength-source-return"]','strength-source-return'],
    ['[data-vintage-strength-reference] #profileProductStrengthEvidenceTitle','vintage-reference-heading'],
    ['[data-nonvintage-strength-reference] #profileProductStrengthEvidenceTitle','nonvintage-reference-heading'],
    ['.profile-panel button,.profile-panel a,.profile-panel input,.profile-panel summary','profile-control'],
    ['#profileLayer','profile-layer'],
    ['input,textarea,select','input'],
    ['button,a,summary','control'],
  ])if(el.closest(selector))return kind;
  return 'other';
}
export function startFocusTrace(frame){
  const doc=frame.contentDocument,win=frame.contentWindow;
  if(!doc||!win)return null;
  const started=win.performance.now(),records=[],timers=new Set(),frames=new Set();
  let stopped=false;
  function sample(event,target='none'){
    if(stopped)return;
    const layer=doc.querySelector('#profileLayer'),active=doc.activeElement;
    const row={elapsedMs:Math.round(win.performance.now()-started),event,target,active:focusKind(active),
      layerOpen:Boolean(layer?.classList.contains('is-open')),layerInert:Boolean(layer?.hasAttribute('inert')),
      layerVisibility:layer?win.getComputedStyle(layer).visibility:'missing'};
    records.push(row);
    if(records.length>80)records.shift();
  }
  const focus=event=>sample(event.type,focusKind(event.target));
  const click=event=>{
    const kind=focusKind(event.target);
    if(!['product-result','catalog-card','profile-close','product-note-link','profile-control','name-choice','menu-name-choice','comparison-first-choice','name-choice-return','food-answer','pairing-answer','table-separate-summary','table-separate-option','table-separate-search','table-separate-more','table-separate-second-jump','table-separate-first-return','table-first-price-jump','table-first-price-return','table-separate-reason','table-separate-price-scan','separate-budget-cue','separate-budget-return','named-study-action','direct-answer','menu-retry','related-card','related-more','related-first','related-return-copy','related-copy','requested-pairing-jump','related-compact','related-all','related-name-picker','related-name-jump','strength-source-jump','strength-source-return','vintage-reference-heading'].includes(kind))return;
    sample('click',kind);
    const frameId=win.requestAnimationFrame(()=>{frames.delete(frameId);sample('frame',kind);});
    frames.add(frameId);
    for(const delay of [0,100,400]){
      const timer=win.setTimeout(()=>{timers.delete(timer);sample('after-'+delay,kind);},delay);
      timers.add(timer);
    }
  };
  doc.addEventListener('focusin',focus,true);doc.addEventListener('focusout',focus,true);doc.addEventListener('click',click,true);
  const windowFocus=event=>sample('window-'+event.type);
  win.addEventListener('focus',windowFocus);win.addEventListener('blur',windowFocus);
  sample('start');
  return {snapshot:()=>records.map(record=>({...record})),stop(){
    if(stopped)return;stopped=true;
    doc.removeEventListener('focusin',focus,true);doc.removeEventListener('focusout',focus,true);doc.removeEventListener('click',click,true);
    win.removeEventListener('focus',windowFocus);win.removeEventListener('blur',windowFocus);
    for(const timer of timers)win.clearTimeout(timer);
    for(const frameId of frames)win.cancelAnimationFrame(frameId);
    timers.clear();frames.clear();
  }};
}

export function measurePriceNoticeGeometry(doc,visible){
  const notice=doc.querySelector('#drinkPriceLookupScope'),card=doc.querySelector('#catalogDeck .catalog-card'),details=doc.querySelector('#drinkPriceLookupDetails');
  if(!notice||!visible(notice))return null;
  const box=notice.getBoundingClientRect();
  return {height:Math.round(box.height),firstCardOffset:card&&visible(card)?Math.round(card.getBoundingClientRect().top-box.top):null,detailsOpen:details?details.open:null};
}
// Fixed public QA controls, numeric geometry and order only. Do not
// collect or serialize the visible quote, drink identity, source or query.
function measuredPriceRect(el,visible){
  if(!el||!visible(el))return null;
  const rect=el.getBoundingClientRect();
  return [rect.top,rect.bottom,rect.left,rect.right,rect.width,rect.height].every(Number.isFinite)&&rect.width>0&&rect.height>0?rect:null;
}
export function measurePriceGlanceGeometry(doc,win,visible){
  const count=doc.querySelector('#resultCount'),host=doc.querySelector('#priceMatchGlance'),jump=doc.querySelector('#priceMatchesJump'),notes=doc.querySelector('#priceMatchGlanceNotes');
  const [c,h,j,n]=[count,host,jump,notes].map(el=>measuredPriceRect(el,visible));
  if(!c||!h||!j||!n)return null;
  const rows=[...host.querySelectorAll('.price-glance-open')],rects=rows.map(row=>measuredPriceRect(row,visible)).filter(Boolean);
  const within=r=>r.top>=0&&r.bottom<=win.innerHeight&&r.left>=0&&r.right<=win.innerWidth;
  const first=rects.length?Math.min(...rects.map(r=>r.top)):null,last=rects.length?Math.max(...rects.map(r=>r.bottom)):null;
  return {rowCount:rows.length,measuredRowCount:rects.length,fullyInViewportRows:rects.filter(within).length,minRowHeight:rects.length?Math.round(Math.min(...rects.map(r=>r.height))):null,
    firstRowTopFromCountBottom:first===null?null:Math.round(first-c.bottom),lastRowBottomFromCountTop:last===null?null:Math.round(last-c.top),
    jumpGapFromLastRow:last===null?null:Math.round(j.top-last),jumpHeight:Math.round(j.height),jumpFullyInViewport:within(j),notesGapFromJump:Math.round(n.top-j.bottom),notesHeight:Math.round(n.height),notesAfterJump:Boolean(jump.compareDocumentPosition(notes)&win.Node.DOCUMENT_POSITION_FOLLOWING)};
}
export function measureProfilePriceTasteGeometry(doc,win,visible){
  const panel=doc.querySelector('#profilePriceLookup'),price=panel?.querySelector(':scope > div > p'),taste=panel?.querySelector('[data-profile-price-tasting]'),scope=panel?.querySelector('.dish-lookup-note'),copy=panel?.querySelector('[data-action="copy-price-taste-reference"]');
  const source=panel?[...panel.querySelectorAll(':scope > div > a[href]')].filter(el=>measuredPriceRect(el,visible)).at(-1):null;
  const [p,r,l,t,s,c]=[panel,price,source,taste,scope,copy].map(el=>measuredPriceRect(el,visible));
  if(!p||!r||!l||!t||!s)return null;
  return {priceHeight:Math.round(r.height),sourceToTasteGap:Math.round(t.top-l.bottom),tasteTopFromPanel:Math.round(t.top-p.top),tasteHeight:Math.round(t.height),tasteBeforeScope:Boolean(taste.compareDocumentPosition(scope)&win.Node.DOCUMENT_POSITION_FOLLOWING),scopeHeight:Math.round(s.height),copyAfterTaste:c?Boolean(taste.compareDocumentPosition(copy)&win.Node.DOCUMENT_POSITION_FOLLOWING):null,copyGapFromTaste:c?Math.round(c.top-t.bottom):null,copyHeight:c?Math.round(c.height):null};
}
// Numeric-only geometry of the explicit sourced comparison response.
export function measureStyleCategoryComparisonGeometry(doc,visible){
  const quick=doc.querySelector('#styleCategoryQuickAnswer'),full=doc.querySelector('#styleCategoryFullStandards'),summary=full?.querySelector('summary');
  const q=measuredPriceRect(quick,visible),s=measuredPriceRect(summary,visible);if(!q||!s)return null;
  const first=full.open?measuredPriceRect(full.querySelector('.style-category-comparison-row'),visible):null;
  return {quickHeight:Math.round(q.height),fullSummaryHeight:Math.round(s.height),fullGapAfterQuick:Math.round(s.top-q.bottom),fullOpen:full.open,firstFullRowTopFromQuick:first?Math.round(first.top-q.top):null};
}
// Fixed controls only. Do not read note content, UUIDs, profile identifiers,
// date/input values, counts or raw private DOM in the fixture's report.
export function measurePrivateObservationGeometry(doc,visible){
  const height=el=>{const r=measuredPriceRect(el,visible);return r?Math.round(r.height):null;};
  const box=el=>{const r=measuredPriceRect(el,visible);return r?{width:Math.round(r.width),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}:null;};
  const backup=outer=>{const detail=outer.querySelector('.venue-observation-backup');if(!detail||!measuredPriceRect(detail,visible))return null;return {...box(detail),summaryHeight:height(detail.querySelector('summary')),exportHeight:detail.open?height(detail.querySelector('[data-venue-backup-role="export"]')):null,fileHeight:detail.open?height(detail.querySelector('[data-venue-backup-role="input"]')):null};};
  const p=doc.querySelector('#privateVenueObservations'),s=doc.querySelector('#savedVenueObservations');
  const profile=p&&measuredPriceRect(p,visible)?{...box(p),summaryHeight:height(p.querySelector('summary')),dateHeight:p.open?height(p.querySelector('#venueObservationDate')):null,noteHeight:p.open?height(p.querySelector('#venueObservationNote')):null,saveHeight:p.open?height(p.querySelector('#venueObservationSave')):null,backup:p.open?backup(p):null}:null;
  const saved=s&&measuredPriceRect(s,visible)?{...box(s),summaryHeight:height(s.querySelector('summary')),unavailableSummaryHeight:s.open?height(s.querySelector('#savedUnavailableVenueObservationSummary')):null,backup:s.open?backup(s):null}:null;
  return {profile,saved};
}
// New private find controls: only fixed numeric geometry of the filter and
// first matching reader element, no note counts, query text or record IDs.
export function measurePrivateNoteFindGeometry(doc,visible){
  const box=selector=>{const el=doc.querySelector(selector),r=measuredPriceRect(el,visible);return r?{width:Math.round(r.width),clientWidth:el.clientWidth,scrollWidth:el.scrollWidth}:null;};
  const height=selector=>{const r=measuredPriceRect(doc.querySelector(selector),visible);return r?Math.round(r.height):null;};
  return {find:box('#savedVenueNoteFind'),inputHeight:height('#savedVenueNoteQuery'),clearHeight:height('#savedVenueNoteClear'),matchedNote:box('#venueObservationList [data-private-note-match]'),nextHeight:height('#venueObservationList [data-action="next-private-note-match"]')};
}
// Numeric geometry and ARIA association only; never return the query or scope text.
export function measureTablePriceRecoveryGeometry(doc,visible){
  const heading=doc.querySelector('#tablePairingResultsTitle'),button=doc.querySelector('[data-action="table-pairing-restore-price"]'),note=doc.querySelector('#tablePriceRecoveryScope');
  if(!button||!visible(button))return null;
  const b=button.getBoundingClientRect(),h=heading&&visible(heading)?heading.getBoundingClientRect():null,n=note&&visible(note)?note.getBoundingClientRect():null;
  const describes=el=>String(el.getAttribute('aria-describedby')||'').split(/\s+/).includes('tablePriceRecoveryScope');
  return {headingToReturnGap:h?Math.round(b.top-h.bottom):null,returnHeight:Math.round(b.height),noteHeight:n?Math.round(n.height):null,returnToNoteGap:n?Math.round(n.top-b.bottom):null,headingDescribesNote:Boolean(h&&n&&describes(heading)),returnDescribesNote:Boolean(n&&describes(button))};
}
// No profile labels or rates in fixture output: only rendered geometry.
export function measureRegularPriceComparisonGeometry(doc,visible){
  const comparison=doc.querySelector('#drinkRegularPriceComparison'),summary=doc.querySelector('#drinkRegularPriceComparison > summary'),scan=doc.querySelector('#regularPriceScanToggle');
  if(!comparison||!summary||!visible(comparison)||!visible(summary))return null;
  const b=comparison.getBoundingClientRect(),s=summary.getBoundingClientRect(),rows=comparison.open?[...comparison.querySelectorAll('[data-regular-price-group]')].filter(visible):[];
  return {open:comparison.open,height:Math.round(b.height),summaryHeight:Math.round(s.height),
    scanToSummaryGap:scan&&visible(scan)?Math.round(s.top-scan.getBoundingClientRect().bottom):null,
    visibleGroupCount:rows.length,groupHeights:rows.map(row=>Math.round(row.getBoundingClientRect().height)),
    summaryDescribesScope:String(summary.getAttribute('aria-describedby')||'').split(/\s+/).includes('drinkRegularPriceComparisonScope')};
}
// Numeric card geometry only: no user query, menu text or source values.
export function measureServingComparisonGeometry(doc,visible){
  const grid=doc.querySelector('.serving-comparison-grid'),scope=doc.querySelector('.serving-comparison-scope');
  if(!grid||!visible(grid))return null;
  const b=grid.getBoundingClientRect(),cards=[...grid.querySelectorAll('.serving-comparison-card')].filter(visible).map(card=>card.getBoundingClientRect());
  const first=cards.length?Math.min(...cards.map(card=>card.top)):null,n=scope&&visible(scope)?scope.getBoundingClientRect():null;
  return {height:Math.round(b.height),cardCount:cards.length,columns:first===null?0:cards.filter(card=>Math.abs(card.top-first)<=1).length,
    cardWidths:cards.map(card=>Math.round(card.width)),cardHeights:cards.map(card=>Math.round(card.height)),scopeHeight:n?Math.round(n.height):null,scopeGap:n?Math.round(n.top-b.bottom):null};
}
export function classifyLayoutBox(box,viewportWidth,{allowHorizontalScroll=true}={}){
  // Allow a pixel for rounding of fractional CSS coordinates.
  const exceedsViewport=box.left < -1 || box.right > viewportWidth+1;
  const contentOverrun=box.scrollWidth-box.clientWidth>1;
  const intentionalScroll=allowHorizontalScroll&&['auto','scroll'].includes(box.overflowX);
  return {exceedsViewport,contentOverrun,intentionalScroll,issue:exceedsViewport||(contentOverrun&&!intentionalScroll)};
}
const CONTAINERS=[
  '.masthead','.command-search','.tray-hero','.rolodex__controls','.library-stage',
  '.stage-header','.category-browser','.filter-drawer','.pairing-finder','.selected-dish','.dish-service-evidence','.dish-lookup-choice','.dish-regular-options','.table-pairing','.table-pairing-card','#tablePairingSeparateNonalcoholic','#tableSeparateOptions','#tableSeparateOptions section','#tableSeparateSearchControls','#tableSeparateRegularPriceScope','#tablePriceRecoveryScope','#collectionPriceRecoveryNotice','#collectionPriceRecoveryReturn','.serving-comparison-grid','.serving-comparison-card','[data-action="table-pairing-clear-price"]','[data-action="table-pairing-restore-price"]','#tableRegularPriceToggle[aria-controls="tableSeparateOptions"]','#tableSeparateSecondJump','#tableSeparateFirstReturn','#separateTableBudgetMatch','#separateTableBudgetReturn',
  '.result-bar','.label-checklist-export','#labelChecklistFallback','.training-field-control','.study-panel','#studyExamples .note-group','.catalog-card','.card-ingredient-match','.breadcrumbs ol','.profile-panel','.profile-toolbar','.profile-section-chooser','.profile-previous',
  '.profile-scroll','.profile-hero','.profile-grid','.profile-facts',
  '.service-brief','.service-brief-heading','.service-menu-status','#profileMenuAvailability','#compareMenuEvidence','#drinkAvailabilityLookupScope','#drinkPriceLookupScope','#drinkRegularPriceComparison','#drinkRegularPriceComparisonGroups','#drinkRegularPriceComparisonGroups li','#drinkQuestionJump','[data-named-study-adjacent]','#availabilityNameChoices','#availabilityNameChoiceButtons','#menuPriceNameChoices','#menuPriceNameChoiceButtons','#searchQuestionHelp','.search-question-subtopic','.service-secondary-pairing','.palate-exploration','.palate-exploration__choices','.comparison-panel','.compare-columns','#compareManualStrengthDifference','#compareManualPriceDifference','#compareSharedPricePlacements','.training-build-grid',
];
// A valid horizontal measurement does not prove the fixed modal toolbar
// is reachable: programmatic scrollIntoView can scroll an overflow:hidden
// ancestor vertically. Measure only fixed chrome geometry and hit status.
function measureProfileChrome(doc,win){
  const layer=doc.querySelector('#profileLayer.is-open');
  if(!layer)return null;
  const panel=layer.querySelector('.profile-panel'),toolbar=layer.querySelector('.profile-toolbar'),
    close=toolbar?.querySelector('[data-action="close-profile"]'),reader=layer.querySelector('.profile-scroll');
  if(!panel||!toolbar||!close||!reader)return {issue:true,missingChrome:true};
  const p=panel.getBoundingClientRect(),t=toolbar.getBoundingClientRect(),c=close.getBoundingClientRect();
  const inside=(r,outer)=>r.width>0&&r.height>0&&r.left>=Math.max(0,outer.left)-1&&r.right<=Math.min(win.innerWidth,outer.right)+1&&
    r.top>=Math.max(0,outer.top)-1&&r.bottom<=Math.min(win.innerHeight,outer.bottom)+1;
  const toolbarFullyVisible=inside(t,p),closeFullyVisible=inside(c,t);
  let closeCenterHit=null;
  if(closeFullyVisible&&typeof doc.elementFromPoint==='function'){
    const hit=doc.elementFromPoint(c.left+c.width/2,c.top+c.height/2);
    closeCenterHit=hit===close||close.contains(hit);
  }
  return {outerScrollTop:Math.round(panel.scrollTop),readerScrollTop:Math.round(reader.scrollTop),
    panelTop:Math.round(p.top),panelBottom:Math.round(p.bottom),toolbarTop:Math.round(t.top),toolbarBottom:Math.round(t.bottom),
    closeTop:Math.round(c.top),closeBottom:Math.round(c.bottom),toolbarFullyVisible,closeFullyVisible,closeCenterHit,
    issue:Math.abs(panel.scrollTop)>1||!toolbarFullyVisible||!closeFullyVisible||closeCenterHit===false};
}
// Do not equate a rendered 44px button with a reachable action. A direct
// answer can open several screens away from it, or sticky chrome can cover
// its center. Only fixed control kinds, dimensions and hit status leave
// this probe; no query, answer, identity, text or element ID is captured.
function measureComparisonStudyAccess(doc,win,visible){
  const fixed=[
    ['#compareStrengthReference','strength'],['#compareMenuPriceReference','price'],
    ['#comparePrimaryTasting','primary'],['#compareIndependentTasting','independent'],
    ['#compareTraining','original'],['#comparePairingRow','pairing'],['#compareOutput','overview'],
    ['#studyPanel','study']
  ];
  const nodes=selector=>[...doc.querySelectorAll(selector)].filter(visible);
  const prepare=nodes('#compareOutput [data-action="compare-study-prepare"]');
  const returning=nodes('#studyPanel [data-action="study-return-comparison"]');
  const metric=el=>{
    if(!el)return null;
    const placement=fixed.find(([selector])=>el.closest(selector))?.[1]||'unknown';
    const r=el.getBoundingClientRect(),reader=el.closest('.profile-scroll')?.getBoundingClientRect();
    const left=Math.max(0,reader?.left??0),right=Math.min(win.innerWidth,reader?.right??win.innerWidth);
    const top=Math.max(0,reader?.top??0),bottom=Math.min(win.innerHeight,reader?.bottom??win.innerHeight);
    const x=r.left+r.width/2,y=r.top+r.height/2,visibleHeight=Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,top));
    const fullyVisible=r.width>0&&r.height>0&&r.left>=left-1&&r.right<=right+1&&r.top>=top-1&&r.bottom<=bottom+1;
    let centerHit=null;
    if(r.width>0&&r.height>0&&x>=left&&x<right&&y>=top&&y<bottom&&typeof doc.elementFromPoint==='function'){
      const hit=doc.elementFromPoint(x,y);centerHit=hit===el||el.contains(hit);
    }
    return {placement,height:Math.round(r.height),width:Math.round(r.width),top:Math.round(r.top),bottom:Math.round(r.bottom),
      visibleHeight:Math.round(visibleHeight),fullyVisible,centerHit};
  };
  return {prepareCount:prepare.length,prepare:metric(prepare[0]),returnCount:returning.length,return:metric(returning[0])};
}
// Name-choice metrics reveal no names, query, catalog IDs or text. Count
// only visible enabled choices and sample their actual viewport hit targets.
const NAME_CHOICE_BUTTONS='#availabilityNameChoices button[data-action="choose-availability-name"]';
const MENU_CHOICE_BUTTONS='#menuPriceNameChoices button[data-action="choose-menu-price-name"]';
const FIRST_COMPARISON_CHOICE_BUTTONS='#comparisonFirstNameChoices button[data-action="choose-comparison-first-name"]';
function measureNameChoiceAccess(doc,win,visible,selector=NAME_CHOICE_BUTTONS,{clipReader=false,clipSelector=''}={}){
  const choices=[...doc.querySelectorAll(selector)].filter(el=>!el.disabled&&visible(el));
  const metrics=choices.map(el=>{
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const reader=clipSelector?el.closest(clipSelector)?.getBoundingClientRect():clipReader?el.closest('.profile-scroll')?.getBoundingClientRect():null;
    const left=Math.max(0,reader?.left??0),right=Math.min(win.innerWidth,reader?.right??win.innerWidth);
    const top=Math.max(0,reader?.top??0),bottom=Math.min(win.innerHeight,reader?.bottom??win.innerHeight);
    const fullyVisible=r.width>0&&r.height>0&&r.left>=left-1&&r.right<=right+1&&r.top>=top-1&&r.bottom<=bottom+1;
    const visibleHeight=Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,top));
    let centerHit=null;
    if(r.width>0&&r.height>0&&x>=left&&x<right&&y>=top&&y<bottom&&typeof doc.elementFromPoint==='function'){
      const hit=doc.elementFromPoint(x,y);centerHit=hit===el||el.contains(hit);
    }
    return {width:Math.round(r.width),height:Math.round(r.height),top:Math.round(r.top),bottom:Math.round(r.bottom),visibleHeight:Math.round(visibleHeight),fullyVisible,centerHit};
  });
  return {count:metrics.length,fullyVisibleCount:metrics.filter(row=>row.fullyVisible).length,centerHitCount:metrics.filter(row=>row.centerHit===true).length,shortCount:metrics.filter(row=>row.width<44||row.height<44).length,first:metrics[0]||null,last:metrics.at(-1)||null};
}
// The title can be rendered yet entirely above the viewport. Report only
// its fixed geometric bounds and how many enabled choices describe it.
function measureNameChoiceScope(doc,win,visible,selector=NAME_CHOICE_BUTTONS,titleId='availabilityNameChoiceTitle'){
  const title=doc.querySelector('#'+titleId);
  if(!title||!visible(title))return null;
  const rect=title.getBoundingClientRect(),choices=[...doc.querySelectorAll(selector)].filter(el=>!el.disabled&&visible(el));
  const fullyVisible=rect.height>0&&rect.width>0&&rect.left>=-1&&rect.right<=win.innerWidth+1&&rect.top>=-1&&rect.bottom<=win.innerHeight+1;
  return {top:Math.round(rect.top),bottom:Math.round(rect.bottom),height:Math.round(rect.height),visibleHeight:Math.round(Math.max(0,Math.min(rect.bottom,win.innerHeight)-Math.max(rect.top,0))),fullyVisible,
    choiceCount:choices.length,describedChoiceCount:choices.filter(el=>(el.getAttribute('aria-describedby')||'').split(/\s+/).includes(titleId)).length};
}
// Only fixed shortlist block kinds and geometry: never copy profile names,
// ingredient wording, URLs, query parameters or arbitrary identifiers.
export function measureShortlistEvidenceGeometry(doc,visible){
  const selectors=[['menu-notice','#profileShortlistMenuNotice'],['ingredient','#profileIngredientPhraseAnswer'],['price','#profileShortlistPriceLookup'],['strength','#profileShortlistStrengthLookup'],['tasting','#profileShortlistTastingLookup']];
  const blocks=[];
  for(const [kind,selector] of selectors){
    const node=doc.querySelector(selector),group=node?.closest('.pairing-group');
    if(!group||!visible(node)||!visible(group))continue;
    const box=node.getBoundingClientRect(),parent=group.getBoundingClientRect(),controls=[...node.querySelectorAll('button,a[href]')].filter(visible).map(el=>el.getBoundingClientRect());
    blocks.push({kind,width:Math.round(box.width),height:Math.round(box.height),clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,overflow:node.scrollWidth>node.clientWidth+1,outsidePairing:box.left<parent.left-1||box.right>parent.right+1||box.top<parent.top-1||box.bottom>parent.bottom+1,controlCount:controls.length,shortControlCount:controls.filter(r=>r.width<44||r.height<44).length});
  }
  return {count:blocks.length,overflowCount:blocks.filter(b=>b.overflow).length,outsidePairingCount:blocks.filter(b=>b.outsidePairing).length,shortControlCount:blocks.reduce((n,b)=>n+b.shortControlCount,0),blocks};
}
// A card opener has a pseudo-element spanning its card, while its native
// title box may be short. Retain the raw short-target metrics and separately
// sample a 44px patch in the visible card. Nine exact hit tests are evidence
// of that sampled patch, not full coverage, physical touch or WCAG compliance.
// Never count offscreen, clipped or unavailable hit tests as successes.
function measureCardOpenHitPatches(doc,win,measured){
  const size=44,half=size/2,offsets=[-21,0,21];
  const result={shortTitleCount:0,sampledCount:0,passedCount:0,blockedOrPartialCount:0,unmeasuredCount:0,pointsPerSample:9,sampleSize:size};
  for(const {el,info} of measured){
    if(!el.matches('.card-open')||el.disabled||info.height<=0||info.width<=0||(info.height>=size&&info.width>=size))continue;
    const card=el.closest('.catalog-card');if(!card)continue;
    result.shortTitleCount++;
    if(typeof doc.elementFromPoint!=='function'){result.unmeasuredCount++;continue;}
    const c=card.getBoundingClientRect(),r=el.getBoundingClientRect();
    const left=Math.max(0,c.left),right=Math.min(win.innerWidth,c.right),top=Math.max(0,c.top),bottom=Math.min(win.innerHeight,c.bottom);
    if(![left,right,top,bottom,r.left,r.top,r.width,r.height].every(Number.isFinite)||right-left<size||bottom-top<size){result.unmeasuredCount++;continue;}
    const x=Math.max(left+half,Math.min(right-half,r.left+r.width/2)),y=Math.max(top+half,Math.min(bottom-half,r.top+r.height/2));
    let passed=true;
    for(const dy of offsets)for(const dx of offsets){const hit=doc.elementFromPoint(x+dx,y+dy);if(hit!==el&&!el.contains(hit))passed=false;}
    result.sampledCount++;if(passed)result.passedCount++;else result.blockedOrPartialCount++;
  }
  return result;
}
export function measureLayout(frame){
  const doc=frame.contentDocument,win=frame.contentWindow;
  if(!doc?.querySelector('#catalogDeck')||!win)return {ready:false};
  const viewport=win.innerWidth,documentWidth=doc.documentElement.clientWidth;
  const visible=el=>el.getClientRects().length>0 && !el.closest('[hidden],[aria-hidden="true"],[inert]')
    && win.getComputedStyle(el).visibility!=='hidden';
  const read=(el,selector)=>{
    const rect=el.getBoundingClientRect(),style=win.getComputedStyle(el);
    const box={left:rect.left,right:rect.right,clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,overflowX:style.overflowX};
    return {selector,left:Math.round(box.left),right:Math.round(box.right),
      clientWidth:box.clientWidth,scrollWidth:box.scrollWidth,overflowX:box.overflowX,...classifyLayoutBox(box,documentWidth,{allowHorizontalScroll:false})};
  };
  const boxes=CONTAINERS.flatMap(selector=>[...doc.querySelectorAll(selector)].filter(visible).slice(0,8).map(el=>read(el,selector)));
  const controls=[...doc.querySelectorAll('button,select,input,textarea,summary,a[href]')].filter(el=>visible(el)
    && !el.closest('.family-rack__tabs,.breadcrumbs,.rolodex-card:not([data-offset="0"]),.skip-link'));
  const measured=controls.map(el=>{
    const rect=el.getBoundingClientRect();
    const info={control:el.id||el.dataset.action||el.className||el.tagName,height:Math.round(rect.height),width:Math.round(rect.width)};
    return {el,info};
  });
  // Keep the historical raw height metric; separately describe effective
  // hit targets, including width and a visibly associated native label.
  const shortControls=measured.map(({info})=>info).filter(x=>x.height>0&&x.height<44&&x.width>0);
  const labelCoveredControls=[],effectiveShortTargets=[];
  for(const {el,info} of measured){
    if(info.height<=0||info.width<=0||(info.height>=44&&info.width>=44))continue;
    const label=el.matches('input[type="checkbox"],input[type="radio"]')
      ? [...(el.labels||[])].filter(visible).map(label=>label.getBoundingClientRect())
        .find(rect=>Math.round(rect.height)>=44&&Math.round(rect.width)>=44):null;
    if(label)labelCoveredControls.push({...info,labelHeight:Math.round(label.height),labelWidth:Math.round(label.width)});
    else effectiveShortTargets.push(info);
  }
  // A box can be 44px tall but covered by another control. Sample only
  // centers inside the current visible viewport; do not scroll or record
  // catalog IDs, names, selectors from arbitrary elements or text.
  let cardActionHitSampleCount=0;
  const blockedCardActions=[];
  if(typeof doc.elementFromPoint==='function'){
    for(const el of doc.querySelectorAll('.catalog-card .card-save,.catalog-card .card-label-check,.catalog-card details[data-pairing-evidence-dish] > summary,.catalog-card details[data-pairing-evidence-dish][open] .source-links a')){
      if(!visible(el)||el.disabled)continue;
      const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      if(r.width<=0||r.height<=0||x<0||x>=viewport||y<0||y>=win.innerHeight)continue;
      const hit=doc.elementFromPoint(x,y);
      cardActionHitSampleCount++;
      if(hit===el||el.contains(hit))continue;
      blockedCardActions.push({kind:el.matches('summary')?'pairing-source-summary':el.matches('a')?'pairing-source-link':el.matches('.card-label-check')?'label-check':'bookmark',
        blockedBy:hit?.closest('.card-open')?'profile-open':hit?'other':'none'});
    }
  }
  const title=doc.querySelector('#profileTitle'),titleStyle=title?win.getComputedStyle(title):null;
  const titleMetrics=title&&visible(title)?{fontSize:titleStyle.fontSize,lineHeight:titleStyle.lineHeight,height:Math.round(title.getBoundingClientRect().height)}:null;
  const reader=doc.querySelector('.profile-scroll');
  const readerHeight=reader&&visible(reader)?reader.clientHeight:null;
  const readingMetrics=['.service-brief-grid p','.tasting-prose p','.compare-row p','#compareManualPriceDifference','#compareSharedPricePlacements p','.training-build-grid li','#studyQuestion','#studyAnswer p','.selected-dish > p','.dish-lookup-choice span','.dish-context-match','.table-pairing-reason p','#tablePairingCount','#tablePriceRecoveryScope','#tableSeparateScope','#tableSeparateOptions p','#tablePairingProgram','.table-pairing-type','.service-secondary-pairing > p','#tablePairingSearchCount','#libraryRevision','#libraryUpdateCheckStatus','#updateRevisionStatus','#strengthTastingRecoveryNotice','.strength-sort-note','#dishMealPriceRosterScope','.dish-meal-price-match','#dishNamedPriceReference p','#dishNamedPriceReference li','.library-footer a[href="RELEASE_NOTES.md"]','#offlineCheckStatus','#offlinePdfPackStatus','#dishLookupCount','.dish-lookup-note','.dish-examples-note','.dish-example-flavor','.dish-example small','.dish-example-caution','#tablePairingMenuContext','.table-pairing-flavor','.table-pairing-strength','.table-separate-strength','.service-menu-status','#profileMenuAvailability','#compareMenuEvidence p','#drinkAvailabilityLookupScope','#drinkPriceLookupScope','#drinkRegularPriceComparison','#drinkRegularPriceComparisonGroups','#drinkRegularPriceComparisonGroups li','#drinkQuestionJump','#availabilityNameChoices p','#menuPriceNameChoices p','#comparisonFirstNameChoices p','.search-question-subtopic p','.related-card small','.related-card strong','.related-card > span','.related-card > .related-reason','.related-card > .related-pairing-match','#profileRelatedPairingScope']
    .flatMap(selector=>{
      const sample=[...doc.querySelectorAll(selector)].find(visible);
      if(!sample)return [];
      const style=win.getComputedStyle(sample);
      return [{selector,fontSize:style.fontSize,lineHeight:style.lineHeight}];
    });
  const exampleGroup=[...doc.querySelectorAll('#studyExamples .note-group')].find(visible);
  // Geometry only: never expose the recipe name, line, entered text or IDs.
  const dimensions=el=>{
    const rect=el.getBoundingClientRect(),style=win.getComputedStyle(el);
    return {width:Math.round(rect.width),height:Math.round(rect.height),fontSize:style.fontSize};
  };
  const studyExampleMetrics=exampleGroup?{...dimensions(exampleGroup),gridColumns:win.getComputedStyle(exampleGroup).gridTemplateColumns,
    children:[...exampleGroup.children].filter(visible).map(child=>({kind:child.tagName,...dimensions(child)}))}:null;
  const namedStudyAction=doc.querySelector('[data-named-study-adjacent]'),namedStudyAnswer=doc.querySelector('#drinkQuestionJump');
  const namedStudyVisible=Boolean(namedStudyAction&&namedStudyAnswer&&visible(namedStudyAction)&&visible(namedStudyAnswer));
  const namedStudyActionAccess=measureNameChoiceAccess(doc,win,visible,'[data-named-study-adjacent]');
  const namedStudyAnswerAccess=namedStudyVisible?measureNameChoiceAccess(doc,win,visible,'#drinkQuestionJump'):null;
  const namedStudyActionOrder=namedStudyVisible?(namedStudyAnswer.compareDocumentPosition(namedStudyAction)&win.Node.DOCUMENT_POSITION_FOLLOWING?'references-first':'practice-first'):null;
  const namedStudyActionGap=namedStudyVisible?Math.round(Math.max(0,namedStudyAction.getBoundingClientRect().top-namedStudyAnswer.getBoundingClientRect().bottom,namedStudyAnswer.getBoundingClientRect().top-namedStudyAction.getBoundingClientRect().bottom)):null;
  // Source-adjacent named meal study (single or exact pair): measure only
  // the rendered control and its relation to the source reader.
  // Report geometry, not price values, tasting excerpts or profile identities.
  const priceTastingPairs=[...doc.querySelectorAll('.catalog-card')].filter(visible).flatMap(card=>{
    const price=card.querySelector('.drink-price-match'),tasting=card.querySelector('.card-search-context[data-price-tasting]');
    if(!price||!tasting||!visible(price)||!visible(tasting))return [];
    const c=card.getBoundingClientRect(),p=price.getBoundingClientRect(),t=tasting.getBoundingClientRect();
    return [{priceHeight:Math.round(p.height),tastingHeight:Math.round(t.height),gap:Math.round(Math.max(0,t.top-p.bottom,p.top-t.bottom)),outsideCard:[p,t].some(r=>r.left<c.left-1||r.right>c.right+1||r.top<c.top-1||r.bottom>c.bottom+1)}];
  });
  const priceTastingGeometry={count:priceTastingPairs.length,first:priceTastingPairs[0]||null,outsideCardCount:priceTastingPairs.filter(row=>row.outsideCard).length};
  const namedMealStudyActionAccess=measureNameChoiceAccess(doc,win,visible,'#dishNamedPracticeActions button');
  const mealStudyAction=[...doc.querySelectorAll('#dishNamedPracticeActions button')].find(el=>!el.disabled&&visible(el));
  const mealSource=doc.querySelector('#dishNamedPriceReference');
  const mealStudyVisible=Boolean(mealStudyAction&&mealSource&&visible(mealSource));
  const namedMealStudyAfterSource=mealStudyVisible?Boolean(mealSource.compareDocumentPosition(mealStudyAction)&win.Node.DOCUMENT_POSITION_FOLLOWING):null;
  const namedMealStudyGap=mealStudyVisible?Math.round(Math.max(0,mealStudyAction.getBoundingClientRect().top-mealSource.getBoundingClientRect().bottom,mealSource.getBoundingClientRect().top-mealStudyAction.getBoundingClientRect().bottom)):null;
  // Report numeric geometry only: no comparison words, labels, or task data.
  const blockGeometry=answer=>{
    const blocks=answer&&visible(answer)?[...answer.querySelectorAll('.direct-answer-block')].filter(visible):[];
    if(!blocks.length)return null;
    const bounds=answer.getBoundingClientRect(),rows=blocks.map(row=>row.getBoundingClientRect());
    return {count:rows.length,heights:rows.map(row=>Math.round(row.height)),gaps:rows.slice(1).map((row,i)=>Math.round(row.top-rows[i].bottom)),
      outsideAnswerCount:rows.filter(row=>row.left<bounds.left-1||row.right>bounds.right+1||row.top<bounds.top-1||row.bottom>bounds.bottom+1).length};
  };
  const directAnswerBlockGeometry=blockGeometry(namedStudyAnswer),brunchProfileShortcutBlockGeometry=blockGeometry(doc.querySelector('#profilePriceShortcut'));
  // Direct answer start may be clipped even while focus is visible. Measure
  // only fixed-control geometry and focus, never answer words or route data.
  const directAnswerReturnGeometry=namedStudyAnswer&&namedStudyAnswer.matches('.direct-answer')&&visible(namedStudyAnswer)?(()=>{
    const box=namedStudyAnswer.getBoundingClientRect(),first=[...namedStudyAnswer.querySelectorAll('.direct-answer-block')].find(visible),firstBox=first?.getBoundingClientRect();
    return {focused:doc.activeElement===namedStudyAnswer,height:Math.round(box.height),top:Math.round(box.top),bottom:Math.round(box.bottom),tallerThanViewport:box.height>win.innerHeight,firstBlockTop:firstBox?Math.round(firstBox.top):null,firstBlockStartVisible:firstBox?firstBox.top>=0&&firstBox.top<win.innerHeight:null};
  })():null;
  const brunchProfileShortcutAccess=measureNameChoiceAccess(doc,win,visible,'#profilePriceShortcut',{clipReader:true});
  const namedBrunchOtherRateAccess=measureNameChoiceAccess(doc,win,visible,'#namedBrunchOtherRate',{clipReader:true});
  const namedBrunchRegularReturnAccess=measureNameChoiceAccess(doc,win,visible,'#namedBrunchRegularReturn',{clipReader:true});
  const separateSummary='#tablePairingSeparateNonalcoholic > summary',separateTableSummaryAccess=measureNameChoiceAccess(doc,win,visible,separateSummary);
  const separateTableOptionsAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateOptions .table-separate-open');
  const separateTableCountScope=separateTableSummaryAccess.count?measureNameChoiceScope(doc,win,visible,separateSummary,'tablePairingCount'):null;
  const separateTableSearchAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateSearch');
  const separateTableMoreAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateOptions [data-action="table-separate-more"]');
  const separateTableJumpAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateSecondJump');
  const separateTableReturnAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateFirstReturn');
  const dishHeadings=['#tableSeparateDish0','#tableSeparateDish1'].map(selector=>doc.querySelector(selector));
  const separateTableHeadingGap=dishHeadings.every(el=>el&&visible(el))?Math.round(dishHeadings[1].getBoundingClientRect().top-dishHeadings[0].getBoundingClientRect().top):null;
  const separateTableReasonAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateOptions .table-separate-reason > summary');
  const separateTableReasonsOpen=[...doc.querySelectorAll('#tableSeparateOptions .table-separate-reason[open]')].filter(el=>{const summary=el.querySelector('summary');return summary&&visible(summary);}).length;
  const separateTableScanAccess=measureNameChoiceAccess(doc,win,visible,'#tableRegularPriceToggle[aria-controls="tableSeparateOptions"]');
  // The first price distance is purely geometric. Don't collect its amount.
  const separatePriceToggle=doc.querySelector('#tableRegularPriceToggle[aria-controls="tableSeparateOptions"]'),separatePriceDetail=doc.querySelector('#tablePairingSeparateNonalcoholic');
  const firstSeparatePrice=separatePriceDetail?.open?[...doc.querySelectorAll('#tableSeparateOptions .table-separate-scan-price')].find(visible):null;
  const separateTablePriceReveal=separatePriceToggle&&separatePriceDetail&&visible(separatePriceToggle)
    ?{open:separatePriceDetail.open,active:separatePriceToggle.getAttribute('aria-pressed')==='true',firstPriceGap:firstSeparatePrice?Math.round(Math.max(0,firstSeparatePrice.getBoundingClientRect().top-separatePriceToggle.getBoundingClientRect().bottom)):null}:null;
  const firstPriceJump=doc.querySelector('#tableSeparateFirstPriceJump'),firstPriceReturn=doc.querySelector('#tableSeparateFirstPriceReturn');
  const firstPriceBox=firstPriceJump?doc.getElementById(firstPriceJump.getAttribute('aria-controls')||''):null;
  const separateFirstPricePending=firstPriceJump&&visible(firstPriceJump)?firstPriceJump.getAttribute('aria-controls')==='tableSeparateOptions':null;
  const separateFirstPriceJumpAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateFirstPriceJump');
  const separateFirstPriceReturnAccess=measureNameChoiceAccess(doc,win,visible,'#tableSeparateFirstPriceReturn');
  const separateFirstPriceNavigation=separatePriceToggle&&firstPriceJump&&firstPriceReturn&&firstPriceBox&&[separatePriceToggle,firstPriceJump,firstPriceReturn,firstPriceBox].every(visible)
    ?{jumpGap:Math.round(Math.max(0,firstPriceJump.getBoundingClientRect().top-separatePriceToggle.getBoundingClientRect().bottom)),
      returnGap:Math.round(Math.max(0,firstPriceReturn.getBoundingClientRect().top-firstPriceBox.getBoundingClientRect().bottom))}:null;
  const separateTableScanPriceCount=[...doc.querySelectorAll('#tableSeparateOptions .table-separate-scan-price')].filter(visible).length;
  const separateTableScanRecheckCount=[...doc.querySelectorAll('#tableSeparateOptions .table-separate-price-recheck')].filter(visible).length;
  const separateTableScanScope=measureNameChoiceScope(doc,win,visible,'#tableSeparateOptions .table-separate-open[aria-describedby~="tableSeparateRegularPriceScope"]','tableSeparateRegularPriceScope');
  const separateBudgetCueAccess=measureNameChoiceAccess(doc,win,visible,'#separateTableBudgetMatch',{clipReader:true});
  const separateBudgetReturnAccess=measureNameChoiceAccess(doc,win,visible,'#separateTableBudgetReturn',{clipReader:true});
  const compoundPriceRecoveryAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="table-pairing-clear-price"]');
  const compoundPriceReturnAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="table-pairing-restore-price"]');
  const tablePriceRecoveryGeometry=measureTablePriceRecoveryGeometry(doc,visible);
  const exactPriceTasteAnswer=doc.querySelector('#comparePriceTastingContext:not([hidden])'),exactPriceTasteHeading=exactPriceTasteAnswer?.querySelector('#comparePriceTastingTitle'),exactPriceTasteStudy=doc.querySelector('#compareStudyPrepareSlot:not([hidden]) [data-price-stage]:not([data-price-stage=""])');
  const comparePriceTasteAnswerGeometry=exactPriceTasteHeading&&visible(exactPriceTasteHeading)?{headingHeight:Math.round(exactPriceTasteHeading.getBoundingClientRect().height),headingTop:Math.round(exactPriceTasteHeading.getBoundingClientRect().top),focusedHeading:doc.activeElement===exactPriceTasteHeading}:null;
  const comparePriceTasteReturnAccess=measureNameChoiceAccess(doc,win,visible,'#comparePriceTastingContext [data-action="compare-return-price-tasting-candidates"]',{clipReader:true});
  const comparePriceTasteStudyAdjacent=Boolean(exactPriceTasteAnswer&&visible(exactPriceTasteAnswer)&&exactPriceTasteStudy&&visible(exactPriceTasteStudy)&&exactPriceTasteAnswer.nextElementSibling===exactPriceTasteStudy.closest('#compareStudyPrepareSlot'));
  const comparePriceTasteShortcutAccess=measureNameChoiceAccess(doc,win,visible,'#profileSections[open] [data-current-price-taste]',{clipSelector:'#profileSections'});
  const comparePriceTastingSourceAccess=measureNameChoiceAccess(doc,win,visible,'#comparePriceTastingContext a',{clipReader:true});
  const comparePriceStageAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="compare-price-stage"],#comparePriceStageReturn',{clipReader:true});
  const priceStageRecoveryAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="change-price-tasting-stage"],[data-action="change-table-strength-stage"][data-price-stage="true"]');
  const collectionPriceReturnAccess=measureNameChoiceAccess(doc,win,visible,'#collectionPriceRecoveryReturn');
  const collectionPriceReturnScope=measureNameChoiceScope(doc,win,visible,'#collectionPriceRecoveryReturn','collectionPriceRecoveryNotice');
  const regularPriceComparisonGeometry=measureRegularPriceComparisonGeometry(doc,visible);
  const regularPriceComparisonAccess=measureNameChoiceAccess(doc,win,visible,'#drinkRegularPriceComparison > summary');
  const regularPriceComparisonSourceAccess=measureNameChoiceAccess(doc,win,visible,'#drinkRegularPriceComparisonGroups a');
  const priceGroupVisible=el=>{
    if(!visible(el))return false;
    const ancestor=el.matches('summary')?el.parentElement?.parentElement:el.parentElement;
    return !ancestor?.closest('details:not([open])');
  };
  const regularPriceGroupDisclosureAccess=measureNameChoiceAccess(doc,win,priceGroupVisible,'.regular-price-group-members > summary');
  const regularPriceMemberAccess=measureNameChoiceAccess(doc,win,priceGroupVisible,'.regular-price-member-open');
  const priceNoticeGeometry=measurePriceNoticeGeometry(doc,visible);
  const priceNoticeDetailAccess=measureNameChoiceAccess(doc,win,visible,'#drinkPriceLookupDetails summary');
  const dishWordingPriceClearAccess=measureNameChoiceAccess(doc,win,visible,'#dishLookupEmpty [data-recovery="price-only"]');
  const dishWordingPriceReturnAccess=measureNameChoiceAccess(doc,win,visible,'#dishWordingPriceReturn');
  const dishMealPriceSourceAccess=measureNameChoiceAccess(doc,win,visible,'#dishNamedPriceReference a');
  const regularServingAnswerAccess=measureNameChoiceAccess(doc,win,visible,'#foodProgramQueryJump[data-kind="dish-serving"],#foodProgramQueryJump[data-kind="dish-price"],#foodProgramQueryJump[data-kind="dish-serving-pair"]');
  const regularServingSourceAccess=measureNameChoiceAccess(doc,win,visible,'#dishNamedPriceReference a');
  const servingComparisonGeometry=measureServingComparisonGeometry(doc,visible);
  const regularServingReturnAccess=measureNameChoiceAccess(doc,win,visible,'#foodProgramQueryReturn[data-kind="dish-serving"],#foodProgramQueryReturn[data-kind="dish-price"],#foodProgramQueryReturn[data-kind="dish-serving-pair"]');
  const dishMealRosterSourceAccess=measureNameChoiceAccess(doc,win,visible,'#dishMealPriceRosterScope a');
  const foodPairPricePairingAccess=measureNameChoiceAccess(doc,win,visible,'#foodPricePairingJump');
  const foodPairPriceReturnAccess=measureNameChoiceAccess(doc,win,visible,'#pairingQuestionReturn');
  const strengthTastingClearAccess=measureNameChoiceAccess(doc,win,visible,'#strengthTastingLimitClear');
  const strengthTastingStageAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="change-strength-tasting-stage"]');
  const wordTastingStageAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="change-word-tasting-stage"]');
  const strengthTastingReturnAccess=measureNameChoiceAccess(doc,win,visible,'#strengthTastingRecoveryReturn');
  const dishStrengthLimitClearAccess=measureNameChoiceAccess(doc,win,visible,'#dishStrengthLimitClear');
  const tableStrengthLimitClearAccess=measureNameChoiceAccess(doc,win,visible,'#tableStrengthLimitClear');
  const tableStrengthStageAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="change-table-strength-stage"]');
  const namedTastingStageAccess=measureNameChoiceAccess(doc,win,visible,'#drinkQuestionJump[data-unit^="tasting-"],#drinkQuestionJump[data-unit^="independent-tasting-"]');
  const twoStageCompareAnswerAccess=measureNameChoiceAccess(doc,win,visible,'#drinkQuestionJump[data-unit^="tasting-compare-two-"],#drinkQuestionJump[data-unit^="independent-compare-two-"]');
  const twoStageCompareSourceAccess=measureNameChoiceAccess(doc,win,visible,'#compareTwoTasting a',{clipReader:true});
  const crossStageReaderGeometry=measureNameChoiceAccess(doc,win,visible,'.profile-cross-stage-match',{clipReader:true});
  const crossStageAlternativeAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="choose-cross-stage-phrase"],#tablePairing [data-action="change-table-strength-stage"]:not([hidden])');
  const crossStagePreviewAccess=measureNameChoiceAccess(doc,win,visible,'.catalog-card .pairing-primary-preview > summary');
  const pairingQueryJumpAccess=measureNameChoiceAccess(doc,win,visible,'#pairingQuestionJump');
  const pairingQueryBackAccess=measureNameChoiceAccess(doc,win,visible,'#pairingQuestionReturn');
  const pairingWordAlternativeAccess=measureNameChoiceAccess(doc,win,visible,'#pairingWordAlternatives button');
  const alternativeGroup=doc.querySelector('#pairingWordAlternatives'),fullPairingAnswer=doc.querySelector('#pairingQuestionJump');
  const pairingWordAlternativeBeforeAnswer=Boolean(alternativeGroup&&visible(alternativeGroup)&&fullPairingAnswer&&alternativeGroup.nextElementSibling===fullPairingAnswer);

  const labelScopeAccess=measureNameChoiceAccess(doc,win,visible,'#labelScopeShortcut');
  const labelChecklistControlAccess=measureNameChoiceAccess(doc,win,visible,'#labelChecklistExport button');
  const labelChecklistTextAccess=measureNameChoiceAccess(doc,win,visible,'#labelChecklistText');
  const labelCardActionAccess=measureNameChoiceAccess(doc,win,visible,'[data-label-check-id]');
  const profileLabelCopyAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="copy-profile-label-checklist"],#profileLabelCopyFallback button',{clipReader:true});
  const menuReferenceCopyAccess=measureNameChoiceAccess(doc,win,visible,'#dishNamedPriceCopy button');
  // Measure distance from the selected dish heading, not page scroll.
  // Report only fixed control placements and relative geometry.
  const tableCopyHome=doc.querySelector('#tableMenuReferenceCopyHome'),tableCopy=tableCopyHome?.querySelector('#dishNamedReferenceCopyButton'),tableCopySelect=doc.querySelector('#tablePairingSelect'),tableCopyJump=doc.querySelector('#tablePairingResultsJump');
  const tableMenuCopyPlacement=tableCopy&&tableCopySelect&&visible(tableCopy)&&visible(tableCopySelect)?(()=>{
    const r=tableCopy.getBoundingClientRect(),origin=tableCopySelect.getBoundingClientRect();return {topFromSelect:Math.round(r.top-origin.top),height:Math.round(r.height),insideTable:Boolean(doc.querySelector('#tablePairing')?.contains(tableCopyHome)),afterResultsAction:tableCopyJump?.nextElementSibling===tableCopyHome};
  })():null;
  const selectedSummary=doc.querySelector('#selectedDish'),selectedHeading=doc.querySelector('#selectedDishTitle');
  const selectedDishCopyPlacement=selectedSummary&&selectedHeading&&visible(selectedSummary)&&visible(selectedHeading)?(()=>{
    const top=selectedHeading.getBoundingClientRect().top;
    const relative=(homeSelector,controlSelector,anchorSelector,property)=>{
      const home=doc.querySelector(homeSelector),control=home?.querySelector(controlSelector),anchor=selectedSummary.querySelector(anchorSelector);
      if(!home||!control||!visible(control))return null;
      const r=control.getBoundingClientRect();return {topFromHeading:Math.round(r.top-top),height:Math.round(r.height),insideSummary:selectedSummary.contains(home),[property]:anchor?.nextElementSibling===home};
    };
    return {menu:relative('#dishSelectedReferenceCopyHome','#dishNamedReferenceCopyButton','#dishItemSourceCount','afterSummaryCount'),matches:relative('#dishSmallCopyHome','[data-action="copy-dish-examples"]','[data-action="dish-results-jump"]','afterResultsAction')};
  })():null;
  // The full service copy follows the readable palate, without exporting it.
  const profileServiceCopyPlacement=(()=>{
    const service=doc.querySelector('#profileService'),heading=service?.querySelector('#serviceBriefTitle'),button=service?.querySelector('[data-action="copy-service-brief"]');
    if(!service||!heading||!button||!visible(service)||!visible(heading)||!visible(button))return null;
    const taste=service.querySelector('[data-service-taste-notes]'),confirmation=service.querySelector('.service-confirm');
    const hasTaste=Boolean(taste&&visible(taste)),hasConfirmation=Boolean(confirmation&&visible(confirmation));
    const r=button.getBoundingClientRect(),start=heading.getBoundingClientRect();
    const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&win.Node.DOCUMENT_POSITION_FOLLOWING);
    return {topFromHeading:Math.round(r.top-start.top),height:Math.round(r.height),topFromTasteEnd:hasTaste?Math.round(r.top-taste.getBoundingClientRect().bottom):null,afterTaste:hasTaste?before(taste,button):null,beforeConfirmation:hasConfirmation?before(button,confirmation):null};
  })();
  // Exact pairing comparison copy placement relative to the selected row.
  // No selected names, reasons, identifiers or clipboard contents are read.
  const comparisonPairingCopyPlacement=(()=>{
    const row=doc.querySelector('#comparePairingRow'),heading=row?.querySelector('h4'),button=row?.querySelector('[data-action="copy-comparison-pairing"]');
    if(!row||!heading||!button||!visible(row)||!visible(heading)||!visible(button))return null;
    const back=row.querySelector('[data-action="compare-return-overview"]'),details=row.querySelector(':scope > .compare-columns,:scope > .compare-table-dish');
    const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&win.Node.DOCUMENT_POSITION_FOLLOWING);
    const r=button.getBoundingClientRect(),start=heading.getBoundingClientRect();
    return {topFromHeading:Math.round(r.top-start.top),height:Math.round(r.height),afterReturn:back&&visible(back)?before(back,button):null,beforeDetails:details&&visible(details)?before(button,details):null};
  })();
  const relatedMatchGeometry=[...doc.querySelectorAll('#profileRelated .related-card[data-related-pairing-match="true"]')].filter(visible).map(node=>{
    const card=node.getBoundingClientRect(),badge=node.querySelector('.related-pairing-match')?.getBoundingClientRect(),title=node.querySelector('strong')?.getBoundingClientRect(),flavorNode=node.querySelector(':scope > span'),flavor=flavorNode&&visible(flavorNode)?flavorNode.getBoundingClientRect():null;
    return badge&&title?{cardHeight:Math.round(card.height),badgeTop:Math.round(badge.top-card.top),badgeHeight:Math.round(badge.height),titleBottom:Math.round(title.bottom-card.top),flavorTop:flavor?Math.round(flavor.top-card.top):null,beforeFlavor:flavor?badge.bottom<=flavor.top+1:null}:null;
  }).filter(Boolean);
  const relatedHeaderGeometry=(()=>{const area=doc.querySelector('#profileRelated'),head=area?.querySelector('.section-heading'),card=area?.querySelector('.related-card');
    if(!area||!head||!card||!visible(area)||!visible(card))return null;
    const heading=head.getBoundingClientRect(),first=card.getBoundingClientRect(),paragraphs=[...area.querySelectorAll(':scope > p')].filter(visible);
    return {headingToCard:Math.round(first.top-heading.bottom),paragraphCount:paragraphs.length,paragraphHeight:Math.round(paragraphs.reduce((n,p)=>n+p.getBoundingClientRect().height,0)),cardClient:card.clientWidth,cardScroll:card.scrollWidth};
  })();
  const relatedPairingAccess=measureNameChoiceAccess(doc,win,visible,'#profileRelated .related-card,[data-action="copy-reviewed-related"],[data-action="compare-previous-related"],[data-action="show-more-reviewed-related"],[data-action="show-first-reviewed-related"],[data-action="related-return-copy"],[data-action="jump-requested-pairing"]',{clipReader:true});
  const relatedCompactAccess=measureNameChoiceAccess(doc,win,visible,'[data-action="toggle-related-compact"],[data-action="show-all-reviewed-related"]',{clipReader:true});
  // Only fixed counts and geometry. Never report card names, text, IDs or URLs.
  const relatedCompactGeometry=(()=>{const area=doc.querySelector('#profileRelated[data-related-compact]'),rail=area?.querySelector('#relatedReaderRail');
    if(!rail||!visible(rail))return null;
    const cards=[...rail.querySelectorAll('.related-card')].filter(visible),heights=cards.map(c=>c.getBoundingClientRect().height);
    return {compact:area.dataset.relatedCompact==='true',cardCount:cards.length,reviewedCount:cards.filter(c=>c.dataset.relatedPairingMatch==='true').length,railHeight:Math.round(rail.getBoundingClientRect().height),cardHeightSum:Math.round(heights.reduce((n,h)=>n+h,0)),minimumCardHeight:heights.length?Math.round(Math.min(...heights)):null,overflowCount:cards.filter(c=>c.scrollWidth>c.clientWidth+1).length,detailCount:cards.reduce((n,c)=>n+[...c.querySelectorAll(':scope > span,:scope > .related-reason,:scope > .preview-reference')].filter(visible).length,0)};
  })();
  const relatedNameJumpAccess=measureNameChoiceAccess(doc,win,visible,'#relatedNameJumpSelect,[data-action="jump-related-name"]',{clipReader:true});
  const relatedNameJumpOptionCount=(()=>{const picker=doc.querySelector('#relatedNameJumpSelect');return picker&&visible(picker)?[...picker.options].filter(option=>option.value&&!option.disabled).length:0;})();
  const vintageStrengthSourceAccess=measureNameChoiceAccess(doc,win,visible,doc.querySelector('#profileProductStrengthEvidence[data-vintage-strength-reference]')?'[data-action="profile-strength-source-jump"],[data-action="service-strength-source-jump"],#profileProductStrengthEvidence [data-action="profile-strength-source-return"],#profileProductStrengthEvidence a':'#vintageStrengthSourceAbsent',{clipReader:true});
  const nonVintageStrengthSourceAccess=measureNameChoiceAccess(doc,win,visible,doc.querySelector('#profileProductStrengthEvidence[data-nonvintage-strength-reference]')?'[data-action="profile-strength-source-jump"],[data-action="service-strength-source-jump"],#profileProductStrengthEvidence [data-action="profile-strength-source-return"],#profileProductStrengthEvidence a':'#nonVintageStrengthSourceAbsent',{clipReader:true});
  const shortlistEvidenceGeometry=measureShortlistEvidenceGeometry(doc,visible),shortlistProfileAccess=measureNameChoiceAccess(doc,win,visible,'#pairingShortlistNames button,#pairingShortlistPricedNames button'),shortlistGapAccess=measureNameChoiceAccess(doc,win,visible,'#pairingShortlistGapReview summary,#pairingShortlistGapRows button');
  return {ready:true,labelScopeAccess,labelChecklistControlAccess,labelChecklistTextAccess,labelCardActionAccess,profileLabelCopyAccess,menuReferenceCopyAccess,selectedDishCopyPlacement,tableMenuCopyPlacement,profileServiceCopyPlacement,comparisonPairingCopyPlacement,relatedPairingAccess,shortlistEvidenceGeometry,shortlistProfileAccess,shortlistGapAccess,priceStageRecoveryAccess,priceTastingGeometry,priceGlanceGeometry:measurePriceGlanceGeometry(doc,win,visible),profilePriceTasteGeometry:measureProfilePriceTasteGeometry(doc,win,visible),privateObservationGeometry:measurePrivateObservationGeometry(doc,visible),privateNoteFindGeometry:measurePrivateNoteFindGeometry(doc,visible),styleCategoryComparisonGeometry:measureStyleCategoryComparisonGeometry(doc,visible),comparePriceTastingSourceAccess,comparePriceTasteShortcutAccess,comparePriceTasteAnswerGeometry,comparePriceTasteReturnAccess,comparePriceTasteStudyAdjacent,comparePriceStageAccess,namedMealStudyActionAccess,namedMealStudyAfterSource,namedMealStudyGap,namedStudyActionAccess,namedStudyAnswerAccess,namedStudyActionOrder,namedStudyActionGap,directAnswerBlockGeometry,directAnswerReturnGeometry,brunchProfileShortcutBlockGeometry,brunchProfileShortcutAccess,namedBrunchOtherRateAccess,namedBrunchRegularReturnAccess,separateTableSummaryAccess,separateTableOptionsAccess,separateTableCountScope,separateTableSearchAccess,separateTableMoreAccess,separateTableJumpAccess,separateTableReturnAccess,separateTableHeadingGap,separateTableReasonAccess,separateTableReasonsOpen,separateTableScanAccess,separateTablePriceReveal,separateFirstPriceNavigation,separateFirstPricePending,separateFirstPriceJumpAccess,separateFirstPriceReturnAccess,separateTableScanPriceCount,separateTableScanRecheckCount,separateTableScanScope,separateBudgetCueAccess,separateBudgetReturnAccess,compoundPriceRecoveryAccess,compoundPriceReturnAccess,tablePriceRecoveryGeometry,collectionPriceReturnAccess,collectionPriceReturnScope,priceNoticeGeometry,priceNoticeDetailAccess,dishWordingPriceClearAccess,dishWordingPriceReturnAccess,dishMealPriceSourceAccess,regularServingAnswerAccess,regularServingSourceAccess,regularServingReturnAccess,servingComparisonGeometry,dishMealRosterSourceAccess,foodPairPricePairingAccess,foodPairPriceReturnAccess,strengthTastingClearAccess,strengthTastingStageAccess,wordTastingStageAccess,strengthTastingReturnAccess,dishStrengthLimitClearAccess,tableStrengthLimitClearAccess,tableStrengthStageAccess,namedTastingStageAccess,twoStageCompareAnswerAccess,twoStageCompareSourceAccess,crossStageReaderGeometry,crossStageAlternativeAccess,crossStagePreviewAccess,pairingQueryJumpAccess,pairingQueryBackAccess,pairingWordAlternativeAccess,pairingWordAlternativeBeforeAnswer,regularPriceComparisonGeometry,regularPriceComparisonAccess,regularPriceComparisonSourceAccess,regularPriceGroupDisclosureAccess,regularPriceMemberAccess,viewport,viewportHeight:win.innerHeight,documentWidth,titleMetrics,readerHeight,profileChromeMetrics:measureProfileChrome(doc,win),comparisonStudyAccess:measureComparisonStudyAccess(doc,win,visible),nameChoiceAccess:measureNameChoiceAccess(doc,win,visible),nameChoiceScope:measureNameChoiceScope(doc,win,visible),menuChoiceAccess:measureNameChoiceAccess(doc,win,visible,MENU_CHOICE_BUTTONS),menuChoiceScope:measureNameChoiceScope(doc,win,visible,MENU_CHOICE_BUTTONS,'menuPriceNameChoiceTitle'),firstComparisonChoiceAccess:measureNameChoiceAccess(doc,win,visible,FIRST_COMPARISON_CHOICE_BUTTONS),firstComparisonChoiceScope:measureNameChoiceScope(doc,win,visible,FIRST_COMPARISON_CHOICE_BUTTONS,'comparisonFirstNameTitle'),nameChoiceReturnAccess:measureNameChoiceAccess(doc,win,visible,'#nameChoiceReturn'),rootFontSize:win.getComputedStyle(doc.documentElement).fontSize,readingMetrics,studyExampleMetrics,documentScrollWidth:doc.documentElement.scrollWidth,
    bodyScrollWidth:doc.body.scrollWidth,containerCount:boxes.length,issues:boxes.filter(x=>x.issue),
    shortControlCount:shortControls.length,shortControls:shortControls.slice(0,15),
    labelCoveredControlCount:labelCoveredControls.length,labelCoveredControls:labelCoveredControls.slice(0,15),
    effectiveShortTargetCount:effectiveShortTargets.length,effectiveShortTargets:effectiveShortTargets.slice(0,15),
    cardOpenHitProbe:measureCardOpenHitPatches(doc,win,measured),
    cardActionHitSampleCount,blockedCardActionCount:blockedCardActions.length,blockedCardActions:blockedCardActions.slice(0,15),boxes,relatedMatchGeometry,relatedHeaderGeometry,relatedCompactGeometry,relatedCompactAccess,relatedNameJumpAccess,relatedNameJumpOptionCount,vintageStrengthSourceAccess,nonVintageStrengthSourceAccess};
}
