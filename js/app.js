import { loadCatalog, loadFood } from './data.js';
import { COCKTAIL_BUILD_SHEETS, getBuildSheet, getRecipeContrast, getSupplementalIngredientNotes, buildSupplementalRecipeReferences, getIngredientTermNotes, getTrainingTechniqueNotes, getTermStudyCards, getProductStudyCards, getConsolidatedProductNote, supplementalTrainingEvidenceLabel } from './build-sheets.js';
import { getStyleGuides, getStyleStudyCards, exactStyleGuideQuestion, getWhiskeyLabelTerms, STYLE_GUIDES_CHECKED_AT } from './style-guides.js';
import { pairingGuidance, pairingExamples, splitSharedPairingCautions } from './pairing-guidance.js';
import { partitionSources, accessStatusLabel, reviewStatusLabel, getIndependentTastingReference, getProductStrengthReference, getAlternateStrengthReference, getWhiskeyMenuAvailabilityQualifier } from './provenance.js';
import { FILTER_DEFAULTS, readRoute, routeUrl, profileUrl, comparisonUrl, resolveDishRoute } from './route.js';
import {
  FAMILY_ORDER,
  BEVERAGE_MENU_SECTIONS, BEVERAGE_SERVICE_WINDOWS, HAPPY_HOUR_RATE_REFERENCE, getPublishedCocktailProgramRate, getPublishedRegularCocktailPrices, getPublishedBrunchCocktailPrices, getPublishedOtherMenuPrice, beverageMenuPriceNeedsRecheck, BOURBON_BASH_GROUP_NOTE, DAILY_BEVERAGE_SPECIAL_CHECKED_AT, beverageMenuSectionFamily, beverageMenuSectionServiceCheckedAt, beverageMenuSectionCheckedAt, getBeverageMenuSections, getBeverageProgramContext, getDailyDrinkSpecialRows, DAILY_DRINK_GROUP_RATES, exactMenuSectionQuery, relatedDrinkProgramSection, DRINK_PROGRAM_STUDY_SCOPES, drinkProgramStudyScope, getDrinkProgramStudyCards,
  DEFAULT_SORT,
  FLAVOR_FILTERS,
  flavorMatchNotes,
  tastingSummary,
  usableTastingNotes,
  STRENGTH_SCOPES,
  REFERENCE_ABV_RANGES,
  hasNumericStrength,
  strengthScope, strengthScopeLabel, recordedStrengthConflict, needsLabelCheck, parseReferenceStrengthQuery, formatReferenceStrengthQuery,
  studyEvidence, referenceStrengthEvidence, referenceStrengthStudyEligible, explicitStrengthUnitEvidence, sourceMatchedStrength,
  trainingMatchLines,
  ingredientMatchLines, isQuotedWordQuery, createScopedReferenceProspectCache, createExactPairProspectCache, resolveStudyRoster,
  tastingMatchLines,
  referenceExplorationOptions,
  TRAINING_FIELDS,
  TASTING_SEARCH_SCOPES,
  ADDITIONAL_TASTING_SCOPE,
  isAdditionalTastingScope,
  searchMatchContext,
  searchMatchExcerpts,
  searchDishes, prepareDishSearch, searchDishLookup, searchBrunchStandaloneOrdering, KIDS_MENU_REFERENCE, DESSERT_SCOOP_REFERENCE, isDessertScoopQuery, ALLERGEN_GUIDE_LINKS, BRUNCH_ORDERING_REFERENCE, kidsMenuQueryMatch, getMenuOrderingStudyCards, parseRegularDishPriceQuery, parseRegularDrinkPriceQuery, matchingRegularDishPriceRates, matchingRegularDrinkPriceRates, getPublishedRegularDrinkPriceRates, searchDishRegularOptions, dishRegularOptionMatches, getDishMenuLinks, getPublishedDishLookupRate, getPublishedRegularDishRate, getPublishedDessertDishRate, getPublishedRegularDishRates, regularDishPriceNeedsRecheck, getPublishedDishServiceRates, getPublishedLunchComboScope, YOU_PICK_TWO_PRICE_REFERENCE,
  DISH_SERVICES,DISH_PROGRAMS,DISH_LOOKUP_SERVICES,dishServiceMatches,dishLookupServiceLabel,exactFoodProgramQuery,exactFoodBudgetQuery,getVenueDishDayShortcut,getVenueBeverageDayShortcut,isVenueDayBeverageQuery,isVenueDayFoodQuery,isVenueDayChoiceQuery,
  dishSearchAlias, dishServiceContextMatch,
  searchComparison,
  catalogStats,
  deriveFacets,
  buildIngredientReferences,
  findSupplementalProductMatches,
  filterCatalog,
  getCategories,
  getRelated,
  relatedReasons,
  normalizeText, resolveExactListedDrink, resolveExactAvailabilityDrink, parseMenuAvailabilityQuery,
  sortCatalog,
} from './catalog.js';
import {
  STORAGE_KEYS, storageWritable, canonicalIds, createSavedBackup, readSavedBackup, saveRecent,
  loadSavedGroups, saveSavedGroups, mergeSavedGroups, groupKey,
  readSavedGroupSnapshot, projectSavedGroups, applySavedGroupEdits,
  readFavoriteSnapshot,
  loadPreferences,
  readPreferenceSnapshot,
  readRecentSnapshot, normalizeRecentIds,
  saveFavorites,
  patchPreferences,
} from './storage.js';

// Increment for each meaningful published runtime revision; the worker hash generator reads this literal.
const APP_REVISION = 1259;
const PROGRAM_REFERENCE_CHOICES=Object.freeze({
  'happy hour menu':'Happy Hour','daily drink specials':'Daily drink specials','bourbon bash drinks':'Bourbon Bash Mondays',
  'fat tuesday drinks':'Fat Tuesdays','brunch drink special':'Brunch Special','monthly whiskey flights':'Monthly whiskey flights','high noon buckets':'High Noon buckets'
});
const DRINK_QUESTION_SUBTOPICS=Object.freeze([
  ['Ingredients & recipes',["What's in Black Magic Lemonade?",'Does Black Magic Lemonade list rosemary syrup?','Do Black Magic Lemonade and The Big Lebowski list rosemary syrup?','Original training build for Black Magic Lemonade','Which cocktails contain orgeat?','Which cocktails contain lemon and orgeat?','Which original cocktail builds use orgeat?']],
  ['Tasting notes',['Which bourbons have vanilla on the palate?','Which bourbons have vanilla and caramel on the palate?','Which whiskeys have pine in additional palate notes?','What does Meiomi Pinot Noir taste like?']],
  ['Strength & origin',['How strong is Monkey Shoulder?','What proof is Monkey Shoulder?',"Which has higher ABV: Monkey Shoulder or Maker's Mark?","Which has higher proof: Monkey Shoulder or Maker's Mark?",'Where is Monkey Shoulder from?']],
  ['Prices',['Price of Bourbon Peach Tea','Which is cheaper: Bellini or Aperol Spritz?']],
  ['Compare drinks',["What's the difference between Monkey Shoulder and The Glenlivet 12 Year?",'Compare tasting notes for Monkey Shoulder and Black Magic Lemonade','Compare original training builds for The Big Lebowski and Turbo Lover Espresso Martini','Compare independent finish of Monkey Shoulder and The Glenlivet 12 Year',"How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?"]],
  ['Menu availability',['Is Eagle Rare 10 Year limited?','Is W.L. Weller Special Reserve in stock?','Which whiskeys have limited availability?','Menu while supplies last']],
  ['Two-drink study',['Study finish of Monkey Shoulder and The Glenlivet 12 Year','Study original glass and garnish for The Big Lebowski and Turbo Lover Espresso Martini',"Study pairings for Monkey Shoulder and Maker's Mark with Brick Oven Roasted Chicken",'Study prices of Bellini and Aperol Spritz','Study proof of Bernheim Original Wheat Whiskey and Mellow Corn']],
  ['Short names & dishes',['Which has higher proof Weller or Bernheim?','How much is Watermelon?','Does Meiomi Pinot Noir go with oysters?','Which beers under $8 pair with oysters?','Do both Black Magic and Turbo Lover list rosemary syrup?','What is Peach?','Compare pairings for Monkey and Weller with Brick Oven Roasted Chicken','Does Meiomi go with oysters?','Which wines pair with oysters and roasted chicken?','Which beers under $8 pair with roasted chicken and Frenchmen Fried Oysters?','How much more is Turbo Lover than Black Magic Lemonade?','What is the proof difference between Weller and Bernheim Original Wheat Whiskey?',"What's the difference between Monkey Shoulder and Glenlivet?",'Compare Black Magic and Turbo Lover']]
]);
const SEARCH_QUESTION_GROUPS=Object.freeze([
  {label:'Menu and dishes',questions:["What are today's specials?","What's in Crabcake Benedict?",'How much is Gumbo Ya Ya?','Is shrimp listed in Gumbo Ya Ya?']},
  {label:'Pairing questions',questions:['What pairs with Raw Oysters?','What wine pairs with Raw Oysters?','Which beers under $8 pair with Frenchmen Fried Oysters?','What pairs with Gumbo Ya Ya and Jambalaya under $15?','What pairs with Raw Oysters and Gumbo Ya Ya?','Does Santa Margherita Pinot Grigio pair with Raw Oysters?']},
  {label:'Drink references',questions:DRINK_QUESTION_SUBTOPICS.flatMap(([,questions])=>questions)}
]);
const SEARCH_QUESTION_EXAMPLES=Object.freeze(SEARCH_QUESTION_GROUPS.flatMap(group=>group.questions));
// Retain the existing three top-level topics and exact example indices.
// The now-long Drink references group has contiguous named subtopics.
function searchQuestionExamplesMarkup(questions){
  return '<div class="search-question-examples">'+questions.map(example=>`<button type="button" class="text-button" data-action="search-question-example" data-example="${SEARCH_QUESTION_EXAMPLES.indexOf(example)}">${escapeHtml(example)}</button>`).join('')+'</div>';
}
function searchQuestionGroupContent(group,index){
  if(index!==2)return searchQuestionExamplesMarkup(group.questions);
  return '<nav class="search-question-topic-nav search-question-subtopic-nav" aria-label="Jump to drink question type">'+DRINK_QUESTION_SUBTOPICS.map(([label],i)=>`<button type="button" class="text-button" data-action="search-question-subtopic" data-subtopic="${i}" aria-controls="searchQuestionSubtopic${i}Title">${escapeHtml(label)}</button>`).join('')+'</nav>'+
    DRINK_QUESTION_SUBTOPICS.map(([label,questions],i)=>`<section class="search-question-subtopic" aria-labelledby="searchQuestionSubtopic${i}Title"><h4 id="searchQuestionSubtopic${i}Title" tabindex="-1">${escapeHtml(label)}</h4>${label==='Prices'?'<p>Try How much is Mimosa? for the recorded regular price. Price of Mimosa Brunch Special opens the separate published group rate; charging unit not restated.</p>':label==='Two-drink study'?'<p>Choose a supported tasting stage, original field, reviewed dish, one shared regular price placement, or explicitly sourced ABV / proof. The Study action sits next to the references. Start the two-card round only when ready; answers stay hidden until Reveal.</p>':label==='Short names & dishes'?'<p>Choose each exact name before the answer. Some pairings choose the dish first, then the drink. Choose two dishes to see shared reviewed pairings. No shared reviewed match? When available, open separate options to keep the family or budget. In large lists, find a drink by name. When shown, Jump to and Back to move between dish groups. In Compact cards, open Why this dish? for the reason; palate, price matches and cautions stay visible. Show regular or brunch prices, when offered, opens separate options; it does not set a budget. Hiding prices leaves the list open. First recorded price jumps to the first visible priced choice; Back to price controls returns to the same list. Show first recorded price beyond preview reveals only enough choices to reach it. Recorded regular price matches are dated; confirm current price and unit. Use Choose another name or the stage return to change a name. Drink prices and food prices stay separate. Reference differences compare recorded amounts or points, not serving size. Pairings are editorial; wording is not allergen verification.</p>':''}${searchQuestionExamplesMarkup(questions)}</section>`).join('');
}
const app = document.querySelector('#app');
const PAGE_STEP = 42;
const COMPARE_STEP = 8;
const STUDY_STEP = 10;
const compareComposing = new WeakSet();
const DISH_LOOKUP_STEP = 8;
let dishLookupVisible = DISH_LOOKUP_STEP;
let dishLookupExactId = '';
let selectedDishNoteOrigin=null;
// Local selection evidence: no budget or matched amount enters a shareable URL.
let selectedDishPriceContext = null;
let selectedGenericDayFoodContext = null;
// Only the validated same-tab history entry retains a private budget.
const exactDishNameIndexes=new WeakMap();
const dishProgramNames=new Set(Object.values(DISH_PROGRAMS).flatMap(program=>[program.label,...program.notes]).map(normalizeText));
let restoringDishLookupToggle=false;
let openingOrderingDetour=false;
let selectionDishCounts = new Map();
let renderedDishLookupMarkup = null;
let dishSpecialDescriptionsScope = "";
let renderedDishDetailMarkup = null;
let renderedDishExamplesMarkup = null;
let renderedDishExamplesId = '';
const TABLE_PAIRING_STEP=6;
// Explicitly recorded complementary menu choices, not inferred from an ordinary
// dish name. Source: audits/you-pick-2-2026-12-25.json; do not infer a portion.
const TABLE_LUNCH_CHOICES=Object.freeze({
  'fried-chicken-lunch-special':{label:'You Pick 2 · soup, salad or side choices',ids:['caesar','cajun-fries-lunch-special','gumbo','pear','red-beans-rice','smokey-collards']},
  'cajun-fries-lunch-special':{label:'You Pick 2 · entree choices',ids:['blackened-chicken-po-boy','fried-chicken-lunch-special','fried-oyster-po-boy','shrimp-po-boy','wings']},
});
function exactLunchNote(dish){
  return dish?.serviceEvidence?.some(n=>n.label==='You Pick 2 lunch special'&&n.sourceUrl==='https://voodoobayou.com/menu/');
}
// Reuse the exact audited complementary-choice ids from the table workflow.
// The ordinary dish components never establish the special's recipe or group.
function exactLunchChoiceEvidence(dish){
  if(dish?.status!=='listed'||dish.sourceUrl!==YOU_PICK_TWO_PRICE_REFERENCE.sourceUrl)return null;
  const notes=(dish.serviceEvidence||[]).filter(note=>note.label==='You Pick 2 lunch special'&&note.sourceUrl===YOU_PICK_TWO_PRICE_REFERENCE.sourceUrl&&note.detail?.trim()&&note.checkedAt?.trim());
  if(notes.length!==1||!dishServiceMatches(dish,'program:you-pick-2'))return null;
  const note=notes[0];
  const group=note.checkedAt==='2026-12-25'?(TABLE_LUNCH_CHOICES['fried-chicken-lunch-special'].ids.includes(dish.id)?'side':TABLE_LUNCH_CHOICES['cajun-fries-lunch-special'].ids.includes(dish.id)?'entree':''):'';
  // Only the two distinct, special-only records have components scoped to
  // this same menu entry. Never copy ordinary sandwich, wings or salad data.
  const specialComponents=Object.hasOwn(TABLE_LUNCH_CHOICES,dish.id)&&dish.menuSection==='Lunch Special'&&dish.checkedAt===note.checkedAt&&dish.components?.trim()?dish.components:'';
  return {kind:'combination',service:note.label,detail:note.detail,sourceUrl:note.sourceUrl,checkedAt:note.checkedAt,...(group?{group}:{}),...(specialComponents?{specialComponents}:{})};
}
const lunchChoiceLabel=group=>group==='side'?'Soup, salad or side choice':group==='entree'?'Entree choice':'Recorded combination choice';
function lunchComboLookupContext(dish,query,service,context,comboScope){
  return service==='program:you-pick-2'||Boolean(comboScope)||(!service&&(context==='You Pick 2 lunch special'||normalizeText(query)==='lunch special'&&exactLunchNote(dish)));
}
function exactLunchTablePair(primary,secondary){
  if(!Object.hasOwn(TABLE_LUNCH_CHOICES,primary?.id)&&!Object.hasOwn(TABLE_LUNCH_CHOICES,secondary?.id))return false;
  const firstGroup=exactLunchChoiceEvidence(primary)?.group,secondGroup=exactLunchChoiceEvidence(secondary)?.group;
  if(!firstGroup||!secondGroup||firstGroup===secondGroup)return false;
  return [[primary,secondary],[secondary,primary]].some(([one,other])=>
    Object.hasOwn(TABLE_LUNCH_CHOICES,one.id)&&TABLE_LUNCH_CHOICES[one.id].ids.includes(other.id));
}
let tablePairing=null;
let renderedTablePairingMarkup=null;
const renderedTableSecondMenuRegions=new Map();
const ROLODEX = [
  { family: 'Cocktail', label: 'Cocktails', image: 'citrus-cocktail.jpg', note: 'A little ritual. A little magic.' },
  { family: 'Whiskey', label: 'Whiskey', image: 'whiskey-rocks.jpg', note: 'Oak, warmth & a story in every pour.' },
  { family: 'Wine', label: 'Wine', image: 'wine-service.jpg', note: 'Find a glass for the moment.' },
  { family: 'Spirit', label: 'Spirits', image: 'drink-tray.webp', note: 'Discover the foundations of the bar.' },
];
let rolodexIndex = 0;
let rolodexFamily;
let pointerStart = null;
let suppressCardClick = false;

const state = {
  entries: [],
  query: '',
  family: 'All',
  category: 'All',
  confidence: 'All',
  pairingsOnly: false,
  caveatsOnly: false,
  scope: 'all',
  sort: DEFAULT_SORT,
  density: 'comfortable',
  shortcuts: true,
  visible: PAGE_STEP,
  selectedId: null,
  dish: '',
  dishLegacy: '',
  flavor: '',
  menu: '',
  menuSection: '',
  strengthScope: '',
  trainingOnly: false,
  trainingField: '',
  ingredientsOnly: false,
  tastingOnly: false,
  tastingStage: '',
  food: [],
  foodUnavailable: false,
  foodLoading: false,
  pendingDish: '',
  favorites: new Set(),
  groups: [],
  savedGroup: '',
  recent: [],
  scrollY: 0,
};

const preferences = loadPreferences();
const pendingPreferenceEdits={};
state.sort = preferences.sort;
state.density = preferences.density;
state.shortcuts = preferences.shortcuts;

let facets = null;
let ingredientReferences={forward:new Map(),reverse:new Map(),trainingForward:new Map(),trainingReverse:new Map()};
let supplementalRecipeReferences=new Map();
let renderedSupplementalMarkup=null;
let elements = {};
let returnOrigin = null;
let returnId = null;
let closingProfile = false;
let profileBackPending = false;
let collectionInteractionEpoch=0;
function noteCollectionInteraction(){collectionInteractionEpoch++;}
let labelCandidateBackRoute = null;
let programSearchBack = null;
let sectionQueryBack = null;
let pairingQuestionBack = null;
let tablePriceRecoveryBack=null;
let ingredientQuestionBack = null;
let tastingQuestionBack = null;
let drinkMultiRecoveryBack=null;
// Reading position changes frequently; retaining it locally avoids flooding
// the browser's session-history API on scroll, input and disclosure changes.
const profilePositions=new Map();
let profilePositionTimer=null;
let profileSequence=0;
const profileSessionKey=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let searchTimer;
let searchComposing=false;
let undoAction = null;
let restoringBackup = false;
let recentRaw = [];
let recentStoredRaw = null;
let recentSessionOnly = false;
let recentProblem = '';
let pendingGroupEdits = [];
const pendingFavoriteEdits = new Map();
let favoriteRaw=[];
let groupRaw=[];
let favoriteStorageUnreadable = false;
let groupMergeConflict = false;
let groupStorageUnreadable = false;
let studyRound = null;
// Same-tab recovery only. Never write study progress to permanent storage,
// backups, URLs or Recent. Store IDs/position, not answer or source text.
const STUDY_CHECKPOINT_KEY='voodoo:study-session:v1';
const STUDY_MODES=['tasting','reference','build','pairing','table-pairing','style','terms','products'];
const REGULAR_PRICE_SCAN_SECTIONS=new Set(['cocktails','spirit-forward','frozen','after-dinner']);
const REGULAR_PRICE_SCAN_FAMILIES=new Set(['Beer','RTD','Mocktail','Soft Drink','Water']);
const SPECIAL_PRICE_STUDY_SECTIONS=new Set(['happy-hour','bourbon-bash-monday','monday-wines']);
const PRICE_STUDY_SCOPES=[...DRINK_PROGRAM_STUDY_SCOPES.map(s=>'program:'+s),...[...SPECIAL_PRICE_STUDY_SECTIONS].map(s=>'section:'+s),'section:brunch',...[...REGULAR_PRICE_SCAN_SECTIONS].map(s=>'section:'+s),...[...REGULAR_PRICE_SCAN_FAMILIES].map(f=>'family:'+f)];
const PRICE_STUDY_CHECKPOINTS=[...PRICE_STUDY_SCOPES.map(scope=>'price:'+scope),'price:named'];
const STRENGTH_STUDY_SCOPES=['reference','reference-source-matched',...Object.keys(REFERENCE_ABV_RANGES)];
const STRENGTH_STUDY_CHECKPOINTS=[...STRENGTH_STUDY_SCOPES.flatMap(scope=>['strength:'+scope,'strength-source:'+scope]),'strength-source:named:abv','strength-source:named:proof'];
const referenceStrengthStudyMode=mode=>mode==='strength'||mode==='strength-source';
const DISH_PRICE_STUDY_SERVICES=['Lunch','Dinner','Brunch','Dessert',...Object.keys(DISH_PROGRAMS)];
const DISH_PRICE_STUDY_CHECKPOINTS=DISH_PRICE_STUDY_SERVICES.map(service=>'dish-price:'+service);
const DISH_DETAIL_STUDY_SERVICES=['Lunch','Dinner','Brunch','Dessert'];
const DISH_DETAIL_STUDY_SCOPES=[...DISH_DETAIL_STUDY_SERVICES.map(s=>'menu:'+s),'program:you-pick-2','options:All','options:Lunch','options:Dinner','ordering:kids','ordering:brunch','ordering:dessert'];
const DISH_DETAIL_STUDY_CHECKPOINTS=DISH_DETAIL_STUDY_SCOPES.map(scope=>'dish-details:'+scope);
const localDishStudyMode=mode=>mode==='dish-price'||mode==='dish-details';
const BUILD_FIELD_CHECKPOINTS=['build-field:ingredients','build-field:build','build-field:ice','build-field:presentation',...Object.keys(TRAINING_FIELDS).map(field=>'build-field:named:'+field)];
const PRIMARY_STAGE_CHECKPOINTS=['tasting:Aroma','tasting:Body','tasting:Finish',...['Palate','Aroma','Body','Finish'].map(stage=>'tasting:named:'+stage)];
const REFERENCE_STAGE_SLOTS=Object.freeze({'Additional references':'reference','Additional aroma':'reference:Aroma','Additional palate / texture':'reference:PalateTexture','Additional finish':'reference:Finish','Named Additional references':'reference:named:All','Named Additional aroma':'reference:named:Aroma','Named Additional palate / texture':'reference:named:PalateTexture','Named Additional finish':'reference:named:Finish'});
const REFERENCE_STAGE_CHECKPOINTS=['reference:legacy',...Object.values(REFERENCE_STAGE_SLOTS).filter(slot=>slot!=='reference')];
// Keep one bounded round per explicitly chosen non-palate stage. The original
// general/Palate key remains in the legacy tasting slot.
function studyCheckpointSlot(mode,key,referenceStage){
  if(mode==='build-field'){const field=/^build-field:(named:)?(ingredients|build|ice|presentation):/.exec(key||'');return field?'build-field:'+(field[1]||'')+field[2]:'build-field:invalid';}
  if(mode==='dish-price'){const service=DISH_PRICE_STUDY_SERVICES.find(s=>typeof key==='string'&&key.startsWith('dish-price:'+s+':'));return service?'dish-price:'+service:'dish-price:invalid';}
  if(mode==='dish-details'){const scope=DISH_DETAIL_STUDY_SCOPES.find(s=>typeof key==='string'&&key.startsWith('dish-details:'+s+':'));return scope?'dish-details:'+scope:'dish-details:invalid';}
  if(mode==='price'&&typeof key==='string'&&/^price:named:regular:[0-9a-f]+:/.test(key))return 'price:named';
  if(mode==='price'){const scope=PRICE_STUDY_SCOPES.find(s=>typeof key==='string'&&key.startsWith('price:'+s+':'));return scope?'price:'+scope:'price:invalid';}
  if(mode==='strength-source'&&typeof key==='string'&&/^strength-source:named:(abv|proof):/.test(key))return 'strength-source:named:'+key.split(':')[2];
  if(referenceStrengthStudyMode(mode)){const scope=STRENGTH_STUDY_SCOPES.find(s=>typeof key==='string'&&key.startsWith(mode+':'+s+':'));return scope?mode+':'+scope:mode+':invalid';}
  if(mode==='pairing'&&typeof key==='string'&&key.startsWith('named-pairing:'))return 'pairing:named';
  if(mode==='reference')return typeof referenceStage==='string'&&Object.hasOwn(REFERENCE_STAGE_SLOTS,referenceStage)?REFERENCE_STAGE_SLOTS[referenceStage]:'reference:legacy';
  const named=mode==='tasting'&&typeof key==='string'?/^named-primary:(Palate|Aroma|Body|Finish):[0-9a-f]+:/.exec(key)?.[1]:null;
  if(named)return 'tasting:named:'+named;
  const stage=mode==='tasting'&&typeof key==='string'?/^primary:(Aroma|Body|Finish):[0-9a-f]+:/.exec(key)?.[1]:null;
  return stage?'tasting:'+stage:mode;
}
function currentStudyCheckpointSlot(mode,key){return studyCheckpointSlot(mode,key,mode==='reference'?referencePracticeCheckpointStage():state.tastingStage);}
const STUDY_CHECKPOINT_LIMIT=256*1024;
let studyCheckpointUnavailable=false;
const pausedStudyRounds = readStudyCheckpoints();
let availableStudySelections = {};
let renderedCategories = null;
let renderedFiltersMarkup = null;
let renderedCardIds = null;
let renderedDeckDish = null;
let renderedDeckQuery = null;
let regularPriceScanScope = '';
let renderedEmptyMarkup = null;
let renderedLoadMoreMarkup = null;

boot();

async function boot() {
  // Snapshot before URL canonicalization, which also removes anchors.
  // Existing history entries/reloads keep their own scroll restoration.
  const initialHistory=history.state?.voodoo;
  const initialLanding=initialHistory ? null : {search:Boolean(location.search),hash:location.hash};
  try {
    // Food is optional: start its request in parallel, but never hold the
    // drink catalog behind an unavailable or slow menu response.
    let foodResult;
    const foodTask=loadFood().then(value=>foodResult={status:'fulfilled',value},reason=>foodResult={status:'rejected',reason});
    state.entries = await loadCatalog();
    state.food = foodResult?.status === 'fulfilled' ? foodResult.value : [];
    state.foodUnavailable = foodResult?.status !== 'fulfilled';
    state.foodLoading = !foodResult;
    refreshFavoritesFromStorage();
    state.groups = loadSavedGroups(state.entries);
    groupRaw=state.groups;
    refreshGroupsFromStorage();
    refreshRecentHistory();
    facets = deriveFacets(state.entries);
    ingredientReferences=buildIngredientReferences(state.entries);
    supplementalRecipeReferences=buildSupplementalRecipeReferences(state.entries);
    hydrateFromUrl({ initial: true });
    syncUrl();
    renderShell();
    bindEvents();
    restoreInitialDishLookup(initialHistory);
    renderAll();
    if (!restoreInitialCollection(initialHistory)) focusInitialLanding(initialLanding);
    registerServiceWorker();
    updateConnectionStatus();
    updateStorageStatus();
    if (state.missingDrink) showToast('That profile is unavailable. Browse the library below.');
    else if(state.missingCompare)notifyUnavailableComparison();
    if(state.foodLoading)void completeFoodLoad(foodTask.then(result=>{
      if(result.status==='rejected')throw result.reason;
      return result.value;
    }),{initial:true,initialChoiceLanding:initialLanding?.search&&!initialLanding.hash&&state.query&&foodProgramQueryUnavailable()&&document.activeElement===elements.resultCount?{route:location.pathname+location.search,scrollY:window.scrollY}:null});
  } catch (error) {
    console.error(error);
    app.innerHTML = `
      <section class="fatal-state">
        <span class="fatal-state__mark">V</span>
        <h1>Library unavailable</h1>
        <p id="libraryRevision">Page revision ${APP_REVISION}</p>
        <p>The drink library could not be loaded. Check your connection and try again.</p>
        <button class="button button--primary" onclick="location.reload()">Try again</button>
        <button type="button" class="text-button" data-action="offline-repair" aria-describedby="offlineCheckStatus" hidden>Repair offline core &amp; menu</button>
        <p id="offlineCheckStatus" role="status" hidden></p>
      </section>`;
    const repair=app.querySelector('[data-action="offline-repair"]');
    if(navigator.serviceWorker?.controller && typeof window.MessageChannel==='function'){
      repair.hidden=false;
      repair.addEventListener('click',()=>checkOfflineFiles({repair:true}));
      navigator.serviceWorker.addEventListener?.('controllerchange',invalidateOfflineCheck);
    }
  }
}

// A fresh link to a selected collection should not land on the tall
// marketing hero. Query links behave like submitting the search form;
// collection links show the selected filters. Never jump during hydration
// of existing history. A fresh query awaiting exact name choices may focus
// them only if the original focused result count and scroll have not moved.
function focusInitialLanding(initial) {
  if (!initial || state.selectedId) return;
  if (initial.hash === '#resultCount') {
    focusSearchResults();
    return;
  }
  if(!initial.hash&&initial.search&&normalizeText(state.query)){
    focusSubmittedSearch();
    return;
  }
  const filtered=initial.search && (state.pendingDish || state.missingDrink ||
    state.scope!=='all' || state.sort!==DEFAULT_SORT ||
    Object.entries(FILTER_DEFAULTS).some(([key,value])=>state[key]!==value));
  const target=initial.hash==='#mainContent' ? document.querySelector('#mainContent') :
    initial.hash==='#stageTitle' || (!initial.hash && filtered) ? elements.stageTitle : null;
  target?.focus({preventScroll:true});
  target?.scrollIntoView?.({block:'start',behavior:'instant'});
}

// Session history already carries the collection's expanded page count.
// Restore only a validated checkpoint for this same entry, after rendering
// its cards; do not move a directly opened profile or a pending dish.
function restoreInitialCollection(snapshot) {
  if (snapshot?.collectionCheckpoint!==true || state.selectedId || state.pendingDish ||
      !Number.isFinite(snapshot.scrollY) || snapshot.scrollY<0 || snapshot.scrollY>10000000) return false;
  window.scrollTo({top:Math.round(snapshot.scrollY),behavior:'auto'});
  return true;
}

// A dish lookup is a local exploration, not a shareable library filter.
// Retain only the visible same-tab exploration in the existing history entry.
function restoredSelectedDishPriceContext(saved){
  if(!saved||typeof saved.id!=='string'||saved.id!==(state.dish||state.pendingDish)||typeof saved.queryText!=='string'||saved.queryText.length>100||!['',...DISH_SERVICES].includes(saved.service))return null;
  const query=parseRegularDishPriceQuery(saved.queryText);
  if(!query||query.valid===false)return null;
  const dish=state.food.find(row=>row.id===saved.id);
  if(dish&&!matchingRegularDishPriceRates(dish,query,saved.service).length)return null;
  if(!dish&&!(state.foodUnavailable&&state.pendingDish===saved.id))return null;
  return {id:saved.id,queryText:saved.queryText,query,service:saved.service};
}
function selectedDishPriceCheckpoint(){
  const context=restoredSelectedDishPriceContext(selectedDishPriceContext);
  return context?{id:context.id,queryText:context.queryText,service:context.service}:null;
}
// Generic weekday words become a food intent only after explicitly choosing
// a dish from the matching recorded local source. Preserve that narrow
// context in the existing same-tab entry, never in a shared URL.
function restoredGenericDayFoodContext(saved){
  if(!saved||typeof saved.id!=='string'||saved.id!==(state.dish||state.pendingDish)||saved.words!==state.query||!isVenueDayChoiceQuery(state.query))return null;
  const day=getVenueDishDayShortcut(new window.Date());
  if(!day||saved.day!==day.day||saved.service!==day.service)return null;
  const dish=state.food.find(row=>row.id===saved.id);
  if(dish&&!dishServiceMatches(dish,day.service))return null;
  if(!dish&&!(state.foodUnavailable&&state.pendingDish===saved.id))return null;
  return {id:saved.id,words:saved.words,day:day.day,service:day.service};
}
function dishLookupCheckpoint(){
  const lookup=document.querySelector('#dishLookup');
  if(!lookup?.open||lookup.hidden||state.foodUnavailable)return null;
  return {route:location.pathname+location.search,
    query:document.querySelector('#dishLookupInput').value.slice(0,240),
    service:document.querySelector('#dishServiceSelect').value,
    only:document.querySelector('#dishMatchesOnly').checked,visible:dishLookupVisible,
    ...(document.querySelector('#dishRegularOptionsOnly').checked?{regularOptions:true}:{}),
    ...(dishLookupExactId?{exactId:dishLookupExactId}:{})};
}
function restoreInitialDishLookup(snapshot){
  const saved=snapshot?.dishLookup;
  if(snapshot?.collectionCheckpoint!==true||state.selectedId||!saved||
    saved.route!==location.pathname+location.search||typeof saved.query!=='string'||saved.query.length>240||
    !['',...DISH_LOOKUP_SERVICES].includes(saved.service)||typeof saved.only!=='boolean'||
    (saved.regularOptions!==undefined&&typeof saved.regularOptions!=='boolean')||
    !Number.isInteger(saved.visible)||saved.visible<DISH_LOOKUP_STEP||saved.visible>2048)return;
  document.querySelector('#dishLookupInput').value=saved.query;
  document.querySelector('#dishServiceSelect').value=saved.service;
  document.querySelector('#dishMatchesOnly').checked=saved.only;
  document.querySelector('#dishRegularOptionsOnly').checked=saved.regularOptions===true;
  dishLookupVisible=saved.visible;
  dishLookupExactId=typeof saved.exactId==='string'&&saved.exactId.length<=240?saved.exactId:'';
  restoringDishLookupToggle=true;
  document.querySelector('#dishLookup').open=true;
}

function renderShell() {
  const stats = catalogStats(state.entries);
  app.innerHTML = `
    <a class="skip-link" href="#mainContent">Skip to profiles</a>
    <header class="masthead">
      <a class="brand" href="${escapeAttribute(window.location.pathname)}" data-action="reset" aria-label="Voodoo Drink Library home">
        <span class="brand__monogram">V</span>
        <span class="brand__type"><strong>Voodoo</strong><small>Drink Library II</small></span>
      </a>

      <form class="command-search" id="librarySearch" role="search" aria-label="Drink library search">
        <button type="submit" class="command-search__icon" aria-label="Show search results">${icon('search')}</button>
        <input id="searchInput" type="search" enterkeyhint="search" placeholder="Drink, flavor, price, dish…" autocomplete="off" />
        <kbd ${state.shortcuts ? '' : 'hidden'}>/</kbd>
      </form>

      <nav class="masthead__actions" aria-label="Library actions">
        <button class="icon-button hide-mobile" data-action="random" title="Open a random profile" aria-label="Open a random profile">${icon('shuffle')}</button>
        <button class="saved-button" data-scope="favorites" aria-pressed="false">
          ${icon('bookmark')}
          <span>Saved</span>
          <b id="favoriteCount">0</b>
        </button>
      </nav>
    </header>

    <div id="connectionStatus" class="connection-status" role="status" hidden>Offline · The library is open; some resources may be unavailable</div>
    <div id="updateStatus" class="connection-status" role="status" hidden>Library update ready. Close all open library tabs or windows, then reopen when convenient.</div>
    <div id="storageStatus" class="connection-status" hidden><span id="storageMessage" role="status">Changes are kept for this session. Device storage is unavailable. Back up your saved profiles before leaving.</span> <button type="button" class="text-button" data-action="retry-saved" hidden>Retry saved changes</button></div>
    <main class="workspace" id="mainContent" tabindex="-1">
      <section class="tray-hero" aria-labelledby="trayTitle">
        <div class="tray-hero__copy">
          <p class="tray-eyebrow"><span aria-hidden="true">✦</span> Voodoo Bayou · The collection</p>
          <h2 id="trayTitle">Good spirits.<br><em>Great stories.</em></h2>
          <p class="tray-hero__hint">Your next favorite is in here.<br>Turn the cards. Follow your taste.</p>
          <a class="tray-browse" href="#stageTitle">Enter the library ${icon('arrow-right')}</a>
          <button type="button" id="dishLookupJump" class="text-button tray-dish-jump" data-action="dish-lookup-jump" aria-controls="dishLookup" aria-expanded="false" hidden disabled>Find a dish ↓</button>
          <div class="tray-stats"><div><strong>${stats.total}</strong><span>Drink profiles</span></div><div><strong>${stats.families}</strong><span>Collections to explore</span></div></div>
        </div>
        <section class="rolodex" aria-roledescription="carousel" aria-label="Featured drink collections">
          <div class="rolodex__heading"><span>The drink index</span><span aria-hidden="true">EST. VOODOO</span></div>
          <div class="rolodex__viewport" tabindex="0" aria-label="Turn collection cards with arrow keys" aria-describedby="rolodexHint">
            <div class="rolodex__axle" aria-hidden="true"></div>
            ${ROLODEX.map((card, index) => `
              <article class="rolodex-card" data-slide="${index}" role="group" aria-roledescription="slide" aria-label="${card.label}, ${index + 1} of ${ROLODEX.length}">
                <div class="rolodex-card__tab" aria-hidden="true">${String(index + 1).padStart(2, '0')} / ${card.label}</div>
                <div class="rolodex-card__face">
                  <img src="./assets/${card.image}" alt="" width="800" height="600" draggable="false" />
                  <div class="rolodex-card__copy"><p>Collection ${String(index + 1).padStart(2, '0')}</p><h3>${card.label}</h3><span>${card.note}</span>
                    <a href="${escapeAttribute(window.location.pathname)}?family=${card.family}#stageTitle" data-tray-family="${card.family}">Open ${card.label.toLowerCase()} ${icon('arrow-right')}</a>
                  </div>
                </div>
              </article>`).join('')}
          </div>
          <div class="rolodex__controls">
            <button class="rolodex-arrow" data-spin="-1" aria-label="Previous collection">${icon('arrow-left')}</button>
            <div class="rolodex__position"><span id="rolodexStatus" aria-live="polite" aria-atomic="true"></span><small id="rolodexHint">Swipe or use the arrows to turn</small></div>
            <button class="rolodex-arrow" data-spin="1" aria-label="Next collection">${icon('arrow-right')}</button>
          </div>
        </section>
        <nav class="tray-mobile-key" aria-label="Featured collections">
          ${ROLODEX.map(({ family, label }, index) => `<a href="${escapeAttribute(window.location.pathname)}?family=${family}#stageTitle" data-tray-family="${family}"><span>${String(index + 1).padStart(2, '0')}</span>${label}${icon('arrow-right')}</a>`).join('')}
        </nav>
      </section>
      <aside class="family-rack" aria-label="Drink families">
        <div class="family-rack__label">Library</div>
        <p id="familyCountHint" class="family-count-hint" hidden>Counts match your filters</p>
        <div id="familyTabs" class="family-rack__tabs"></div>
        <div class="family-rack__foot">
          <span>${stats.total}</span>
          <small>profiles</small>
        </div>
      </aside>

      <section class="library-stage">
        <nav id="libraryBreadcrumbs" class="breadcrumbs" aria-label="Library breadcrumb"></nav>
        <header class="stage-header">
          <div>
            <p id="stageKicker" class="stage-kicker">Full collection</p>
            <h1 id="stageTitle" tabindex="-1">The Bar</h1>
            <p id="stageSummary" class="stage-summary"></p>
          </div>
          <div class="stage-header__tools">
            <button class="text-button" data-action="random">${icon('spark')} Discover</button>
            <button id="filterToggle" aria-controls="filterDrawer" class="text-button" data-action="toggle-filters" aria-expanded="false">${icon('sliders')} Refine</button>
          </div>
        </header>

        <nav class="category-browser" aria-label="Drink subcategories">
          <p id="categoryHeading" class="category-browser__heading">Browse categories</p>
          <div id="categoryTabs" class="category-tabs"></div>
        </nav>
        <details id="styleGuide" class="style-guide" hidden>
          <summary><span id="styleGuideSummary">Style guide</span> ${icon('chevron-down')}</summary>
          <button class="text-button style-study-start" data-action="study-start-style" aria-controls="studyPanel" aria-expanded="false">Practice styles</button>
          <div id="styleGuideTopics"></div>
        </details>
        <div class="view-strip" role="navigation" aria-label="Library views">
          <button class="view-chip" data-scope="all">All</button>
          <button class="view-chip" data-scope="favorites">${icon('bookmark')} Saved <span id="savedChipCount">0</span></button>
          <button class="view-chip" data-scope="recent">${icon('clock')} Recent</button>
        </div>

        <div id="collectionTools" class="collection-tools" hidden>
          <label id="savedGroupControl" class="saved-group-control" for="savedGroupSelect" hidden>Saved group
            <select id="savedGroupSelect" class="select-control"><option value="">All saved</option></select>
          </label>
          <div id="labelChecklistExport" class="label-checklist-export" hidden>
            <button type="button" class="text-button service-label-check" data-action="copy-label-checklist" aria-controls="labelChecklistFallback" disabled>Copy label checklist</button>
            <button type="button" class="text-button service-label-check" data-action="show-label-checklist" aria-controls="labelChecklistFallback" aria-expanded="false" disabled>Show text</button>
            <small class="label-checklist-scope">All available profiles in Label checks, not just matching search results.</small>
            <div id="labelChecklistFallback" hidden>
              <label for="labelChecklistText">Label checklist text · select to copy</label>
              <textarea id="labelChecklistText" rows="6" readonly></textarea>
              <button type="button" class="text-button service-label-check" data-action="hide-label-checklist">Hide checklist</button>
            </div>
          </div>
          <button class="text-button" data-action="backup-saved">Back up saved</button>
          <button class="text-button" data-action="restore-saved">Restore saved</button>
          <button class="text-button" data-action="clear-recent">Clear history</button>
          <p id="savedAvailability" class="recent-status" role="status" hidden></p>
          <p id="recentStatus" class="recent-status" role="status" hidden></p>
        </div>
        <input id="backupInput" type="file" accept=".json,application/json" hidden />
        <div id="foodStatus" class="inline-status" role="status" ${state.foodUnavailable ? '' : 'hidden'}>
          <span>${state.foodLoading?'Loading dish details. Drink profiles are ready.':'Dish details are unavailable. Drink profiles are still available.'}</span>
          <button class="text-button" data-action="retry-food" ${state.foodLoading?'disabled':''}>${state.foodLoading?'Loading…':'Retry food menu'}</button>
        </div>
        <section class="pairing-finder" aria-label="Find a drink">
          <div><label for="dishSelect">Pair with</label><select id="dishSelect" ${state.foodUnavailable ? 'disabled' : ''} class="select-control">${dishOptionsMarkup()}</select></div>
          <div><label for="flavorSelect">Flavor / texture notes</label><select id="flavorSelect" class="select-control"><option value="">Any profile</option>${Object.keys(FLAVOR_FILTERS).map((flavor) => `<option value="${escapeAttribute(flavor)}">${escapeHtml(flavor)}</option>`).join('')}</select></div>
          <a class="menu-link" href="https://voodoobayou.com/menu/" target="_blank" rel="noopener noreferrer">Voodoo Bayou menu ↗</a>
          <button id="tablePairingJump" class="text-button table-pairing-jump" type="button" data-action="table-pairing-jump" aria-controls="tablePairing" aria-expanded="false" hidden disabled>Find a drink for two dishes</button>
          <details id="dishLookup" class="dish-lookup" ${state.foodUnavailable ? 'hidden' : ''}>
            <summary>Find a dish or menu special</summary>
            <label for="dishLookupInput">Search recorded dishes or special names</label>
            <input id="dishLookupInput" type="search" class="select-control" placeholder="e.g. crab, Wednesday, under $20" autocomplete="off" />
            <div class="dish-ordering-shortcuts"><button type="button" class="text-button dish-kids-jump" data-action="dish-kids-menu" aria-controls="dishKidsMenu">Kids Menu</button>
            <button type="button" class="text-button dish-kids-jump" data-action="dish-brunch-standalone" aria-controls="dishBrunchStandalone">Brunch sides</button>
            <button type="button" class="text-button dish-kids-jump" data-action="dish-allergen-guides" aria-controls="dishAllergenGuides">Official allergen guides</button></div>
            <section id="dishKidsMenu" class="dish-kids-reference" aria-labelledby="dishKidsMenuTitle" hidden>
              <h3 id="dishKidsMenuTitle" tabindex="-1">Kids Menu · ${escapeHtml(KIDS_MENU_REFERENCE.age)}</h3>
              <p>Served with ${escapeHtml(KIDS_MENU_REFERENCE.rule.toLowerCase())}.</p>
              <p id="dishKidsMatch" class="dish-kids-match-note" role="status" hidden></p>
              <div id="dishKidsGroups"></div>
              <p class="dish-lookup-note">Prices, specific soft drink choices and meal hours are not stated. Dessert is not stated as included. Confirm current availability and preparation; not allergen verification. Separate from regular dishes and drink pairings.</p>
              <a class="text-button dish-kids-jump" href="${escapeAttribute(KIDS_MENU_REFERENCE.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official menu ↗ · checked ${escapeHtml(KIDS_MENU_REFERENCE.checkedAt)}</a>
            </section>
            <section id="dishBrunchStandalone" class="dish-kids-reference" aria-labelledby="dishBrunchStandaloneTitle" hidden>
              <h3 id="dishBrunchStandaloneTitle" tabindex="-1">Brunch · Odds N’ Ends</h3>
              <p class="dish-lookup-note">Published Brunch service: ${escapeHtml(BRUNCH_ORDERING_REFERENCE.serviceWindow)}; not confirmation of current service.</p>
              <ul id="dishBrunchStandaloneRows"></ul>
              <p class="dish-lookup-note">Standalone menu prices, not included side choices or add-on charges. Separate ordering reference, not pairing records. Confirm actual price, portion and availability.</p>
              <a class="text-button dish-kids-jump" href="${escapeAttribute(BRUNCH_ORDERING_REFERENCE.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official menu ↗ · checked ${escapeHtml(BRUNCH_ORDERING_REFERENCE.checkedAt)}</a>
            </section>
            <section id="dishDessertScoopReference" class="dish-kids-reference" aria-labelledby="dishDessertScoopTitle" hidden>
              <h3 id="dishDessertScoopTitle" tabindex="-1">Additional ice cream scoop</h3>
              <p><strong>${escapeHtml(DESSERT_SCOOP_REFERENCE.rate)}</strong> · listed in the Lunch and Dinner dessert sections.</p>
              <ul>${DESSERT_SCOOP_REFERENCE.flavors.map(flavor=>`<li>${escapeHtml(flavor)}</li>`).join('')}</ul>
              <p class="dish-lookup-note">This is not a standalone dessert price, a Kids Menu charge, or an allergen determination. Confirm current options and pricing.</p>
              <a class="text-button dish-kids-jump" href="${escapeAttribute(DESSERT_SCOOP_REFERENCE.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official menu ↗ · checked ${escapeHtml(DESSERT_SCOOP_REFERENCE.checkedAt)}</a>
            </section>
            <section id="dishAllergenGuides" class="dish-kids-reference" aria-labelledby="dishAllergenGuidesTitle" hidden>
              <h3 id="dishAllergenGuidesTitle" tabindex="-1">Official allergen guides</h3>
              <p>Shared cooking and preparation areas are possible. This is not allergen clearance; confirm the current guide and the exact order with the kitchen or manager.</p>
              <ul>${ALLERGEN_GUIDE_LINKS.map(guide=>`<li><a class="text-button dish-kids-jump" href="${escapeAttribute(guide.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(guide.label)} PDF ↗</a><small>Printed date: ${escapeHtml(guide.printedDate)}</small></li>`).join()}</ul>
              <p class="dish-lookup-note">Official menu-linked PDFs checked 2026-12-27; the Brunch guide bears the older printed date. Confirm the latest version with the venue. Connection required. No allergen-free or item-safety determination is made here.</p>
            </section>
            <label class="switch-row" for="dishRegularOptionsOnly"><input id="dishRegularOptionsOnly" type="checkbox" aria-describedby="dishRegularOptionsScope" /> <span id="dishRegularOptionsLabel">Regular add-ons &amp; requests only</span></label>
            <label for="dishServiceSelect">Menu service</label>
            <select id="dishServiceSelect" class="select-control"><option value="">Any service</option><optgroup label="Ordinary meal service">${DISH_SERVICES.map(service=>`<option value="${service}">${service}</option>`).join('')}</optgroup><optgroup label="Recorded menu specials">${Object.entries(DISH_PROGRAMS).map(([key,p])=>`<option value="${escapeAttribute(key)}">${escapeHtml(p.label)}</option>`).join('')}</optgroup></select>
            <div id="dishDayShortcutWrap" hidden><button type="button" class="text-button" id="dishDayShortcut" data-action="dish-day-shortcut" aria-describedby="dishDayShortcutNote"></button><small id="dishDayShortcutNote">Venue weekday · recorded menu reference, not confirmation of current service.</small></div>
            ${happyHourRateMarkup('dishHappyHourRates')}
            <label class="switch-row"><input id="dishMatchesOnly" type="checkbox" /> <span>Only dishes with matching drinks</span></label>
            <p id="dishOrdinaryLookupNote" class="dish-lookup-note">Search dish names, ingredients or sections. Choose a recorded special to browse its listed dishes, or use Any service to search across special programs. Regular dish components may differ from a special. Selecting its match opens the dated note. Counts preserve other drink filters; not current availability or allergen verification.</p>
            <p id="dishRegularOptionsScope" class="dish-lookup-note" hidden>Recorded regular Lunch/Dinner add-ons or requests, separate from base dishes. Not confirmed for specials; add-on prices not stated here. Confirm current options, charges and preparation; not dietary or allergen clearance.</p>
            <p id="dishPriceLookupScope" class="dish-lookup-note" hidden></p>
            <section id="dishNamedPriceReference" class="dish-kids-reference" tabindex="-1" aria-label="Recorded regular dish prices" hidden></section>
            <p id="dishLookupCount" role="status"></p>
            <button type="button" id="foodProgramNoteReturn" class="text-button dish-kids-jump" data-action="return-selected-dish-program-note" hidden disabled></button>
            <button type="button" id="foodProgramQueryReturn" class="text-button dish-kids-jump" data-action="return-food-program-query" hidden disabled>Back to exact food search ↑</button>
            <button type="button" id="programFoodReferenceBack" class="text-button dish-kids-jump" data-action="return-beverage-program-reference" hidden disabled>Back to beverage program reference ↑</button>
            <button type="button" id="dishExactMatchToggle" class="text-button regular-price-scan-toggle" data-action="dish-exact-toggle" aria-pressed="false" aria-controls="dishLookupResults" hidden disabled></button>
            <p id="dishProgramPriceScope" class="program-price-scope" hidden></p>
            <p id="dishProgramDrinkContext" class="program-price-scope" hidden></p>
            <p id="dishRegularPriceScope" class="program-price-scope" hidden></p>
            <button type="button" id="dishSpecialDescriptionsToggle" class="text-button regular-price-scan-toggle" data-action="dish-special-descriptions-toggle" aria-pressed="false" aria-controls="dishLookupResults" hidden disabled>Show regular dish descriptions</button>
            <button type="button" id="dishPriceStudyStart" class="text-button regular-price-scan-toggle" data-action="study-start-dish-price" aria-controls="studyPanel" aria-expanded="false" hidden disabled>Study published dish prices</button>
            <button type="button" id="dishDetailsStudyStart" class="text-button regular-price-scan-toggle" data-action="study-start-dish-details" aria-controls="studyPanel" aria-expanded="false" hidden disabled>Study recorded dish details</button>
            <div id="dishLookupResults" class="dish-lookup-results"></div>
            <div id="dishLookupEmpty" class="dish-lookup-note" hidden>
              <p id="dishLookupEmptyMessage"></p>
              <div class="dish-lookup-recovery">
                <button type="button" class="text-button" data-action="dish-lookup-recover" data-recovery="query" hidden>Clear dish search</button>
                <button type="button" class="text-button" data-action="dish-lookup-recover" data-recovery="service" hidden>Show all services</button>
                <button type="button" class="text-button" data-action="dish-lookup-recover" data-recovery="include" hidden>Include menu dishes</button>
                <button type="button" class="text-button" data-action="dish-lookup-recover" data-recovery="ordinary" hidden>Search dishes instead</button>
                <button type="button" class="text-button" data-action="dish-lookup-recover" data-recovery="reset" hidden>Reset dish lookup</button>
              </div>
            </div>
            <button class="text-button" type="button" data-action="dish-lookup-more" hidden>Show more dishes</button>
          </details>
          <div id="selectedDish" class="selected-dish" hidden></div>
          <details id="tablePairing" class="table-pairing" hidden>
            <summary>Find one drink for two dishes</summary>
            <p class="table-pairing-note"><strong id="tablePairingPrimary"></strong> Choose another dish to see shared reviewed suggestions in your current drink selection. The catalog stays unchanged. Confirm actual bottle, recipe and service.</p>
            <p id="tablePairingProgram" class="table-pairing-note" hidden></p>
            <p id="tablePairingPriceScope" class="program-price-scope" hidden></p>
            <label for="tablePairingSearch">Find second dish</label>
            <input id="tablePairingSearch" type="search" class="select-control" placeholder="Dish, ingredient or under $20" autocomplete="off" maxlength="100" aria-describedby="tablePairingPrimary tablePairingSearchCount" disabled />
            <p id="tablePairingSearchCount" class="table-pairing-note" role="status" aria-atomic="true" hidden></p>
            <button type="button" class="text-button" data-action="table-pairing-search-clear" hidden>Clear second-dish search</button>
            <button type="button" class="text-button dish-kids-jump" data-action="table-ordering-reference" hidden>Open ordering reference</button>
            <label for="tablePairingSelect">Second dish</label>
            <select id="tablePairingSelect" class="select-control" aria-describedby="tablePairingCount"><option value="">Choose a second dish</option></select>
            <p id="tablePairingCount" role="status" aria-atomic="true"></p>
            <details id="tablePairingSeparateNonalcoholic" class="table-separate-nonalcoholic" hidden>
              <summary aria-describedby="tablePairingCount">Separate non-alcoholic options</summary>
              <button id="tableSeparateFirstPriceJump" type="button" class="text-button table-separate-navigation" data-action="table-separate-first-price" aria-describedby="tableSeparateRegularPriceScope" hidden disabled>First recorded price ↓</button>
              <p id="tableSeparateScope">There is no reviewed menu-listed non-alcoholic suggestion for both dishes. This is an evidence gap, not a claim that a shared pairing is impossible. These are separate editorial suggestions; confirm the current recipe and service.</p>
              <div id="tableSeparateSearchControls" class="table-separate-search" hidden>
                <label for="tableSeparateSearch">Find a separate drink by name</label>
                <input id="tableSeparateSearch" type="search" class="select-control" maxlength="80" autocomplete="off" placeholder="Drink name" aria-describedby="tableSeparateSearchCount" disabled />
                <p id="tableSeparateSearchCount" class="table-pairing-note" role="status" aria-atomic="true"></p>
                <button type="button" class="text-button table-separate-more" data-action="table-separate-search-clear" hidden disabled>Clear name search</button>
              </div>
              <p id="tableSeparateRegularPriceScope" class="program-price-scope" hidden></p>
              <div id="tableSeparateOptions"></div>
            </details>
            <button id="tablePairingResultsJump" type="button" class="text-button table-pairing-results-action" data-action="table-pairing-results-jump" aria-controls="tablePairingResultsNavigation" hidden disabled>Shared profiles</button>
            <button type="button" class="text-button" data-action="table-pairing-clear-price" aria-controls="tablePairingResults" hidden disabled>Show shared · clear price only</button>
            <button type="button" class="text-button" data-action="table-pairing-restore-price" aria-controls="tablePairingResults" aria-describedby="tablePriceRecoveryScope" hidden disabled>Restore price search ↑</button>
            <small id="tablePriceRecoveryScope" class="table-pairing-note" hidden></small>
            <button type="button" class="text-button" data-action="table-pairing-browse-all" hidden>Show shared · clear drink filters</button>
            <div id="tablePairingNonalcoholic" class="table-nonalcoholic-shortcut" hidden>
              <button type="button" class="text-button table-nonalcoholic-action" data-action="table-pairing-menu-nonalcoholic" aria-describedby="tableNonalcoholicScope">Non-alcoholic</button>
              <small id="tableNonalcoholicScope">Both dishes · menu-listed · clears other drink filters</small>
            </div>
            <button type="button" class="text-button" data-action="study-start-table-pairing" aria-controls="studyPanel" aria-expanded="false" hidden disabled>Study both dishes</button>
            <button type="button" class="text-button" data-action="table-pairing-swap" hidden>Swap dishes</button>
            <button type="button" class="text-button" data-action="table-pairing-clear" hidden>Clear second dish</button>

            <p id="tablePairingMenuContext" class="table-pairing-note" hidden></p>
            <div id="tableSecondRegularPrices" hidden></div>
            <div id="tableSecondRegularOptions" hidden></div>
            <div id="tablePairingResultsNavigation" class="table-pairing-results-navigation" hidden>
              <h3 id="tablePairingResultsTitle" tabindex="-1" aria-describedby="tablePairingCount">Shared drinks</h3>
              <p id="tableReferenceScopeNote" class="table-pairing-note" hidden></p>
              <button id="tablePairingResultsBack" type="button" class="text-button table-pairing-results-action" data-action="table-pairing-results-back" aria-controls="tablePairingSelect" hidden disabled>Back to second dish ↑</button>
            </div>
            <div id="tableDrinkPicker" class="table-drink-picker" hidden>
              <label for="tableDrinkSelect">Find a shared drink by name</label>
              <select id="tableDrinkSelect" class="select-control" disabled><option value="">Choose a shared drink</option></select>
              <button id="tableDrinkOpen" class="text-button table-pairing-results-action" type="button" data-action="table-drink-open" disabled>Open selected drink</button>
            </div>
            <button id="tableRegularPriceToggle" type="button" class="text-button table-pairing-results-action" data-action="toggle-table-price-scan" aria-controls="tablePairingResults" aria-pressed="false" hidden disabled>Show regular prices</button>
            <p id="tableDrinkProgramPriceScope" class="program-price-scope" hidden></p>
            <p id="tableDrinkRegularPriceScope" class="program-price-scope" hidden></p>
            <div id="tablePairingResults" class="table-pairing-results" hidden></div>
            <button type="button" class="text-button" data-action="table-pairing-more" hidden>Show more shared pairings</button>
          </details>
          <button type="button" class="pairing-return" data-action="return-pairing-profile" hidden>${icon('arrow-left')} <span></span></button>
          <button type="button" class="pairing-return" data-action="return-nonalcoholic-dish" hidden>${icon('arrow-left')} <span></span></button>
          <details id="dishExamples" class="dish-examples" hidden>
            <summary>Browse a few reviewed examples</summary>
            <p class="dish-examples-note">A few different styles from your current matching drinks, not a ranking. Nonseasonal menu-listed references only; confirm actual bottle, recipe and availability. All matching drinks, including seasonal listings, remain below.</p>
            <p id="dishExampleProgramPriceScope" class="program-price-scope" hidden></p>
            <p id="dishExampleRegularPriceScope" class="program-price-scope" hidden></p>
            <div id="dishExamplesResults" class="dish-examples-results"></div>
          </details>
        </section>

        <section id="filterDrawer" class="filter-drawer" aria-hidden="true" inert>
          <div class="filter-group">
            <label class="filter-label" for="confidenceSelect">Confidence</label>
            <select id="confidenceSelect" class="select-control">
              <option value="All">Any</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div class="filter-group">
            <label class="filter-label" for="sortSelect">Sort</label>
            <select id="sortSelect" class="select-control">
              <option value="relevance">Best match · A–Z without search</option>
              <option value="name">A–Z</option>
              <option value="name-desc">Z–A</option>
              <option value="abv-asc">Reference ABV: Low to high</option>
              <option value="abv-desc">Reference ABV: High to low</option>
              <option value="family">Family</option>
              <option value="confidence">Confidence</option>
              <option value="original">Source order</option>
            </select>
          </div>
          <div class="filter-group filter-group--toggles">
            <label class="switch-row"><input id="pairingsOnly" type="checkbox" /> <span>Has pairings</span></label>
            <label class="switch-row"><input id="caveatsOnly" type="checkbox" /> <span>Has caveats</span></label>
            <label class="switch-row"><input id="trainingOnly" type="checkbox" /> <span>Search original training sheets</span></label>
            <label class="switch-row"><input id="additionalTastingOnly" type="checkbox" /> <span id="additionalTastingLabel">Additional tasting references</span></label>
          </div>
          <div class="filter-group"><label class="filter-label" for="menuSelect">Menu status</label><select id="menuSelect" class="select-control"><option value="">All records</option><option value="listed">Menu listed</option><option value="not-found">Not found on menu</option></select></div>
          <div class="filter-group" id="menuSectionFilter"><label class="filter-label" for="menuSectionSelect">Menu section or special</label><select id="menuSectionSelect" class="select-control" aria-describedby="menuSectionScope"><option value="">Any menu section</option>${Object.entries(BEVERAGE_MENU_SECTIONS).map(([key,label])=>`<option value="${key}">${escapeHtml(label)}</option>`).join('')}</select><small id="menuSectionScope" class="menu-section-scope">Dated menu sections, not current hours or stock.</small>${happyHourRateMarkup('beverageHappyHourRates')}</div>
          <details id="programReferenceChooser" class="filter-group" hidden>
            <summary class="filter-label">Published beverage programs</summary>
            <div id="programReferenceDayWrap" hidden>
              <button id="programReferenceDay" class="text-button" type="button" data-action="open-day-beverage-program" aria-describedby="programReferenceDayNote" hidden disabled></button>
              <small id="programReferenceDayNote" class="menu-section-scope">Venue weekday · recorded menu reference, not confirmation of current service or eligibility.</small>
            </div>
            <label class="filter-label" for="programReferenceSelect">Program reference</label>
            <select id="programReferenceSelect" class="select-control" aria-describedby="programReferenceHint"><option value="">Choose a program…</option>${Object.entries(PROGRAM_REFERENCE_CHOICES).map(([query,label])=>{const count=getDailyDrinkSpecialRows(query).length;return `<option value="${escapeAttribute(query)}">${escapeHtml(label)} · ${count} source row${count===1?'':'s'}</option>`;}).join('')}</select>
            <small id="programReferenceHint" class="menu-section-scope">Opens a separate published group reference, not a product filter. Replaces search words; other filters stay. Back restores your search.</small>
            <button id="programReferenceOpen" class="button" type="button" data-action="open-beverage-program-reference" disabled>Open program reference</button>
          </details>
          <div class="filter-group"><label class="filter-label" for="strengthScopeSelect">Strength / label evidence</label><select id="strengthScopeSelect" class="select-control" aria-describedby="strengthSearchHint"><option value="">Any evidence</option><optgroup label="Evidence type">${Object.entries(STRENGTH_SCOPES).filter(([key])=>!Object.hasOwn(REFERENCE_ABV_RANGES,key)).map(([key,label]) => `<option value="${key}">${escapeHtml(label)}</option>`).join('')}</optgroup><optgroup label="Numeric product reference ranges">${Object.entries(REFERENCE_ABV_RANGES).map(([key,label])=>`<option value="${key}">${escapeHtml(label)}</option>`).join('')}</optgroup></select><small id="strengthSearchHint" class="menu-section-scope">All text search also accepts 90–100 proof, under 40% ABV, or under $15 / between $10 and $15 for published regular prices.</small></div>
          <div class="filter-group filter-group--density">
            <span class="filter-label">Density</span>
            <div class="segmented-control">
              <button data-density="comfortable" title="Comfortable cards">Comfort</button>
              <button data-density="compact" title="Compact cards">Compact</button>
            </div>
          </div>
          <div class="filter-group filter-group--keyboard">
            <label class="switch-row"><input id="shortcutToggle" type="checkbox" /> <span>Single-key shortcuts (/ and R)</span></label>
          </div>
          <button class="clear-filter" data-action="clear-filters">Clear filters</button>
        </section>

        <div class="result-bar">
          <p id="resultCount" tabindex="-1" role="status" aria-live="polite"></p>
          <section id="dailyDrinkReference" class="dish-kids-reference daily-drink-reference" aria-labelledby="dailyDrinkReferenceTitle" hidden>
            <h3 id="dailyDrinkReferenceTitle" tabindex="-1">Published beverage program reference</h3>
            <p id="dailyDrinkReferenceWindow" class="program-reference-window" hidden></p>
            <ul id="dailyDrinkReferenceRows"></ul>
            <p class="dish-lookup-note">Separate menu program wording, not an exact product price or drink pairing. Confirm current service, terms and eligibility.</p>
            <a class="text-button dish-kids-jump" href="https://voodoobayou.com/menu/" target="_blank" rel="noopener noreferrer">Official menu ↗ · checked 2026-12-27</a>
            <button type="button" id="relatedBeverageProgram" class="text-button dish-kids-jump" data-action="open-related-beverage-program" hidden disabled></button>
            <button type="button" id="programSearchReturn" class="text-button dish-kids-jump" data-action="return-program-search" hidden disabled>Restore previous drink search ↑</button>
            <button type="button" id="programFoodReferenceOpen" class="text-button dish-kids-jump" data-action="open-program-food-reference" hidden disabled></button>
          </section>
          <button type="button" id="venueDayQueryJump" class="text-button dish-kids-jump" data-action="open-venue-day-query" hidden disabled></button>
          <button type="button" id="menuSectionQueryJump" class="text-button dish-kids-jump" data-action="open-exact-menu-section" hidden disabled></button>
          <button type="button" id="menuSectionQueryReturn" class="text-button dish-kids-jump" data-action="return-menu-section-query" hidden disabled></button>
          <button type="button" id="sectionProgramReferenceOpen" class="text-button dish-kids-jump" data-action="open-section-program-reference" hidden disabled></button>
          <button type="button" id="tastingQuestionJump" class="text-button dish-kids-jump" data-action="open-tasting-question" hidden disabled></button>
          <div id="tastingWordAlternatives" class="search-scope-notice" hidden><span id="tastingWordAlternativeHint">Separate matches, not both. Choose one exact word group in this source.</span><button type="button" class="text-button dish-kids-jump" data-action="open-word-alternative" data-kind="tasting" data-index="0" aria-describedby="tastingWordAlternativeHint" hidden disabled></button><button type="button" class="text-button dish-kids-jump" data-action="open-word-alternative" data-kind="tasting" data-index="1" aria-describedby="tastingWordAlternativeHint" hidden disabled></button></div>
          <button type="button" id="tastingQuestionReturn" class="text-button dish-kids-jump" data-action="return-tasting-question" hidden disabled>Restore previous tasting question ↑</button>
          <button type="button" id="ingredientQuestionJump" class="text-button dish-kids-jump" data-action="open-ingredient-question" hidden disabled></button>
          <div id="ingredientWordAlternatives" class="search-scope-notice" hidden><span id="ingredientWordAlternativeHint">Separate matches, not both. Choose one exact word group in this source.</span><button type="button" class="text-button dish-kids-jump" data-action="open-word-alternative" data-kind="ingredient" data-index="0" aria-describedby="ingredientWordAlternativeHint" hidden disabled></button><button type="button" class="text-button dish-kids-jump" data-action="open-word-alternative" data-kind="ingredient" data-index="1" aria-describedby="ingredientWordAlternativeHint" hidden disabled></button></div>
          <button type="button" id="ingredientQuestionReturn" class="text-button dish-kids-jump" data-action="return-ingredient-question" hidden disabled>Restore previous ingredient question ↑</button>
          <button type="button" id="drinkQuestionJump" class="text-button dish-kids-jump" data-action="open-drink-question" hidden disabled></button>
          <p id="drinkQuestionFilterNotice" class="search-scope-notice" role="status" hidden></p>
          <section id="comparisonFirstNameChoices" aria-labelledby="comparisonFirstNameTitle" class="search-scope-notice" hidden><p id="comparisonFirstNameTitle">Choose the first exact name, then the second.</p><div id="comparisonFirstNameButtons"></div></section>
          <section id="availabilityNameChoices" aria-labelledby="availabilityNameChoiceTitle" class="search-scope-notice" hidden><p id="availabilityNameChoiceTitle">Choose an exact catalog name · no stock answer is established.</p><div id="availabilityNameChoiceButtons"></div></section>
          <section id="menuPriceNameChoices" aria-labelledby="menuPriceNameChoiceTitle" class="search-scope-notice" hidden><p id="menuPriceNameChoiceTitle">Choose an exact menu item · food and drink prices stay separate; confirm current price.</p><div id="menuPriceNameChoiceButtons"></div></section>
          <button type="button" id="drinkQuestionFilterRecovery" class="text-button dish-kids-jump" data-action="recover-exact-drink-question" hidden disabled></button>
          <button type="button" id="drinkQuestionMultiRecovery" class="text-button dish-kids-jump" data-action="recover-exact-drink-multi" hidden disabled></button>
          <button type="button" id="drinkQuestionMultiReturn" class="text-button dish-kids-jump" data-action="return-exact-drink-multi" hidden disabled>Restore prior filters ↑</button>
          <button type="button" id="styleQuestionJump" class="text-button dish-kids-jump" data-action="open-style-question" hidden disabled></button>
          <button type="button" id="pairingQuestionJump" class="text-button dish-kids-jump" data-action="open-pairing-question" hidden disabled></button>
          <button type="button" id="pairingQuestionReturn" class="text-button dish-kids-jump" data-action="return-pairing-question" hidden disabled>Restore previous pairing search ↑</button>
          <button type="button" id="foodProgramQueryJump" class="text-button dish-kids-jump" data-action="open-exact-food-program" hidden disabled></button>
          <button type="button" id="nameChoiceReturn" class="text-button dish-kids-jump" data-action="return-name-choice" hidden disabled>Choose another name ↑</button>
          <button type="button" id="foodProgramPairingRecovery" class="text-button dish-kids-jump" data-action="clear-food-program-partial" hidden disabled></button>
          <div id="foodProgramQueryStatus" class="search-scope-notice" hidden><span role="status"></span><button type="button" id="foodProgramQueryRetry" class="text-button dish-kids-jump" data-action="retry-food-program-query" hidden disabled>Retry food menu</button></div>
          <div id="orderingReferenceAlternative" class="search-scope-notice" role="note" hidden><span>Separate menu ordering reference, not a drink pairing.</span><button type="button" class="text-button dish-kids-jump" data-action="open-menu-ordering-reference"></button></div>
          <button type="button" class="text-button service-label-check" data-action="review-label-candidates-queue" hidden disabled>Review Label checks</button>
          <button type="button" class="text-button service-label-check" data-action="return-label-candidates" hidden disabled>Return to label candidates</button>
          <p id="drinkProgramPriceScope" class="program-price-scope" hidden></p>
          <button type="button" id="regularPriceScanToggle" class="text-button regular-price-scan-toggle" data-action="toggle-regular-price-scan" aria-pressed="false" hidden>Show regular prices</button>
          <p id="drinkRegularPriceScope" class="program-price-scope" hidden></p>
          <button type="button" class="text-button regular-price-scan-toggle" data-action="study-start-price" aria-controls="studyPanel" aria-expanded="false" hidden disabled>Study published prices</button>
          <button type="button" class="text-button regular-price-scan-toggle" data-action="study-start-strength" aria-controls="studyPanel" aria-expanded="false" hidden disabled>Study reference strengths</button>
          <button type="button" class="text-button regular-price-scan-toggle" data-action="study-start-strength-source" aria-controls="studyPanel" aria-expanded="false" hidden disabled>Study sourced strengths</button>
          <button type="button" class="text-button" data-action="edit-search">Search selection</button>
          <details id="searchQuestionHelp" class="search-question-help" hidden>
            <summary class="text-button">Search question examples</summary>
            <nav class="search-question-topic-nav" aria-label="Jump to question examples">${SEARCH_QUESTION_GROUPS.map((group,index)=>`<button type="button" class="text-button" data-action="search-question-group" data-group="${index}" aria-controls="searchQuestionGroup${index}Title">${escapeHtml(group.label)}</button>`).join('')}</nav>
            <p>These examples keep filters. Some short names let you choose an exact item; no guessing. Component checks show recorded wording, not allergen verification. Two-drink Study examples prepare exact recall without starting practice or revealing answers.</p>
            ${SEARCH_QUESTION_GROUPS.map((group,index)=>`<section class="search-question-group" aria-label="${escapeAttribute(group.label)}"><h3 id="searchQuestionGroup${index}Title" tabindex="-1">${escapeHtml(group.label)}</h3>${searchQuestionGroupContent(group,index)}</section>`).join('')}
            <button type="button" class="text-button search-question-close" data-action="search-question-close">Close examples ↑</button>
          </details>
          <div id="searchScopeNotice" class="search-scope-notice" hidden>
            <span>Search is limited by your current selection.</span>
            <button type="button" class="text-button" data-action="search-all">Search all drinks</button>
          </div>
          <div id="ingredientSearchControl" class="search-scope-notice" hidden>
            <div class="search-mode-buttons" role="group" aria-label="Search in current selection">
              <button type="button" class="text-button" data-action="broad-search" aria-label="All text within current selection" aria-pressed="true"><span class="search-mode-check" aria-hidden="true">✓</span><span class="search-mode-label">All text</span></button>
              <button type="button" class="text-button" data-action="ingredient-search" aria-label="Ingredients (recorded references only)" aria-pressed="false"><span class="search-mode-check" aria-hidden="true">✓</span><span class="search-mode-label">Ingredients</span></button>
              <button type="button" class="text-button" data-action="tasting-search" aria-label="Tasting notes only" aria-pressed="false"><span class="search-mode-check" aria-hidden="true">✓</span><span class="search-mode-label">Tasting</span></button>
              <button type="button" class="text-button" data-action="training-mode" aria-label="Training (original source sheets)" aria-pressed="false"><span class="search-mode-check" aria-hidden="true">✓</span><span class="search-mode-label" id="trainingModeLabel">Training</span></button>
            </div>
            <span id="tastingSearchNote" hidden>Word beginnings in primary tasting stages, or choose Additional references for separate review notes. Omits negative clauses and unresolved identities; not verified venue taste or ingredients.</span>
            <span id="ingredientSearchNote" hidden>Recorded ingredients may be incomplete or from different recipe versions; not allergen verification.</span>
          </div>
          <label id="tastingStageControl" class="training-field-control" for="tastingStageSelect" hidden>Search tasting notes in
            <select id="tastingStageSelect" class="select-control" disabled><option value="">All stages</option>${TASTING_SEARCH_SCOPES.map(stage=>`<option value="${stage}">${stage}</option>`).join('')}</select>
          </label>
          <label id="trainingFieldControl" class="training-field-control" for="trainingFieldSelect" hidden>Search training text in
            <select id="trainingFieldSelect" class="select-control" disabled><option value="">All fields & names</option>${Object.entries(TRAINING_FIELDS).map(([key,label])=>`<option value="${key}">${escapeHtml(label)}</option>`).join('')}</select>
          </label>
          <div id="activeFilters" class="active-filters"></div>
          <div id="menuScopeRecovery" class="search-scope-notice" role="note" hidden>
            <span id="menuScopeRecoveryText"></span>
            <button type="button" class="text-button" data-action="switch-menu-status"></button>
          </div>
          <p id="sensoryScopeNotice" class="sensory-scope-notice" role="note" hidden>Sensory impressions from recorded tasting notes, not sugar content or measured sweetness.</p>
          <button class="text-button" data-action="study-start" aria-controls="studyPanel" aria-expanded="false">Study selection</button>
          <button class="text-button" data-action="study-start-build" aria-controls="studyPanel" aria-expanded="false" hidden>Study builds</button>
          <button class="text-button" data-action="study-start-build-field" aria-controls="studyPanel" aria-expanded="false" hidden>Study training field</button>
          <button class="text-button" data-action="study-start-terms" aria-controls="studyPanel" aria-expanded="false" hidden>Study terms</button>
          <button class="text-button" data-action="study-start-products" aria-controls="studyPanel" aria-expanded="false" hidden>Study products</button>
          <button class="text-button" data-action="study-start-pairing" aria-controls="studyPanel" aria-expanded="false" hidden>Study pairings</button>
        </div>

        <p id="studyRecoveryNotice" class="study-recovery-note" role="status" hidden></p>
        <p id="strengthSortNote" class="strength-sort-note" role="status" hidden></p>
        <p id="drinkPriceLookupScope" class="program-price-scope" role="note" hidden></p>
        <p id="drinkAvailabilityLookupScope" class="program-price-scope" role="note" hidden></p>
        <section id="studyPanel" class="study-panel" aria-labelledby="studyTitle" hidden></section>
        <section id="supplementalProductResults" class="supplemental-product-results" aria-label="Ingredient product note results" hidden></section>
        <section id="catalogDeck" class="catalog-deck" aria-label="Drink profiles"></section>
        <div id="loadMoreWrap" class="load-more-wrap"></div>
        <footer class="library-footer"><span id="libraryRevision">Page revision ${APP_REVISION}</span><a href="RELEASE_NOTES.md">Release notes</a><span>Location-linked menu · item-level check dates</span><a href="RESEARCH_AUDIT.md">Menu scope</a><a href="https://voodoobayou.com/palmbeachgardens/" target="_blank" rel="noopener noreferrer">Palm Beach Gardens ↗</a><a href="ASSET_CREDITS.md">Photo credits</a><button type="button" class="text-button" data-action="offline-check" aria-describedby="offlineCheckStatus">Check offline files</button><button type="button" class="text-button" data-action="offline-repair" aria-describedby="offlineCheckStatus" hidden>Repair offline core &amp; menu</button><p id="offlineCheckStatus" role="status" hidden></p><button type="button" class="text-button offline-pdf-pack" data-action="offline-pdf-pack" aria-describedby="offlinePdfPackStatus" hidden>Save missing originals offline (up to 14 MB)</button><button type="button" class="text-button offline-pdf-cancel" data-action="offline-pdf-cancel" aria-describedby="offlinePdfPackStatus" hidden>Stop saving originals</button><p id="offlinePdfPackStatus" role="status" hidden></p></footer>
      </section>
    </main>

    <div id="profileLayer" class="profile-layer" aria-hidden="true" inert>
      <div class="profile-scrim" data-action="close-profile" aria-hidden="true"></div>
      <article id="profilePanel" class="profile-panel" role="dialog" aria-modal="true" aria-labelledby="profileTitle"></article>
    </div>

    <div id="toast" class="toast"><span id="toastMessage" role="status" aria-live="polite"></span><button data-action="undo" hidden>Undo</button></div>
  `;

  elements = {
    searchInput: document.querySelector('#searchInput'),
    dishSelect: document.querySelector('#dishSelect'),
    flavorSelect: document.querySelector('#flavorSelect'),
    menuSelect: document.querySelector('#menuSelect'),
    menuSectionSelect:document.querySelector('#menuSectionSelect'),
    strengthScopeSelect: document.querySelector('#strengthScopeSelect'),
    trainingOnly: document.querySelector('#trainingOnly'),
    trainingFieldSelect: document.querySelector('#trainingFieldSelect'),
    strengthSortNote: document.querySelector('#strengthSortNote'),
    familyTabs: document.querySelector('#familyTabs'),
    categoryTabs: document.querySelector('#categoryTabs'),
    confidenceSelect: document.querySelector('#confidenceSelect'),
    sortSelect: document.querySelector('#sortSelect'),
    pairingsOnly: document.querySelector('#pairingsOnly'),
    caveatsOnly: document.querySelector('#caveatsOnly'),
    filterDrawer: document.querySelector('#filterDrawer'),
    filterToggle: document.querySelector('#filterToggle'),
    shortcutToggle: document.querySelector('#shortcutToggle'),
    catalogDeck: document.querySelector('#catalogDeck'),
    supplementalProductResults:document.querySelector('#supplementalProductResults'),
    loadMoreWrap: document.querySelector('#loadMoreWrap'),
    resultCount: document.querySelector('#resultCount'),
    activeFilters: document.querySelector('#activeFilters'),
    favoriteCount: document.querySelector('#favoriteCount'),
    savedChipCount: document.querySelector('#savedChipCount'),
    stageKicker: document.querySelector('#stageKicker'),
    stageTitle: document.querySelector('#stageTitle'),
    stageSummary: document.querySelector('#stageSummary'),
    profileLayer: document.querySelector('#profileLayer'),
    profilePanel: document.querySelector('#profilePanel'),
    toast: document.querySelector('#toast'),
  };
}

function dishOptionsMarkup(){
  return [{id:'',name:'Any dish'},...state.food].map(dish=>{
    const label=dish.name+(dish.menuSection?' · '+dish.menuSection:dish.service==='Brunch'?' · Brunch':'');
    return `<option value="${escapeAttribute(dish.id)}" data-base-label="${escapeAttribute(label)}">${escapeHtml(label)}</option>`;
  }).join('');
}
function updateDishOptionCounts(counts=null){
  for(const option of elements.dishSelect.options){
    const label=option.dataset.baseLabel;
    const text=label+(counts&&!state.foodUnavailable&&!state.pendingDish?' ('+(counts.get(option.value)||0)+')':'');
    if(option.textContent!==text)option.textContent=text;
  }
}

const MENU_STATUS_LABELS=Object.freeze({'':'All records',listed:'Menu listed','not-found':'Not found on menu'});

function cancelSearch() {
  clearTimeout(searchTimer);
  searchTimer = null;
}
// Any synchronous collection render consumes the same committed query.
function settlePendingSearch() {
  if (!searchTimer) return false;
  cancelSearch();
  state.visible = PAGE_STEP;
  syncUrl();
  return true;
}

// A card touched during the debounce may belong to the previous selection.
// Only activate the same named control if it survives the latest render.
function currentLibraryControl(target,key) {
  if(target.matches('.table-separate-open')){
    if(state.selectedId||studyRound)return null;
    const {drinkId:id,tablePrimary:primary,tableSecondary:secondary,separateDish:choice}=target.dataset;
    if(searchTimer)renderLibrary();
    const detail=document.querySelector('#tablePairingSeparateNonalcoholic');
    const current=validSeparateTableChoice(primary,secondary,choice,id)&&detail.open&&!detail.hidden&&
      [...detail.querySelectorAll('.table-separate-open')].find(node=>node.dataset.drinkId===id&&node.dataset.separateDish===choice&&node.dataset.tablePrimary===primary&&node.dataset.tableSecondary===secondary);
    if(!current){focusSearchResults();return null;}
    current.focus({preventScroll:true});return current;
  }
  if(target.matches('.table-pairing-open')){
    if(state.selectedId||studyRound)return null;
    const id=target.dataset.drinkId,primary=target.dataset.tablePrimary,secondary=target.dataset.tableSecondary;
    if(searchTimer)renderLibrary();
    const details=document.querySelector('#tablePairing');
    const current=!details.hidden&&details.open&&tablePairing?.primary===primary&&tablePairing?.second===secondary&&
      [...details.querySelectorAll('.table-pairing-open')].find(node=>node.dataset.drinkId===id&&!node.closest('[hidden]'));
    if(!current){focusSearchResults();return null;}
    current.focus({preventScroll:true});return current;
  }
  if (!searchTimer || state.selectedId) return target;
  const id = target.dataset[key];
  if(target.matches('.supplemental-result-link')){
    const product=target.dataset.ingredientNoteJump;
    renderLibrary();
    const panel=elements.supplementalProductResults;
    const current=[...panel.querySelectorAll('.supplemental-result-link')].find(node=>node.dataset.drinkId===id&&node.dataset.ingredientNoteJump===product);
    if(!current||panel.hidden){focusSearchResults();return null;}
    current.closest('details').open=true;current.focus({preventScroll:true});return current;
  }
  const attr = key === 'drinkId' ? 'data-drink-id' : 'data-favorite-id';
  const origin = target.closest('#catalogDeck,#dishExamplesResults');
  renderLibrary();
  const visible = node => node.isConnected && !node.closest('[hidden]') && !node.closest('details:not([open])');
  const matching = region => [...(region?.querySelectorAll(`[${attr}]`) || [])].find(node=>node.dataset[key]===id && visible(node));
  // Prefer the original control/location. An example can change while
  // its drink remains in the visible deck; that exact card is also valid.
  const current = visible(target) ? target : matching(origin) || matching(elements.catalogDeck);
  if (!current) focusSearchResults();
  else current.focus({preventScroll:true});
  return current;
}

// The prior exact reference is no longer an actionable answer while the
// input method is composing new text. Preserve the committed result deck,
// URL and focus; only hide/disable query-dependent shortcuts.
function hidePendingSearchReferenceActions(){
  document.querySelector('#drinkAvailabilityLookupScope').hidden=true;
  document.querySelector('#orderingReferenceAlternative').hidden=true;
  document.querySelector('#dailyDrinkReference').hidden=true;
  document.querySelector('#programReferenceOpen').disabled=true;
  document.querySelector('#programReferenceDay').disabled=true;
  const help=document.querySelector('#searchQuestionHelp');help.hidden=true;help.open=false;
  for(const id of ['programFoodReferenceOpen','programFoodReferenceBack','relatedBeverageProgram','programSearchReturn','menuSectionQueryReturn','sectionProgramReferenceOpen','foodProgramQueryJump','drinkQuestionJump','tastingQuestionJump','tastingQuestionReturn','ingredientQuestionJump','ingredientQuestionReturn','pairingQuestionJump','pairingQuestionReturn','foodProgramQueryReturn','foodProgramNoteReturn','foodProgramPairingRecovery','venueDayQueryJump','drinkQuestionFilterRecovery','drinkQuestionMultiRecovery','drinkQuestionMultiReturn','nameChoiceReturn','styleQuestionJump','foodProgramQueryRetry','menuSectionQueryJump']){
    const button=document.querySelector('#'+id);button.hidden=true;button.disabled=true;
  }
  for(const kind of ['tasting','ingredient']){
    const group=document.querySelector('#'+kind+'WordAlternatives');group.hidden=true;
    for(const button of group.querySelectorAll('button')){button.hidden=true;button.disabled=true;}
  }
  document.querySelector('#drinkQuestionFilterNotice').hidden=true;
  for(const choices of document.querySelectorAll('#comparisonFirstNameChoices,#availabilityNameChoices,#menuPriceNameChoices')){choices.hidden=true;for(const button of choices.querySelectorAll('button'))button.disabled=true;}
  document.querySelector('#foodProgramQueryStatus').hidden=true;
  document.querySelector('#tablePriceRecoveryScope').hidden=true;
  for(const action of ['table-pairing-clear-price','table-pairing-restore-price']){const button=document.querySelector('[data-action="'+action+'"]');button.hidden=true;button.disabled=true;}
  const guide=document.querySelector('#styleGuide');if(guide.dataset.questionGuide){guide.open=false;guide.hidden=true;}
}
function bindEvents() {
  // Invalidate a deferred restoration at interaction start, not only once
  // the route changes. A pointer press can precede focus or click.
  app.addEventListener('pointerdown',noteCollectionInteraction,true);
  app.addEventListener('keydown',noteCollectionInteraction,true);
  const commitSearch = (event) => {
    noteCollectionInteraction();
    cancelSearch();
    state.query = event.target.value;
    if(elements.resultCount.dataset.sourceOnlyReference==='true'){elements.resultCount.dataset.sourceOnlyReference='false';elements.resultCount.textContent='Searching…';elements.stageSummary.textContent='Searching…';}
    hidePendingSearchReferenceActions();
    selectedDishNoteOrigin=null;refreshSelectedDishProgramActions(true);
    document.querySelector('#drinkQuestionFilterNotice').textContent='';
    // Do not advertise the previous query's prospective result count during
    // the short interval before the new query renders.
    const prospectiveLabel=document.querySelector('#additionalTastingLabel');
    if(prospectiveLabel&&!additionalTastingSelected())prospectiveLabel.textContent='Additional tasting references';
    updateDishOptionCounts();
    const table=document.querySelector('#tablePairing');
    document.querySelector('#tablePairingJump').disabled=true;
    document.querySelector('#dishLookupJump').disabled=true;
    const priceStudyButton=document.querySelector('[data-action="study-start-price"]');
    priceStudyButton.hidden=true;priceStudyButton.disabled=true;
    const strengthStudyButton=document.querySelector('[data-action="study-start-strength"]');strengthStudyButton.hidden=true;strengthStudyButton.disabled=true;
    const sourcedStrengthStudyButton=document.querySelector('[data-action="study-start-strength-source"]');sourcedStrengthStudyButton.hidden=true;sourcedStrengthStudyButton.disabled=true;
    const dishPriceButton=document.querySelector('[data-action="study-start-dish-price"]');
    dishPriceButton.hidden=true;dishPriceButton.disabled=true;
    const dishDetailsButton=document.querySelector('[data-action="study-start-dish-details"]');dishDetailsButton.hidden=true;dishDetailsButton.disabled=true;
    const exactDishButton=document.querySelector('#dishExactMatchToggle');exactDishButton.hidden=true;exactDishButton.disabled=true;
    const specialDescriptionsButton=document.querySelector('#dishSpecialDescriptionsToggle');specialDescriptionsButton.hidden=true;specialDescriptionsButton.disabled=true;
    const dishResultsJump=document.querySelector('#selectedDish [data-action="dish-results-jump"]');
    if(dishResultsJump){dishResultsJump.disabled=true;dishResultsJump.textContent='Updating drink matches…';}
    if(table.open&&!table.hidden){
      document.querySelector('#tablePairingResults').hidden=true;
      updateTableResultsNavigation();
      document.querySelector('#tablePairingCount').textContent='Updating shared pairing selection…';
      document.querySelector('#tablePairingSelect').disabled=true;
      renderTableDrinkPicker([],true);
      renderTablePriceToggle([]);
      refreshPairingPriceRows(document.querySelector('#tablePairingResults'),[],'tableDrink');
      document.querySelector('[data-action="study-start-table-pairing"]').disabled=true;
      document.querySelector('#tablePairingSearch').disabled=true;
      document.querySelector('#tablePairingSearchCount').hidden=true;
      document.querySelector('[data-action="table-pairing-search-clear"]').hidden=true;
      document.querySelector('[data-action="table-ordering-reference"]').hidden=true;
      document.querySelector('[data-action="table-pairing-more"]').hidden=true;
      document.querySelector('[data-action="table-pairing-browse-all"]').hidden=true;
      document.querySelector('#tablePairingNonalcoholic').hidden=true;
      clearSeparateTableOptions();
      document.querySelector('[data-action="table-pairing-swap"]').hidden=true;
    }
    refreshPairingPriceRows(document.querySelector('#dishExamplesResults'),[],'dishExample');
    for(const recovery of elements.catalogDeck.querySelectorAll('[data-action="clear-dish-only"],[data-action="clear-menu-section-only"],[data-action="clear-price-query-only"]')){
      recovery.hidden=true;renderedEmptyMarkup=null;
    }
    for(const option of elements.menuSelect.options)option.textContent=MENU_STATUS_LABELS[option.value];
    const menuRecovery=document.querySelector('#menuScopeRecovery');
    menuRecovery.hidden=true;menuRecovery.dataset.hasAlternative='false';
    const trainingLabel=document.querySelector('#trainingModeLabel');
    if(trainingLabel&&!state.trainingOnly){trainingLabel.textContent='Training';trainingLabel.parentElement.setAttribute('aria-label','Training · original source sheets');}
    searchTimer = setTimeout(() => {
      searchTimer = null;
      state.visible = PAGE_STEP;
      syncUrl();
      renderLibrary();
    }, 90);
  };
  elements.searchInput.addEventListener('compositionstart', () => {
    noteCollectionInteraction();
    searchComposing = true;
    cancelSearch();
    hidePendingSearchReferenceActions();
  });
  elements.searchInput.addEventListener('input', (event) => {
    if (!searchComposing && !event.isComposing) commitSearch(event);
  });
  elements.searchInput.addEventListener('compositionend', (event) => {
    searchComposing = false;
    commitSearch(event);
  });

  document.querySelector('#librarySearch').addEventListener('submit', (event) => {
    noteCollectionInteraction();
    event.preventDefault();
    if (searchComposing || state.selectedId) return;
    if (searchTimer || state.query !== elements.searchInput.value) state.visible = PAGE_STEP;
    cancelSearch();
    state.query = elements.searchInput.value;
    if (studyRound) closeStudy();
    syncUrl();
    renderLibrary();
    focusSubmittedSearch();
  });

  const table=document.querySelector('#tablePairing');
  table.addEventListener('toggle',()=>{
    if(table.hidden||!tablePairing||tablePairing.primary!==state.dish||tablePairing.open===table.open)return;
    tablePairing.open=table.open;
    if(searchTimer)renderLibrary();else renderTablePairing(getFiltered());
    syncUrl();
  });
  const tableSearch=document.querySelector('#tablePairingSearch');
  const commitTableSearch=event=>{
    if(event.isComposing||table.hidden||!table.open||tableSearch.disabled||searchTimer||
       state.selectedId||studyRound||tablePairing?.primary!==state.dish)return;
    tablePairing.query=tableSearch.value.slice(0,100);
    renderTablePairing(getFiltered());
    syncUrl();
  };
  tableSearch.addEventListener('input',commitTableSearch);
  tableSearch.addEventListener('compositionend',commitTableSearch);
  const separateSearch=document.querySelector('#tableSeparateSearch');
  const commitSeparateSearch=event=>{
    if(event.isComposing||separateSearch.disabled||searchTimer||searchComposing||state.selectedId||studyRound)return;
    updateSeparateTableNameSearch(separateSearch.value);
  };
  separateSearch.addEventListener('input',commitSeparateSearch);
  separateSearch.addEventListener('compositionend',commitSeparateSearch);
  document.querySelector('#tableSeparateOptions').addEventListener('toggle',event=>{
    const target=event.target,detail=document.querySelector('#tablePairingSeparateNonalcoholic');
    if(!target.matches?.('details.table-separate-reason')||!target.isConnected||searchTimer||searchComposing||state.selectedId||studyRound||
      state.foodUnavailable||state.pendingDish||state.density!=='compact'||!tablePairing?.open||detail.hidden||!detail.open)return;
    const prospect=separateTableProspect(tablePairing.primary,tablePairing.second);
    if(!prospect||prospect.selection.legacy||detail.dataset.previewKey!==prospect.previewKey)return;
    const keys=eligibleSeparateReasonKeys(prospect);
    if(!keys.has(target.dataset.reasonKey))return;
    const opened=[...detail.querySelectorAll('details.table-separate-reason[open]')].map(node=>node.dataset.reasonKey).filter(key=>keys.has(key));
    if(setSeparateReasonCheckpoint(prospect.previewKey,opened))syncUrl();
  },true);
  const lookup = document.querySelector('#dishLookup');
  const dishLookupInput = document.querySelector('#dishLookupInput');
  lookup.addEventListener('toggle',()=>{
    const restoring=restoringDishLookupToggle,orderingDetour=openingOrderingDetour;
    restoringDishLookupToggle=false;openingOrderingDetour=false;
    if (lookup.open && !state.foodUnavailable) {
      if (searchTimer) renderLibrary(); else renderDishLookup();
      if(!restoring&&!orderingDetour)dishLookupInput.focus({preventScroll:true});
    }else if(!lookup.open){syncLocalDishPracticeFromLookup();}
    // Save before an actual browser reload. A history update attempted only
    // inside pagehide may be too late for the browser's next history snapshot.
    updateDishLookupJump();renderProgramFoodNavigation();
    if(!restoring)checkpointCollectionPosition();
  });
  const updateLookup = () => {
    dishLookupVisible = DISH_LOOKUP_STEP;
    if (searchTimer) renderLibrary(); else renderDishLookup();
    checkpointCollectionPosition();
  };
  dishLookupInput.addEventListener('input',event=>{if(!event.isComposing) updateLookup();});
  dishLookupInput.addEventListener('compositionend',updateLookup);
  document.querySelector('#dishMatchesOnly').addEventListener('change',updateLookup);
  document.querySelector('#dishRegularOptionsOnly').addEventListener('change',updateLookup);
  document.querySelector('#dishServiceSelect').addEventListener('change',updateLookup);

  renderRolodex();
  const viewport = document.querySelector('.rolodex__viewport');
  viewport.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressCardClick = false;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  viewport.addEventListener('pointerup', (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressCardClick = true;
      spinRolodex(dx < 0 ? 1 : -1);
      setTimeout(() => { suppressCardClick = false; }, 0);
    }
  });
  viewport.addEventListener('pointercancel', () => { pointerStart = null; });
  viewport.addEventListener('pointerleave', () => { pointerStart = null; });
  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('focusin',event=>ensureAdjacentStudyFocusVisible(event.target));
  elements.profilePanel.addEventListener('submit',event=>{
    if (event.target.id === 'groupForm') { event.preventDefault(); addCurrentGroup(); }
  });
  elements.profilePanel.addEventListener('compositionstart',event=>{ if(event.target.id==='compareSearch') compareComposing.add(event.target); });
  elements.profilePanel.addEventListener('input', (event) => {
    if (event.target.id === 'compareSearch' && !event.isComposing && !compareComposing.has(event.target)) { renderCompareResults(event.target.value); rememberProfilePosition(); }
  });
  elements.profilePanel.addEventListener('compositionend', (event) => {
    if (event.target.id === 'compareSearch') { compareComposing.delete(event.target); renderCompareResults(event.target.value); rememberProfilePosition(); }
  });
  elements.profilePanel.addEventListener('scroll',event=>{
    if(event.target===elements.profilePanel){resetProfileShellScroll();return;}
    rememberProfilePosition(event);
  },true);
  elements.profilePanel.addEventListener('focusin',event=>{
    const target=event.target;
    if(target.matches?.('#profileAdditionalExplore [data-action="browse-reference-note"]')&&!target.dataset.referenceDish)
      clearReferenceExplorePending(target.closest('#profileAdditionalExplore'));
    if(target.matches?.('#profileAdditionalExplore > summary,#profileAdditionalExplore [data-action="browse-reference-note"],#referenceExploreScope,#comparePriceSource,#compareAvailabilitySource')||currentProfilePosition()?.compareFocus==='availability-source'||trainingFocusToken(target)||currentProfilePosition()?.trainingFocus||menuAvailabilityFocusToken(target)||currentProfilePosition()?.menuAvailabilityFocus||namedBrunchFocusToken(target)||currentProfilePosition()?.namedBrunchFocus){
      rememberProfilePosition(target);flushProfilePosition();
    }
  });
  elements.profilePanel.addEventListener('toggle', event => {
    if(event.target.isConnected&&event.target===elements.profilePanel.querySelector('#compareTraining'))refreshCurrentComparisonStudyShortcut();
    rememberProfilePosition();
    // A native comparison disclosure intentionally opened or closed from
    // its summary should survive an immediate reload, not just a later scroll.
    const detail=event.target;
    if(detail.isConnected&&detail===elements.profilePanel.querySelector('#profileTraining'))syncTrainingBuildJump();
    if(detail.isConnected&&detail===elements.profilePanel.querySelector('#profileSources'))syncServiceEvidenceJump();
    if(detail.isConnected&&detail.matches?.('#profileCompare,#compareTraining,#compareConfirmation,#profileAdditionalExplore,[data-compare-pair-list]')&&detail.querySelector(':scope > summary')===document.activeElement)flushProfilePosition();
  }, true);
  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);
  window.addEventListener('storage', syncDeviceStorage);
  window.addEventListener('pagehide',()=>{
    flushProfilePosition();
    checkpointCollectionPosition();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden'){
      flushProfilePosition();
      checkpointCollectionPosition();
    }else if(document.visibilityState==='visible')refreshVenueDayOnResume();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)refreshVenueDayOnResume();});
  window.addEventListener('popstate', () => {
    cancelProfilePositionTimer();
    cancelSearch();
    const wasOpen = Boolean(state.selectedId);
    const closing = closingProfile;
    closingProfile = false;
    profileBackPending = false;
    const labelReturnRoute=labelCandidateBackRoute;labelCandidateBackRoute=null;
    const programBack=programSearchBack;programSearchBack=null;
    const sectionBack=sectionQueryBack;sectionQueryBack=null;
    const pairingBack=pairingQuestionBack;pairingQuestionBack=null;
    const priceBack=tablePriceRecoveryBack;tablePriceRecoveryBack=null;
    const ingredientBack=ingredientQuestionBack;ingredientQuestionBack=null;
    const tastingBack=tastingQuestionBack;tastingQuestionBack=null;
    const drinkMultiBack=drinkMultiRecoveryBack;drinkMultiRecoveryBack=null;
    const comparisonFirstFocus=history.state?.voodoo?.comparisonFirstNameFocus;
    const availabilityFocus=history.state?.voodoo?.availabilityChoiceFocus;
    const menuPriceFocus=history.state?.voodoo?.menuPriceChoiceFocus;
    hydrateFromUrl();
    // A nested direct-link profile closes to the root collection, not back out of the site.
    if (closing && state.selectedId) { state.selectedId = null; syncUrl({depth:0}); }
    renderAll({ fromHistory: true });
    if(state.missingCompare)notifyUnavailableComparison();
    if (wasOpen && !state.selectedId) hideProfile();
    if(comparisonFirstFocus?.route===location.pathname+location.search&&!state.selectedId&&twoPartialComparisonOptions(state.query)?.entries.some(entry=>entry.id===comparisonFirstFocus.id)){
      scheduleCollectionReturnFocus(comparisonFirstFocus.route,()=>{
        if(!twoPartialComparisonOptions(state.query)?.entries.some(entry=>entry.id===comparisonFirstFocus.id))return;
        const button=[...document.querySelectorAll('#comparisonFirstNameChoices:not([hidden]) button:not([disabled])')].find(node=>node.dataset.drink===comparisonFirstFocus.id&&node.dataset.route===comparisonFirstFocus.route);
        if(button)focusAvailabilityNameChoice(button);
      });
    }
    if(availabilityFocus?.route===location.pathname+location.search&&!state.selectedId&&availabilityNameChoices().some(entry=>entry.id===availabilityFocus.drink)){
      scheduleCollectionReturnFocus(availabilityFocus.route,()=>{
        if(!availabilityNameChoices().some(entry=>entry.id===availabilityFocus.drink))return;
        const button=[...document.querySelectorAll('#availabilityNameChoices:not([hidden]) button:not([disabled])')].find(node=>node.dataset.drink===availabilityFocus.drink&&node.dataset.route===availabilityFocus.route);
        if(button)focusAvailabilityNameChoice(button);
      });
    }
    if(menuPriceFocus?.route===location.pathname+location.search&&!state.selectedId&&menuPriceNameChoices().some(entry=>entry.id===menuPriceFocus.id&&entry.kind===menuPriceFocus.kind)){
      scheduleCollectionReturnFocus(menuPriceFocus.route,()=>{
        if(!menuPriceNameChoices().some(entry=>entry.id===menuPriceFocus.id&&entry.kind===menuPriceFocus.kind))return;
        const button=[...document.querySelectorAll('#menuPriceNameChoices:not([hidden]) button:not([disabled])')].find(node=>node.dataset.choiceId===menuPriceFocus.id&&node.dataset.kind===menuPriceFocus.kind&&node.dataset.route===menuPriceFocus.route);
        if(button)focusAvailabilityNameChoice(button);
      });
    }
    if(tastingBack?.originRoute===location.pathname+location.search&&!state.selectedId){
      scheduleCollectionReturnFocus(tastingBack.originRoute,()=>{const button=tastingBack.alternative?[...document.querySelectorAll('#tastingWordAlternatives button')].find(node=>node.dataset.words===tastingBack.words&&!node.hidden&&!node.disabled)||document.querySelector('#tastingQuestionJump'):document.querySelector('#tastingQuestionJump');const target=!button.hidden&&!button.disabled?button:elements.resultCount;target.focus({preventScroll:true});target.scrollIntoView?.({block:'start',behavior:'instant'});});
    }
    if(drinkMultiBack?.originRoute===location.pathname+location.search&&!state.selectedId){
      scheduleCollectionReturnFocus(drinkMultiBack.originRoute,()=>{const button=document.querySelector(drinkMultiBack.keys.length===1?'#drinkQuestionFilterRecovery':'#drinkQuestionMultiRecovery');const target=!button.hidden&&!button.disabled?button:elements.resultCount;target.focus({preventScroll:true});target.scrollIntoView?.({block:'start',behavior:'instant'});});
    }
    if(ingredientBack?.originRoute===location.pathname+location.search&&!state.selectedId){
      scheduleCollectionReturnFocus(ingredientBack.originRoute,()=>{const button=ingredientBack.alternative?[...document.querySelectorAll('#ingredientWordAlternatives button')].find(node=>node.dataset.words===ingredientBack.words&&!node.hidden&&!node.disabled)||document.querySelector('#ingredientQuestionJump'):document.querySelector('#ingredientQuestionJump');const target=!button.hidden&&!button.disabled?button:elements.resultCount;target.focus({preventScroll:true});target.scrollIntoView?.({block:'start',behavior:'instant'});});
    }
    if(priceBack?.originRoute===location.pathname+location.search&&!state.selectedId){
      scheduleCollectionReturnFocus(priceBack.originRoute,()=>{const button=document.querySelector('[data-action="table-pairing-clear-price"]');const target=!button.hidden&&!button.disabled?button:document.querySelector('#tablePairingSelect');target.focus({preventScroll:true});target.scrollIntoView?.({block:'start',behavior:'instant'});});
    }
    if(pairingBack?.originRoute===location.pathname+location.search&&!state.selectedId){
      scheduleCollectionReturnFocus(pairingBack.originRoute,()=>{const button=document.querySelector('#pairingQuestionJump');const target=!button.hidden&&!button.disabled?button:elements.resultCount;target.focus({preventScroll:true});target.scrollIntoView?.({block:'start',behavior:'instant'});});
    }
    if(sectionBack?.originRoute===location.pathname+location.search&&!state.selectedId){
      scheduleCollectionReturnFocus(sectionBack.originRoute,()=>{const chart=document.querySelector('#dailyDrinkReference'),jump=document.querySelector('#menuSectionQueryJump');const target=!chart.hidden?document.querySelector('#dailyDrinkReferenceTitle'):!jump.hidden&&!jump.disabled?jump:elements.resultCount;target.focus({preventScroll:true});target.scrollIntoView?.({block:'start',behavior:'instant'});});
    }
    if(programBack?.originRoute===location.pathname+location.search&&!state.selectedId){
      scheduleCollectionReturnFocus(programBack.originRoute,()=>{window.scrollTo({top:state.scrollY,behavior:'auto'});const sectionButton=document.querySelector('#sectionProgramReferenceOpen'),dayButton=document.querySelector('#venueDayQueryJump');const related=document.querySelector('#relatedBeverageProgram');const target=programBack.kind==='related-beverage'&&!related.hidden&&!related.disabled?related:programBack.kind==='day-query'&&!dayButton.hidden&&!dayButton.disabled?dayButton:programBack.kind==='food'&&document.querySelector('#dishLookup').open&&!document.querySelector('#dishLookup').hidden?document.querySelector('#dishServiceSelect'):programBack.kind==='section'&&!sectionButton.hidden&&!sectionButton.disabled?sectionButton:elements.filterToggle;target.focus({preventScroll:true});});
    }
    if(labelReturnRoute===location.pathname+location.search&&!state.selectedId&&state.strengthScope==='label-check-needed'){
      scheduleCollectionReturnFocus(labelReturnRoute,()=>{window.scrollTo({top:state.scrollY,behavior:'auto'});const button=document.querySelector('[data-action="review-label-candidates-queue"]');(button&&!button.hidden&&!button.disabled?button:elements.resultCount).focus({preventScroll:true});});
    }
  });
}

function handleClick(event) {
  noteCollectionInteraction();
  // Native details' toggle event is queued, so a rapid reload can snapshot
  // the old disclosure state. Handle the two known original-source summary
  // activations synchronously; native keyboard activation still emits click.
  // Do not intercept nested interactive descendants or other details.
  const sourceSummary=event.target.closest('summary'),sourceDetails=sourceSummary?.parentElement;
  if(state.selectedId&&!closingProfile&&!profileBackPending&&!event.defaultPrevented&&event.button<=0&&
     !event.metaKey&&!event.ctrlKey&&!event.altKey&&!event.shiftKey&&sourceDetails?.matches('#profileTraining,#compareTraining')&&
     sourceSummary===sourceDetails.querySelector(':scope > summary')&&elements.profilePanel.contains(sourceDetails)&&
     !sourceSummary.closest('[hidden],[inert]')&&!sourceDetails.parentElement.closest('details:not([open])')&&!event.target.closest('a,button,input,select,textarea,label,[role="button"]')){
    event.preventDefault();sourceDetails.open=!sourceDetails.open;
    if(sourceDetails.id==='profileTraining')syncTrainingBuildJump();
    rememberProfilePosition(sourceSummary);flushProfilePosition();return;
  }
  const spinTarget = event.target.closest('[data-spin]');
  if (spinTarget) { spinRolodex(Number(spinTarget.dataset.spin)); return; }
  if (suppressCardClick && event.target.closest('.rolodex-card')) { event.preventDefault(); return; }
  const breadcrumb = event.target.closest('[data-breadcrumb-family]');
  if (breadcrumb) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
    event.preventDefault();
    cancelSearch();
    if(studyRound)closeStudy();
    state.selectedId = null;
    Object.assign(state, FILTER_DEFAULTS, { family: breadcrumb.dataset.breadcrumbFamily, category: breadcrumb.dataset.breadcrumbCategory || 'All', scope: 'all', visible: PAGE_STEP, pendingDish: '' });
    syncUrl({ push: true, depth: 0 }); renderAll();
    elements.stageTitle.focus({ preventScroll: true });
    elements.stageTitle.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    return;
  }
  const sourceSwitch = event.target.closest('[data-ingredient-source-switch]');
  if (sourceSwitch) {
    const entry=state.entries.find(item=>item.id===state.selectedId);
    const recorded=elements.profilePanel.querySelector('#profileIngredients');
    const build=elements.profilePanel.querySelector('#profileTraining');
    const original=build?.querySelector('#training-field-ingredients');
    const toOriginal=sourceSwitch.dataset.ingredientSourceSwitch==='original';
    const toRecorded=sourceSwitch.dataset.ingredientSourceSwitch==='recorded';
    if(!entry?.ingredients?.length||!getBuildSheet(entry)?.text?.ingredients?.length||
       !recorded||!original||!elements.profileLayer.classList.contains('is-open')||!sourceSwitch.isConnected||
       !(toOriginal||toRecorded)||sourceSwitch!==(toOriginal?recorded.querySelector('[data-ingredient-source-switch="original"]'):
       original.querySelector('[data-ingredient-source-switch="recorded"]'))||(toRecorded&&!build.open))return;
    if(toOriginal){build.open=true;syncTrainingBuildJump();}
    focusProfileReadingTarget(toOriginal?original:recorded);rememberProfilePosition();flushProfilePosition();
    return;
  }
  const sectionLink = event.target.closest('[data-profile-section]');
  if (sectionLink) {
    const section = elements.profilePanel.querySelector('#' + sectionLink.dataset.profileSection);
    if (section && sectionLink.isConnected) {
      const noteId=sectionLink.dataset.profileNote;
      const trainingNote=sectionLink.dataset.trainingNote;
      const trainingField=sectionLink.dataset.trainingField;
      const pairingDish=sectionLink.dataset.profilePairing,primaryReturn=sectionLink.dataset.profilePrimaryReturn,separateReturn=sectionLink.dataset.profileSeparateReturn,budgetReturn=sectionLink.hasAttribute('data-profile-separate-budget-return');
      const activeEntry=(pairingDish||primaryReturn||separateReturn||budgetReturn)?state.entries.find(item=>item.id===state.selectedId):null;
      const pairingContext=pairingDish&&tableProfileSecondary(activeEntry);
      const primaryPairing=primaryServicePairing(activeEntry);
      const primaryJump=elements.profilePanel.querySelector('.service-primary-pairing-jump');
      const primaryOrigin=primaryPairing?.dishId===pairingDish&&sectionLink===primaryJump;
      const secondaryOrigin=pairingContext?.dish.id===pairingDish&&sectionLink.closest('.service-secondary-pairing');
      const separateContext=tableSeparateProfileContext(activeEntry);
      const separateJump=elements.profilePanel.querySelector('.service-separate-pairing-jump');
      const separateOrigin=separateContext?.dish.id===pairingDish&&sectionLink===separateJump;
      const exactPairingTarget=pairingDish&&section.id==='profilePairings'&&(primaryOrigin||secondaryOrigin||separateOrigin)
        ? [...section.querySelectorAll('[data-pairing-dish]')].find(node=>node.dataset.pairingDish===pairingDish):null;
      const exactPrimaryReturn=primaryReturn&&section.id==='profileService'&&primaryPairing?.dishId===primaryReturn&&
        sectionLink.closest('[data-pairing-dish]')?.dataset.pairingDish===primaryReturn&&primaryJump?.dataset.profilePairing===primaryReturn
        ? primaryJump:null;
      const exactSeparateReturn=separateReturn&&section.id==='profileService'&&separateContext?.dish.id===separateReturn&&
        sectionLink.closest('[data-pairing-dish]')?.dataset.pairingDish===separateReturn&&separateJump?.dataset.profilePairing===separateReturn?separateJump:null;
      const budgetCue=elements.profilePanel.querySelector('#separateTableBudgetMatch');
      const exactBudgetReturn=budgetReturn&&section.id==='profileService'&&separateContext?.selection.budget&&
        sectionLink===elements.profilePanel.querySelector('#separateTableBudgetReturn')&&sectionLink.closest('#profilePriceLookup')&&
        budgetCue?.dataset.profileSection==='profilePriceLookup'&&section.contains(budgetCue)?budgetCue:null;
      const techniqueLine=sectionLink.dataset.techniqueSourceLine;
      const techniqueField=sectionLink.dataset.techniqueSourceField;
      const exactTechniqueLines=techniqueLine===undefined?[]:[...section.querySelectorAll('li[data-training-technique-line]')].filter(node=>
        node.textContent===techniqueLine&&node.closest('[data-training-field]')?.dataset.trainingField===techniqueField);
      // A source return uses an exact mapped product and original field;
      // never substitute a different field or a generic menu ingredient.
      const target=pairingDish?exactPairingTarget:primaryReturn?exactPrimaryReturn:separateReturn?exactSeparateReturn:budgetReturn?exactBudgetReturn:section.id==='profilePalateSearch'?section.querySelector('summary'):
        sectionLink.hasAttribute('data-service-palate-return')&&section.id==='profileService'?section.querySelector('.service-palate-search'):
        sectionLink.hasAttribute('data-service-tasting-return')&&section.id==='profileService'?section.querySelector('.service-tasting-reference'):techniqueLine!==undefined?(exactTechniqueLines.length===1?exactTechniqueLines[0]:null):trainingNote?[...section.querySelectorAll('button[data-profile-note]')].find(node=>
        node.dataset.profileNote===trainingNote&&node.closest('[data-training-field]')?.dataset.trainingField===trainingField)
        :noteId?[...section.querySelectorAll('[data-product-note]')].find(node=>node.dataset.productNote===noteId):section;
      if(!target)return;
      const chooser = sectionLink.closest('#profileSections');
      if (chooser) chooser.open = false;
      if (section.tagName === 'DETAILS') section.open = true;
      focusProfileReadingTarget(target);
    }
    return;
  }
  const trayTarget = event.target.closest('[data-tray-family]');
  if (trayTarget) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
    event.preventDefault();
    cancelSearch();
    Object.assign(state, FILTER_DEFAULTS, { family: trayTarget.dataset.trayFamily, scope: 'all', visible: PAGE_STEP, pendingDish: '' });
    syncUrl({ push: true, depth: 0 });
    renderAll();
    elements.stageTitle.focus({ preventScroll: true });
    elements.stageTitle.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    return;
  }
  const actionTarget = event.target.closest('[data-action]');
  const familyTarget = event.target.closest('.family-tab[data-family]');
  const categoryTarget = event.target.closest('.category-tab[data-category]');
  const scopeTarget = event.target.closest('.view-strip > button.view-chip[data-scope], button.saved-button[data-scope]');
  const drinkTarget = event.target.closest('[data-drink-id]');
  const favoriteTarget = event.target.closest('[data-favorite-id]');
  const densityTarget = event.target.closest('.segmented-control [data-density]');

  if (favoriteTarget) {
    event.preventDefault();
    event.stopPropagation();
    const current = currentLibraryControl(favoriteTarget,'favoriteId');
    if (current) toggleFavorite(current.dataset.favoriteId);
    return;
  }

  if (drinkTarget) {
    const current = currentLibraryControl(drinkTarget,'drinkId');
    if (current) openProfile(current.dataset.drinkId,current);
    return;
  }

  if (familyTarget) {
    if(familyTarget.parentElement!==elements.familyTabs||familyTarget.disabled||familyTarget.closest('[hidden],[inert]')||!FAMILY_ORDER.includes(familyTarget.dataset.family))return;
    setFamily(familyTarget.dataset.family);
    return;
  }

  if (categoryTarget) {
    if(categoryTarget.parentElement!==elements.categoryTabs||categoryTarget.disabled||categoryTarget.closest('[hidden],[inert]')||(categoryTarget.dataset.category!=='All'&&!getCategories(state.entries,state.family).some(item=>item.name===categoryTarget.dataset.category)))return;
    // Preserve the completed words in the collection entry beneath this push.
    settlePendingSearch();
    state.category = categoryTarget.dataset.category;
    state.visible = PAGE_STEP;
    syncUrl({ push: true, depth: 0 });
    renderLibrary();
    return;
  }

  if (scopeTarget) {
    if(scopeTarget.disabled||scopeTarget.closest('[hidden],[inert]')||!['all','favorites','recent'].includes(scopeTarget.dataset.scope))return;
    if(scopeTarget.matches('.saved-button')&&scopeTarget.dataset.scope!=='favorites')return;
    setScope(scopeTarget.dataset.scope);
    return;
  }

  if (densityTarget) {
    state.density = densityTarget.dataset.density;
    persistPreferences('density');
    updateStorageStatus();
    renderLibrary();
    return;
  }

  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  if(action==='dish-kids-menu'||action==='dish-brunch-standalone'||action==='dish-allergen-guides'){
    if(state.foodUnavailable||studyRound||!actionTarget.isConnected||!document.querySelector('#dishLookup').open)return;
    const field=document.querySelector('#dishLookupInput');
    document.querySelector('#dishRegularOptionsOnly').checked=false;
    if(action==='dish-brunch-standalone')document.querySelector('#dishServiceSelect').value='Brunch';
    field.value=action==='dish-kids-menu'?'Kids Menu':action==='dish-allergen-guides'?'Allergen guides':'Brunch sides';field.dispatchEvent(new window.Event('input',{bubbles:true}));
    focusOrderingReference(action==='dish-kids-menu'?'kids':action==='dish-allergen-guides'?'allergen':'brunch');
    return;
  }
  if(action==='browse-menu-linked-dish'){
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       !actionTarget.isConnected||actionTarget.closest('details:not([open]),[hidden]')||
       !document.querySelector('#selectedDish .dish-menu-links')?.contains(actionTarget))return;
    const {originDish,dish:id}=actionTarget.dataset;
    if(originDish!==state.dish||!getDishMenuLinks(state.food,originDish).some(row=>row.dish.id===id))return;
    checkpointCollectionPosition();cancelSearch();selectedDishPriceContext=null;selectedGenericDayFoodContext=null;state.dish=id;state.dishLegacy='';state.pendingDish='';state.visible=PAGE_STEP;state.scrollY=0;
    syncUrl({push:true,depth:0});renderAll();focusSearchResults();return;
  }
  if(action==='table-ordering-reference'){
    const table=document.querySelector('#tablePairing'),lookup=document.querySelector('#dishLookup'),field=document.querySelector('#dishLookupInput');
    const query=tablePairing?.query||'',choices=state.food.filter(d=>d.id!==state.dish&&d.status==='listed');
    const {kind,count}=tableOrderingReference(query,searchDishLookup(choices,query).length);
    if(!kind||kind!==actionTarget.dataset.reference||String(count)!==actionTarget.dataset.count||searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||table.hidden||!table.open||actionTarget.hidden||!actionTarget.isConnected||actionTarget!==table.querySelector('[data-action="table-ordering-reference"]')||tablePairing?.primary!==state.dish||lookup.hidden)return;
    document.querySelector('#dishRegularOptionsOnly').checked=false;
    if(kind==='brunch')document.querySelector('#dishServiceSelect').value='Brunch';
    else if(kind==='dessert')document.querySelector('#dishServiceSelect').value='Dessert';
    field.value=tablePairing.query;dishLookupVisible=DISH_LOOKUP_STEP;if(!lookup.open)openingOrderingDetour=true;lookup.open=true;renderDishLookup();updateDishLookupJump();
    focusOrderingReference(kind);checkpointCollectionPosition();return;
  }
  if(action==='open-menu-ordering-reference'){
    const kind=orderingReferenceForGlobalQuery(),lookup=document.querySelector('#dishLookup'),field=document.querySelector('#dishLookupInput');
    const alternative=document.querySelector('#orderingReferenceAlternative');
    const fromResults=elements.catalogDeck.contains(actionTarget),fromAlternative=!alternative.hidden&&alternative.querySelector('button')===actionTarget;
    if(!kind||kind!==actionTarget.dataset.reference||searchTimer||state.selectedId||studyRound||lookup.hidden||!actionTarget.isConnected||(!fromResults&&!fromAlternative))return;
    document.querySelector('#dishRegularOptionsOnly').checked=false;
    if(kind==='brunch')document.querySelector('#dishServiceSelect').value='Brunch';
    else if(kind==='dessert')document.querySelector('#dishServiceSelect').value='Dessert';
    field.value=state.query;dishLookupVisible=DISH_LOOKUP_STEP;if(!lookup.open)openingOrderingDetour=true;lookup.open=true;renderDishLookup();updateDishLookupJump();
    focusOrderingReference(kind);checkpointCollectionPosition();return;
  }
  if(action==='open-program-food-reference'||action==='return-program-food-lookup'){
    const target=programFoodProspect(),reverse=foodProgramBeverageProspect(),button=document.querySelector('#programFoodReferenceOpen'),lookup=document.querySelector('#dishLookup');
    const reuse=Boolean(reverse?.sameProgram);
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.dataset.service!==target.service||
       button.dataset.count!==String(target.count)||button.closest('[hidden],[inert]')||lookup.hidden||
       reuse!==(action==='return-program-food-lookup')||(reuse&&button.dataset.localService!==reverse.service))return;
    const service=document.querySelector('#dishServiceSelect');
    if(!reuse){
      // Explicitly browse the entire food program, not pairings for the current
      // drink query and not the last unrelated local dish-search words.
      const field=document.querySelector('#dishLookupInput');field.value='';service.value=target.service;
      document.querySelector('#dishMatchesOnly').checked=false;document.querySelector('#dishRegularOptionsOnly').checked=false;
      dishLookupExactId='';dishLookupVisible=DISH_LOOKUP_STEP;
      if(!lookup.open)openingOrderingDetour=true;lookup.open=true;renderDishLookup();updateDishLookupJump();
    }
    service.focus({preventScroll:true});service.scrollIntoView?.({block:'nearest',behavior:'instant'});
    checkpointCollectionPosition();return;
  }
  if(action==='return-beverage-program-reference'||action==='open-beverage-program-from-food'){
    const target=foodProgramBeverageProspect(),button=document.querySelector('#programFoodReferenceBack');
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert],details:not([open])')||
       button.dataset.query!==target.query||button.dataset.count!==String(target.count)||
       (action==='return-beverage-program-reference')!==target.sameProgram)return;
    if(!target.sameProgram){
      checkpointCollectionPosition();
      const originRoute=location.pathname+location.search;state.query=target.query;state.visible=PAGE_STEP;
      const targetRoute=routeUrl(location.pathname,state);
      syncUrl({push:true,depth:0,programSearchReturn:{originRoute,targetRoute,kind:'food'}});renderAll();
    }
    const title=document.querySelector('#dailyDrinkReferenceTitle');
    title.focus({preventScroll:true});title.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='open-exact-menu-section'){
    const button=document.querySelector('#menuSectionQueryJump'),target=menuSectionQueryProspect();
    if(actionTarget===button&&button.dataset.day&&button.dataset.day!==target?.day){renderMenuSectionQueryJump();renderVenueDayQuery();renderFoodProgramQueryJump();return;}
    if(actionTarget!==button||button.hidden||button.disabled||!target||button.dataset.section!==target.section||button.dataset.count!==String(target.count)||button.dataset.day!==(target.day||''))return;
    checkpointCollectionPosition();cancelSearch();
    const originRoute=location.pathname+location.search;state.query='';state.menuSection=target.section;state.visible=PAGE_STEP;state.scrollY=0;
    const targetRoute=routeUrl(location.pathname,state);
    syncUrl({push:true,depth:0,sectionQueryReturn:{originRoute,targetRoute,section:target.section,...(target.day?{day:target.day}:{})}});renderAll();focusSearchResults();return;
  }
  if(action==='search-question-group'||action==='search-question-subtopic'||action==='search-question-close'){
    const help=document.querySelector('#searchQuestionHelp');
    if(!programReferenceChooserAllowed()||!help.open||help.hidden||!help.contains(actionTarget)||!actionTarget.isConnected||actionTarget.hidden||actionTarget.disabled||actionTarget.closest('[hidden],[inert]'))return;
    if(action==='search-question-close'){
      if(actionTarget!==help.querySelector('[data-action="search-question-close"]'))return;
      help.open=false;
      const summary=help.querySelector('summary');summary.focus({preventScroll:true});summary.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();return;
    }
    if(action==='search-question-subtopic'){
      const index=Number(actionTarget.dataset.subtopic),sub=DRINK_QUESTION_SUBTOPICS[index],button=help.querySelectorAll('[data-action="search-question-subtopic"]')[index];
      if(!Number.isInteger(index)||String(index)!==actionTarget.dataset.subtopic||!sub||actionTarget!==button||button.textContent!==sub[0])return;
      const heading=help.querySelector('#searchQuestionSubtopic'+index+'Title');heading.focus();heading.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();return;
    }
    const index=Number(actionTarget.dataset.group),group=SEARCH_QUESTION_GROUPS[index];
    const button=help.querySelectorAll('[data-action="search-question-group"]')[index];
    if(!Number.isInteger(index)||String(index)!==actionTarget.dataset.group||!group||actionTarget!==button||button.textContent!==group.label)return;
    const heading=help.querySelector('#searchQuestionGroup'+index+'Title');heading.focus({preventScroll:true});heading.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='search-question-example'){
    const help=document.querySelector('#searchQuestionHelp'),index=Number(actionTarget.dataset.example),words=SEARCH_QUESTION_EXAMPLES[index];
    if(!programReferenceChooserAllowed()||!help.open||help.hidden||!help.contains(actionTarget)||!actionTarget.isConnected||actionTarget.disabled||!Number.isInteger(index)||!words||actionTarget.textContent!==words)return;
    help.open=false;elements.searchInput.value=words;
    document.querySelector('#librarySearch').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));return;
  }
  if(action==='open-style-question'){
    const guide=styleQuestionProspect(),button=document.querySelector('#styleQuestionJump'),details=document.querySelector('#styleGuide');
    if(!guide||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.guide!==guide.id||button.dataset.query!==state.query||details.hidden||details.dataset.questionGuide!==guide.id)return;
    details.open=true;const heading=document.querySelector('#styleGuideQuestionTitle');heading?.focus({preventScroll:true});heading?.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='recover-exact-drink-multi'){
    const button=document.querySelector('#drinkQuestionMultiRecovery'),{multiRecovery}=classifyDrinkQuestion();
    if(!multiRecovery||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.filters!==multiRecovery.keys.join('|')||button.dataset.route!==routeUrl(location.pathname,state))return;
    checkpointCollectionPosition();cancelSearch();const originRoute=location.pathname+location.search;
    Object.assign(state,clearedDrinkScope(state,multiRecovery.keys));state.visible=PAGE_STEP;state.scrollY=0;
    const targetRoute=routeUrl(location.pathname,state);syncUrl({push:true,depth:0,drinkMultiRecoveryReturn:{originRoute,targetRoute,keys:multiRecovery.keys}});
    renderAll();focusRecoveredDrinkQuestion();return;
  }
  if(action==='return-exact-drink-multi'){
    const marker=availableDrinkMultiRecoveryReturn(),button=document.querySelector('#drinkQuestionMultiReturn');
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||profileBackPending||closingProfile)return;
    drinkMultiRecoveryBack=marker;profileBackPending=true;history.back();return;
  }
  if(action==='recover-exact-drink-question'){
    const button=document.querySelector('#drinkQuestionFilterRecovery'),{recovery}=classifyDrinkQuestion();
    if(!recovery||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.filter!==recovery.key||button.dataset.route!==routeUrl(location.pathname,state))return;
    checkpointCollectionPosition();cancelSearch();const originRoute=location.pathname+location.search,keys=[recovery.key];
    Object.assign(state,clearedDrinkScope(state,keys));state.visible=PAGE_STEP;state.scrollY=0;
    const targetRoute=routeUrl(location.pathname,state);
    syncUrl({push:true,depth:0,drinkMultiRecoveryReturn:{originRoute,targetRoute,keys}});renderAll();
    focusRecoveredDrinkQuestion();
    return;
  }
  if(action==='open-word-alternative'){
    const kind=actionTarget.dataset.kind;
    if(!['tasting','ingredient'].includes(kind))return;
    const tasting=kind==='tasting',target=tasting?tastingQuestionProspect():ingredientQuestionProspect();
    const group=document.querySelector('#'+kind+'WordAlternatives'),index=Number(actionTarget.dataset.index);
    const alternative=target?.alternatives?.[index],button=group.querySelectorAll('button')[index];
    if(!target||target.blocked||target.count||!alternative||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.words!==alternative.words||button.dataset.count!==String(alternative.count))return;
    checkpointCollectionPosition();cancelSearch();const originRoute=location.pathname+location.search;
    state.query='"'+alternative.words+'"';if(target.family)state.family=target.family;
    if(tasting){if(target.category)state.category=target.category;state.tastingOnly=true;state.tastingStage=target.stage;}
    else{state.ingredientsOnly=target.corpus==='recorded';state.trainingOnly=target.corpus==='training';state.trainingField=state.trainingOnly?'ingredients':'';}
    state.visible=PAGE_STEP;state.scrollY=0;
    const targetRoute=routeUrl(location.pathname,state),marker={originRoute,targetRoute,words:alternative.words,alternative:true,family:target.family};
    syncUrl({push:true,depth:0,...(tasting?{tastingQuestionReturn:{...marker,category:target.category,stage:target.stage}}:{ingredientQuestionReturn:{...marker,corpus:target.corpus}})});
    renderAll();focusSearchResults();return;
  }
  if(action==='open-tasting-question'){
    const target=tastingQuestionProspect(),button=document.querySelector('#tastingQuestionJump');
    if(!target||target.blocked||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.words!==target.words||button.dataset.family!==target.family||button.dataset.tastingCategory!==target.category||button.dataset.stage!==target.stage||button.dataset.count!==String(target.count))return;
    checkpointCollectionPosition();cancelSearch();const originRoute=location.pathname+location.search;state.query='"'+target.words+'"';if(target.family)state.family=target.family;if(target.category)state.category=target.category;state.tastingOnly=true;state.tastingStage=target.stage;state.visible=PAGE_STEP;state.scrollY=0;
    const targetRoute=routeUrl(location.pathname,state);syncUrl({push:true,depth:0,tastingQuestionReturn:{originRoute,targetRoute,words:target.words,family:target.family,category:target.category,stage:target.stage}});renderAll();focusSearchResults();return;
  }
  if(action==='return-tasting-question'){
    const marker=availableTastingQuestionReturn(),button=document.querySelector('#tastingQuestionReturn');
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||profileBackPending||closingProfile)return;
    tastingQuestionBack=marker;profileBackPending=true;history.back();return;
  }
  if(action==='open-ingredient-question'){
    const target=ingredientQuestionProspect(),button=document.querySelector('#ingredientQuestionJump');
    if(!target||target.blocked||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.words!==target.words||button.dataset.family!==target.family||button.dataset.corpus!==target.corpus||button.dataset.count!==String(target.count))return;
    checkpointCollectionPosition();cancelSearch();const originRoute=location.pathname+location.search;state.query='"'+target.words+'"';if(target.family)state.family=target.family;state.ingredientsOnly=target.corpus==='recorded';state.trainingOnly=target.corpus==='training';state.trainingField=state.trainingOnly?'ingredients':'';state.visible=PAGE_STEP;state.scrollY=0;
    const targetRoute=routeUrl(location.pathname,state);syncUrl({push:true,depth:0,ingredientQuestionReturn:{originRoute,targetRoute,words:target.words,family:target.family,corpus:target.corpus}});renderAll();focusSearchResults();return;
  }
  if(action==='return-ingredient-question'){
    const marker=availableIngredientQuestionReturn(),button=document.querySelector('#ingredientQuestionReturn');
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||profileBackPending||closingProfile)return;
    ingredientQuestionBack=marker;profileBackPending=true;history.back();return;
  }
  if(action==='choose-comparison-first-name'){
    const group=document.querySelector('#comparisonFirstNameChoices'),options=twoPartialComparisonOptions(state.query),entry=options?.entries.find(item=>item.id===actionTarget.dataset.drink);
    if(!entry||group.hidden||actionTarget.disabled||!actionTarget.isConnected||!group.contains(actionTarget)||actionTarget.closest('[hidden],[inert]')||actionTarget.textContent.trim()!==entry.name||actionTarget.dataset.route!==routeUrl(location.pathname,state))return;
    checkpointCollectionPosition();
    const origin=location.pathname+location.search,snapshot=history.state?.voodoo;
    if(snapshot&&!snapshot.selectedId)try{history.replaceState({...history.state,voodoo:{...snapshot,comparisonFirstNameFocus:{route:origin,id:entry.id}}},'');}catch{}
    cancelSearch();state.query=options.question(entry.name);state.visible=PAGE_STEP;state.scrollY=0;
    syncUrl({push:true,depth:0,nameChoiceReturn:{originRoute:origin,targetRoute:routeUrl(location.pathname,state),kind:'comparison-first',id:entry.id}});renderAll();focusSubmittedSearch();return;
  }
  if(action==='choose-availability-name'){
    const group=document.querySelector('#availabilityNameChoices'),entries=availabilityNameChoices();
    const entry=entries.find(item=>item.id===actionTarget.dataset.drink);
    if(!entry||group.hidden||actionTarget.disabled||!actionTarget.isConnected||!group.contains(actionTarget)||actionTarget.closest('[hidden],[inert]')||actionTarget.textContent.trim()!==entry.name||actionTarget.dataset.route!==routeUrl(location.pathname,state))return;
    const intent=namedDrinkChoiceIntent(state.query);if(!intent)return;
    const next=intent.question(entry.name);
    checkpointCollectionPosition();
    const origin=location.pathname+location.search,snapshot=history.state?.voodoo;
    if(snapshot&&!snapshot.selectedId)try{history.replaceState({...history.state,voodoo:{...snapshot,availabilityChoiceFocus:{route:origin,drink:entry.id}}},'');}catch{}
    cancelSearch();state.query=next;state.visible=PAGE_STEP;state.scrollY=0;
    syncUrl({push:true,depth:0,nameChoiceReturn:{originRoute:origin,targetRoute:routeUrl(location.pathname,state),kind:'catalog',id:entry.id}});renderAll();focusSubmittedSearch();return;
  }
  if(action==='choose-menu-price-name'){
    const group=document.querySelector('#menuPriceNameChoices'),entry=menuPriceNameChoices().find(item=>item.id===actionTarget.dataset.choiceId&&item.kind===actionTarget.dataset.kind);
    if(!entry||group.hidden||actionTarget.disabled||!actionTarget.isConnected||!group.contains(actionTarget)||actionTarget.closest('[hidden],[inert]')||actionTarget.textContent.trim()!==menuPriceChoiceLabel(entry)||actionTarget.dataset.route!==routeUrl(location.pathname,state))return;
    const intent=menuItemNameIntent(state.query);if(!intent)return;
    checkpointCollectionPosition();
    const origin=location.pathname+location.search,snapshot=history.state?.voodoo;
    if(snapshot&&!snapshot.selectedId)try{history.replaceState({...history.state,voodoo:{...snapshot,menuPriceChoiceFocus:{route:origin,id:entry.id,kind:entry.kind}}},'');}catch{}
    cancelSearch();state.query=intent.question(entry.name,entry.kind);state.visible=PAGE_STEP;state.scrollY=0;
    syncUrl({push:true,depth:0,nameChoiceReturn:{originRoute:origin,targetRoute:routeUrl(location.pathname,state),kind:entry.kind,id:entry.id}});renderAll();focusSubmittedSearch();return;
  }
  if(action==='return-name-choice'){
    const marker=availableNameChoiceReturn(),button=document.querySelector('#nameChoiceReturn');
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||profileBackPending||closingProfile)return;
    profileBackPending=true;history.back();return;
  }
  if(action==='open-drink-question'){
    const target=drinkQuestionProspect(),button=document.querySelector('#drinkQuestionJump');
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.drink!==target.entry.id||button.dataset.mode!==target.mode||button.dataset.unit!==(target.unit||'')||button.dataset.second!==(target.second?.id||'')||button.dataset.dish!==(target.dish?.id||'')||button.dataset.componentWords!==(target.componentWords||''))return;
    openProfile(target.entry.id,button,{drinkQuestion:target.mode,drinkQuestionUnit:target.unit||'',drinkCompareId:target.second?.id||'',drinkPairingDishId:target.dish?.id||''});return;
  }
  if(action==='open-pairing-question'){
    const target=pairingQuestionProspect(),button=document.querySelector('#pairingQuestionJump');
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.dish!==target.dish.id||button.dataset.second!==(target.second?.id||'')||button.dataset.family!==(target.family||'')||button.dataset.pairingCategory!==(target.category||'')||button.dataset.budget!==(target.budget||'')||button.dataset.count!==String(target.count)||target.blocked)return;
    checkpointCollectionPosition();cancelSearch();const originRoute=location.pathname+location.search;
    selectedDishPriceContext=null;selectedGenericDayFoodContext=null;state.query=target.budget||'';if(target.family)state.family=target.family;if(target.category)state.category=target.category;state.dish=target.dish.id;state.dishLegacy='';state.pendingDish='';state.visible=PAGE_STEP;state.scrollY=0;
    if(target.second)tablePairing={primary:target.dish.id,second:target.second.id,open:true,visible:TABLE_PAIRING_STEP,query:''};
    const targetRoute=routeUrl(location.pathname,state);syncUrl({push:true,depth:0,pairingQuestionReturn:{originRoute,targetRoute,dish:target.dish.id,...(target.budget?{budget:target.budget}:{}),...(target.second?{second:target.second.id}:{}),...(target.family?{family:target.family}:{}),...(target.category?{category:target.category}:{})}});renderAll();
    if(target.second&&!document.querySelector('#tablePairing').hidden){
      const separate=document.querySelector('#tablePairingSeparateNonalcoholic');
      const fallback=!target.count&&!separate.hidden?separate.querySelector('summary'):null;
      const result=fallback||document.querySelector(target.count?'#tablePairingResultsTitle':'#tablePairingSelect');result.focus({preventScroll:true});result.scrollIntoView?.({block:fallback?'center':'start',behavior:'instant'});checkpointCollectionPosition();
    }else focusSearchResults();return;
  }
  if(action==='return-pairing-question'){
    const marker=availablePairingQuestionReturn(),button=document.querySelector('#pairingQuestionReturn');
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||profileBackPending||closingProfile)return;
    pairingQuestionBack=marker;profileBackPending=true;history.back();return;
  }
  if(action==='open-related-beverage-program'){
    const target=relatedBeverageProspect(),button=document.querySelector('#relatedBeverageProgram');
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.query!==target.query||button.dataset.count!==String(target.count))return;
    checkpointCollectionPosition();const originRoute=location.pathname+location.search;state.query=target.query;state.visible=PAGE_STEP;
    const targetRoute=routeUrl(location.pathname,state);syncUrl({push:true,depth:0,programSearchReturn:{originRoute,targetRoute,kind:'related-beverage'}});
    renderAll();const title=document.querySelector('#dailyDrinkReferenceTitle');title.focus({preventScroll:true});title.scrollIntoView?.({block:'start',behavior:'instant'});return;
  }
  if(action==='open-venue-day-query'){
    const target=venueDayQueryProspect(),button=document.querySelector('#venueDayQueryJump');
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]'))return;
    if(button.dataset.day!==target.day||button.dataset.query!==target.query||button.dataset.count!==String(target.count)){renderVenueDayQuery();renderFoodProgramQueryJump();renderMenuSectionQueryJump();return;}
    checkpointCollectionPosition();const originRoute=location.pathname+location.search;state.query=target.query;state.visible=PAGE_STEP;
    const targetRoute=routeUrl(location.pathname,state);syncUrl({push:true,depth:0,programSearchReturn:{originRoute,targetRoute,kind:'day-query'}});
    renderAll();const title=document.querySelector('#dailyDrinkReferenceTitle');title.focus({preventScroll:true});title.scrollIntoView?.({block:'start',behavior:'instant'});return;
  }
  if(action==='clear-food-program-partial'){
    const target=partialFoodProgramPairingRecovery(),button=document.querySelector('#foodProgramPairingRecovery');
    if(actionTarget===button&&button.dataset.day&&button.dataset.day!==target?.day){renderAll();focusSearchResults();return;}
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.count!==String(target.count)||button.dataset.current!==String(target.current)||button.dataset.dish!==target.dish.id||button.dataset.day!==(target.day||''))return;
    state.query='';state.visible=PAGE_STEP;syncUrl();renderAll();focusSearchResults();return;
  }
  if(action==='retry-food-program-query'){
    const notice=document.querySelector('#foodProgramQueryStatus'),button=document.querySelector('#foodProgramQueryRetry');
    if(actionTarget!==button||notice.hidden||button.hidden||button.disabled||button.closest('[hidden],[inert]')||!foodProgramQueryUnavailable()||state.foodLoading)return;
    const route=location.pathname+location.search;
    elements.resultCount.focus({preventScroll:true});void retryFood({queryRetryRoute:route});return;
  }
  if(action==='return-food-program-query'){
    const target=foodProgramQueryProspect(),button=document.querySelector('#foodProgramQueryReturn'),jump=document.querySelector('#foodProgramQueryJump');
    if(target?.kind==='day-food'&&actionTarget===button&&button.dataset.kind==='day-food'&&button.dataset.day!==target.day){renderFoodProgramQueryJump();renderVenueDayQuery();renderMenuSectionQueryJump();return;}
    if(!target?.reuse||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert],details:not([open])')||button.dataset.service!==target.service||button.dataset.kind!==target.kind||button.dataset.words!==target.words||button.dataset.day!==(target.day||'')||jump.hidden||jump.disabled||jump.dataset.service!==target.service||jump.dataset.kind!==target.kind||jump.dataset.words!==target.words||jump.dataset.day!==(target.day||''))return;
    jump.focus({preventScroll:true});jump.scrollIntoView?.({block:'nearest',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='return-selected-dish-program-note'){
    const target=selectedDishNoteReturnProspect(),button=document.querySelector('#foodProgramNoteReturn');
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert],details:not([open])')||button.dataset.noteIndex!==String(target.index)||button.dataset.service!==target.service)return;
    const detail=target.control.closest('.dish-service-evidence');detail.open=true;
    target.control.focus({preventScroll:true});target.control.scrollIntoView?.({block:'nearest',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='dish-note-food-program'){
    const dish=state.food.find(row=>row.id===state.dish),index=Number(actionTarget.dataset.noteIndex),note=dish?.serviceEvidence?.[index];
    const target=selectedDishProgramTarget(dish,note),detail=document.querySelector('#selectedDish');
    if(!programReferenceChooserAllowed()||state.foodUnavailable||!target||!Number.isInteger(index)||!detail.contains(actionTarget)||actionTarget.hidden||actionTarget.disabled||actionTarget.closest('[hidden],[inert],details:not([open])')||
      actionTarget.dataset.dish!==dish.id||actionTarget.dataset.service!==target.service||actionTarget.dataset.count!==String(target.count)||actionTarget.dataset.noteLabel!==note.label)return;
    const lookup=document.querySelector('#dishLookup');if(lookup.hidden)return;
    selectedDishNoteOrigin={route:location.pathname+location.search,dish:dish.id,index,label:note.label,service:target.service,count:target.count};
    openExactLocalFoodProgram(target.service,compatibleLocalFoodProgram(target.service));renderSelectedDishNoteReturn();return;
  }
  if(action==='open-exact-food-program'){
    const target=foodProgramQueryProspect(),button=document.querySelector('#foodProgramQueryJump'),lookup=document.querySelector('#dishLookup');
    if(target?.kind==='day-food'&&actionTarget===button&&button.dataset.kind==='day-food'&&button.dataset.day!==target.day){renderFoodProgramQueryJump();renderVenueDayQuery();renderMenuSectionQueryJump();return;}
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.service!==target.service||button.dataset.kind!==target.kind||button.dataset.words!==target.words||button.dataset.day!==(target.day||'')||button.dataset.count!==String(target.count)||button.dataset.standalone!==String(target.standalone)||button.dataset.reuse!==String(target.reuse)||button.dataset.exactId!==(target.exactId||'')||lookup.hidden)return;
    selectedDishNoteOrigin=null;openExactLocalFoodProgram(target.service,target.reuse,target.words,target.exactId||'');renderSelectedDishNoteReturn();
    if(target.kind==='dish-price'){const panel=document.querySelector('#dishNamedPriceReference');if(!panel.hidden){panel.focus({preventScroll:true});panel.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();}}
    if(target.kind==='dish-detail'&&target.componentWords){
      // Focus but do not select the exact recorded dish; the drink filter
      // and existing menu-source program remain unchanged.
      if(target.reuse)renderDishLookup();
      const row=[...lookup.querySelectorAll('.dish-lookup-choice[data-dish]')].find(node=>node.dataset.dish===target.exactId);
      if(row&&!row.closest('[hidden],[inert]')&&!row.disabled){row.focus({preventScroll:true});row.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();}
    }
    return;
  }
  if(action==='open-section-program-reference'){
    const target=sectionProgramReferenceProspect(),button=document.querySelector('#sectionProgramReferenceOpen');
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||button.dataset.query!==target.query||button.dataset.count!==String(target.count))return;
    checkpointCollectionPosition();const originRoute=location.pathname+location.search;
    state.query=target.query;state.visible=PAGE_STEP;const targetRoute=routeUrl(location.pathname,state);
    syncUrl({push:true,depth:0,programSearchReturn:{originRoute,targetRoute,kind:'section'}});
    renderAll();const title=document.querySelector('#dailyDrinkReferenceTitle');title.focus({preventScroll:true});title.scrollIntoView?.({block:'start',behavior:'instant'});return;
  }
  if(action==='return-menu-section-query'){
    const marker=availableSectionQueryReturn(),button=document.querySelector('#menuSectionQueryReturn');
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||profileBackPending||closingProfile)return;
    sectionQueryBack=marker;profileBackPending=true;history.back();return;
  }
  if(action==='dish-lookup-jump'){
    const lookup=document.querySelector('#dishLookup'),field=document.querySelector('#dishLookupInput');
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       lookup.hidden||actionTarget.hidden||actionTarget.disabled||!actionTarget.isConnected||
       actionTarget!==document.querySelector('#dishLookupJump'))return;
    lookup.open=true;renderDishLookup();updateDishLookupJump();
    field.focus({preventScroll:true});field.scrollIntoView?.({block:'center',behavior:'instant'});
    checkpointCollectionPosition();return;
  }
  if(action==='dish-results-jump'){
    const current=document.querySelector('#selectedDish [data-action="dish-results-jump"]');
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       !current||actionTarget!==current||current.hidden||current.disabled||!current.isConnected||
       current.closest('[hidden],[inert]')||current.dataset.dish!==state.dish)return;
    focusSearchResults();checkpointCollectionPosition();return;
  }
  if(action==='pairing-reason-jump'||action==='pairing-reason-back'){
    navigatePairingReasons(actionTarget,action==='pairing-reason-jump');return;
  }
  if(action==='table-pairing-results-jump'||action==='table-pairing-results-back'){
    const forward=action==='table-pairing-results-jump';
    const current=document.querySelector(forward?'#tablePairingResultsJump':'#tablePairingResultsBack');
    const deck=document.querySelector('#tablePairingResults');
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       !tablePairing?.second||tablePairing.primary!==state.dish||actionTarget!==current||
       current.hidden||current.disabled||!current.isConnected||current.closest('details:not([open]),[hidden],[inert]')||deck.hidden)return;
    const {primary,second}=tablePairing;
    if(current.dataset.primary!==primary||current.dataset.secondary!==second||
       !Array.from(deck.querySelectorAll('.table-pairing-open')).some(card=>card.dataset.tablePrimary===primary&&card.dataset.tableSecondary===second))return;
    const target=document.querySelector(forward?'#tablePairingResultsTitle':'#tablePairingSelect');
    if(!target||target.disabled||target.closest('[hidden],[inert]'))return;
    target.focus({preventScroll:true});target.scrollIntoView?.({block:forward?'start':'center',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='table-drink-open'){
    const field=document.querySelector('#tableDrinkSelect'),button=document.querySelector('#tableDrinkOpen');
    if(actionTarget!==button||button.disabled||!validTableDrinkPicker(field,field.value)||tablePairing.drink!==field.value)return;
    button.focus({preventScroll:true});openProfile(field.value,button,{selectionJump:true});return;
  }
  if(action==='table-pairing-jump'){
    const table=document.querySelector('#tablePairing'),field=document.querySelector('#tablePairingSearch');
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       table.hidden||tablePairing?.primary!==state.dish||actionTarget.hidden||actionTarget.disabled||
       !actionTarget.isConnected||actionTarget!==document.querySelector('#tablePairingJump'))return;
    tablePairing.open=true;renderTablePairing(getFiltered());syncUrl();
    field.focus({preventScroll:true});field.scrollIntoView?.({block:'center',behavior:'instant'});return;
  }
  if(action==='table-separate-first-price'||action==='table-separate-price-return'){
    const returning=action==='table-separate-price-return',detail=document.querySelector('#tablePairingSeparateNonalcoholic'),button=document.querySelector(returning?'#tableSeparateFirstPriceReturn':'#tableSeparateFirstPriceJump'),scope=regularPriceScanKey();
    if(searchTimer||searchComposing||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||!tablePairing?.open||
       detail.hidden||!detail.open||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]'))return;
    let prospect=separateTableProspect(tablePairing.primary,tablePairing.second),choice=firstSeparatePricedChoice(prospect,scope);
    if(!choice||button.dataset.scopeKey!==prospect.previewKey||button.dataset.priceDrink!==choice.entry.id||button.dataset.priceDish!==choice.dish.id)return;
    if(!choice.visible){
      if(returning)return;
      // Explicitly reveal only enough of the exact filtered group to reach
      // the first compatible rate. Never expose another group's choices.
      const expected=choice,counts=prospect.shown.map(rows=>Math.max(SEPARATE_TABLE_PREVIEW,rows.length));
      counts[choice.index]=Math.max(counts[choice.index],choice.position+1);
      tablePairing.separatePreview={key:prospect.previewKey,counts};
      renderSeparateTableOptions(...prospect.dishes,false);syncUrl();
      prospect=separateTableProspect(tablePairing.primary,tablePairing.second);choice=firstSeparatePricedChoice(prospect,scope);
      if(!choice?.visible||choice.entry.id!==expected.entry.id||choice.dish.id!==expected.dish.id)return;
    }
    const target=[...detail.querySelectorAll('.table-separate-open')].find(node=>node.dataset.drinkId===choice.entry.id&&node.dataset.separateDish===choice.dish.id);
    const rate=document.getElementById(choice.rateId);
    if(!target||!rate||!rate.querySelector('.table-separate-scan-price')||target.nextElementSibling!==rate)return;
    const destination=returning?document.querySelector('#tableSeparateFirstPriceJump'):target;
    if(!destination||destination.closest('[hidden],[inert]')||destination.disabled)return;
    if(returning&&(button.closest('li')!==target.closest('li')||destination.dataset.scopeKey!==prospect.previewKey||destination.dataset.priceDrink!==choice.entry.id||destination.dataset.priceDish!==choice.dish.id))return;
    destination.focus({preventScroll:true});destination.scrollIntoView?.({block:'center',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='table-separate-second-jump'||action==='table-separate-first-return'){
    const detail=document.querySelector('#tablePairingSeparateNonalcoholic'),forward=action==='table-separate-second-jump';
    const button=detail.querySelector(forward?'#tableSeparateSecondJump':'#tableSeparateFirstReturn');
    if(searchTimer||searchComposing||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||!tablePairing?.open||
      detail.hidden||!detail.open||actionTarget!==button||!button?.isConnected||button.disabled||button.closest('details:not([open]),[hidden],[inert]'))return;
    const prospect=separateTableProspect(tablePairing.primary,tablePairing.second);
    if(!prospect||prospect.selection.legacy||prospect.shown[0].length<SEPARATE_TABLE_JUMP_THRESHOLD||button.dataset.scopeKey!==prospect.previewKey)return;
    const target=detail.querySelector(forward?'#tableSeparateDish1':'#tableSeparateDish0');
    if(!target||target.closest('[hidden],[inert]'))return;
    target.focus({preventScroll:true});target.scrollIntoView?.({block:'center',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='table-separate-more'){
    const detail=document.querySelector('#tablePairingSeparateNonalcoholic');
    if(searchTimer||searchComposing||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||!tablePairing?.open||
      detail.hidden||!detail.open||!actionTarget.isConnected||!detail.contains(actionTarget)||actionTarget.disabled||actionTarget.closest('[hidden],[inert]'))return;
    const prospect=separateTableProspect(tablePairing.primary,tablePairing.second);
    if(!prospect||prospect.selection.legacy||actionTarget.dataset.scopeKey!==prospect.previewKey)return;
    const index=prospect.dishes.findIndex(dish=>dish.id===actionTarget.dataset.dish);
    if(index<0)return;
    const count=prospect.shown[index].length,total=prospect.filtered[index].length;
    if(count>=total||actionTarget.dataset.shown!==String(count)||actionTarget.dataset.total!==String(total))return;
    const nextId=prospect.filtered[index][count].entry.id;
    const counts=prospect.shown.map(rows=>Math.max(SEPARATE_TABLE_PREVIEW,rows.length));
    counts[index]=Math.min(total,count+SEPARATE_TABLE_PREVIEW);
    tablePairing.separatePreview={key:prospect.previewKey,counts};
    renderSeparateTableOptions(...prospect.dishes,false);syncUrl();
    const next=[...detail.querySelectorAll('.table-separate-open')].find(node=>node.dataset.separateDish===prospect.dishes[index].id&&node.dataset.drinkId===nextId);
    if(next){next.focus({preventScroll:true});next.scrollIntoView?.({block:'center',behavior:'instant'});checkpointCollectionPosition();}
    return;
  }
  if(action==='table-separate-search-clear'){
    const field=document.querySelector('#tableSeparateSearch'),button=document.querySelector('#tableSeparateSearchControls button');
    if(actionTarget!==button||button.hidden||button.disabled||!actionTarget.isConnected)return;
    if(updateSeparateTableNameSearch('')){field.focus({preventScroll:true});field.scrollIntoView?.({block:'center',behavior:'instant'});checkpointCollectionPosition();}
    return;
  }
  if(action==='table-pairing-search-clear'){
    const table=document.querySelector('#tablePairing'),field=document.querySelector('#tablePairingSearch');
    if(searchTimer||state.selectedId||studyRound||table.hidden||!table.open||field.disabled||
       tablePairing?.primary!==state.dish||actionTarget.hidden||!actionTarget.isConnected||
       actionTarget!==table.querySelector('[data-action="table-pairing-search-clear"]'))return;
    tablePairing.query='';renderTablePairing(getFiltered());syncUrl();field.focus({preventScroll:true});return;
  }
  if(action==='table-pairing-swap'){
    const table=document.querySelector('#tablePairing');
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       !tablePairing?.second||tablePairing.primary!==state.dish||table.hidden||!table.open||
       actionTarget.hidden||!actionTarget.isConnected||actionTarget!==table.querySelector('[data-action="table-pairing-swap"]'))return;
    const {primary,second,visible}=tablePairing;
    if(actionTarget.dataset.primary!==primary||actionTarget.dataset.secondary!==second||
       primary===second||![primary,second].every(id=>facets.dishCounts.get(id)&&state.food.some(d=>d.id===id&&d.status==='listed')))return;
    checkpointCollectionPosition();cancelSearch();
    Object.assign(state,{dish:second,dishLegacy:'',pendingDish:'',visible:PAGE_STEP,scrollY:0});
    tablePairing={primary:second,second:primary,open:true,visible,query:''};
    syncUrl({push:true,depth:0});renderAll();
    table.querySelector('[data-action="table-pairing-swap"]').focus({preventScroll:true});
    return;
  }
  if(action==='table-pairing-clear'){
    if(state.selectedId||studyRound||!tablePairing?.second||actionTarget.hidden||actionTarget.closest('details:not([open]),[hidden]'))return;
    tablePairing.second='';tablePairing.visible=TABLE_PAIRING_STEP;delete tablePairing.regularOptionsOpen;delete tablePairing.regularPricesOpen;delete tablePairing.separatePreview;delete tablePairing.separateSearch;delete tablePairing.separateReasons;
    if(searchTimer)renderLibrary();else renderTablePairing(getFiltered());
    syncUrl();document.querySelector('#tablePairingSelect').focus({preventScroll:true});return;
  }
  if(action==='table-pairing-menu-nonalcoholic'){
    const group=document.querySelector('#tablePairingNonalcoholic');
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       !tablePairing?.second||tablePairing.primary!==state.dish||group.hidden||
       !actionTarget.isConnected||actionTarget.closest('details:not([open]),[hidden]')||
       actionTarget!==group.querySelector('button'))return;
    const {primary,second}=tablePairing;
    if(actionTarget.dataset.primary!==primary||actionTarget.dataset.secondary!==second||
       !state.food.some(d=>d.id===primary&&d.status==='listed')||!state.food.some(d=>d.id===second&&d.status==='listed'))return;
    const matches=sharedMenuNonalcoholic(primary,second);
    const current=getFiltered().filter(e=>hasExactTablePairing(e,primary,second));
    if(!matches.length||actionTarget.dataset.count!==String(matches.length)||exactSharedSelection(current,matches))return;
    checkpointCollectionPosition();
    Object.assign(state,FILTER_DEFAULTS,{dish:primary,dishLegacy:state.dishLegacy,scope:'all',savedGroup:'',pendingDish:'',menu:'listed',strengthScope:'menu-nonalcoholic',visible:PAGE_STEP});
    tablePairing.visible=TABLE_PAIRING_STEP;
    syncUrl({push:true});renderAll();
    const target=document.querySelector('#tablePairingResults .table-pairing-open')||document.querySelector('#tablePairingSelect');
    target.focus({preventScroll:true});target.scrollIntoView?.({block:'nearest',behavior:'instant'});return;
  }
  if(action==='table-pairing-clear-price'){
    const button=document.querySelector('[data-action="table-pairing-clear-price"]'),target=tablePriceRecoveryProspect();
    if(!target||actionTarget!==button||button.hidden||button.disabled||button.closest('details:not([open]),[hidden],[inert]')||button.dataset.route!==target.route||button.dataset.primary!==target.primary||button.dataset.secondary!==target.second||button.dataset.count!==String(target.count))return;
    checkpointCollectionPosition();cancelSearch();const budget=state.query;state.query='';state.visible=PAGE_STEP;tablePairing.visible=TABLE_PAIRING_STEP;
    const targetRoute=routeUrl(location.pathname,state);
    syncUrl({push:true,depth:0,tablePriceRecoveryReturn:{originRoute:target.route,targetRoute,primary:target.primary,second:target.second,budget,tableQuery:tablePairing.query||''}});renderAll();
    const heading=document.querySelector('#tablePairingResultsTitle');heading.focus({preventScroll:true});heading.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();return;
  }
  if(action==='table-pairing-restore-price'){
    const button=document.querySelector('[data-action="table-pairing-restore-price"]'),marker=availableTablePriceRecoveryReturn();
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('details:not([open]),[hidden],[inert]')||profileBackPending||closingProfile)return;
    tablePriceRecoveryBack=marker;profileBackPending=true;history.back();return;
  }
  if(action==='table-pairing-browse-all'){
    if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
       !tablePairing?.second||tablePairing.primary!==state.dish||actionTarget.hidden||
       actionTarget.closest('details:not([open]),[hidden]')||
       actionTarget!==document.querySelector('[data-action="table-pairing-browse-all"]'))return;
    const {primary,second}=tablePairing;
    if(actionTarget.dataset.primary!==primary||actionTarget.dataset.secondary!==second||
       !state.food.some(d=>d.id===primary&&d.status==='listed')||!state.food.some(d=>d.id===second&&d.status==='listed')||
       getFiltered().some(e=>hasExactTablePairing(e,primary,second)))return;
    const count=state.entries.filter(e=>hasExactTablePairing(e,primary,second)).length;
    if(!count||actionTarget.dataset.count!==String(count))return;
    cancelSearch();
    Object.assign(state,FILTER_DEFAULTS,{dish:primary,dishLegacy:state.dishLegacy,scope:'all',savedGroup:'',pendingDish:'',visible:PAGE_STEP});
    tablePairing.visible=TABLE_PAIRING_STEP;
    syncUrl();renderAll();
    (document.querySelector('#tablePairingResults .table-pairing-open')||document.querySelector('#tablePairingSelect')).focus({preventScroll:true});
    return;
  }
  if(action==='table-pairing-more'){
    if(searchTimer||state.selectedId||studyRound||!tablePairing?.second||actionTarget.hidden||actionTarget.closest('details:not([open]),[hidden]'))return;
    const previous=tablePairing.visible;tablePairing.visible+=TABLE_PAIRING_STEP;
    renderTablePairing(getFiltered());syncUrl();
    if(actionTarget.hidden)document.querySelectorAll('#tablePairingResults .table-pairing-open')[previous]?.focus({preventScroll:true});
    return;
  }
  if (action === 'reset') {
    event.preventDefault();
    resetState();
  } else if (action === 'random') {
    openRandomProfile();
  } else if (action === 'toggle-filters') {
    setFilterDrawer(!elements.filterDrawer.classList.contains('is-open'));
  } else if (action === 'remove-filter') {
    const key = actionTarget.dataset.filter;
    if (key === 'savedGroup') {
      state.savedGroup = ''; state.visible = PAGE_STEP; cancelSearch(); syncUrl({clearLabelCandidateReturn:true}); renderAll();
      elements.resultCount.focus({ preventScroll: true });
    } else if (Object.hasOwn(FILTER_DEFAULTS, key)) {
      if (key === 'dish') {state.pendingDish='';state.dishLegacy='';}
      state[key] = FILTER_DEFAULTS[key];
      if (key === 'family') state.category = 'All';
      if (key === 'trainingOnly') state.trainingField = '';
      if (key === 'tastingOnly') state.tastingStage = '';
      state.visible = PAGE_STEP; cancelSearch(); syncUrl(); renderAll();
      elements.resultCount.focus({ preventScroll: true });
    }
  } else if (action === 'clear-dish-only') {
    if (searchTimer) renderLibrary();
    if (actionTarget!==elements.catalogDeck.querySelector('[data-action="clear-dish-only"]')||actionTarget.hidden||!state.dish||state.pendingDish) return;
    state.dish='';state.dishLegacy='';state.visible=PAGE_STEP;
    syncUrl();renderAll();focusSearchResults();
  } else if (action === 'toggle-table-price-scan') {
    const toggle=document.querySelector('#tableRegularPriceToggle'),scope=regularPriceScanKey();
    if(actionTarget!==toggle||toggle.hidden||toggle.disabled||searchTimer||studyRound||state.selectedId||
       state.foodUnavailable||state.pendingDish||!scope||toggle.dataset.scanScope!==scope||
       toggle.closest('[hidden],[inert],details:not([open])')||tablePairing?.primary!==state.dish||!tablePairing.second||!tablePairing.open||
       toggle.dataset.pair!==tablePairing.primary+'|'+tablePairing.second)return;
    const current=getFiltered().filter(entry=>hasExactTablePairing(entry,tablePairing.primary,tablePairing.second)).map(entry=>({entry}));
    const scan=tableRegularPriceProspect(current,scope);
    if(!scan.count||toggle.dataset.scanKind!==scan.kind||toggle.dataset.scanPreview!==scan.previewKey)return;
    regularPriceScanScope=regularPriceScanScope===scope?'':scope;
    const revealSeparate=scan.kind==='separate'&&regularPriceScanScope===scope;
    renderLibrary();
    // The local Show prices action explicitly asks to see these rows.
    // Hiding prices and the catalog-wide toggle leave disclosure alone.
    if(revealSeparate){
      const detail=document.querySelector('#tablePairingSeparateNonalcoholic');
      if(!detail.hidden&&toggle.dataset.scanKind==='separate'&&toggle.dataset.scanPreview===scan.previewKey)detail.open=true;
    }
  } else if (action === 'toggle-regular-price-scan') {
    if(searchTimer)renderLibrary();
    const toggle=document.querySelector('#regularPriceScanToggle');
    const scope=regularPriceScanKey();
    if(actionTarget!==toggle||toggle.hidden||studyRound||!scope||toggle.dataset.scanScope!==scope)return;
    regularPriceScanScope=regularPriceScanScope===scope?'':scope;
    renderLibrary();
  } else if (action === 'open-beverage-program-reference'||action==='open-day-beverage-program') {
    const chooser=document.querySelector('#programReferenceChooser'),field=document.querySelector('#programReferenceSelect');
    if(!programReferenceChooserAllowed()||!chooser.open||chooser.hidden||actionTarget.disabled||actionTarget.closest('[hidden],[inert]'))return;
    const dayAction=action==='open-day-beverage-program';
    let query=field.value;
    if(dayAction){
      const current=getVenueBeverageDayShortcut(new window.Date()),button=document.querySelector('#programReferenceDay');
      if(actionTarget!==button||!current||button.dataset.day!==current.day||button.dataset.query!==current.query||button.dataset.count!==String(current.count)){
        renderProgramReferenceChooser();return;
      }
      query=current.query;
    }else if(actionTarget!==document.querySelector('#programReferenceOpen'))return;
    if(!Object.hasOwn(PROGRAM_REFERENCE_CHOICES,query)||!getDailyDrinkSpecialRows(query).length)return;
    checkpointCollectionPosition();
    // Equivalent aliases already show the exact same source rows. Focus the
    // existing chart without rewriting the search or making a redundant Back.
    if(drinkProgramStudyScope(query)!==drinkProgramStudyScope(state.query)){
      const originRoute=location.pathname+location.search;state.query=query;state.visible=PAGE_STEP;
      const targetRoute=routeUrl(location.pathname,state);
      syncUrl({push:true,depth:0,programSearchReturn:{originRoute,targetRoute,kind:'chooser'}});
    }
    setFilterDrawer(false);field.value='';chooser.open=false;renderAll();
    const title=document.querySelector('#dailyDrinkReferenceTitle');
    title.focus({preventScroll:true});title.scrollIntoView?.({block:'start',behavior:'instant'});
  } else if (action === 'return-program-search') {
    const marker=availableProgramSearchReturn(),button=document.querySelector('#programSearchReturn');
    if(!marker||actionTarget!==button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||profileBackPending||closingProfile)return;
    programSearchBack=marker;profileBackPending=true;history.back();
  } else if (action === 'clear-service-query-only') {
    if(searchTimer||studyRound||state.selectedId||state.pendingDish||actionTarget!==elements.catalogDeck.querySelector('[data-action="clear-service-query-only"]')||actionTarget.hidden||(!dailyDrinkReferenceRows().length&&!menuSectionQueryProspect()&&!foodProgramQueryProspect()&&!foodProgramQueryUnavailable()&&!venueDayQueryProspect()))return;
    const recovery=foodProgramPairingRecovery();
    if(actionTarget.dataset.day&&actionTarget.dataset.day!==recovery?.day){renderAll();focusSearchResults();return;}
    if((recovery?String(recovery.count):undefined)!==actionTarget.dataset.count||recovery?.day!==actionTarget.dataset.day)return;
    state.query='';state.visible=PAGE_STEP;syncUrl();renderAll();focusSearchResults();
  } else if (action === 'clear-price-query-only') {
    if(searchTimer||studyRound||state.selectedId||!activeRegularDrinkPriceQuery()||
       actionTarget!==elements.catalogDeck.querySelector('[data-action="clear-price-query-only"]')||actionTarget.hidden)return;
    state.query='';state.visible=PAGE_STEP;
    syncUrl();renderAll();focusSearchResults();
  } else if (action === 'clear-menu-section-only') {
    if (searchTimer) renderLibrary();
    if (actionTarget!==elements.catalogDeck.querySelector('[data-action="clear-menu-section-only"]')||actionTarget.hidden||!state.menuSection||state.pendingDish) return;
    state.menuSection='';state.visible=PAGE_STEP;
    syncUrl();renderAll();focusSearchResults();
  } else if (action === 'clear-filters') {
    const fromEmpty=Boolean(actionTarget.closest('.empty-state'));
    clearFilters();
    if (fromEmpty) focusSearchResults();
  } else if (action === 'recover-selection') {
    const target=actionTarget.dataset.recovery;
    if (['current','scope','all'].includes(target)) {
      cancelSearch();
      // Preserve the explicit corpus and field. Widen a private group or
      // scope solely when the empty-state action explicitly names it.
      Object.assign(state,FILTER_DEFAULTS,{
        trainingOnly:state.trainingOnly,trainingField:state.trainingField,ingredientsOnly:state.ingredientsOnly,tastingOnly:state.tastingOnly,tastingStage:state.tastingStage,
        scope:target==='all'?'all':state.scope,
        savedGroup:target==='current'?state.savedGroup:'',
        pendingDish:'',visible:PAGE_STEP,
      });
      syncUrl(); renderAll(); focusSearchResults();
    }
  } else if (action === 'choose-dish') {
    if(localDishStudyMode(studyRound?.mode)&&actionTarget.closest('#dishLookupResults'))return;
    const id = actionTarget.dataset.dish;
    if (searchTimer) renderLibrary();
    const lookupField = document.querySelector('#dishLookupInput');
    const lookupService = document.querySelector('#dishServiceSelect').value;
    const optionsOnly=document.querySelector('#dishRegularOptionsOnly').checked;
    const priceQuery=!optionsOnly&&parseRegularDishPriceQuery(lookupField.value);
    if (optionsOnly!==(actionTarget.dataset.regularOptions==='true') ||
        !localDishLookupCandidates(lookupService).some(dish=>dish.id===id)) {
      lookupField.focus({preventScroll:true});
      return;
    }
    const dish=state.food.find(dish=>dish.id===id);
    if (!state.foodUnavailable && dish) {
      const rate=optionsOnly||priceQuery?null:getPublishedDishLookupRate(dish,lookupField.value,lookupService);
      const renderedProgram=actionTarget.querySelector('.dish-program-rate')?.dataset.program||'';
      const regularRate=optionsOnly?null:regularDishLookupRate(dish,lookupService);
      const renderedRegular=actionTarget.querySelector('.dish-regular-rate')?.dataset.service||'';
      const context=optionsOnly||priceQuery?'':rate?.label||dishServiceContextMatch(dish,lookupField.value,lookupService);
      const comboContext=!optionsOnly&&!priceQuery&&lunchComboLookupContext(dish,lookupField.value,lookupService,context,getPublishedLunchComboScope(dish,lookupField.value,lookupService));
      if(renderedProgram!==(rate?.programId||'')||renderedRegular!==(regularRate?.service||'')||comboContext!==(actionTarget.dataset.comboContext==='true')){
        renderDishLookup();lookupField.focus({preventScroll:true});return;
      }
      const landingContext=comboContext&&exactLunchChoiceEvidence(dish)?'You Pick 2 lunch special':context;
      selectedDishPriceContext=priceQuery&&matchingRegularDishPriceRates(dish,priceQuery,lookupService).length?{id,queryText:lookupField.value.trim(),query:priceQuery,service:lookupService}:null;
      const day=isVenueDayChoiceQuery(state.query)?getVenueDishDayShortcut(new window.Date()):null;
      selectedGenericDayFoodContext=day&&lookupService===day.service&&!optionsOnly&&!priceQuery&&!orderingReferenceKind(lookupField.value)&&actionTarget.closest('#dishLookupResults')&&dishServiceMatches(dish,day.service)?{id,words:state.query,day:day.day,service:day.service}:null;
      cancelSearch(); state.dish = id; state.pendingDish = ''; state.dishLegacy=''; state.visible = PAGE_STEP;
      document.querySelector('#dishLookup').open = false;
      syncUrl(); renderAll();
      if(optionsOnly){
        const box=document.querySelector('#selectedDish .dish-regular-options'),summary=box?.querySelector('summary');
        if(summary){box.open=true;summary.focus({preventScroll:true});summary.scrollIntoView?.({block:'start',behavior:'instant'});checkpointCollectionPosition();return;}
      }
      // A contextual search identifies an exact note, not the regular
      // preparation. Reuse the disclosure and land on that heading only.
      const evidence=landingContext&&document.querySelector('#selectedDish .dish-service-evidence');
      const heading=evidence&&[...evidence.querySelectorAll('h4')].find(node=>node.textContent===landingContext);
      if(heading){
        evidence.open=true;
        heading.focus({preventScroll:true});
        heading.scrollIntoView?.({block:'nearest',behavior:'instant'});
      }else{
        const title=document.querySelector('#selectedDishTitle');
        if(title){
          title.focus({preventScroll:true});
          title.scrollIntoView?.({block:'start',behavior:'instant'});
          checkpointCollectionPosition();
        }else elements.dishSelect.focus({preventScroll:true});
      }
    }
  } else if (action === 'dish-day-shortcut') {
    const wanted={day:actionTarget.dataset.day,service:actionTarget.dataset.service};
    if(searchTimer)renderLibrary();
    const field=document.querySelector('#dishLookupInput'),service=document.querySelector('#dishServiceSelect');
    const wrap=document.querySelector('#dishDayShortcutWrap'),button=document.querySelector('#dishDayShortcut');
    const current=getVenueDishDayShortcut(new window.Date());
    const only=document.querySelector('#dishMatchesOnly').checked;
    const count=current?searchDishes(state.food,'',current.service).filter(dish=>!only||selectionDishCounts.get(dish.id)>0).length:0;
    if(state.foodUnavailable||document.querySelector('#dishRegularOptionsOnly').checked||actionTarget!==button||!document.querySelector('#dishLookup').open||wrap.hidden||field.value.trim()||service.value||!current||wanted.day!==current.day||wanted.service!==current.service||!count){
      if(!state.foodUnavailable){renderDishLookup();(wrap.hidden?service:button).focus({preventScroll:true});}
      return;
    }
    service.value=current.service;dishLookupVisible=DISH_LOOKUP_STEP;
    renderDishLookup();service.focus({preventScroll:true});checkpointCollectionPosition();
  } else if (action === 'dish-exact-toggle') {
    if(searchTimer)return;
    const button=document.querySelector('#dishExactMatchToggle'),lookup=document.querySelector('#dishLookup');
    const field=document.querySelector('#dishLookupInput'),service=document.querySelector('#dishServiceSelect').value;
    const exact=validateExactDishLookup(),broad=localDishLookupCandidates(service,{broad:true});
    if(state.foodUnavailable||state.selectedId||localDishStudyMode(studyRound?.mode)||!lookup.open||lookup.hidden||actionTarget!==button||button.hidden||button.disabled||!exact||
       button.dataset.exactDish!==exact.id||button.getAttribute('aria-pressed')!==String(Boolean(dishLookupExactId))||
       (!dishLookupExactId&&(broad.length<2||!broad.some(dish=>dish.id===exact.id))))return;
    dishLookupExactId=dishLookupExactId?'':exact.id;dishLookupVisible=DISH_LOOKUP_STEP;
    renderDishLookup();(button.hidden?field:button).focus({preventScroll:true});checkpointCollectionPosition();
  } else if(action==='dish-special-descriptions-toggle'){
    if(searchTimer||state.foodUnavailable||state.selectedId||localDishStudyMode(studyRound?.mode))return;
    const button=document.querySelector('#dishSpecialDescriptionsToggle'),lookup=document.querySelector('#dishLookup'),service=document.querySelector('#dishServiceSelect');
    const wanted=service.value,valid=Object.hasOwn(DISH_PROGRAMS,wanted)&&wanted!=='program:you-pick-2'&&!document.querySelector('#dishRegularOptionsOnly').checked;
    if(!lookup.open||lookup.hidden||actionTarget!==button||button.hidden||button.disabled||!valid||button.dataset.specialScope!==wanted){renderDishLookup();(button.hidden?service:button).focus({preventScroll:true});return;}
    dishSpecialDescriptionsScope=dishSpecialDescriptionsScope===wanted?'':wanted;
    renderDishLookup({syncStudy:false});button.focus({preventScroll:true});
  } else if (action === 'dish-lookup-recover') {
    if (searchTimer) renderLibrary();
    if (state.foodUnavailable || actionTarget.hidden || document.querySelector('#dishLookupEmpty').hidden) return;
    const field=document.querySelector('#dishLookupInput');
    const service=document.querySelector('#dishServiceSelect');
    const only=document.querySelector('#dishMatchesOnly');
    const options=document.querySelector('#dishRegularOptionsOnly');
    let focus=field;
    switch(actionTarget.dataset.recovery){
      case 'query': field.value=''; break;
      case 'service': service.value='';focus=service;break;
      case 'include': only.checked=false;focus=only;break;
      case 'ordinary': if(!options.checked)return;options.checked=false;break;
      case 'reset': field.value='';service.value='';only.checked=false;options.checked=false;break;
      default:return;
    }
    dishLookupVisible=DISH_LOOKUP_STEP;
    renderDishLookup();focus.focus({preventScroll:true});checkpointCollectionPosition();
  } else if (action === 'dish-lookup-more') {
    if(localDishStudyMode(studyRound?.mode))return;
    const next = dishLookupVisible;
    dishLookupVisible += DISH_LOOKUP_STEP;
    renderDishLookup();
    document.querySelector('#dishLookupResults').children[next]?.focus();
    checkpointCollectionPosition();
  } else if(action==='switch-tasting-corpus'){
    if(searchTimer)renderLibrary();
    const current=elements.catalogDeck.querySelector('[data-action="switch-tasting-corpus"]');
    const target=actionTarget.dataset.tastingScope;
    if(state.tastingOnly&&current&&target===current.dataset.tastingScope&&
      (target===''||target===ADDITIONAL_TASTING_SCOPE)&&target!==state.tastingStage){
      state.tastingStage=target;state.visible=PAGE_STEP;
      syncUrl();renderAll();focusSearchResults();
    }
  } else if(action==='switch-menu-status'){
    const target=actionTarget.dataset.menuStatus;
    if(searchTimer)renderLibrary();
    const notice=document.querySelector('#menuScopeRecovery');
    const current=notice.querySelector('[data-action="switch-menu-status"]');
    if(!state.selectedId&&!studyRound&&!notice.hidden&&current.dataset.menuStatus===target&&
      ((state.menu==='listed'&&target==='not-found')||(state.menu==='not-found'&&target==='listed'))){
      state.menu=target;state.visible=PAGE_STEP;
      syncUrl();renderAll();focusSearchResults();
    }
  } else if(action==='show-unconfirmed-strength'){
    if(searchTimer)renderLibrary();
    if(Object.hasOwn(REFERENCE_ABV_RANGES,state.strengthScope)&&document.querySelector('[data-action="show-unconfirmed-strength"]')){
      state.strengthScope='unconfirmed';state.visible=PAGE_STEP;
      syncUrl();renderAll();focusSearchResults();
    }
  } else if (action === 'dish-menu-nonalcoholic') {
    const detail=document.querySelector('#selectedDish');
    if(!state.selectedId&&!studyRound&&!state.foodUnavailable&&!state.pendingDish&&!detail.hidden&&
      detail.contains(actionTarget)&&actionTarget.dataset.dish===state.dish&&dishNonalcoholicCount(state.dish)>0){
      // Explicitly widen the drink selection; retain the exact selected dish.
      // Commit pending words to the previous history entry, not the new filter.
      settlePendingSearch();
      Object.assign(state,FILTER_DEFAULTS,{dish:state.dish,dishLegacy:state.dishLegacy,scope:'all',savedGroup:'',pendingDish:'',menu:'listed',strengthScope:'menu-nonalcoholic',visible:PAGE_STEP});
      const changed=location.pathname+location.search!==routeUrl(location.pathname,state);
      syncUrl({push:changed});renderAll();focusSearchResults();
    }
  } else if (action === 'dish-browse-menu-nonalcoholic') {
    const detail=document.querySelector('#selectedDish');
    const dish=state.food.find(item=>item.id===state.dish);
    if(!state.selectedId&&!studyRound&&!state.foodUnavailable&&!state.pendingDish&&!detail.hidden&&
      dish?.status==='listed'&&detail.contains(actionTarget)&&
      actionTarget===detail.querySelector('[data-action="dish-browse-menu-nonalcoholic"]')&&
      actionTarget.dataset.dish===dish.id&&dishNonalcoholicCount(dish.id)===0&&menuNonalcoholicCount()>0){
      // This explicitly leaves the dish; general beverages are not matches.
      // Commit pending words to the old history entry; keep a same-entry
      // return affordance for Home Screen use without a browser toolbar.
      settlePendingSearch();
      const originRoute=location.pathname+location.search;
      Object.assign(state,FILTER_DEFAULTS,{scope:'all',savedGroup:'',pendingDish:'',menu:'listed',strengthScope:'menu-nonalcoholic',visible:PAGE_STEP});
      const targetRoute=routeUrl(location.pathname,state),changed=originRoute!==targetRoute;
      syncUrl({push:changed,nonalcoholicReturn:changed?{dish: dish.id,originRoute,targetRoute}:null});renderAll();focusSearchResults();
    }
  } else if (action === 'browse-dish-all') {
    if (state.dish && !state.foodUnavailable) {
      cancelSearch();
      Object.assign(state,FILTER_DEFAULTS,{dish:state.dish,dishLegacy:state.dishLegacy,scope:'all',savedGroup:'',pendingDish:'',visible:PAGE_STEP});
      syncUrl(); renderAll(); elements.resultCount.focus({preventScroll:true});
    }
  } else if (action === 'edit-search') {
    if (state.selectedId) return;
    // Reopen the existing search without clearing selection or committing
    // a pending query; the ordinary live/submit handlers remain in charge.
    elements.searchInput.focus({preventScroll:true});
    elements.searchInput.select();
    elements.searchInput.scrollIntoView?.({block:'center',behavior:'instant'});
  } else if (action === 'search-all') {
    cancelSearch();
    // Widen an explicit query, never silently discard the user's selection
    // while they type. Preserve the search corpus and chosen sort.
    if (normalizeText(state.query)) {
      if (studyRound) closeStudy();
      Object.assign(state,FILTER_DEFAULTS,{query:state.query,trainingOnly:state.trainingOnly,trainingField:state.trainingField,ingredientsOnly:state.ingredientsOnly,tastingOnly:state.tastingOnly,tastingStage:state.tastingStage,scope:'all',savedGroup:'',pendingDish:'',visible:PAGE_STEP});
      syncUrl(); renderAll();
    } else {
      state.visible=PAGE_STEP; syncUrl(); renderLibrary();
    }
    focusSearchResults();
  } else if(action==='broad-search'){
    if(!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly&&!searchTimer)return;
    cancelSearch(); state.trainingOnly=false;state.trainingField='';state.ingredientsOnly=false;state.tastingOnly=false;state.tastingStage='';state.visible=PAGE_STEP;
    syncUrl();renderLibrary();focusSearchResults();
  } else if (action === 'ingredient-search') {
    cancelSearch(); state.trainingOnly=false;state.trainingField='';state.ingredientsOnly=!state.ingredientsOnly; state.tastingOnly=false; state.tastingStage=''; state.visible=PAGE_STEP; syncUrl(); renderLibrary(); focusSearchResults();
  } else if (action === 'tasting-search') {
    cancelSearch(); state.trainingOnly=false;state.trainingField='';state.tastingOnly=!state.tastingOnly; state.tastingStage=''; state.ingredientsOnly=false; state.visible=PAGE_STEP; syncUrl(); renderLibrary(); focusSearchResults();
  } else if (action === 'training-search' || action === 'training-mode') {
    if(action==='training-mode'&&state.trainingOnly){settlePendingSearch();renderLibrary();focusSearchResults();return;}
    cancelSearch(); state.ingredientsOnly=false; state.tastingOnly=false; state.tastingStage=''; state.trainingOnly = true; state.trainingField = ''; state.visible = PAGE_STEP; syncUrl(); renderLibrary();
    elements.resultCount.focus({preventScroll:true});
  } else if (action === 'copy-label-checklist') {
    copyLabelChecklist(actionTarget);
  } else if (action === 'show-label-checklist') {
    const request=prepareLabelChecklist(actionTarget,'show-label-checklist');
    if(request)showLabelChecklistText(request.text,'show-label-checklist');
  } else if (action === 'hide-label-checklist') {
    if(actionTarget.isConnected&&!actionTarget.closest('[hidden],[inert]')&&actionTarget.closest('#labelChecklistFallback'))clearLabelChecklistFallback();
  } else if (action === 'label-check-queue') {
    if(actionTarget.isConnected)toggleLabelCheck();
  } else if (action === 'label-check-card') {
    const id=actionTarget.dataset.labelCheckId,card=actionTarget.closest('[data-card-id]');
    if(searchTimer||studyRound||state.selectedId||state.strengthScope!=='label-check-needed'||!actionTarget.isConnected||actionTarget.hidden||actionTarget.disabled||actionTarget.closest('[hidden],[inert],details:not([open])')||!renderedCardIds?.includes(id)||
       !elements.catalogDeck.contains(actionTarget)||card?.dataset.cardId!==id||actionTarget!==card.querySelector('[data-label-check-id]')||
       !getFiltered().some(entry=>entry.id===id&&needsLabelCheck(entry)))return;
    const focused=document.activeElement===actionTarget;
    toggleLabelCheck(id);
    if(focused&&!actionTarget.isConnected){
      const replacement=[...elements.catalogDeck.querySelectorAll('[data-label-check-id]')].find(node=>node.dataset.labelCheckId===id);
      (replacement||elements.resultCount).focus({preventScroll:true});
    }
  } else if (action === 'add-group') {
    event.preventDefault(); addCurrentGroup();
  } else if (action === 'remove-group') {
    removeCurrentGroup(actionTarget.dataset.group);
  } else if (action === 'study-start-table-pairing') {
    if(searchTimer||studyRound||state.selectedId||actionTarget.hidden||actionTarget.disabled||
       actionTarget.closest('details:not([open]),[hidden]')||!validTableStudyPair())return;
    startStudy('table-pairing');
  } else if (action === 'study-start-dish-price') {
    if(searchTimer||studyRound||state.selectedId||state.pendingDish||actionTarget!==document.querySelector('[data-action="study-start-dish-price"]')||actionTarget.hidden||actionTarget.disabled||!actionTarget.isConnected||!dishPriceStudyPool().length)return;
    startStudy('dish-price');
  } else if (action === 'study-start-dish-details') {
    if(searchTimer||studyRound||state.selectedId||state.pendingDish||actionTarget!==document.querySelector('[data-action="study-start-dish-details"]')||actionTarget.hidden||actionTarget.disabled||!actionTarget.isConnected||!dishDetailStudyPool().length)return;
    startStudy('dish-details');
  } else if (action === 'study-start-strength'||action==='study-start-strength-source') {
    const mode=action==='study-start-strength-source'?'strength-source':'strength';
    if(searchTimer||studyRound||state.selectedId||state.pendingDish||actionTarget!==document.querySelector('[data-action="'+action+'"]')||actionTarget.hidden||actionTarget.disabled||!actionTarget.isConnected||actionTarget.closest('[hidden],[inert]')||!referenceStrengthStudyPool(null,mode==='strength-source').length)return;
    startStudy(mode);
  } else if (action === 'study-start-price') {
    if(searchTimer||studyRound||state.selectedId||state.pendingDish||actionTarget!==document.querySelector('[data-action="study-start-price"]')||actionTarget.hidden||actionTarget.disabled||!actionTarget.isConnected||
       !publishedPriceStudyPool().length)return;
    startStudy('price');
  } else if (action === 'study-start-build-field') {
    if(actionTarget!==document.querySelector('[data-action="study-start-build-field"]')||actionTarget.hidden||actionTarget.disabled)return;
    startStudy('build-field');
  } else if (action === 'study-start' || action === 'study-start-build' || action === 'study-start-pairing' || action === 'study-start-style' || action === 'study-start-terms' || action==='study-start-products') {
    if(action==='study-start-style'&&(styleQuestionProspect()||actionTarget.hidden||actionTarget.disabled||actionTarget.closest('[hidden],[inert]')))return;
    startStudy(action === 'study-start-build' ? 'build' : action === 'study-start-pairing' ? 'pairing' : action === 'study-start-style' ? 'style' : action==='study-start-terms'?'terms':action==='study-start-products'?'products':referencePracticeSelected()?'reference':'tasting');
  } else if (action === 'study-reveal') {
    if (currentStudyAction(actionTarget) && studyRound.cards[studyRound.index]) {
      studyRound.revealed = true; renderStudy(); document.querySelector('#studyAnswer')?.focus();
    }
  } else if (action === 'study-toggle-examples') {
    if(currentStudyAction(actionTarget)&&studyRound.revealed&&['terms','products'].includes(studyRound.mode)&&!state.selectedId){
      const card=studyRound.cards[studyRound.index];
      if(card?.examples?.length>3){
        studyRound.examplesExpanded=!studyRound.examplesExpanded;
        renderStudy();
        document.querySelector('[data-action="study-toggle-examples"]')?.focus({preventScroll:true});
      }
    }
  } else if (action === 'study-open-ingredient-note') {
    if(currentStudyAction(actionTarget)&&studyRound.revealed&&!state.selectedId) {
      const card=studyRound.cards[studyRound.index];
      const {recipeId,studyNoteType:type,studyNoteId:noteId}=actionTarget.dataset;
      const currentType=studyRound.mode==='products'?'product':studyRound.mode==='terms'&&card?.type==='ingredient'?'ingredient':'';
      if(currentType&&type===currentType&&card?.id===type+':'+noteId&&visibleStudyExamples(card).some(example=>example.recipeId===recipeId)){
        openProfile(recipeId,actionTarget,{studyIngredientSource:{cardId:card.id,type,noteId}});
      }
    }
  } else if (action === 'study-open-training-line') {
    if(currentStudyAction(actionTarget)&&studyRound.revealed&&studyRound.mode==='terms'&&!state.selectedId) {
      const card=studyRound.cards[studyRound.index];
      const {recipeId,studyTrainingField:field,studyTrainingLine:line}=actionTarget.dataset;
      const matched=card?.type==='technique'&&visibleStudyExamples(card).some(example=>example.recipeId===recipeId&&
        example.lines.some(ref=>ref.trainingField===field&&ref.line===line));
      if(matched)openProfile(recipeId,actionTarget,{studyTrainingSource:{cardId:card.id,field,line}});
    }
  } else if (action === 'study-open-profile') {
    if(currentStudyAction(actionTarget)&&!state.selectedId) {
      const entry=inspectableStudyProfile();
      if(entry)openProfile(entry.id,actionTarget);
    }
  } else if (action === 'study-next' || action === 'study-mark') {
    if (currentStudyAction(actionTarget)) advanceStudy(action === 'study-mark');
  } else if (action === 'study-repeat' || action === 'study-continue') {
    if (currentStudyAction(actionTarget)) continueStudy(action === 'study-repeat');
  } else if (action === 'study-return-comparison') {
    const button=document.querySelector('#studyPanel [data-action="study-return-comparison"]');
    if(!currentStudyAction(actionTarget)||actionTarget!==button||state.selectedId||profileBackPending||closingProfile||!activeComparisonStudyReturn())return;
    closeStudy();profileBackPending=true;cancelSearch();history.back();
  } else if (action === 'study-exit' || action === 'study-end') {
    if (currentStudyAction(actionTarget)) closeStudy({restoreFocus:true,discard:action==='study-end'});
  } else if (action === 'load-more') {
    // The visible button belongs to the previous selection while a new
    // query is waiting for its debounce. Finish that query first.
    if (searchTimer) {
      cancelSearch(); state.visible = PAGE_STEP; syncUrl(); renderLibrary();
      elements.resultCount.focus({ preventScroll: true });
      return;
    }
    const nextIndex = state.visible;
    state.visible += PAGE_STEP;
    renderResults({ appendFrom: nextIndex });
    elements.catalogDeck.querySelectorAll('.card-open')[nextIndex]?.focus();
    checkpointCollectionPosition();
  } else if (action === 'previous-profile') {
    previousProfile();
  } else if (action === 'close-profile') {
    closeProfile();
  } else if (action === 'retry-saved') {
    const bookmarksOk = (!pendingFavoriteEdits.size && !favoriteStorageUnreadable) || persistFavoriteEdits();
    const groupsOk = (!pendingGroupEdits.length && !groupStorageUnreadable && !groupMergeConflict) || persistPendingGroupEdits();
    renderLibrary(); updateStorageStatus();
    if (bookmarksOk && groupsOk) {
      showToast('Saved changes synchronized');
      elements.resultCount.focus({preventScroll:true});
    } else showToast('Saved changes are still in this session. Back up before leaving.');
  } else if (action === 'backup-saved') {
    exportSaved();
  } else if (action === 'restore-saved') {
    document.querySelector('#backupInput').click();
  } else if (action === 'clear-recent') {
    clearRecentHistory();
  } else if (action === 'undo') {
    const undo = undoAction;
    if (!undo) return;
    undoAction = null;
    const result = undo();
    showToast(result?.message || 'Restored');
    if (state.selectedId) {
      const bookmark = result?.focusId === state.selectedId ? elements.profilePanel.querySelector('[data-favorite-id]') : null;
      (bookmark || elements.profilePanel.querySelector('.profile-back'))?.focus({preventScroll:true});
    } else elements.resultCount.focus({ preventScroll: true });
  } else if (action === 'save-pdf') {
    saveOriginalPdf(actionTarget);
  } else if (action === 'offline-check') {
    checkOfflineFiles();
  } else if (action === 'offline-repair') {
    checkOfflineFiles({repair:true});
  } else if(action==='offline-pdf-pack'){
    saveOfflineOriginalPack(actionTarget);
  } else if(action==='offline-pdf-cancel'){
    if(actionTarget===document.querySelector('[data-action="offline-pdf-cancel"]')&&!actionTarget.hidden)stopOfflineOriginalPack('Stopped.');
  } else if (action === 'retry-food') {
    retryFood();
  } else if (action === 'share-profile') {
    shareCurrentProfile();
  } else if (action === 'share-comparison') {
    if(actionTarget.isConnected)shareCurrentComparison();
  } else if (action === 'compare-recipe-version') {
    const origin=state.entries.find(item=>item.id===state.selectedId);
    const target=recipeVersionTarget(origin);
    const compare=elements.profilePanel.querySelector('#profileCompare');
    if(actionTarget.isConnected&&target?.id===actionTarget.dataset.versionId&&compare){
      compare.open=true;
      showComparison(target.id,{trainingOpen:true});
      compare.querySelector('#compareTraining > summary')?.focus();
      checkpointComparisonPosition();
    }
  } else if (action === 'compare-choice') {
    if (actionTarget.isConnected) showComparison(actionTarget.dataset.compareId);
  } else if (action === 'compare-same-strength') {
    const origin=state.entries.find(item=>item.id===state.selectedId);
    const input=elements.profilePanel.querySelector('#compareSearch');
    const query=comparisonSameStrengthQuery(origin);
    if(query&&input&&actionTarget.isConnected&&!actionTarget.hidden&&!compareComposing.has(input)){
      input.value=query;
      renderCompareResults(query);
      elements.profilePanel.querySelector('#compareStatus')?.focus({preventScroll:true});
      checkpointComparisonPosition();
    }
  } else if (action === 'compare-source-scope') {
    const results=elements.profilePanel.querySelector('#compareResults');
    const input=elements.profilePanel.querySelector('#compareSearch');
    if(results&&input&&actionTarget.isConnected&&!actionTarget.hidden&&!compareComposing.has(input)&&parseReferenceStrengthQuery(input.value)?.valid){
      results.dataset.sourceScope=results.dataset.sourceScope==='1'?'':'1';
      renderCompareResults(input.value);
      if(actionTarget.hidden)input.focus({preventScroll:true});
      checkpointComparisonPosition();
    }
  } else if (action === 'compare-dish-scope') {
    const results=elements.profilePanel.querySelector('#compareResults');
    const input=elements.profilePanel.querySelector('#compareSearch');
    const origin=state.entries.find(item=>item.id===state.selectedId);
    const context=origin&&comparisonDishCandidateContext(origin);
    if(results&&input&&actionTarget.isConnected&&!actionTarget.hidden&&!compareComposing.has(input)&&context?.dish&&context.entries.length){
      results.dataset.dishScope=results.dataset.dishScope===context.dish.id?'':context.dish.id;
      renderCompareResults(input.value);
      checkpointComparisonPosition();
    }
  } else if (action === 'compare-library-scope') {
    const results=elements.profilePanel.querySelector('#compareResults');
    const input=elements.profilePanel.querySelector('#compareSearch');
    if(results&&input&&actionTarget.isConnected&&!actionTarget.hidden&&!compareComposing.has(input)){
      results.dataset.libraryScope=results.dataset.libraryScope==='1'?'':'1';
      renderCompareResults(input.value);
      if(actionTarget.hidden)input.focus({preventScroll:true});
      checkpointComparisonPosition();
    }
  } else if (action === 'compare-reference-scope') {
    const results=elements.profilePanel.querySelector('#compareResults');
    const input=elements.profilePanel.querySelector('#compareSearch');
    const stage=comparisonReferenceStage();
    if(results&&input&&stage&&actionTarget.isConnected&&!actionTarget.hidden&&!compareComposing.has(input)){
      results.dataset.referenceScope=results.dataset.referenceScope===stage?'':stage;
      renderCompareResults(input.value);
      checkpointComparisonPosition();
    }
  } else if (['profile-pairing-picker','profile-jump-pairing','profile-return-pairing-picker'].includes(action)) {
    const controls=profilePairingNavControls();
    if(!controls||!actionTarget.isConnected||!elements.profilePanel.contains(actionTarget))return;
    let target=null;
    if(action==='profile-pairing-picker'&&actionTarget===elements.profilePanel.querySelector('[data-action="profile-pairing-picker"]')){
      target=controls.select;
    }else if(action==='profile-jump-pairing'&&actionTarget===controls.jump&&!controls.jump.disabled){
      target=setProfilePairingNavActive(controls,controls.select.value);
    }else if(action==='profile-return-pairing-picker'&&!actionTarget.hidden){
      const group=controls.target(controls.nav.dataset.activeDish);
      if(group&&actionTarget===group.querySelector('[data-action="profile-return-pairing-picker"]')&&actionTarget.dataset.dish===group.dataset.pairingDish){
        setProfilePairingNavActive(controls,'');target=controls.select;
      }
    }
    if(target){focusProfileReadingTarget(target);rememberProfilePosition();flushProfilePosition();}
  } else if(['profile-strength-source-jump','service-strength-source-jump','profile-strength-source-return'].includes(action)){
    const source=elements.profilePanel.querySelector('#profileSources'),heading=source?.querySelector('#profileProductStrengthEvidenceTitle');
    const jump=elements.profilePanel.querySelector('[data-action="profile-strength-source-jump"]'),service=elements.profilePanel.querySelector('[data-action="service-strength-source-jump"]'),back=source?.querySelector('[data-action="profile-strength-source-return"]');
    const returning=action==='profile-strength-source-return',expected=returning?back:action==='service-strength-source-jump'?service:jump;
    if(!state.selectedId||!elements.profileLayer.classList.contains('is-open')||!actionTarget.isConnected||!jump||!heading||actionTarget!==expected||(returning&&!source.open))return;
    if(!returning){source.dataset.strengthOrigin=action==='service-strength-source-jump'?'service':'overview';source.open=true;}
    syncServiceEvidenceJump();
    const target=returning?(source.dataset.strengthOrigin==='service'&&service?service:jump):heading;
    focusProfileReadingTarget(target);rememberProfilePosition();flushProfilePosition();
  } else if (action === 'service-evidence-jump' || action === 'service-evidence-return') {
    const source=elements.profilePanel.querySelector('#profileSources'),heading=source?.querySelector('#latestEvidenceTitle');
    const jump=elements.profilePanel.querySelector('[data-action="service-evidence-jump"]');
    const back=source?.querySelector('[data-action="service-evidence-return"]');
    if(!state.selectedId||!elements.profileLayer.classList.contains('is-open')||!actionTarget.isConnected||!jump||!heading||actionTarget!==(action==='service-evidence-jump'?jump:back))return;
    if(action==='service-evidence-return'&&!source.open)return;
    if(action==='service-evidence-jump')source.open=true;
    syncServiceEvidenceJump();
    const target=action==='service-evidence-jump'?heading:jump;
    focusProfileReadingTarget(target);
    rememberProfilePosition();flushProfilePosition();
  } else if (action === 'training-build-jump' || action === 'training-build-return') {
    const build=elements.profilePanel.querySelector('#profileTraining'),nav=build?.querySelector('#trainingFieldNavigation');
    const jump=elements.profilePanel.querySelector('[data-action="training-build-jump"]');
    const back=nav?.querySelector('[data-action="training-build-return"]');
    if(!state.selectedId||!elements.profileLayer.classList.contains('is-open')||!actionTarget.isConnected||!jump||!nav||actionTarget!==(action==='training-build-jump'?jump:back))return;
    if(action==='training-build-return'&&!build.open)return;
    if(action==='training-build-jump')build.open=true;
    syncTrainingBuildJump();
    const target=action==='training-build-jump'?nav:jump;
    focusProfileReadingTarget(target);
    rememberProfilePosition();flushProfilePosition();
  } else if (action === 'training-field-jump' || action === 'training-field-return') {
    const build=elements.profilePanel.querySelector('#profileTraining');
    const field=actionTarget.dataset.field;
    if(!build?.open||!elements.profileLayer.classList.contains('is-open')||!actionTarget.isConnected||!build.contains(actionTarget)||!TRAINING_REFERENCE_FIELDS.some(([key])=>key===field))return;
    const jump=build.querySelector('#training-jump-'+field);
    const section=build.querySelector('#training-field-'+field);
    const back=section?.querySelector('[data-action="training-field-return"]');
    if(!jump||!section||actionTarget!==(action==='training-field-jump'?jump:back))return;
    const target=action==='training-field-jump'?section:jump;
    focusProfileReadingTarget(target);
    rememberProfilePosition();flushProfilePosition();
  } else if (action === 'compare-confirmation-close') {
    const output=elements.profilePanel.querySelector('#compareOutput');
    const detail=output?.querySelector('#compareConfirmation');
    const summary=detail?.querySelector(':scope > summary');
    if(!state.selectedId||!elements.profileLayer.classList.contains('is-open')||output?.hidden||!detail?.open||
       !detail.closest('#profileCompare')?.open||!summary||!actionTarget.isConnected||actionTarget!==detail.querySelector('[data-action="compare-confirmation-close"]'))return;
    detail.open=false;
    focusProfileReadingTarget(summary);
    checkpointComparisonPosition();
  } else if (action === 'compare-more') {
    expandCompareResults();
  } else if(action==='compare-open-single-build'){
    const compare=elements.profilePanel.querySelector('#profileCompare'),output=compare?.querySelector('#compareOutput');
    const left=state.entries.find(entry=>entry.id===state.selectedId),right=state.entries.find(entry=>entry.id===output?.dataset.compareId);
    const question=exactNamedDrinkComparison(state.query),pairedComponent=question?.unit==='component-compare';
    const gap=left&&right?exactBuildGap([left,right],pairedComponent):null,source=gap?.available.length===1?gap.available[0]:null;
    if(!source||output.hidden||!usableComparisonFocus(actionTarget,compare)||actionTarget!==output.querySelector((pairedComponent?'#compareComponentReference':'#compareBuildGap')+' [data-action="compare-open-single-build"]')||source.id!==actionTarget.dataset.profileId)return;
    const requested=originalCompareField(question?.unit)||'ingredients';
    if(source.id===left.id){
      const training=elements.profilePanel.querySelector('#profileTraining'),field=training?.querySelector('#training-field-'+requested);
      if(!field)return;training.open=true;if(pairedComponent)markSingleComponentTraining(source,question,training,true);syncTrainingBuildJump();focusProfileReadingTarget(field);rememberProfilePosition(field);flushProfilePosition();
    }else openProfile(source.id,actionTarget,{drinkQuestion:'training',drinkQuestionUnit:pairedComponent?'component-compare':'build-compare-'+requested});
  } else if (action === 'compare-open-profile') {
    openProfile(actionTarget.dataset.profileId,actionTarget);
  } else if(action==='compare-jump-strength'||action==='compare-return-strength'){
    const compare=elements.profilePanel.querySelector('#profileCompare'),output=compare?.querySelector('#compareOutput');
    const jump=output?.querySelector('[data-action="compare-jump-strength"]'),back=output?.querySelector('[data-action="compare-return-strength"]');
    if(!output||output.hidden||!compare.open||actionTarget!==(action==='compare-jump-strength'?jump:back)||!usableComparisonFocus(actionTarget,compare))return;
    const target=action==='compare-jump-strength'?output.querySelector('#compareStrengthHeading'):jump;
    if(target&&usableComparisonFocus(target,compare)){focusProfileReadingTarget(target);checkpointComparisonPosition();}
  } else if (['compare-jump-pairings','compare-return-overview','compare-jump-tasting','compare-return-tasting','compare-jump-price','compare-return-price'].includes(action)) {
    const output=elements.profilePanel.querySelector('#compareOutput');
    const tasting=action==='compare-jump-tasting'||action==='compare-return-tasting';
    const price=action==='compare-jump-price'||action==='compare-return-price';
    const jump=output?.querySelector(price?'[data-action="compare-jump-price"]':tasting?'[data-action="compare-jump-tasting"]':'[data-action="compare-jump-pairings"]');
    if(output&&!output.hidden&&actionTarget.isConnected&&output.contains(actionTarget)&&jump&&!jump.hidden){
      const destination=action.startsWith('compare-jump-')?output.querySelector(price?'#compareMenuPriceHeading':tasting?'#compareIndependentTastingTitle':'#comparePairingRow h4'):jump;
      if(destination){
        focusProfileReadingTarget(destination);
        checkpointComparisonPosition();
      }
    }
  } else if (action==='compare-build-field-jump'||action==='compare-build-field-return') {
    const output=elements.profilePanel.querySelector('#compareOutput'),build=output?.querySelector('#compareTraining'),field=actionTarget.dataset.field;
    if(!output||output.hidden||!build?.open||!actionTarget.isConnected||!build.contains(actionTarget)||!TRAINING_REFERENCE_FIELDS.some(([key])=>key===field))return;
    const jump=build.querySelector('#compare-build-jump-'+field),heading=build.querySelector('#compare-build-heading-'+field);
    const back=heading?.parentElement.querySelector('[data-action="compare-build-field-return"]');
    if(!jump||!heading||actionTarget!==(action==='compare-build-field-jump'?jump:back))return;
    const target=action==='compare-build-field-jump'?heading:jump;
    focusProfileReadingTarget(target);
    checkpointComparisonPosition();
  } else if(action==='profile-component-return'){
    const compare=elements.profilePanel.querySelector('#profileCompare'),output=compare?.querySelector('#compareOutput'),training=elements.profilePanel.querySelector('#profileTraining'),question=exactNamedDrinkComparison(state.query);
    const source=question?.unit==='component-compare'?exactBuildGap([question.entry,question.second],true)?.available[0]:null;
    const heading=output?.querySelector('#compareComponentHeading');
    if(!source||source.id!==state.selectedId||!exactComparisonPairMatches(question,state.selectedId,output?.dataset.compareId)||output.hidden||!training?.open||actionTarget!==training.querySelector('[data-action="profile-component-return"]')||!usableComparisonFocus(heading,compare))return;
    focusProfileReadingTarget(heading);checkpointComparisonPosition();
  } else if(action==='compare-component-return'){
    const compare=elements.profilePanel.querySelector('#profileCompare'),output=compare?.querySelector('#compareOutput'),build=output?.querySelector('#compareTraining'),target=output?.querySelector('#compareComponentHeading');
    if(!output||output.hidden||!build?.open||!usableComparisonFocus(actionTarget,compare)||actionTarget!==build.querySelector('[data-action="compare-component-return"]')||!usableComparisonFocus(target,compare))return;
    focusProfileReadingTarget(target);checkpointComparisonPosition();
  } else if (['compare-jump-recipe','compare-jump-recorded','compare-jump-build','compare-return-recipe'].includes(action)) {
    const output=elements.profilePanel.querySelector('#compareOutput');
    const jump=output?.querySelector('[data-action="compare-jump-recipe"]');
    if(output&&!output.hidden&&actionTarget.isConnected&&output.contains(actionTarget)&&jump){
      const build=output.querySelector('#compareTraining');
      const recorded=output.querySelector('#compareIngredientRow h4');
      const wantsBuild=action==='compare-jump-build'||action==='compare-jump-recipe'&&Boolean(build);
      const componentJump=action==='compare-jump-build'&&actionTarget===output.querySelector('#compareComponentReference [data-action="compare-jump-build"]');
      const destination=action==='compare-return-recipe'?jump:wantsBuild?build?.querySelector(componentJump?'#compare-build-heading-ingredients':'summary'):recorded;
      if(destination){
        if(wantsBuild)build.open=true;
        focusProfileReadingTarget(destination);
        checkpointComparisonPosition();
      }
    }
  } else if (action === 'compare-study-prepare') {
    const output=elements.profilePanel.querySelector('#compareOutput'),button=output?.querySelector('[data-action="compare-study-prepare"]');
    const left=state.entries.find(entry=>entry.id===state.selectedId),right=state.entries.find(entry=>entry.id===output?.dataset.compareId);
    const choice=comparisonStudyProspect(left,right,state,comparisonDishId(output?.dataset.compareDish),locallyChosenComparisonDish(output?.dataset.compareDish));
    if(!choice||studyRound||searchTimer||searchComposing||profileBackPending||closingProfile||!elements.profileLayer.classList.contains('is-open')||!output||output.hidden||actionTarget!==button||!button.isConnected||button.disabled||button.closest('[hidden],[inert],details:not([open])')||button.dataset.query!==choice.query||button.dataset.right!==choice.right||button.dataset.dish!==(choice.dish||''))return;
    const originRoute=location.pathname+location.search;
    if(routeUrl(location.pathname,state)!==originRoute)return;
    rememberProfilePosition(actionTarget);flushProfilePosition();cancelSearch();
    Object.assign(state,{query:choice.query,selectedId:null,sharedCompareId:null,visible:PAGE_STEP,scrollY:0});
    const targetRoute=routeUrl(location.pathname,state);
    syncUrl({push:true,depth:0,comparisonStudyReturn:{originRoute,targetRoute,query:choice.query,left:choice.left,right:choice.right,...(choice.dish?{dish:choice.dish,localDish:Boolean(choice.localDish)}:{})}});
    renderAll();focusSubmittedSearch();
  } else if (action === 'compare-clear') {
    clearComparison();
  } else if (action === 'return-nonalcoholic-dish') {
    if(!profileBackPending&&!searchTimer&&!studyRound&&actionTarget===document.querySelector('[data-action="return-nonalcoholic-dish"]')&&
       !actionTarget.hidden&&nonalcoholicReturnDish()){
      profileBackPending=true;cancelSearch();history.back();
    }
  } else if (action === 'return-pairing-profile') {
    if (!profileBackPending && !state.selectedId && explorationReturnEntry() && !actionTarget.hidden) {
      profileBackPending=true;
      cancelSearch();
      history.back();
    }
  } else if (action === 'review-label-candidates-queue') {
    if(actionTarget!==document.querySelector('[data-action="review-label-candidates-queue"]')||!usableLabelQueueAction(actionTarget)||state.strengthScope!=='label-check-needed')return;
    refreshFavoritesFromStorage();refreshGroupsFromStorage();
    if(!labelCheckQueueCount()){refreshLabelCandidateActions();return;}
    const originRoute=location.pathname+location.search,key=groupKey(LABEL_CHECK_GROUP);
    if(routeUrl(location.pathname,state)!==originRoute)return;
    checkpointCollectionPosition();cancelSearch();
    Object.assign(state,FILTER_DEFAULTS,{scope:'favorites',sort:DEFAULT_SORT,selectedId:null,visible:PAGE_STEP,pendingDish:'',savedGroup:key,scrollY:0});
    const targetRoute=routeUrl(location.pathname,state);
    syncUrl({push:true,depth:0,labelCandidateReturn:{originRoute,targetRoute,group:key}});
    renderAll();focusSearchResults();
  } else if (action === 'return-label-candidates') {
    const marker=validLabelCandidateReturn(history.state?.voodoo?.labelCandidateReturn,location.pathname+location.search);
    if(history.length<2||!marker||actionTarget!==document.querySelector('[data-action="return-label-candidates"]')||!usableLabelQueueAction(actionTarget))return;
    labelCandidateBackRoute=marker.originRoute;profileBackPending=true;history.back();
  } else if (action === 'browse-label-checks') {
    const origin=state.entries.find(entry=>entry.id===state.selectedId);
    const key=groupKey(LABEL_CHECK_GROUP);
    if(!needsLabelCheck(origin)||studyRound||!actionTarget.isConnected||actionTarget.hidden||profileBackPending||closingProfile||!labelCheckQueueCount())return;
    rememberProfilePosition(actionTarget);flushProfilePosition();cancelSearch();
    Object.assign(state,FILTER_DEFAULTS,{scope:'favorites',selectedId:null,visible:PAGE_STEP,pendingDish:'',savedGroup:key,scrollY:0});
    syncUrl({push:true,depth:0,labelQueueReturn:{id:origin.id,group:key}});
    renderAll();focusSearchResults();
  } else if (action === 'browse-palate-note') {
    const origin=state.entries.find(entry=>entry.id===state.selectedId);
    const note=actionTarget.dataset.note;
    const dish=actionTarget.dataset.palateDish||'';
    if(!origin||studyRound||!actionTarget.isConnected||actionTarget.disabled||
       !actionTarget.closest('#profilePalateSearch')?.open||profileBackPending||closingProfile||
       (dish&&palateExplorationDish(origin)?.id!==dish)||
       !palateExplorationOptions(origin,dish).some(option=>option.note===note))return;
    rememberProfilePosition(actionTarget);flushProfilePosition();cancelSearch();
    Object.assign(state,FILTER_DEFAULTS,{query:note,family:origin.family,dish,tastingOnly:true,tastingStage:'Palate',
      scope:'all',selectedId:null,visible:PAGE_STEP,pendingDish:'',savedGroup:'',scrollY:0});
    syncUrl({push:true,depth:0,palateReturn:{id:origin.id,note,family:origin.family,dish}});
    renderAll();focusSearchResults();
  } else if (action === 'browse-reference-note') {
    const origin=state.entries.find(entry=>entry.id===state.selectedId);
    const details=elements.profilePanel.querySelector('#profileAdditionalExplore');
    const note=actionTarget.dataset.note,stage=actionTarget.dataset.stage,scope=actionTarget.dataset.referenceDish||'';
    const key=referenceExploreKey(origin), select=details?.querySelector('#referenceExploreScope');
    const choice=referenceExploreChoices(origin,stage,scope).find(item=>item.note===note);
    const available=referenceExploreScopes(origin);
    const [dish='',second='']=referenceExploreScopeParts(scope)||[];
    if(!origin||studyRound||searchTimer||profileBackPending||closingProfile||!details?.open||
       !key||details.dataset.referenceKey!==key||!actionTarget.isConnected||actionTarget.disabled||
       actionTarget.closest('#profileAdditionalExplore')!==details||!choice||details.dataset.referenceDish!==scope||
       (select&&select.value!==scope)||(scope&&!available.some(option=>option.id===scope))||
       actionTarget.querySelector('span')?.textContent!==note||
       actionTarget.querySelector('small')?.textContent!==choice.count+' profiles'||
       [...details.querySelectorAll('[data-action="browse-reference-note"]')].filter(node=>node.dataset.note===note&&node.dataset.stage===stage&&(node.dataset.referenceDish||'')===scope).length!==1)return;
    clearReferenceExplorePending(details);rememberProfilePosition(actionTarget);flushProfilePosition();cancelSearch();
    Object.assign(state,FILTER_DEFAULTS,{query:note,family:origin.family,dish,tastingOnly:true,tastingStage:stage,
      scope:'all',selectedId:null,visible:PAGE_STEP,pendingDish:'',savedGroup:'',scrollY:0});
    if(second)tablePairing={primary:dish,second,open:true,visible:TABLE_PAIRING_STEP,query:''};
    syncUrl({push:true,depth:0,referenceExploreReturn:{id:origin.id,note,family:origin.family,stage,key,dish,...(second?{second}:{})}});
    renderAll();
    const sharedTitle=second&&!document.querySelector('#tablePairingResultsNavigation').hidden&&document.querySelector('#tablePairingResultsTitle');
    if(sharedTitle){sharedTitle.focus({preventScroll:true});sharedTitle.scrollIntoView?.({block:'start',behavior:'instant'});}
    else focusSearchResults();
  } else if (action === 'browse-beverage-program') {
    const origin=state.entries.find(entry=>entry.id===state.selectedId),query=actionTarget.dataset.programQuery;
    if(!origin||studyRound||searchTimer||profileBackPending||closingProfile||!actionTarget.isConnected||actionTarget.disabled||
       actionTarget.closest('#profileMenuSections')!==elements.profilePanel.querySelector('#profileMenuSections')||
       !getBeverageProgramContext(origin).some(note=>note.programQuery===query&&note.groupRate)||!getDailyDrinkSpecialRows(query).length)return;
    rememberProfilePosition(actionTarget);flushProfilePosition();cancelSearch();
    Object.assign(state,FILTER_DEFAULTS,{query,scope:'all',selectedId:null,visible:PAGE_STEP,pendingDish:'',savedGroup:'',scrollY:0});
    syncUrl({push:true,depth:0,programReturn:{id:origin.id,query}});
    renderAll();
    const heading=document.querySelector('#dailyDrinkReferenceTitle');
    heading.focus({preventScroll:true});heading.scrollIntoView?.({block:'start',behavior:'instant'});
  } else if (action === 'browse-menu-section') {
    const origin=state.entries.find(entry=>entry.id===state.selectedId);
    const section=actionTarget.dataset.section;
    if(!origin||studyRound||!actionTarget.isConnected||profileBackPending||closingProfile||!getBeverageMenuSections(origin).includes(section))return;
    rememberProfilePosition(actionTarget);
    flushProfilePosition();
    Object.assign(state,FILTER_DEFAULTS,{family:origin.family,menuSection:section,scope:'all',selectedId:null,visible:PAGE_STEP,pendingDish:'',savedGroup:'',scrollY:0});
    syncUrl({push:true,depth:0,sectionReturn:{id:origin.id,section}});
    renderAll();focusSearchResults();
  } else if (action === 'pair-dish') {
    const origin=state.entries.find(entry=>entry.id===state.selectedId);
    const dishId=actionTarget.dataset.dish;
    if (!origin || !actionTarget.isConnected || actionTarget.disabled || profileBackPending ||
        !state.food.some(dish=>dish.id===dishId) || !origin.pairings?.restaurant?.some(pair=>pair.dishId===dishId)) return;
    rememberProfilePosition(actionTarget);
    flushProfilePosition();
    if(studyRound)closeStudy();
    selectedDishPriceContext=null;selectedGenericDayFoodContext=null;state.dish = dishId; state.dishLegacy='';
    state.family = 'All'; state.category = 'All'; state.scope = 'all'; state.query = ''; state.flavor = ''; state.menu = ''; state.menuSection = ''; state.strengthScope = ''; state.trainingOnly = false; state.trainingField = ''; state.ingredientsOnly=false; state.tastingOnly=false; state.tastingStage=''; state.confidence = 'All'; state.pairingsOnly = false; state.caveatsOnly = false;
    state.selectedId = null; state.visible = PAGE_STEP; state.scrollY = 0; state.pendingDish = '';
    syncUrl({ push: true, depth: 0, pairingReturn:{id:origin.id,dish:dishId} }); renderAll();
    elements.dishSelect.focus({preventScroll:true});
    elements.dishSelect.scrollIntoView?.({block:'start',behavior:'instant'});
  }
}

function handleChange(event) {
  if(event.target.id==='programReferenceSelect'){
    renderProgramReferenceChooser();return;
  }
  if (event.target.id === 'backupInput') { restoreSaved(event.target); return; }
  if(event.target.id==='tableDrinkSelect'){
    const field=event.target;
    if(!validTableDrinkPicker(field,field.value,{allowEmpty:true})){field.value=tablePairing?.drink||'';return;}
    tablePairing.drink=field.value;document.querySelector('#tableDrinkOpen').disabled=!field.value;syncUrl();return;
  }
  if(event.target.id==='tablePairingSelect'){
    const details=document.querySelector('#tablePairing');
    if(!tablePairing||details.hidden||!details.open||state.selectedId||studyRound||event.target.disabled)return;
    const second=event.target.value;
    if(second&&(second===state.dish||!state.food.some(d=>d.id===second&&d.status==='listed')))return;
    tablePairing={primary:state.dish,second,open:true,visible:TABLE_PAIRING_STEP,query:tablePairing.query||'',
      ...(second&&tablePairing.second===second&&tablePairing.regularOptionsOpen===second?{regularOptionsOpen:second}:{}),
      ...(second&&tablePairing.second===second&&tablePairing.regularPricesOpen===second?{regularPricesOpen:second}:{})};
    if(searchTimer)renderLibrary();else renderTablePairing(getFiltered());
    syncUrl();return;
  }
  if(event.target.id==='referenceExploreScope'){
    const origin=state.entries.find(entry=>entry.id===state.selectedId);
    const details=elements.profilePanel.querySelector('#profileAdditionalExplore');
    const select=details?.querySelector('#referenceExploreScope');
    if(!origin||studyRound||profileBackPending||closingProfile||!details?.open||select!==event.target||!select.isConnected)return;
    const dish=select.value;
    if(![...select.options].some(option=>option.value===dish&&!option.disabled)||!setReferenceExploreDish(details,origin,dish)){
      select.value=details.dataset.referenceDish||'';return;
    }
    clearReferenceExplorePending(details);rememberProfilePosition(select);flushProfilePosition();return;
  }
  if(event.target.id==='profilePairingJumpSelect'){
    const controls=profilePairingNavControls();
    if(controls&&event.target===controls.select&&controls.select.isConnected){
      if(controls.select.value&&!controls.target(controls.select.value))controls.select.value='';
      setProfilePairingNavActive(controls,'');controls.jump.disabled=!controls.select.value;
      rememberProfilePosition(controls.select);flushProfilePosition();
    }
    return;
  }
  if (event.target.id === 'compareDishSelect') {
    const output=elements.profilePanel.querySelector('#compareOutput');
    if (output && !output.hidden && !event.target.disabled) {
      const choice=event.target.value;
      if (event.target===output.querySelector('#compareDishSelect')&&validCompareDish(choice)===choice&&[...event.target.options].some(option=>option.value===choice)) {
        output.dataset.compareDish=choice;
        refreshComparisonDish(output);
        refreshCompareCandidateScope({followChoice:true});
        checkpointComparisonPosition();
      }else event.target.value=validCompareDish(output.dataset.compareDish);
    }
    return;
  }
  if (event.target.id === 'savedGroupSelect') {
    state.savedGroup = event.target.value;
    state.visible = PAGE_STEP; cancelSearch(); syncUrl({clearLabelCandidateReturn:state.savedGroup!==groupKey(LABEL_CHECK_GROUP)}); renderLibrary();
    return;
  }
  if (event.target === elements.shortcutToggle) {
    state.shortcuts = event.target.checked;
    persistPreferences('shortcuts');
    updateShortcutUI();
    updateStorageStatus();
    return;
  }
  if (event.target === elements.dishSelect) {
    selectedDishPriceContext=null;selectedGenericDayFoodContext=null;state.dish = event.target.value; state.pendingDish = ''; state.dishLegacy='';
  } else if (event.target === elements.flavorSelect) {
    state.flavor = event.target.value;
  } else if (event.target === elements.menuSelect) {
    state.menu = event.target.value;
  } else if (event.target === elements.menuSectionSelect) {
    state.menuSection=Object.hasOwn(BEVERAGE_MENU_SECTIONS,event.target.value)?event.target.value:'';
  } else if (event.target === elements.strengthScopeSelect) {
    state.strengthScope = event.target.value;
  } else if (event.target === elements.confidenceSelect) {
    state.confidence = event.target.value;
  } else if (event.target === elements.sortSelect) {
    state.sort = event.target.value;
    persistPreferences('sort');
    updateStorageStatus();
  } else if (event.target === elements.pairingsOnly) {
    state.pairingsOnly = event.target.checked;
  } else if (event.target === elements.caveatsOnly) {
    state.caveatsOnly = event.target.checked;
  } else if (event.target === elements.trainingOnly) {
    state.trainingOnly = event.target.checked;
    if(state.trainingOnly){state.ingredientsOnly=false;state.tastingOnly=false;state.tastingStage='';}
    if (!state.trainingOnly) state.trainingField = '';
    cancelSearch();
  } else if (event.target.id==='additionalTastingOnly') {
    if(event.target.checked){
      state.trainingOnly=false;state.trainingField='';state.ingredientsOnly=false;
      state.tastingOnly=true;state.tastingStage=ADDITIONAL_TASTING_SCOPE;
    } else if(additionalTastingSelected()){
      state.tastingOnly=false;state.tastingStage='';
    }
    cancelSearch();
  } else if (event.target.id==='tastingStageSelect' && state.tastingOnly) {
    state.tastingStage=TASTING_SEARCH_SCOPES.includes(event.target.value)?event.target.value:'';
    cancelSearch();
  } else if (event.target === elements.trainingFieldSelect && state.trainingOnly) {
    state.trainingField = Object.hasOwn(TRAINING_FIELDS,event.target.value) ? event.target.value : '';
    cancelSearch();
  } else {
    return;
  }
  state.visible = PAGE_STEP;
  syncUrl();
  renderLibrary();
}

function applyDisplayPreferences(defaults) {
  // The active sort belongs to the current collection/history entry. Device
  // defaults determine fresh launches, not someone else's active route.
  const combined={...defaults,...pendingPreferenceEdits};
  state.density=combined.density;
  state.shortcuts=combined.shortcuts;
}
function persistPreferences(key) {
  pendingPreferenceEdits[key]=state[key];
  const saved=patchPreferences(pendingPreferenceEdits);
  if(saved) {
    for(const field of Object.keys(pendingPreferenceEdits))delete pendingPreferenceEdits[field];
    applyDisplayPreferences(saved);
    document.body.dataset.density=state.density;
    renderDensityControl();
    updateShortcutUI();
  }
}
function updateShortcutUI() {
  elements.shortcutToggle.checked = state.shortcuts;
  document.querySelector('.command-search kbd').hidden = !state.shortcuts;
  document.querySelectorAll('[data-action="random"]').forEach(button => {
    if (state.shortcuts && !studyRound) button.setAttribute('aria-keyshortcuts', 'R');
    else button.removeAttribute('aria-keyshortcuts');
  });
  if (state.shortcuts) elements.searchInput.setAttribute('aria-keyshortcuts', '/');
  else elements.searchInput.removeAttribute('aria-keyshortcuts');
}
function setFilterDrawer(open, { restoreFocus = false } = {}) {
  elements.filterDrawer.classList.toggle('is-open', open);
  elements.filterDrawer.setAttribute('aria-hidden', String(!open));
  elements.filterDrawer.inert = !open;
  elements.filterDrawer.toggleAttribute('inert', !open);
  elements.filterToggle.setAttribute('aria-expanded', String(open));
  if(open)renderProgramReferenceChooser();
  if (restoreFocus) elements.filterToggle.focus({ preventScroll: true });
}
function profileTabStops() {
  return [...elements.profilePanel.querySelectorAll('button, a[href], summary, input, select, textarea, [tabindex]')].filter(node => {
    if (node.matches(':disabled, input[type="hidden"], [tabindex="-1"]') ||
      (node.hasAttribute('tabindex') && node.tabIndex < 0) ||
      node.closest('[hidden], [inert], [aria-hidden="true"]') || !node.getClientRects().length) return false;
    for (let parent = node.parentElement; parent && parent !== elements.profilePanel; parent = parent.parentElement) {
      if (parent.matches('details:not([open])') && !parent.querySelector(':scope > summary')?.contains(node)) return false;
    }
    return true;
  });
}

function handleKeydown(event) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
  if (event.target.closest?.('.rolodex') && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    const next = ['ArrowRight', 'ArrowDown'].includes(event.key);
    spinRolodex(event.key === 'Home' ? -rolodexIndex : event.key === 'End' ? ROLODEX.length - 1 - rolodexIndex : next ? 1 : -1);
    return;
  }
  if (state.selectedId && event.key === 'Tab') {
    const focusable = profileTabStops();
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && (document.activeElement === first || !elements.profilePanel.contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !elements.profilePanel.contains(document.activeElement))) { event.preventDefault(); first?.focus(); }
  }
  if (state.shortcuts && !event.repeat && event.key === '/' && !isTypingTarget(event.target) && !state.selectedId) {
    event.preventDefault();
    elements.searchInput.focus();
    elements.searchInput.select();
  }
  if (event.key === 'Escape' && studyRound && !state.selectedId && event.target.closest?.('#studyPanel')) {
    event.preventDefault(); closeStudy({ restoreFocus: true }); return;
  }
  if (event.key === 'Escape' && !state.selectedId && elements.filterDrawer.classList.contains('is-open')
    && (elements.filterDrawer.contains(event.target) || event.target === elements.filterToggle)) {
    event.preventDefault(); setFilterDrawer(false, { restoreFocus: true }); return;
  }
  if (event.key === 'Escape' && state.selectedId) {
    const chooser = elements.profilePanel.querySelector('#profileSections');
    if (chooser?.open && chooser.contains(event.target)) {
      event.preventDefault();
      chooser.open = false;
      chooser.querySelector('summary')?.focus({preventScroll:true});
      return;
    }
    closeProfile();
  }
  if (state.shortcuts && !event.repeat && !studyRound && (event.key === 'r' || event.key === 'R') && !isTypingTarget(event.target) && !state.selectedId) {
    openRandomProfile();
  }
}

function renderAll({ fromHistory = false } = {}) {
  elements.searchInput.value = state.query;
  elements.dishSelect.value = state.dish;
  elements.flavorSelect.value = state.flavor;
  elements.menuSelect.value = state.menu;
  elements.menuSectionSelect.value=state.menuSection;
  elements.strengthScopeSelect.value = state.strengthScope;
  elements.confidenceSelect.value = state.confidence;
  elements.sortSelect.value = state.sort;
  elements.pairingsOnly.checked = state.pairingsOnly;
  elements.caveatsOnly.checked = state.caveatsOnly;
  elements.trainingOnly.checked = state.trainingOnly;
  renderLibrary();

  if (state.selectedId) {
    restoreNamedStudyInspection();
    renderProfile(state.selectedId, { fromHistory });
  } else {
    hideProfile({ restoreScroll: false });
  }
}

// Keep the same return control; a shared-note detour places it next to the
// existing shared results rather than after all of their lengthy cards.
function refreshExplorationReturn(){
  const button=document.querySelector('[data-action="return-pairing-profile"]');
  if(!button)return;
  const origin=explorationReturnEntry(),marker=history.state?.voodoo?.referenceExploreReturn;
  const nav=document.querySelector('#tablePairingResultsNavigation'),table=document.querySelector('#tablePairing');
  const title=document.querySelector('#tablePairingResultsTitle'),note=document.querySelector('#tableReferenceScopeNote');
  // A malformed history could retain a valid older return alongside an
  // invalid shared marker. Do not read its count from that unrelated origin.
  const choice=origin&&marker?.second&&origin.id===marker.id&&referenceExploreKey(origin)===marker.key&&
    referenceExploreReturnMatches(marker)&&referenceExploreChoices(origin,marker.stage,marker.dish+'|'+marker.second).find(option=>option.note===marker.note);
  const shared=Boolean(choice&&!nav.hidden);
  button.hidden=!origin||Boolean(marker?.second&&!shared);
  const comparison=origin&&!studyRound&&comparisonStudyReturnMatches(history.state?.voodoo?.comparisonStudyReturn,location.pathname+location.search);
  const label=origin?(comparison?'Return to comparison':'Return to '+origin.name):'';
  if(button.querySelector('span').textContent!==label)button.querySelector('span').textContent=label;
  if(shared){
    if(button.parentElement!==nav||button.previousElementSibling!==title)title.after(button);
    const heading=choice.count+' shared review matches';
    const context='Both dishes · '+marker.note+' · '+marker.stage+'. Main catalog below is filtered by the first dish, not both.';
    if(title.textContent!==heading)title.textContent=heading;
    if(note.textContent!==context)note.textContent=context;
    title.setAttribute('aria-describedby','tablePairingCount tableReferenceScopeNote');note.hidden=false;
  }else{
    if(button.previousElementSibling!==table)table.insertAdjacentElement('afterend',button);
    if(title.textContent!=='Shared drinks')title.textContent='Shared drinks';
    title.setAttribute('aria-describedby','tablePairingCount');note.hidden=true;
  }
}

// Only the explicitly opened public program route may offer its origin.
function programReturnMatches(marker){
  return Boolean(marker?.id&&marker.query===state.query&&!state.selectedId&&!state.pendingDish&&state.scope==='all'&&
    Object.entries(FILTER_DEFAULTS).every(([key,value])=>key==='query'||state[key]===value)&&
    getDailyDrinkSpecialRows(marker.query).length&&getBeverageProgramContext(state.entries.find(entry=>entry.id===marker.id)).some(note=>note.programQuery===marker.query));
}
function explorationReturnEntry() {
  if(state.selectedId)return null;
  const snapshot=history.state?.voodoo;
  const compareStudy=!studyRound&&history.length>=2&&comparisonStudyReturnMatches(snapshot?.comparisonStudyReturn,location.pathname+location.search);
  if(compareStudy)return state.entries.find(entry=>entry.id===compareStudy.left)||null;
  const labelQueue=snapshot?.labelQueueReturn;
  if(labelQueue?.id&&state.scope==='favorites'&&(state.savedGroup===labelQueue.group||
      !state.savedGroup&&!state.groups.some(group=>groupKey(group.name)===labelQueue.group))){
    return state.entries.find(entry=>entry.id===labelQueue.id)||null;
  }
  const tasting=snapshot?.palateReturn;
  if(palateReturnMatches(tasting)){
    const entry=state.entries.find(item=>item.id===tasting.id&&item.family===tasting.family);
    if(entry&&palateExplorationOptions(entry,tasting.dish||'').some(option=>option.note===tasting.note))return entry;
  }
  const reference=snapshot?.referenceExploreReturn;
  if(referenceExploreReturnMatches(reference)){
    const entry=state.entries.find(item=>item.id===reference.id&&item.family===reference.family);
    const scope=reference.second?reference.dish+'|'+reference.second:reference.dish||'';
    if(entry&&referenceExploreKey(entry)===reference.key&&(!reference.dish||referenceExploreDish(entry)?.id===reference.dish)&&
       (!reference.second||hasExactTablePairing(entry,reference.dish,reference.second))&&
       referenceExploreChoices(entry,reference.stage,scope).some(option=>option.note===reference.note))return entry;
  }
  const program=snapshot?.programReturn;
  if(programReturnMatches(program))return !studyRound?state.entries.find(entry=>entry.id===program.id)||null:null;
  const section=snapshot?.sectionReturn;
  if(section?.section===state.menuSection&&section?.id){
    const entry=state.entries.find(item=>item.id===section.id);
    if(getBeverageMenuSections(entry).includes(section.section))return entry;
  }
  const origin=snapshot?.pairingReturn;
  if(!origin||origin.dish!==state.dish)return null;
  return state.entries.find(entry=>entry.id===origin.id && entry.pairings?.restaurant?.some(pair=>pair.dishId===origin.dish)) || null;
}

// This marker is per history entry and valid only for the deliberate
// unfiltered menu non-alcoholic detour, never a shared/direct URL.
function validNonalcoholicReturn(marker,targetRoute){
  if(state.selectedId||state.pendingDish||state.foodUnavailable||state.scope!=='all'||state.menu!=='listed'||state.strengthScope!=='menu-nonalcoholic'||
     Object.entries(FILTER_DEFAULTS).some(([key,value])=>key!=='menu'&&key!=='strengthScope'&&state[key]!==value)||
     !marker||typeof marker.originRoute!=='string'||marker.originRoute.length>1200||marker.targetRoute!==targetRoute)return null;
  const dish=state.food.find(item=>item.id===marker.dish&&item.status==='listed');
  if(!dish||dishNonalcoholicCount(dish.id)!==0||!menuNonalcoholicCount())return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||
       resolveDishRoute(origin.searchParams.get('dish'),state.food).dish!==dish.id)return null;
  }catch{return null;}
  return dish;
}
function nonalcoholicReturnDish(){
  if(history.length<2||studyRound)return null;
  const current=location.pathname+location.search;
  if(routeUrl(location.pathname,state)!==current)return null;
  return validNonalcoholicReturn(history.state?.voodoo?.nonalcoholicReturn,current);
}

function renderLibrary() {
  settlePendingSearch();
  if(selectedDishPriceContext?.id!==(state.dish||state.pendingDish))selectedDishPriceContext=null;
  selectedGenericDayFoodContext=restoredGenericDayFoodContext(selectedGenericDayFoodContext);
  if (state.scope !== 'favorites' || (state.savedGroup && !activeSavedGroup())) state.savedGroup = '';
  const navigationCounts = createNavigationCounts();
  const results = getFiltered(navigationCounts);
  selectionDishCounts=navigationCounts.dishes;
  updateDishOptionCounts(selectionDishCounts);
  for(const option of elements.flavorSelect.options){
    const text=(option.value||'Any profile')+' ('+(navigationCounts.flavors.get(option.value)||0)+')';
    if(option.textContent!==text)option.textContent=text;
  }
  const sensoryScopeNotice=document.querySelector('#sensoryScopeNotice');
  const impressionSelected=['Sweet notes','Dry impressions'].includes(state.flavor);
  const combinedReferenceFilter=Boolean(state.flavor)&&additionalTastingSelected();
  const notice=[combinedReferenceFilter?'Flavor filter uses the primary profile tasting notes, separate from additional review matches.':'',
    impressionSelected?'Sensory impressions from recorded tasting notes, not sugar content or measured sweetness.':''].filter(Boolean).join(' ');
  if(sensoryScopeNotice.textContent!==notice)sensoryScopeNotice.textContent=notice;
  sensoryScopeNotice.hidden=!notice;
  if(notice)elements.flavorSelect.setAttribute('aria-describedby','sensoryScopeNotice');
  else elements.flavorSelect.removeAttribute('aria-describedby');
  for(const option of elements.strengthScopeSelect.options){
    const label=option.value?STRENGTH_SCOPES[option.value]:'Any evidence';
    const text=label+' ('+(navigationCounts.strengths.get(option.value)||0)+')';
    if(option.textContent!==text)option.textContent=text;
  }
  for(const option of elements.menuSelect.options){
    const text=MENU_STATUS_LABELS[option.value]+' ('+(navigationCounts.menuStatuses.get(option.value)||0)+')';
    if(option.textContent!==text)option.textContent=text;
  }
  const menuSectionFilter=document.querySelector('#menuSectionFilter');
  menuSectionFilter.hidden=!state.menuSection&&!['All','Cocktail','Wine'].includes(state.family);
  const select=elements.menuSectionSelect;
  // Avoid filling the iPhone selector with unrelated sections. A retained
  // explicit section remains visible after switching families for recovery.
  const keys=['',...Object.keys(BEVERAGE_MENU_SECTIONS).filter(key=>state.family==='All'||beverageMenuSectionFamily(key)===state.family||key===state.menuSection)];
  if(keys.join('|')!==[...select.options].map(option=>option.value).join('|')){
    select.replaceChildren(...keys.map(key=>{const option=document.createElement('option');option.value=key;return option;}));
  }
  select.value=state.menuSection;
  const menuSectionScope=document.querySelector('#menuSectionScope');
  const serviceWindow=BEVERAGE_SERVICE_WINDOWS[state.menuSection];
  const serviceText=serviceWindow?serviceWindow+' Checked '+beverageMenuSectionServiceCheckedAt(state.menuSection)+'; confirm current service.':'Dated menu sections, not current hours or stock.';
  if(menuSectionScope.textContent!==serviceText)menuSectionScope.textContent=serviceText;
  updateHappyHourRateVisibility('beverageHappyHourRates',state.menuSection==='happy-hour');
  for(const option of select.options){
    const label=option.value?BEVERAGE_MENU_SECTIONS[option.value]:'Any menu section';
    const text=label+' ('+(navigationCounts.menuSections.get(option.value)||0)+')';
    if(option.textContent!==text)option.textContent=text;
  }
  elements.trainingOnly.checked=state.trainingOnly;
  const additionalSelected=additionalTastingSelected();
  document.querySelector('#additionalTastingOnly').checked=additionalSelected;
  const additionalLabel=document.querySelector('#additionalTastingLabel');
  const countLabel='Additional tasting references'+(!additionalSelected&&!state.pendingDish?' ('+(navigationCounts.additionalReferenceCount||0)+')':'');
  if(additionalLabel.textContent!==countLabel)additionalLabel.textContent=countLabel;
  const reviewStage=additionalSelected&&state.tastingStage!==ADDITIONAL_TASTING_SCOPE?state.tastingStage.slice('Additional '.length):'';
  elements.searchInput.placeholder = state.trainingOnly ? 'Search original training sheets…' : state.ingredientsOnly ? 'Recorded ingredient words…' : additionalSelected ? (reviewStage?'Additional '+reviewStage+' words…':'Independent tasting words…') : state.tastingOnly ? 'Recorded tasting words…' : 'Drink, flavor, price, dish…';
  elements.searchInput.setAttribute('aria-label',state.trainingOnly ? 'Search original training sheets' : state.ingredientsOnly ? 'Search recorded ingredient references' : additionalSelected ? (reviewStage?'Search additional '+reviewStage+' notes':'Search additional tasting references') : state.tastingOnly ? 'Search recorded tasting notes' : 'Search the drink library');
  if(state.trainingOnly||state.ingredientsOnly||state.tastingOnly)elements.searchInput.removeAttribute('aria-describedby');
  else elements.searchInput.setAttribute('aria-describedby','strengthSearchHint');
  const ingredientControl=document.querySelector('#ingredientSearchControl');
  ingredientControl.hidden=!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly&&!normalizeText(state.query);
  const ingredientButton=ingredientControl.querySelector('[data-action="ingredient-search"]');
  ingredientControl.querySelector('[data-action="broad-search"]').setAttribute('aria-pressed',String(!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly));
  ingredientButton.setAttribute('aria-pressed',String(state.ingredientsOnly));
  const ingredientNote=document.querySelector('#ingredientSearchNote'),exactIngredient=(state.ingredientsOnly||state.trainingOnly&&state.trainingField==='ingredients')&&isQuotedWordQuery(state.query);
  ingredientNote.hidden=!state.ingredientsOnly&&!exactIngredient;
  const ingredientScope=(exactIngredient&&availableIngredientQuestionReturn()?.alternative?'One word group only, not both. ':'')+(exactIngredient&&!results.length?'No recorded match in this selection is not evidence of absence. ':'')+(exactIngredient?'Exact words in '+(state.trainingOnly?'original training Ingredients':'recorded ingredients')+' (quoted search). Remove quotes for word-start search. ':'')+'Recorded ingredients may be incomplete or from different recipe versions; not allergen verification.';
  if(ingredientNote.textContent!==ingredientScope)ingredientNote.textContent=ingredientScope;
  ingredientControl.querySelector('[data-action="tasting-search"]').setAttribute('aria-pressed',String(state.tastingOnly));
  ingredientControl.querySelector('[data-action="training-mode"]').setAttribute('aria-pressed',String(state.trainingOnly));
  const trainingLabel=document.querySelector('#trainingModeLabel');
  const trainingLabelText='Training'+(!state.trainingOnly&&!state.pendingDish?' ('+(navigationCounts.trainingReferenceCount||0)+')':'');
  if(trainingLabel.textContent!==trainingLabelText)trainingLabel.textContent=trainingLabelText;
  trainingLabel.parentElement.setAttribute('aria-label',trainingLabelText+' · original source sheets');

  const tastingSearchNote=document.querySelector('#tastingSearchNote');
  tastingSearchNote.hidden=!state.tastingOnly;
  const tastingScopeCopy=(state.tastingOnly&&availableTastingQuestionReturn()?.alternative?'One word group only, not both. ':'')+(state.tastingOnly&&isQuotedWordQuery(state.query)&&!results.length?'No recorded match in this selection is not evidence of absence. ':'')+(additionalTastingSelected()?(isQuotedWordQuery(state.query)?'Exact words in separate review notes (quoted search). Remove quotes for word-start and body-range matching. Not verified venue taste or ingredients.':'Separate review word matches. Body, bodied and weight are equivalent when explicitly stated; size phrases match recorded body ranges, not finish length. Not verified venue taste or ingredients.'):(isQuotedWordQuery(state.query)?'Exact words in primary recorded tasting stages (quoted search). Remove quotes for word-start search. Omits negative clauses and unresolved identities; not verified venue taste or ingredients.':'Word beginnings in primary tasting stages, or choose Additional references for separate review notes. Omits negative clauses and unresolved identities; not verified venue taste or ingredients.'));
  if(tastingSearchNote.textContent!==tastingScopeCopy)tastingSearchNote.textContent=tastingScopeCopy;
  document.querySelector('#tastingStageControl').hidden=!state.tastingOnly;
  const tastingSelect=document.querySelector('#tastingStageSelect');
  tastingSelect.disabled=!state.tastingOnly;
  tastingSelect.value=state.tastingOnly?state.tastingStage:'';
  if(state.tastingOnly){
    for(const option of tastingSelect.options){
      const text=(option.value||'All stages')+' ('+(navigationCounts.tastingStages.get(option.value)||0)+')';
      if(option.textContent!==text)option.textContent=text;
    }
  }
  document.querySelector('#trainingFieldControl').hidden = !state.trainingOnly;
  elements.trainingFieldSelect.disabled = !state.trainingOnly;
  elements.trainingFieldSelect.value = state.trainingOnly ? state.trainingField : '';
  const focused = document.activeElement;
  const focusKey = ['family', 'category', 'scope', 'density'].find((key) => focused?.dataset?.[key]);
  const activeFilter = elements.activeFilters.contains(focused) && focused?.dataset?.filter;
  const emptyAction = elements.catalogDeck.contains(focused) && focused?.closest('.empty-state') && focused?.dataset?.action;
  const cardKey = elements.catalogDeck.contains(focused) ? ['drinkId', 'favoriteId'].find(key => focused?.dataset?.[key]) : null;
  const cardAttribute = cardKey === 'drinkId' ? 'data-drink-id' : 'data-favorite-id';
  const oldCardControls = cardKey ? [...elements.catalogDeck.querySelectorAll(`[${cardAttribute}]`)] : [];
  const cardIndex = oldCardControls.indexOf(focused);
  document.body.dataset.family = state.selectedId ? state.entries.find((entry) => entry.id === state.selectedId)?.family : state.family;
  document.body.dataset.density = state.density;
  const dish = state.food.find((item) => item.id === state.dish);
  const dishDetail = document.querySelector('#selectedDish');
  dishDetail.hidden = !dish;
  const dishDetailMarkup = dish ? `<h2 id="selectedDishTitle" tabindex="-1">${escapeHtml(dish.name)}</h2><button type="button" class="text-button dish-results-jump" data-action="dish-results-jump" data-dish="${escapeAttribute(dish.id)}"></button>${legacyDishNotice(dish)}<p>${escapeHtml(dish.components)}</p><small>${dish.menuSection?escapeHtml(dish.menuSection)+' · ':''}${escapeHtml(dish.service)} · Menu checked ${escapeHtml(dish.checkedAt)} · ${dishSuggestionCount(dish.id)} in full library</small>${regularDishPricesMarkup(dish)}${dishNonalcoholicMarkup(dish)}${dishMenuContextMarkup(dish)}${dishServiceEvidenceMarkup(dish,{selected:true})}${dishMenuLinksMarkup(dish)}` : '';
  // Ordinary query/family changes must not close a source disclosure or
  // destroy its focused link while the exact selected dish is unchanged.
  if(renderedDishDetailMarkup!==dishDetailMarkup){
    renderedDishDetailMarkup=dishDetailMarkup;dishDetail.innerHTML=dishDetailMarkup;
  }
  const dishResultsJump=dishDetail.querySelector('[data-action="dish-results-jump"]');
  if(dishResultsJump){
    const label=results.length?'View '+results.length+' matching profile'+(results.length===1?'':'s')+' ↓':'View no-match options ↓';
    if(dishResultsJump.textContent!==label)dishResultsJump.textContent=label;
  }
  const naReturn=document.querySelector('[data-action="return-nonalcoholic-dish"]');
  const naOrigin=nonalcoholicReturnDish(),naLabel=naOrigin?'Return to '+naOrigin.name:'';
  naReturn.hidden=!naOrigin;
  if(naReturn.querySelector('span').textContent!==naLabel)naReturn.querySelector('span').textContent=naLabel;

  const lookup = document.querySelector('#dishLookup');
  lookup.hidden = state.foodUnavailable;
  updateDishLookupJump();
  if (lookup.open && !lookup.hidden) renderDishLookup({syncStudy:false});
  renderTablePairing(results);
  refreshExplorationReturn();
  renderDishExamples(results);
  renderFamilyTabs(navigationCounts.families);
  renderCategories(navigationCounts.categories);
  renderStyleGuide();
  renderStageHeader(results);
  const breadcrumb=document.querySelector('#libraryBreadcrumbs'),breadcrumbHtml=breadcrumbMarkup();
  if(renderedLibraryBreadcrumbMarkup!==breadcrumbHtml||!breadcrumb.firstElementChild){
    breadcrumb.innerHTML=breadcrumbHtml;renderedLibraryBreadcrumbMarkup=breadcrumbHtml;
  }
  if (rolodexFamily !== state.family) {
    const index = ROLODEX.findIndex((card) => card.family === state.family);
    if (index >= 0) rolodexIndex = index;
    rolodexFamily = state.family;
    renderRolodex();
  }
  renderScopeTabs();
  renderCollectionTools();
  elements.sortSelect.disabled = state.scope === 'recent';
  elements.sortSelect.title = state.scope === 'recent' ? 'Newest viewed first' : '';
  renderActiveFilters();
  document.querySelector('[data-action="edit-search"]').textContent=normalizeText(state.query)?'Edit search':'Search selection';
  const searchScopeNotice = document.querySelector('#searchScopeNotice');
  const narrowed = state.scope !== 'all' || Boolean(state.pendingDish)
    || Object.entries(FILTER_DEFAULTS).some(([key,value]) => key !== 'query' && key !== 'trainingOnly' && key !== 'trainingField' && key !== 'ingredientsOnly' && key !== 'tastingOnly' && key !== 'tastingStage' && state[key] !== value);
  searchScopeNotice.hidden = !normalizeText(state.query) || !narrowed;
  searchScopeNotice.querySelector('button').textContent = state.trainingOnly ? 'Search all training sheets' : state.ingredientsOnly ? 'Search all ingredient references' : state.tastingOnly ? (additionalTastingSelected()?(state.tastingStage===ADDITIONAL_TASTING_SCOPE?'Search all additional references':'Search all profiles in this review stage'):'Search all tasting notes') : 'Search all drinks';
  renderResults({ results, navigationCounts });
  syncStudySelection(results,navigationCounts);
  refreshCompareLibrarySelection(results);
  renderDensityControl();
  updateShortcutUI();
  updateFavoriteUI();
  const noResults = results.length === 0;
  document.querySelectorAll('[data-action="random"]').forEach((button) => { button.disabled = noResults; });
  if (focusKey && !focused.isConnected) {
    [...document.querySelectorAll(`[data-${focusKey}]`)].find((node) => node.dataset[focusKey] === focused.dataset[focusKey])?.focus({ preventScroll: true });
  } else if (activeFilter && !focused.isConnected && !state.selectedId && !elements.catalogDeck.hidden) {
    // A cross-tab edit can remove the selected Saved group. Don't leave
    // keyboard focus on the document body or focus an unrelated chip.
    elements.resultCount.focus({preventScroll:true});
  } else if (emptyAction && !focused.isConnected && !state.selectedId && !elements.catalogDeck.hidden) {
    // The old recovery action may now have a different scope; don't focus it
    // as though it were the same choice.
    elements.resultCount.focus({preventScroll:true});
  } else if (cardKey && !focused.isConnected && !state.selectedId && !elements.catalogDeck.hidden) {
    const controls = [...elements.catalogDeck.querySelectorAll(`[${cardAttribute}]`)];
    const target = controls.find(node => node.dataset[cardKey] === focused.dataset[cardKey])
      || controls[Math.max(0, Math.min(cardIndex, controls.length - 1))] || elements.resultCount;
    target.focus({ preventScroll: true });
  }
  return results;
}

// Update counts and selection in place; typing and cross-tab changes must not
// replace focused navigation controls or reset the horizontal mobile rack.
function updateNavigationCount(button,count,active,label) {
  const text=String(count);
  const badge=button.querySelector('[data-nav-count]');
  if (badge.textContent!==text) badge.textContent=text;
  const accessibleLabel=`${label}, ${count} matching profile${count===1?'':'s'}`;
  if (button.getAttribute('aria-label')!==accessibleLabel) button.setAttribute('aria-label',accessibleLabel);
  button.classList.toggle('is-active',active);
  if (button.getAttribute('aria-pressed')!==String(active)) button.setAttribute('aria-pressed',String(active));
}

function renderFamilyTabs(counts) {
  if (!elements.familyTabs.children.length) {
    elements.familyTabs.innerHTML = FAMILY_ORDER.map((family) => `
      <button class="family-tab" data-family="${escapeAttribute(family)}" aria-pressed="false">
        <span class="family-tab__index">${family === 'All' ? '00' : String(FAMILY_ORDER.indexOf(family)).padStart(2, '0')}</span>
        <span class="family-tab__name">${escapeHtml(family)}</span>
        <span class="family-tab__count" data-nav-count></span>
      </button>`).join('');
  }
  document.querySelector('#familyCountHint').hidden = (counts.get('All')||0)===state.entries.length;
  for (const button of elements.familyTabs.children) {
    const family=button.dataset.family;
    updateNavigationCount(button,counts.get(family)||0,state.family===family,family==='All'?'All families':family);
  }
}

function renderCategories(counts) {
  const key = state.family;
  document.querySelector('.category-browser').hidden = state.family === 'All' && state.category === 'All';
  if (renderedCategories !== key) {
    renderedCategories = key;
    const categories = getCategories(state.entries, state.family);
    const spiritOrder = ['Vodka', 'Gin', 'Rum', 'Aperitif', 'Tequila', 'Mezcal', 'Liqueur'];
    if (state.family === 'Spirit') categories.sort((a, b) => {
      const rank = (name) => spiritOrder.includes(name) ? spiritOrder.indexOf(name) : spiritOrder.length;
      return rank(a.name) - rank(b.name) || a.name.localeCompare(b.name);
    });
    document.querySelector('#categoryHeading').textContent = state.family === 'Spirit' ? 'Spirits · Menu sections' : 'Browse categories';
    elements.categoryTabs.innerHTML = ['All',...categories.map(category=>category.name)].map(name=> {
      const label=name === 'Aperitif' ? 'Aperitifs' : name === 'Liqueur' && state.family === 'Spirit' ? 'Other liqueurs' : name;
      return `<button class="category-tab" data-category="${escapeAttribute(name)}" aria-pressed="false"><span class="category-tab__name">${escapeHtml(label)}</span> <span data-nav-count></span></button>`;
    }).join('');
  }
  for (const button of elements.categoryTabs.children) {
    const name=button.dataset.category;
    updateNavigationCount(button,counts.get(name)||0,state.category===name,name==='All'?'All categories':button.querySelector('.category-tab__name').textContent);
  }
}

function styleQuestionProspect(){
  return programReferenceChooserAllowed()&&!exactDrinkQuestion()?exactStyleGuideQuestion(state.query):null;
}
function renderStyleGuide() {
  const details=document.querySelector('#styleGuide'),button=document.querySelector('#styleQuestionJump'),question=styleQuestionProspect();
  const guides=question?[question]:getStyleGuides(state.family,state.category);
  const key=JSON.stringify([state.family,state.category,question?.id||'']);
  button.hidden=!question;button.disabled=!question;button.dataset.guide=question?.id||'';button.dataset.query=question?state.query:'';
  const label=question?'General style guide · '+question.title+' · keep drink filters':'';
  if(button.textContent!==label)button.textContent=label;
  details.hidden=!guides.length;details.dataset.questionGuide=question?.id||'';
  const styleStart=details.querySelector('[data-action="study-start-style"]');styleStart.hidden=Boolean(question);
  const heading=document.querySelector('#styleGuideSummary');const title=question?'General style guide · '+question.title:'Style guide';
  if(heading.textContent!==title)heading.textContent=title;
  if (details.dataset.selection===key) return;
  details.dataset.selection=key;
  details.open=false;
  const count=getStyleStudyCards(state.family,state.category).length;
  styleStart.textContent=`Practice styles (${count})`;
  styleStart.disabled=Boolean(question)||!count||Boolean(studyRound);
  const content=document.querySelector('#styleGuideTopics');
  content.innerHTML=guides.length ? `<p class="style-guide-scope">General category education, not confirmation of any venue bottle or product compliance. For specific flavor and strength references, open an individual profile.</p>
    ${guides.map(guide=>`<section class="style-guide-topic"><h3${question?' id="styleGuideQuestionTitle" tabindex="-1"':''}>${escapeHtml(guide.title)}</h3>
      <dl>${guide.points.map(([label,description])=>`<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(description)}</dd></div>`).join('')}</dl>
      <p class="style-guide-sources">Sources checked ${guide.checkedAt||STYLE_GUIDES_CHECKED_AT}:${guide.sources.map(source=>` <a href="${escapeAttribute(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)} ↗</a>`).join('')}</p>
    </section>`).join('')}` : '';
}

// A named source is not a matching catalog card. When it is the only
// answer, label it as a reference instead of reporting a misleading zero
// followed by a second empty-state message.
function sourceOnlyReferenceLabel(){
  if(drinkQuestionProspect())return 'Exact drink reference';
  const food=foodProgramQueryProspect();
  if(food?.kind==='dish-price'||food?.kind==='dish-detail')return 'Exact menu reference';
  if(styleQuestionProspect())return 'General style guide';
  const tasting=tastingQuestionProspect();if(tasting&&!tasting.blocked)return isAdditionalTastingScope(tasting.stage)?'Independent tasting reference search':'Tasting reference search';
  const ingredient=ingredientQuestionProspect();if(ingredient&&!ingredient.blocked)return ingredient.corpus==='training'?'Original training ingredient search':'Ingredient reference search';
  return '';
}
function renderStageHeader(filtered) {
  const scopeLabels = { all: 'Full collection', favorites: 'Saved collection', recent: 'Recently viewed' };
  const kicker = state.category !== 'All' ? `${state.family === 'Spirit' ? 'Spirits' : state.family} collection` : scopeLabels[state.scope] || 'Collection';
  const title = state.category !== 'All' ? state.category : state.family === 'All' ? 'The Bar' : state.family === 'Spirit' ? 'Spirits' : state.family === 'Cocktail' ? 'Cocktails' : state.family;
  if(elements.stageKicker.textContent!==kicker)elements.stageKicker.textContent=kicker;
  if(elements.stageTitle.textContent!==title)elements.stageTitle.textContent=title;

  const descriptors = [];
  if (state.category !== 'All') descriptors.push(state.category);
  if (state.scope === 'favorites' && activeSavedGroup()) descriptors.push(activeSavedGroup().name);
  if(state.menuSection){
    const serviceWindow=BEVERAGE_SERVICE_WINDOWS[state.menuSection];
    descriptors.push(serviceWindow&&studyRound?.mode!=='price'?serviceWindow+' Checked '+beverageMenuSectionServiceCheckedAt(state.menuSection)+'; confirm current service.':BEVERAGE_MENU_SECTIONS[state.menuSection]);
  }
  if(!state.menuSection&&state.family==='Whiskey'&&state.category==='Bourbon')
    descriptors.push(BOURBON_BASH_GROUP_NOTE+' Checked '+DAILY_DRINK_GROUP_RATES.bourbons.checkedAt+'.');

  if (state.trainingOnly) descriptors.push(state.trainingField ? 'Training · '+TRAINING_FIELDS[state.trainingField] : 'Original training sheets');
  if(state.ingredientsOnly)descriptors.push('Ingredient references');
  if(state.tastingOnly)descriptors.push(state.tastingStage?'Tasting · '+state.tastingStage:'Tasting notes');
  if (state.query) descriptors.push(`“${state.query}”`);
  const reference=filtered.length?'':sourceOnlyReferenceLabel();
  const summary = descriptors.length
    ? `${reference||filtered.length+' matching profile'+(filtered.length===1?'':'s')} · ${descriptors.join(' · ')}`
    : `${filtered.length} profiles · Choose a category, explore a flavor, find your pour.`;
  if(elements.stageSummary.textContent!==summary)elements.stageSummary.textContent=summary;
}

function renderScopeTabs() {
  document.querySelectorAll('.view-strip > button.view-chip[data-scope], button.saved-button[data-scope]').forEach((button) => {
    const active = button.dataset.scope === state.scope;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function renderActiveFilters() {
  const filters = [];
  if (state.query) filters.push(['query', 'Search', state.query]);
  if (state.family !== 'All') filters.push(['family', 'Family', state.family]);
  if (state.category !== 'All') filters.push(['category', 'Category', state.category]);
  if (state.confidence !== 'All') filters.push(['confidence', 'Confidence', state.confidence]);
  if (state.pairingsOnly) filters.push(['pairingsOnly', 'Pairings', 'Required']);
  if (state.caveatsOnly) filters.push(['caveatsOnly', 'Caveats', 'Present']);
  if (state.dish || state.pendingDish) filters.push(['dish', 'Dish', state.food.find((dish) => dish.id === state.dish)?.name || 'Waiting for food menu']);
  if (state.flavor) filters.push(['flavor', 'Flavor', state.flavor]);
  if (state.scope === 'favorites' && activeSavedGroup()) filters.push(['savedGroup','Group',activeSavedGroup().name]);
  if (state.menu) filters.push(['menu', 'Menu', state.menu === 'listed' ? 'Listed' : 'Not found']);
  if(state.menuSection) filters.push(['menuSection','Menu section',BEVERAGE_MENU_SECTIONS[state.menuSection]]);
  if (state.strengthScope) filters.push(['strengthScope', 'Strength', STRENGTH_SCOPES[state.strengthScope]]);
  if (state.trainingOnly) filters.push(['trainingOnly','Search in','Training sheets']);
  if(state.ingredientsOnly)filters.push(['ingredientsOnly','Search in','Ingredient references']);
  if(state.tastingOnly)filters.push(['tastingOnly','Search in','Tasting notes']);
  if(state.tastingOnly&&state.tastingStage)filters.push(['tastingStage','Tasting stage',state.tastingStage]);
  if (state.trainingOnly && state.trainingField) filters.push(['trainingField','Source field',TRAINING_FIELDS[state.trainingField]]);
  const markup = filters.map(([key, label, value]) => `
    <button class="active-filter" data-action="remove-filter" data-filter="${key}" aria-label="Remove ${escapeAttribute(label)} filter: ${escapeAttribute(value)}"><small>${label}</small><span>${escapeHtml(value)}</span>${icon('x')}</button>
  `).join('');
  if (markup === renderedFiltersMarkup) return;
  renderedFiltersMarkup = markup;
  // Retain unchanged chips when another filter disappears or changes.
  // Removing obsolete nodes first avoids moving or blurring surviving chips.
  const template=document.createElement('template');
  template.innerHTML=markup;
  const wanted=[...template.content.children];
  const old=new Map([...elements.activeFilters.children].map(node=>[node.dataset.filter,node]));
  const exact=wanted.map(node=>{
    const prior=old.get(node.dataset.filter);
    return prior?.outerHTML===node.outerHTML?prior:node;
  });
  const retained=new Set(exact);
  for(const child of [...elements.activeFilters.children])if(!retained.has(child))child.remove();
  for(const [index,child] of exact.entries()){
    const current=elements.activeFilters.children[index]||null;
    if(current!==child)elements.activeFilters.insertBefore(child,current);
  }
}

// Explicit submission can land on a source-only answer or a counted section
// action. Typing and ordinary result navigation retain the existing focus.
const namedStudyActionHomes=new Map();
// Announce the exact question context without the hidden card's answers.
function namedStudyActionLabel(label,pair){
  const dish=pair.unit==='pairing-compare'?pair.dish?.name:'';
  const price=pair.unit==='price-compare'?namedPriceStudyPair():null;
  const placement=price?priceStudyScopeLabel(price.scope):'';
  return [label,pair.entry.name+' and '+pair.second.name,dish,placement].filter(Boolean).join(' · ');
}
function placeNamedStudyAction(pools){
  const actions=['study-start','study-start-build-field','study-start-pairing','study-start-price','study-start-strength-source'];
  for(const action of actions){
    const button=document.querySelector('[data-action="'+action+'"]');
    if(!button||namedStudyActionHomes.get(button)?.isConnected)continue;
    const marker=document.createComment('named-study-home');
    button.before(marker);namedStudyActionHomes.set(button,marker);
  }
  const answer=document.querySelector('#drinkQuestionJump'),pair=exactNamedDrinkComparison(state.query);
  const mode=pair?namedPracticeMode({...pair,practice:true}):'';
  const pool=mode?pools[mode]:null,exactPool=pool?.length===2&&pair&&pool.every(entry=>[pair.entry.id,pair.second.id].includes(entry.id));
  const target=mode&&exactPool&&availableStudySelections[mode]?.count===2&&!studyRound&&!state.selectedId&&!searchTimer&&!searchComposing&&!answer.hidden&&!answer.disabled
    ?document.querySelector('[data-action="'+STUDY_CONTROLS[mode][0]+'"]'):null;
  const eligible=target&&!target.hidden&&!target.disabled?target:null;
  const focused=document.activeElement,wasFocused=namedStudyActionHomes.has(focused);
  // Move one existing action, never create a duplicate or change the pool.
  for(const [button,marker] of namedStudyActionHomes){
    if(button!==eligible){
      if(button.hasAttribute('data-named-study-adjacent')){button.removeAttribute('data-named-study-adjacent');button.removeAttribute('aria-label');}
      if(marker.isConnected&&marker.nextSibling!==button)marker.after(button);
    }
  }
  if(eligible){
    const order=pair.practice?'practice-first':'references-first';
    if(eligible.dataset.namedStudyAdjacent!==order)eligible.dataset.namedStudyAdjacent=order;
    const label=namedStudyActionLabel(eligible.textContent,pair);
    if(eligible.getAttribute('aria-label')!==label)eligible.setAttribute('aria-label',label);
    if(pair.practice&&answer.previousElementSibling!==eligible)answer.before(eligible);
    else if(!pair.practice&&answer.nextElementSibling!==eligible)answer.after(eligible);
  }
  if(wasFocused&&document.activeElement!==focused){
    const recovery=!focused.hidden&&!focused.disabled?focused:!answer.hidden&&!answer.disabled?answer:elements.resultCount;
    recovery.focus({preventScroll:true});
  }
}
// On a long exact comparison, native Tab focus can land beyond the
// current viewport. Bring only that focused existing action into view;
// the query's reference order and explicit Study start remain unchanged.
function ensureAdjacentStudyFocusVisible(target){
  if(target?.dataset?.namedStudyAdjacent!=='references-first'||target!==document.activeElement||
     target.hidden||target.disabled||state.selectedId||studyRound||target.closest('[hidden],[inert]'))return;
  const viewport=Math.min(window.innerHeight,window.visualViewport?.height||window.innerHeight);
  const top=window.visualViewport?.offsetTop||0,rect=target.getBoundingClientRect();
  if(viewport>0&&rect.height>0&&(rect.top<top||rect.bottom>top+viewport))
    target.scrollIntoView?.({block:rect.height>viewport?'start':'nearest',behavior:'instant'});
}
function focusNamedStudyAction(){
  const practice=namedPracticeMode(exactNamedDrinkComparison(state.query));
  const practiceButton=practice&&availableStudySelections[practice]?.count===2?document.querySelector('[data-action="'+STUDY_CONTROLS[practice][0]+'"]'):null;
  if(practiceButton&&!practiceButton.hidden&&!practiceButton.disabled&&!studyRound&&!state.selectedId){
    practiceButton.focus({preventScroll:true});practiceButton.scrollIntoView?.({block:'start',behavior:'instant'});return true;
  }
  return false;
}
function focusRecoveredDrinkQuestion(){
  if(focusNamedStudyAction())return;
  const answer=document.querySelector('#drinkQuestionJump');
  if(!answer.hidden&&!answer.disabled){answer.focus({preventScroll:true});answer.scrollIntoView?.({block:'start',behavior:'instant'});}else focusSearchResults();
}
// Keep scope and the explicit name together when both fit. On short
// viewports or a later choice, the selected button takes priority; its
// accessible description still gives the same visible scope.
function focusAvailabilityNameChoice(button){
  const group=button?.closest('#comparisonFirstNameChoices,#availabilityNameChoices,#menuPriceNameChoices');if(!group||group.hidden||button.disabled)return;
  button.focus({preventScroll:true});
  const viewport=Math.min(window.innerHeight,window.visualViewport?.height||window.innerHeight),span=button.getBoundingClientRect().bottom-group.getBoundingClientRect().top;
  const target=span>0&&span<=viewport-24?group:button;
  target.scrollIntoView?.({block:'start',behavior:'instant'});
}
function focusSubmittedSearch(){
  if(focusNamedStudyAction())return;
  const chart=document.querySelector('#dailyDrinkReference'),jump=document.querySelector('#menuSectionQueryJump'),food=document.querySelector('#foodProgramQueryJump'),day=document.querySelector('#venueDayQueryJump'),pair=document.querySelector('#pairingQuestionJump'),recipe=document.querySelector('#drinkQuestionJump'),recovery=document.querySelector('#drinkQuestionFilterRecovery'),multi=document.querySelector('#drinkQuestionMultiRecovery'),style=document.querySelector('#styleQuestionJump'),ingredient=document.querySelector('#ingredientQuestionJump'),tasting=document.querySelector('#tastingQuestionJump');
  if(renderedCardIds?.length===0){
    const availabilityChoice=document.querySelector('#comparisonFirstNameChoices:not([hidden]) button:not([disabled]),#availabilityNameChoices:not([hidden]) button:not([disabled]),#menuPriceNameChoices:not([hidden]) button:not([disabled])');
    const target=!chart.hidden?document.querySelector('#dailyDrinkReferenceTitle'):!day.hidden&&!day.disabled?day:!jump.hidden&&!jump.disabled?jump:!recipe.hidden&&!recipe.disabled?recipe:!pair.hidden&&!pair.disabled?pair:!food.hidden&&!food.disabled?food:!recovery.hidden&&!recovery.disabled?recovery:!multi.hidden&&!multi.disabled?multi:!style.hidden&&!style.disabled?style:!ingredient.hidden&&!ingredient.disabled?ingredient:!tasting.hidden&&!tasting.disabled?tasting:availabilityChoice;
    if(target){if(target===availabilityChoice)focusAvailabilityNameChoice(target);else{target.focus({preventScroll:true});target.scrollIntoView?.({block:'start',behavior:'instant'});}return;}
  }
  focusSearchResults();
}
function focusSearchResults() {
  elements.resultCount.focus({preventScroll:true});
  elements.resultCount.scrollIntoView?.({block:'start',behavior:'instant'});
}

function setLoadMoreMarkup(markup) {
  if (markup === renderedLoadMoreMarkup) return;
  renderedLoadMoreMarkup = markup;
  elements.loadMoreWrap.innerHTML = markup;
}
function createNavigationCounts() {
  return {families:new Map(),categories:new Map(),dishes:new Map(),tastingStages:new Map(),strengths:new Map(),menuSections:new Map(),menuStatuses:new Map(),menuExactTitles:new Map(),flavors:new Map(),supplementalEligible:new Set()};
}
function supplementalRecipeStatus(row) {
  if(row.menuStatus==='listed')return row.seasonal?'Seasonal menu listing':'Menu listed';
  return row.menuStatus==='not-found'?'Historical reference':'Menu status unconfirmed';
}
function supplementalEvidenceLine(row) {
  return row.trainingLine?`${supplementalTrainingEvidenceLabel(row)}: ${row.trainingLine}`:`Recorded menu ingredient: ${row.catalogLine}`;
}
function orderSupplementalRecipes(a,b) {
  const rank=row=>row.menuStatus==='listed'?(row.seasonal?1:0):row.menuStatus==='not-found'?3:2;
  return rank(a)-rank(b)||a.recipeName.localeCompare(b.recipeName);
}
// A product note is not a drink match. Show a separate, compact disclosure
// using the same traversal's eligible recipe IDs and existing note navigation.
function renderSupplementalResults(navigationCounts,profileCount){
  const panel=elements.supplementalProductResults;
  const groups=new Map();
  for(const id of navigationCounts.supplementalEligible||[]){
    for(const row of navigationCounts.supplementalCandidates?.get(id)||[]){
      const rows=groups.get(row.product.id)||[];
      rows.push(row);groups.set(row.product.id,rows);
    }
  }
  const active=document.activeElement;
  const focused=panel.contains(active)&&active.matches('.supplemental-result-link')?{id:active.dataset.drinkId,product:active.dataset.ingredientNoteJump}:null;
  const count=[...groups.values()].reduce((sum,rows)=>sum+rows.length,0);
  panel.dataset.hasMatches=String(Boolean(count));
  panel.hidden=!count||Boolean(studyRound);
  if(!count){
    if(panel.firstChild)panel.replaceChildren();
    renderedSupplementalMarkup=null;
    if(focused&&!state.selectedId)elements.resultCount.focus({preventScroll:true});
    return;
  }
  const markup=`<details><summary>Ingredient product notes · ${groups.size} ${groups.size===1?'product':'products'}, ${count} recipe ${count===1?'reference':'references'}</summary>
    <p class="service-scope">Separate named product notes in this selection, not part of the drink profile count. Original training and recorded menu references do not confirm current recipes or bottles.</p>
    ${[...groups.values()].sort((a,b)=>a[0].product.name.localeCompare(b[0].product.name)).map(rows=>`<section><h3>${escapeHtml(rows[0].product.name)}${rows[0].product.referenceOnly?' <small class="service-scope">· Variant unconfirmed</small>':''}</h3><div>
      ${rows.sort(orderSupplementalRecipes).map(row=>`<button type="button" class="ingredient-reference-link supplemental-result-link" data-drink-id="${escapeAttribute(row.recipeId)}" data-ingredient-note-jump="${escapeAttribute(row.product.id)}" aria-label="Open ${escapeAttribute(row.recipeName)}: ${escapeAttribute(row.product.name)} product note${row.product.referenceOnly?' · variant unconfirmed':''} · ${supplementalRecipeStatus(row)}"><strong>${escapeHtml(row.recipeName)}</strong><small>${supplementalRecipeStatus(row)} · ${escapeHtml(supplementalEvidenceLine(row))} ↗</small></button>`).join('')}
    </div></section>`).join('')}
  </details>`;
  if(renderedSupplementalMarkup!==markup||!panel.firstChild){
    panel.innerHTML=markup;renderedSupplementalMarkup=markup;
    const details=panel.querySelector('details');details.open=!profileCount||Boolean(focused);
    if(focused&&!state.selectedId&&!panel.hidden){
      const target=[...panel.querySelectorAll('.supplemental-result-link')].find(node=>node.dataset.drinkId===focused.id&&node.dataset.ingredientNoteJump===focused.product);
      (target||elements.resultCount).focus({preventScroll:true});
    }
  }
}

function renderMenuScopeRecovery(navigationCounts,resultCount){
  const notice=document.querySelector('#menuScopeRecovery');
  const text=document.querySelector('#menuScopeRecoveryText');
  const button=notice.querySelector('[data-action="switch-menu-status"]');
  const alt=state.menu==='listed'?'not-found':state.menu==='not-found'?'listed':'';
  const count=alt?(navigationCounts.menuStatuses.get(alt)||0):0;
  const titles=alt?(navigationCounts.menuExactTitles.get(alt)||[]):[];
  const available=Boolean(alt&&count&&!state.pendingDish&&(!resultCount||titles.length));
  const show=available&&!studyRound;
  notice.dataset.hasAlternative=String(available);
  if(!show&&notice.contains(document.activeElement))elements.resultCount.focus({preventScroll:true});
  notice.hidden=!show;
  if(!available)return;
  const status=alt==='not-found'?'not found on the retrieved menu':'listed on the retrieved menu';
  const scope=alt==='not-found'?' Historical references; current availability is unconfirmed.':' A menu reference is not confirmation of current stock.';
  const message=titles.length?titles.join(' · ')+' — '+status+'.'+scope:'Other matching records are '+status+'.'+scope;
  if(text.textContent!==message)text.textContent=message;
  const label='Show '+count+' '+(alt==='not-found'?'historical':'menu-listed')+' match'+(count===1?'':'es');
  if(button.textContent!==label)button.textContent=label;
  button.dataset.menuStatus=alt;
}
function activeMenuAvailabilityQuery(){
  return !state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly?parseMenuAvailabilityQuery(state.query):null;
}
function activeExactStrengthQuery(){
  return !state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly?parseReferenceStrengthQuery(state.query):null;
}
function regularPriceRangeNote(query){
  if(query?.kind!=='range')return '';
  return query.valid?' Inclusive range: both endpoints count.':' Invalid price range: enter the lower amount first.';
}
function activeRegularDrinkPriceQuery(){
  return !state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly?parseRegularDrinkPriceQuery(state.query):null;
}
// Opt-in only for an exact regular menu section, or an explicitly selected
// noncocktail family without a menu section. Never infer rates from another scope.
function regularPriceScanKey(){
  if(state.menuSection==='brunch')return 'section:brunch';
  if(state.menuSection)return REGULAR_PRICE_SCAN_SECTIONS.has(state.menuSection)?'section:'+state.menuSection:'';
  return REGULAR_PRICE_SCAN_FAMILIES.has(state.family)?'family:'+state.family:'';
}
function scopedRegularPrice(entry,scope){
  if(scope==='section:brunch'){
    const brunchPrices=getPublishedBrunchCocktailPrices(entry);
    return brunchPrices.length?{...brunchPrices[0],brunchPrices}:null;
  }
  if(scope.startsWith('section:'))return getPublishedRegularCocktailPrices(entry).find(price=>price.section===scope.slice(8))||null;
  if(scope.startsWith('family:')&&entry.family===scope.slice(7))return getPublishedOtherMenuPrice(entry);
  return null;
}
// Study the same already-published exact price corpus as the scan. Do not
// broaden an unscoped family, a special program or an unresolved dish.
function namedPriceStudyPair(){
  if(state.scope!=='all'||state.pendingDish||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||searchTimer||searchComposing)return null;
  const pair=exactNamedDrinkComparison(state.query);
  if(pair?.unit!=='price-compare')return null;
  const entries=[pair.entry,pair.second];
  if(!entries.every(entry=>entry.menu?.status==='listed'&&!entry.duplicateOf)||filterCatalog(entries,{...state,query:''}).length!==2)return null;
  return sharedRegularStudyPair(entries,pair.direction,state.menuSection);
}
function sharedRegularStudyPair(entries,direction,menuSection){
  const context=exactPriceComparisonContext(...entries,direction,menuSection);
  const [left,right]=context.rows;
  const shared=left.comparable&&right.comparable&&left.comparable.key===right.comparable.key
    ?{left,right}:context.shared.length===1?context.shared[0]:null;
  if(!shared)return null;
  // An opaque placement key, not a source/price or query, separates
  // a different recorded placement from an existing practice.
  return {entries,scope:'named:regular:'+studyFingerprint(shared.left.comparable.key),rates:[shared.left.rate,shared.right.rate]};
}
function priceStudyScopeKey(){
  if(activeRegularDrinkPriceQuery())return '';
  if(exactNamedDrinkComparison(state.query)?.unit==='price-compare')return namedPriceStudyPair()?.scope||'';
  const group=state.scope==='all'&&!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly?drinkProgramStudyScope(state.query):'';
  if(group)return 'program:'+group;

  return SPECIAL_PRICE_STUDY_SECTIONS.has(state.menuSection)?'section:'+state.menuSection:regularPriceScanKey();
}
function specialPriceStudyScope(scope=priceStudyScopeKey()){
  return scope.startsWith('section:')&&SPECIAL_PRICE_STUDY_SECTIONS.has(scope.slice(8));
}
function scopedPriceStudyRate(entry,scope){
  if(scope.startsWith('named:regular:')){const named=namedPriceStudyPair();return named?.scope===scope?named.rates[named.entries.findIndex(item=>item.id===entry.id)]||null:null;}
  if(scope.startsWith('program:')){
    if(scope!=='program:'+drinkProgramStudyScope(state.query))return null;
    const row=getDrinkProgramStudyCards(state.query).find(card=>card.id===entry.id&&card.name===entry.name)?.groupRate;
    return row?{...row,heading:'Published group / package wording',window:[row.window,row.scope].filter(Boolean).join(' ')}:null;
  }

  if(!specialPriceStudyScope(scope))return scopedRegularPrice(entry,scope);
  const section=scope.slice(8);
  if(section==='monday-wines'){
    if(entry.family!=='Wine'||!getBeverageMenuSections(entry).includes(section))return null;
    return {heading:'Monday wine special',rate:'50% off selected bottles',window:'Every Monday; only the explicitly marked bottles in the retrieved wine list.',checkedAt:beverageMenuSectionServiceCheckedAt(section),sourceUrl:'https://voodoobayou.com/menu/'};
  }
  const rate=getPublishedCocktailProgramRate(entry,section);
  return rate?{...rate,window:section==='happy-hour'?HAPPY_HOUR_RATE_REFERENCE.window:'Monday · '+rate.scope}:null;
}
function publishedPriceStudyPool(results=null){
  const scope=priceStudyScopeKey();
  if(!scope||state.pendingDish)return [];
  if(scope.startsWith('named:regular:'))return namedPriceStudyPair()?.entries||[];
  if(scope.startsWith('program:'))return getDrinkProgramStudyCards(state.query);
  return resolveStudyRoster(null,results,getFiltered).filter(entry=>entry.menu?.status==='listed'&&!entry.duplicateOf&&scopedPriceStudyRate(entry,scope));
}
function dishPriceStudyService(){
  const lookup=document.querySelector('#dishLookup'),service=document.querySelector('#dishServiceSelect')?.value||'';
  return lookup?.open&&!lookup.hidden&&!state.foodUnavailable&&!state.pendingDish&&!document.querySelector('#dishRegularOptionsOnly').checked&&!isKidsMenuQuery(document.querySelector('#dishLookupInput').value)&&!parseRegularDishPriceQuery(document.querySelector('#dishLookupInput').value)&&DISH_PRICE_STUDY_SERVICES.includes(service)?service:'';
}
function dishPriceStudySpecial(service=dishPriceStudyService()){
  return Object.hasOwn(DISH_PROGRAMS,service);
}
function regularDishLookupRate(dish,service){
  return service==='Dessert'?getPublishedDessertDishRate(dish):getPublishedRegularDishRate(dish,service);
}
function scopedDishPriceStudyRate(dish,service=dishPriceStudyService(),query=document.querySelector('#dishLookupInput').value){
  if(service==='program:you-pick-2')return dish.id==='combo:you-pick-2'&&dish.comboRate===YOU_PICK_TWO_PRICE_REFERENCE?dish.comboRate:null;
  return dishPriceStudySpecial(service)?getPublishedDishLookupRate(dish,query,service):regularDishLookupRate(dish,service);
}
function dishPriceStudyPool(lookupResults=null){
  const service=dishPriceStudyService();
  if(!service)return [];
  const query=document.querySelector('#dishLookupInput').value;
  const dishes=lookupResults??localDishLookupCandidates(service);
  // The combination is one program-level answer even if multiple exact
  // dishes are eligible. Never price an individual component as a combo.
  if(service==='program:you-pick-2'){
    const combo=dishes.map(dish=>getPublishedLunchComboScope(dish,query,service)).find(Boolean);
    return combo?[{id:'combo:you-pick-2',name:'You Pick 2 standard combination',comboRate:combo}]:[];
  }
  return dishes.filter(dish=>scopedDishPriceStudyRate(dish,service,query));
}
function dishDetailStudyScope(){
  const lookup=document.querySelector('#dishLookup'),service=document.querySelector('#dishServiceSelect')?.value||'';
  if(!lookup?.open||lookup.hidden||state.foodUnavailable||state.pendingDish)return '';
  const query=normalizeText(document.querySelector('#dishLookupInput').value);
  const optionsOnly=document.querySelector('#dishRegularOptionsOnly').checked;
  if(!optionsOnly&&isAllergenReferenceQuery(query))return '';
  if(!optionsOnly&&isKidsMenuQuery(query))return 'ordering:kids';
  if(!optionsOnly&&['','Lunch','Dinner','Dessert'].includes(service)&&isDessertScoopQuery(query)&&!['ice cream','dessert ice cream'].includes(query))return 'ordering:dessert';
  if(!optionsOnly&&(!service||service==='Brunch')&&['brunch sides','brunch side','odds n ends','odds and ends','brunch odds n ends','brunch odds and ends'].includes(query))return 'ordering:brunch';
  if(document.querySelector('#dishRegularOptionsOnly').checked)
    return ['', 'Lunch','Dinner'].includes(service)?'options:'+(service||'All'):'';
  return service==='program:you-pick-2'?service:DISH_DETAIL_STUDY_SERVICES.includes(service)?'menu:'+service:'';
}
function orderingStudyLabel(scope){return scope==='ordering:kids'?'Kids Menu ordering':scope==='ordering:dessert'?'dessert scoop ordering':'Brunch side prices';}
function dishDetailEvidence(dish,scope=dishDetailStudyScope()){
  if(scope.startsWith('ordering:')){
    const card=getMenuOrderingStudyCards(scope.slice(9)).find(row=>row.id===dish?.id&&row.name===dish?.name);
    return card?{...card,kind:'ordering'}:null;
  }
  if(!scope||dish?.status!=='listed'||dish.sourceUrl!=='https://voodoobayou.com/menu/')return null;
  if(scope.startsWith('options:')){
    const row=dish.regularOptions;
    if(!dishRegularOptionMatches(dish,'',scope==='options:All'?'':scope.slice(8))||row.sourceUrl!=='https://voodoobayou.com/menu/'||!row.checkedAt)return null;
    return {kind:'options',service:row.scope,addOns:row.addOns,request:row.request||'',sourceUrl:row.sourceUrl,checkedAt:row.checkedAt};
  }
  if(scope==='program:you-pick-2')return exactLunchChoiceEvidence(dish);
  const service=scope.slice(5);
  if(!DISH_DETAIL_STUDY_SERVICES.includes(service)||!dishServiceMatches(dish,service)||!dish.components?.trim()||!dish.checkedAt?.trim())return null;
  const sideChoices=service==='Brunch'?(dish.serviceEvidence||[]).filter(note=>{
    return note.detail?.trim()&&note.checkedAt?.trim()&&(
      note.label==='Website Benedict side choices'&&note.sourceUrl==='https://voodoobayou.com/menu/'||
      note.label==='October 9, 2026 PDF Benedict side choices'&&note.sourceUrl==='https://voodoobayou.com/wp-content/uploads/2026/10/VB-Brunch-10.9.26.pdf#page=2');
  }).map(({label,detail,sourceUrl,checkedAt})=>({label,detail,sourceUrl,checkedAt})):[];
  return {kind:'menu',service:dish.service,components:dish.components,context:dish.note||'',sourceUrl:dish.sourceUrl,checkedAt:dish.checkedAt,...(sideChoices.length?{sideChoices}:{})};
}
function dishDetailStudyPool(lookupResults=null){
  const scope=dishDetailStudyScope();
  if(!scope)return [];
  if(scope.startsWith('ordering:'))return getMenuOrderingStudyCards(scope.slice(9));
  const service=document.querySelector('#dishServiceSelect').value;
  return (lookupResults??localDishLookupCandidates(service)).filter(dish=>dishDetailEvidence(dish,scope));
}
function namedPriceUnitScope(rate){
  const unit=comparableRegularRate(rate)?.unit;
  return unit?'Recorded unit: '+unit+'.':'Unit not separately stated.';
}
function priceStudyScopeLabel(scope){
  if(scope.startsWith('named:regular:')){const rate=namedPriceStudyPair()?.rates[0];return 'Shared regular placement'+(rate?' · '+(rate.section==='brunch'?'Brunch · ':'')+rate.heading:'');}
  return scope.startsWith('program:')?'Beverage program group':scope.startsWith('section:')?BEVERAGE_MENU_SECTIONS[scope.slice(8)]:scope.slice(7);
}
function regularPriceScopeReference(rates,scope){
  if(!rates.length)return null;
  const brunchRows=scope==='section:brunch'?rates.flatMap(item=>item.brunchPrices||[]):[];
  return {...rates[0],regular:true,service:scope.startsWith('section:')?BEVERAGE_MENU_SECTIONS[scope.slice(8)]:scope.slice(7),
    brunchBottomless:brunchRows.some(price=>price.heading==='Bottomless'),brunchDaily:brunchRows.some(price=>price.heading==='Daily Specials · Brunch Special')};
}
function selectionPriceRefs(entry){
  const scope=regularPriceScanKey(),priceQuery=activeRegularDrinkPriceQuery();
  if(priceQuery)return {programRate:null,regularRate:null,priceRecheck:false,lookupRates:studyRound?[]:matchingRegularDrinkPriceRates(entry,priceQuery,state.menuSection)};
  return {programRate:getPublishedCocktailProgramRate(entry,state.menuSection),
    regularRate:!studyRound&&scope&&regularPriceScanScope===scope?scopedRegularPrice(entry,scope):null,
    priceRecheck:!studyRound&&Boolean((state.menuSection&&beverageMenuPriceNeedsRecheck(entry,'section:'+state.menuSection))||(scope&&regularPriceScanScope===scope&&beverageMenuPriceNeedsRecheck(entry,scope)))};
}
function selectionPriceMarkup({programRate,regularRate,priceRecheck,lookupRates=[]},programId,regularId){
  if(lookupRates.length)return `<p id="${escapeAttribute(regularId)}" class="card-regular-rate drink-price-match">${lookupRates.map(rate=>`<span class="card-brunch-rate"><strong>${escapeHtml(rate.rate)}</strong> · ${escapeHtml(rate.section==='brunch'?'Brunch · '+rate.heading:rate.heading)} regular</span>`).join('')}</p>`;
  return `${priceRecheck?`<p id="${escapeAttribute(regularId)}-recheck" class="card-price-recheck card-regular-rate">Price needs recheck</p>`:''}${programRate?`<p id="${escapeAttribute(programId)}" class="card-program-rate"><strong>${escapeHtml(programRate.rate)}</strong> · Published ${escapeHtml(programRate.program)}</p>`:''}${regularRate?`<p id="${escapeAttribute(regularId)}" class="card-regular-rate">${regularRate.brunchPrices?regularRate.brunchPrices.map(price=>`<span class="card-brunch-rate"><strong>${escapeHtml(price.rate)}</strong> · ${escapeHtml(price.heading)}</span>`).join(''):`<strong>${escapeHtml(regularRate.rate)}</strong> · Published regular${regularRate.heading?' · '+escapeHtml(regularRate.heading):''}`}</p>`:''}`;
}
function renderRegularPriceScan(results,visible){
  const scope=regularPriceScanKey();
  if(regularPriceScanScope!==scope)regularPriceScanScope='';
  const toggle=document.querySelector('#regularPriceScanToggle');
  const count=scope&&!studyRound&&!activeRegularDrinkPriceQuery()?results.filter(entry=>scopedRegularPrice(entry,scope)).length:0;
  const active=Boolean(count&&regularPriceScanScope===scope);
  if(!count&&document.activeElement===toggle)elements.resultCount.focus({preventScroll:true});
  toggle.hidden=!count;
  toggle.dataset.scanScope=count?scope:'';
  toggle.setAttribute('aria-pressed',String(active));
  const label=(active?'Hide':'Show')+(scope==='section:brunch'?' brunch prices':' regular prices')+(count?' ('+count+')':'');
  if(toggle.textContent!==label)toggle.textContent=label;
  const visibleRates=active?visible.map(entry=>scopedRegularPrice(entry,scope)).filter(Boolean):[];
  renderProgramPriceScope('drinkRegularPriceScope',regularPriceScopeReference(visibleRates,scope),false);
  return active?scope:'';
}
function renderResults({ appendFrom = 0, navigationCounts = createNavigationCounts(), results = getFiltered(navigationCounts) } = {}) {
  const visible = results.slice(0, state.visible);
  const ids = visible.map(entry => entry.id);
  const exactStrength=activeExactStrengthQuery(),exactPrice=activeRegularDrinkPriceQuery(),exactAvailability=activeMenuAvailabilityQuery();
  const priceNote=document.querySelector('#drinkPriceLookupScope');
  const matchedSource=exactPrice?visible.flatMap(entry=>matchingRegularDrinkPriceRates(entry,exactPrice,state.menuSection))[0]:null;
  const priceLink=matchedSource&&safeUrl(matchedSource.sourceUrl);
  const noteMarkup=exactPrice?'Published regular drink price search. Each match has at least one listed amount in the selected menu context. Printed price units remain distinct, not a common per-person or per-drink budget; special rates and unknown prices are separate. Confirm current price, unit and service.'+regularPriceRangeNote(exactPrice)+(priceLink?` Checked ${escapeHtml(matchedSource.checkedAt)}. <a href="${escapeAttribute(priceLink)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated regular drink menu price source (opens in a new tab)">Menu source ↗</a>`:''):'';
  if(priceNote.innerHTML!==noteMarkup){if(priceNote.contains(document.activeElement))elements.resultCount.focus({preventScroll:true});priceNote.innerHTML=noteMarkup;}
  priceNote.hidden=!exactPrice||Boolean(studyRound);
  const availabilityNote=document.querySelector('#drinkAvailabilityLookupScope');
  const availabilitySource=exactAvailability?getWhiskeyMenuAvailabilityQualifier(results[0]||state.entries.find(entry=>{const row=getWhiskeyMenuAvailabilityQualifier(entry);return row&&(exactAvailability==='all'||row.kind===exactAvailability); })):null;
  const availabilityMarkup=exactAvailability?`${results.length} ${results.length===1?'profile':'profiles'} with ${exactAvailability==='limited'?'dated limited availability markers':exactAvailability==='supplies-last'?'dated while-supplies-last section wording':'dated limited or while-supplies-last menu wording'} in this selection. Menu evidence, not current stock; missing markers do not establish availability.${availabilitySource?` Checked ${escapeHtml(availabilitySource.checkedAt)}.${availabilitySourceLink(availabilitySource.sourceUrl,availabilitySource.checkedAt,'menu availability roster')}`:''}`:'';
  if(availabilityNote.innerHTML!==availabilityMarkup){if(availabilityNote.contains(document.activeElement))elements.resultCount.focus({preventScroll:true});availabilityNote.innerHTML=availabilityMarkup;}
  availabilityNote.hidden=!exactAvailability||Boolean(studyRound)||Boolean(searchTimer)||searchComposing;
  const regularPriceScan=renderRegularPriceScan(results,visible);
  const searchContext = JSON.stringify([state.trainingOnly,state.trainingField,state.ingredientsOnly,state.tastingOnly,state.tastingStage,normalizeText(state.query),(state.ingredientsOnly||state.trainingOnly&&state.trainingField==='ingredients'||state.tastingOnly)&&isQuotedWordQuery(state.query),state.flavor,exactStrength,exactPrice,state.menuSection,regularPriceScan,state.strengthScope==='label-check-needed',numericStrengthEvidenceActive()]);
  const reference=results.length?'':sourceOnlyReferenceLabel();
  const sourceFlag=String(Boolean(reference)),countText=reference||`${results.length} ${results.length === 1 ? 'profile' : 'profiles'}`;
  // Stable display changes must not rewrite the polite live region.
  if(elements.resultCount.dataset.sourceOnlyReference!==sourceFlag)elements.resultCount.dataset.sourceOnlyReference=sourceFlag;
  if(elements.resultCount.textContent!==countText)elements.resultCount.textContent=countText;
  renderPartialFoodProgramRecovery(results.length);
  renderProgramPriceScope("drinkProgramPriceScope",exactPrice?null:visible.map(entry=>getPublishedCocktailProgramRate(entry,state.menuSection)).find(Boolean),false);
  renderMenuScopeRecovery(navigationCounts,results.length);
  renderDailyDrinkReference();renderMenuSectionQueryJump();renderProgramReferenceChooser();
  const orderingAlternative=document.querySelector('#orderingReferenceAlternative'),orderingButton=orderingAlternative.querySelector('button');
  const ordering=results.length?orderingReferenceForGlobalQuery():'';
  if(!ordering&&orderingAlternative.contains(document.activeElement))elements.resultCount.focus({preventScroll:true});
  orderingAlternative.hidden=!ordering||Boolean(studyRound);
  orderingAlternative.dataset.hasAlternative=String(Boolean(ordering));
  orderingButton.dataset.reference=ordering;
  if(ordering)orderingButton.textContent='Also open '+orderingReferenceLabel(ordering)+' reference';
  renderSupplementalResults(navigationCounts,results.length);
  const showStrengthNote = state.scope !== 'recent' && ['abv-asc','abv-desc'].includes(state.sort);
  const rangeActive=Object.hasOwn(REFERENCE_ABV_RANGES,state.strengthScope);
  const conflictActive=state.strengthScope==='menu-strength-conflict';
  const sourceMatchedActive=state.strengthScope==='reference-source-matched';
  const labelCheckActive=state.strengthScope==='label-check-needed';
  elements.strengthSortNote.hidden = !showStrengthNote&&!rangeActive&&!conflictActive&&!labelCheckActive&&!sourceMatchedActive&&!exactStrength&&state.strengthScope!=='reference';
  const numeric = showStrengthNote ? results.filter(entry => hasNumericStrength(entry.strength)).length : 0;
  const note = [
    exactStrength?exactStrength.valid?`${formatReferenceStrengthQuery(exactStrength)}${exactStrength.range?' (inclusive range)':exactStrength.cutoff?' ('+(exactStrength.inclusive?'inclusive':'exclusive')+' cutoff)':''}: matching recorded numeric product references only, not measured venue pours or alcohol per serving.${exactStrength.unit==='abv'&&(exactStrength.range?exactStrength.min===0:exactStrength.value===0)?' Menu-designated non-alcoholic is a separate strength-evidence filter.':''}`:'Invalid reference strength or range (use ordered bounds within 0–100% ABV or 0–200 proof).':'',
    showStrengthNote?`${numeric} with numeric ABV · ${results.length - numeric} without (shown last). Figures are recorded references, not measured venue pours or alcohol amounts per serving.`:'',
    rangeActive?'Only numeric product references in this range; menu-designated non-alcoholic and unknown label/recipe strengths are excluded. Not actual venue pours or alcohol per serving.':'',
    state.strengthScope==='reference'?'Numeric product references; source cues reflect explicit retrieved evidence, not verified venue strength or serving size.':'',
    sourceMatchedActive?'Numeric product references with retrieved exact matching strength evidence; label-dependent and conflicting samples excluded. Not verified venue pours or alcohol per serving.':'',
    conflictActive?'Recorded menu and product ABV disagree for these references. Figures are not verified venue strengths; check the served package or keg.':'',
    labelCheckActive?'Listed profiles with unresolved bottle, vintage, strength or menu ABV evidence. A numeric reference may still need checking. Browsing does not save anything or confirm stock; save individual profiles to your private Label checks list.':''
  ].filter(Boolean).join(' ');
  if (elements.strengthSortNote.textContent !== note) elements.strengthSortNote.textContent = note;
  if (!results.length) {
    const markup = emptyState(navigationCounts.recovery,navigationCounts.strengths,navigationCounts.tastingStages,navigationCounts.dishes,navigationCounts.menuSections);
    if (markup !== renderedEmptyMarkup) elements.catalogDeck.innerHTML = markup;
    renderedEmptyMarkup = markup;
    renderedCardIds = [];
    renderedDeckDish = state.dish;
    renderedDeckQuery = searchContext;
    setLoadMoreMarkup('');
    return;
  }
  const sameContext = renderedDeckDish === state.dish && renderedDeckQuery === searchContext;
  const samePrefix = sameContext && renderedCardIds?.every((id,index) => id === ids[index]);
  const sameCards = samePrefix && renderedCardIds.length === ids.length;
  if (!sameCards) {
    if (appendFrom && samePrefix && renderedCardIds.length === appendFrom) {
      elements.catalogDeck.insertAdjacentHTML('beforeend', visible.slice(appendFrom).map((entry, index) => cardMarkup(entry, appendFrom + index)).join(''));
    } else {
      elements.catalogDeck.innerHTML = visible.map((entry, index) => cardMarkup(entry, index)).join('');
    }
  }
  renderedCardIds = ids;
  renderedDeckDish = state.dish;
  renderedDeckQuery = searchContext;
  renderedEmptyMarkup = null;
  setLoadMoreMarkup(results.length > visible.length
    ? `<button class="load-more" data-action="load-more">Show ${Math.min(PAGE_STEP, results.length - visible.length)} more <span>${visible.length} / ${results.length}</span></button>`
    : '<div class="end-mark"><span>V</span><small>End of selection</small></div>');
}

// Each practice answer comes from the current audited profile, never a
// generated distractor. Unresolved and low-confidence identities are omitted.
function namedPrimaryStudyPair(){
  if(state.scope!=='all'||state.pendingDish||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||searchTimer||searchComposing)return null;
  const pair=exactNamedDrinkComparison(state.query),stage=primaryCompareStage(pair?.unit);
  if(!stage||!pair?.entry||!pair.second)return null;
  const entries=[pair.entry,pair.second];
  return filterCatalog(entries,{...state,query:''}).length===2?{stage,entries}:null;
}
function primaryStudyStage(){
  return state.tastingOnly&&!additionalTastingSelected()&&['Aroma','Body','Finish','Palate'].includes(state.tastingStage)?state.tastingStage:namedPrimaryStudyPair()?.stage||'';
}
function studyNotes(entry,stage=primaryStudyStage()) {
  return stage&&stage!=='Palate'?tastingMatchLines(entry,'',stage).map(row=>row.line):usableTastingNotes(entry.tasting?.flavor);
}
function additionalTastingSelected(){return state.tastingOnly&&isAdditionalTastingScope(state.tastingStage);}
function namedIndependentStudyPair(){
  if(state.scope!=='all'||state.pendingDish||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||searchTimer||searchComposing)return null;
  const pair=exactNamedDrinkComparison(state.query),stage=independentCompareStage(pair?.unit);
  if(!stage||!pair?.entry||!pair.second)return null;
  const entries=[pair.entry,pair.second];
  return filterCatalog(entries,{...state,query:''}).length===2?{stage,entries}:null;
}
function referencePracticeSelected(){return additionalTastingSelected()||Boolean(namedIndependentStudyPair());}
function referencePracticeStage(){return namedIndependentStudyPair()?.stage||state.tastingStage;}
function referencePracticeCheckpointStage(){const named=namedIndependentStudyPair();return named?'Named '+named.stage:state.tastingStage;}
function independentStudyEligible(entry,stage){return Boolean(getIndependentTastingReference(entry)&&(stage===ADDITIONAL_TASTING_SCOPE||tastingMatchLines(entry,'',stage).length));}
function referenceStudyPool(results=null){
  const named=namedIndependentStudyPair();
  if(named){const eligible=named.entries.filter(entry=>independentStudyEligible(entry,named.stage));return eligible.length===2?eligible:[];}
  return additionalTastingSelected()?resolveStudyRoster(null,results,getFiltered).filter(getIndependentTastingReference):[];
}
function primaryStudyEligible(entry,stage=primaryStudyStage()){
  const review=entry.research?.flavorCheck;
  return ['High','Medium'].includes(entry.research?.confidence)&&review?.status&&!/unresolved|partial/i.test(review.status)&&studyEvidence(entry).length&&studyNotes(entry,stage).length;
}
function studyPool(results = null) {
  const named=namedPrimaryStudyPair();
  const eligible=resolveStudyRoster(named?.entries,results,getFiltered).filter(entry=>primaryStudyEligible(entry));
  return named&&eligible.length!==2?[]:eligible;
}
// A displayed comparison may reverse the same two exact identities. Preserve
// the named source selection, while generating the new route in display order.
function exactComparisonPairMatches(pair,left,right){
  return Boolean(left&&right&&left!==right&&((pair?.entry?.id===left&&pair?.second?.id===right)||(pair?.entry?.id===right&&pair?.second?.id===left)));
}
// Prepare precisely the comparison's supported source, without mutating
// scope or opening practice. A generic comparison defaults to palate.
function comparisonStudyProspect(left,right,scope=state,displayedDish='',localDish=false){
  if(!left||!right||left.id===right.id||scope.scope!=='all'||scope.pendingDish||scope.trainingOnly||scope.ingredientsOnly||scope.tastingOnly)return null;
  const prior=exactNamedDrinkComparison(scope.query),same=exactComparisonPairMatches(prior,left.id,right.id);
  if(same&&prior.practice)return null; // The existing Library return already reaches that prepared round.
  const entries=[left,right];
  if(filterCatalog(entries,{...scope,query:''}).length!==2)return null;
  const currentDish=!state.foodUnavailable&&displayedDish?state.food.find(row=>row.id===displayedDish&&row.status==='listed'):null;
  const explicitUnit=same&&prior.unit?prior.unit:'';
  // A locally selected single dish can make a generic comparison more
  // useful. Explicitly requested non-pairing source modes stay unchanged.
  const unit=explicitUnit||(localDish&&currentDish&&entries.every(entry=>isPairingStudyEligible(entry,currentDish))?'pairing-compare':'tasting-compare-palate');
  const stage=primaryCompareStage(unit),independent=independentCompareStage(unit),field=originalCompareField(unit);
  let label='',prefix='',suffix='',eligible=false,expected='',dish='';
  if(stage){
    label=stage.toLowerCase();prefix='Study '+label+' of ';eligible=entries.every(entry=>primaryStudyEligible(entry,stage));expected='tasting-compare-'+label;
  }else if(independent){
    label=independent===ADDITIONAL_TASTING_SCOPE?'independent tasting notes':independent==='Additional palate / texture'?'independent palate':independent.toLowerCase().replace('additional','independent');
    prefix='Study '+label+' of ';eligible=entries.every(entry=>independentStudyEligible(entry,independent));expected=unit;
  }else if(field){
    label='original '+({ingredients:'ingredients',build:'build method',ice:'ice and method',presentation:'glass and garnish'}[field]);
    prefix='Study '+label+' for ';eligible=entries.every(entry=>originalFieldStudyEligible(entry,field));expected=unit;
  }else if(['abv-compare','proof-compare'].includes(unit)){
    const numeric=unit==='abv-compare'?'abv':'proof',word=namedStrengthUnitLabel(numeric);
    label='reference '+word;prefix='Study '+word+' of ';eligible=entries.every(entry=>explicitStrengthUnitEvidence(entry,numeric).length);expected=unit;
  }else if(unit==='price-compare'){
    label='shared price';prefix='Study prices of ';eligible=Boolean(sharedRegularStudyPair(entries,prior.direction,scope.menuSection));expected=unit;
  }else if(unit==='pairing-compare'&&currentDish){
    dish=currentDish.id;label='reviewed dish pairing';prefix='Study pairings for ';suffix=' with '+currentDish.name;
    eligible=entries.every(entry=>isPairingStudyEligible(entry,currentDish));expected=unit;
  }
  if(!eligible)return null;
  const query=prefix+left.name+' and '+right.name+suffix,pair=exactNamedDrinkComparison(query);
  return pair?.practice&&pair.entry.id===left.id&&pair.second.id===right.id&&pair.unit===expected&&(!dish||pair.dish?.id===dish)?{query,label,left:left.id,right:right.id,...(dish?{dish,localDish:Boolean(localDish||prior?.dish&&prior.dish.id!==dish)}:{})}:null;
}
function comparisonStudyReturnMatches(marker,targetRoute,{allowPending=false}={}){
  if(!marker||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||marker.targetRoute!==targetRoute||state.selectedId||state.query!==marker.query)return null;
  const pending=Boolean(state.pendingDish),pendingPairing=Boolean(marker.dish&&state.foodUnavailable);
  if((pending||pendingPairing)&&(!allowPending||!state.foodUnavailable))return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute)return null;
    const prior=readRoute(origin.search,state.entries,state.food,DEFAULT_SORT);
    // A dormant marker retains the same public dish route while the optional
    // roster is unavailable; it cannot offer Back until revalidated.
    if(pending){
      const raw=state.pendingDish;
      if(!/^[a-z0-9-]{1,120}$/.test(raw)||origin.searchParams.get('dish')!==raw||new URL(targetRoute,location.origin).searchParams.get('dish')!==raw)return null;
      prior.dish=raw;prior.dishLegacy='';
    }
    if(prior.selectedId!==marker.left||routeUrl(location.pathname,prior)!==marker.originRoute)return null;
    const left=state.entries.find(entry=>entry.id===marker.left),right=state.entries.find(entry=>entry.id===marker.right);
    if(pendingPairing){
      const sourcePair=exactNamedDishPairingComparison(prior.query,true),targetPair=exactNamedDishPairingComparison(marker.query,true);
      const priorPair=exactNamedDrinkComparison(prior.query),sameSource=exactComparisonPairMatches(sourcePair,marker.left,marker.right);
      const genericLocal=marker.localDish===true&&!sourcePair&&(!exactComparisonPairMatches(priorPair,marker.left,marker.right)||!priorPair.unit);
      const sourceValid=sameSource&&(sourcePair.dishWords===targetPair?.dishWords||marker.localDish===true)||genericLocal;
      if(!left||!right||left.id===right.id||prior.scope!=='all'||prior.trainingOnly||prior.ingredientsOnly||prior.tastingOnly||!/^[a-z0-9-]{1,120}$/.test(marker.dish)||
        !sourceValid||!targetPair||targetPair.entry.id!==left.id||targetPair.second.id!==right.id||
        !normalizeText(marker.query).startsWith('study pairings for ')||normalizeText(prior.query).startsWith('study ')||
        routeUrl(location.pathname,{...prior,query:marker.query,selectedId:null})!==targetRoute)return null;
      return marker; // Dormant: no return or study is available until the exact menu validates again.
    }
    const choice=comparisonStudyProspect(left,right,pending?{...prior,dish:''}:prior,marker.dish||'',marker.localDish===true);
    if(!choice||choice.query!==state.query||(choice.dish||'')!==(marker.dish||'')||Boolean(choice.localDish)!==Boolean(marker.localDish)||routeUrl(location.pathname,{...prior,query:choice.query,selectedId:null})!==targetRoute)return null;
    return marker;
  }catch{return null;}
}
function studyFingerprint(signature){
  let fingerprint=2166136261;
  for(let i=0;i<signature.length;i++)fingerprint=Math.imul(fingerprint^signature.charCodeAt(i),16777619);
  return (fingerprint>>>0).toString(16);
}
// Public reference IDs and a compact selection fingerprint are sufficient
// for additive recovery. No query, source text, answers or study scores
// are persisted; the metadata stays in the existing same-tab snapshot.
function referenceCheckpointMeta(){
  const named=namedIndependentStudyPair(),scope=[state.family,state.category,state.confidence,state.pairingsOnly,state.caveatsOnly,state.dish,state.flavor,state.menu,state.menuSection,state.strengthScope,state.scope,state.savedGroup,referencePracticeCheckpointStage(),normalizeText(state.query)];
  return {referenceStage:referencePracticeCheckpointStage(),referenceContext:studyFingerprint(JSON.stringify(scope)),
    referenceCatalogIds:(named?.entries||state.entries).filter(getIndependentTastingReference).map(entry=>entry.id).sort()};
}
// Build and pairing answer text can change while the drink IDs stay
// identical. Keep the historical selection keys, and independently guard
// newly saved answer sources with a compact same-tab fingerprint.
// Numeric references are a deliberately narrow education corpus, not a
// venue-pour answer. Conflicting/conditional/label-dependent rows require
// review and are excluded rather than encouraging recall of uncertain proof.
function namedStrengthStudyPair(){
  if(state.scope!=='all'||state.pendingDish||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||searchTimer||searchComposing)return null;
  const pair=exactNamedDrinkComparison(state.query),unit=pair?.unit==='abv-compare'?'abv':pair?.unit==='proof-compare'?'proof':'';
  if(!unit)return null;
  const entries=[pair.entry,pair.second];
  if(filterCatalog(entries,{...state,query:''}).length!==2||!entries.every(entry=>explicitStrengthUnitEvidence(entry,unit).length))return null;
  return {unit,entries};
}
function namedStrengthUnitLabel(unit){return unit==='abv'?'ABV':'proof';}
function namedStrengthNumber(entry,unit){return unit==='abv'?entry.strength.abv+'% ABV':entry.strength.proof+' proof';}
function referenceStrengthStudyScope(){
  const comparison=exactNamedDrinkComparison(state.query);
  if(['abv-compare','proof-compare'].includes(comparison?.unit)){
    const named=namedStrengthStudyPair();return named?'named:'+named.unit:'';
  }
  return STRENGTH_STUDY_SCOPES.includes(state.strengthScope)&&!state.pendingDish&&!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly&&!activeExactStrengthQuery()?state.strengthScope:'';
}
// Only explicit strength quantities in the recorded support field count:
// a mashbill percentage, generic 'proof may vary', or a venue menu is not
// a matching product-strength citation. Conflicting reviewed sample numbers
// remain in their original profile evidence, not memorization cards.
function referenceStrengthStudyPool(results=null,sourceOnly=false){
  const scope=referenceStrengthStudyScope();
  if(scope.startsWith('named:'))return sourceOnly?namedStrengthStudyPair()?.entries||[]:[];
  return scope?resolveStudyRoster(null,results,getFiltered).filter(entry=>referenceStrengthStudyEligible(entry)&&(!sourceOnly||referenceStrengthEvidence(entry).matching.length)):[];
}
// Store only a fingerprint of the exact current selection and public eligible
// reference IDs. No raw search, group name, study answers or scores.
const strengthSourceCatalogCache=new WeakMap();
function strengthSourceCheckpointMeta(){
  const context=[state.family,state.category,state.confidence,state.pairingsOnly,state.caveatsOnly,state.dish,state.flavor,state.menu,state.menuSection,state.strengthScope,state.scope,state.savedGroup,state.tastingStage,normalizeText(state.query)];
  const named=namedStrengthStudyPair();
  if(named)return {strengthSourceContext:studyFingerprint(JSON.stringify([context,named.unit])),strengthSourceCatalogIds:named.entries.map(entry=>entry.id).sort()};
  let catalogIds=strengthSourceCatalogCache.get(state.entries);
  if(!catalogIds){catalogIds=state.entries.filter(entry=>referenceStrengthStudyEligible(entry)&&referenceStrengthEvidence(entry).matching.length).map(entry=>entry.id).sort();strengthSourceCatalogCache.set(state.entries,catalogIds);}
  return {strengthSourceContext:studyFingerprint(JSON.stringify(context)),strengthSourceCatalogIds:catalogIds};
}
function practiceSourceFingerprint(mode,pool){
  if(referenceStrengthStudyMode(mode)){
    const refs=pool.map(entry=>[entry.id,entry.name,entry.menu?.status,entry.strength,entry.research?.profileLevel,entry.research?.ambiguityStatus,
      studyEvidence(entry).map(source=>[source.url,source.title,source.accessed,source.supports]),getProductStrengthReference(entry)]).sort((a,b)=>a[0].localeCompare(b[0]));
    return studyFingerprint(JSON.stringify([mode,referenceStrengthStudyScope(),refs]));
  }
  if(mode==='dish-details'){const scope=dishDetailStudyScope();return studyFingerprint(JSON.stringify([mode,scope,pool.map(dish=>[dish.id,dish.name,dishDetailEvidence(dish,scope)]).sort((a,b)=>a[0].localeCompare(b[0]))]));}
  if(mode==='dish-price'){
    const service=dishPriceStudyService();
    return studyFingerprint(JSON.stringify([mode,service,pool.map(dish=>[dish.id,dish.name,scopedDishPriceStudyRate(dish,service)]).sort((a,b)=>a[0].localeCompare(b[0]))]));
  }
  if(mode==='price'){
    const scope=priceStudyScopeKey();
    const refs=pool.map(entry=>{
      const rate=scopedPriceStudyRate(entry,scope);
      // Program heading is already stated in the source scope. Adding it
      // to the question is presentation only, not an answer/source change.
      if(scope.startsWith('program:')&&rate){const {programLabel,...sourceRate}=rate;return [entry.id,entry.name,sourceRate];}
      return [entry.id,entry.name,rate];
    }).sort((a,b)=>a[0].localeCompare(b[0]));
    return studyFingerprint(JSON.stringify([mode,scope,refs]));
  }
  if(!['build','build-field','pairing','table-pairing'].includes(mode))return undefined;
  if(mode==='build-field'){
    const field=selectedBuildStudyField();
    const refs=pool.map(entry=>{const sheet=getBuildSheet(entry);return [entry.id,entry.name,entry.menu?.status,sheet?.page,sheet?.title,sheet?.href,sheet?.text?.[field]];}).sort((one,two)=>one[0].localeCompare(two[0]));
    return studyFingerprint(JSON.stringify([mode,field,refs]));
  }
  const dish=mode==='pairing'?pairingPracticeDish():null;
  const tableDishes=mode==='table-pairing'?validTableStudyPair()||[]:null;
  const refs=pool.map(entry=>{
    if(mode==='build'){
      const sheet=getBuildSheet(entry);
      return [entry.id,entry.name,entry.menu?.status,sheet?.page,sheet?.title,sheet?.href,sheet?.note,sheet?.text,getRecipeContrast(entry)];
    }
    if(tableDishes){
      const pairs=tableDishes.map(d=>entry.pairings?.restaurant?.find(item=>item.dishId===d.id));
      return [entry.id,entry.name,pairs.map(pair=>[pair,pair?pairingGuidance(entry,pair):[]]),studyEvidence(entry).map(source=>[source.url,source.title,source.accessed,source.accessStatus])];
    }
    const pair=entry.pairings?.restaurant?.find(item=>item.dishId===dish?.id);
    return [entry.id,entry.name,pair,pair?pairingGuidance(entry,pair):[],
      studyEvidence(entry).map(source=>[source.url,source.title,source.accessed,source.accessStatus])];
  }).sort((one,two)=>one[0].localeCompare(two[0]));
  // Object-key order is not a correction to a source observation. Preserve
  // exact list order (e.g. recipe steps), but canonicalize record fields.
  const canonical=(key,value)=>value&&typeof value==='object'&&!Array.isArray(value)
    ?Object.fromEntries(Object.keys(value).sort().map(name=>[name,value[name]])):value;
  return studyFingerprint(JSON.stringify([mode,tableDishes?[...tableDishes.map(d=>[d.id,d.name,d.service,d.checkedAt,d.components,d.serviceEvidence]),exactLunchTablePair(...tableDishes)]:dish?[dish.id,dish.name,dish.checkedAt]:null,refs],canonical));
}
function studySelectionKey(pool,mode) {
  if(mode==='dish-details')return 'dish-details:'+dishDetailStudyScope()+':'+pool.map(dish=>dish.id).sort().join('|');
  if(mode==='dish-price')return 'dish-price:'+dishPriceStudyService()+':'+pool.map(dish=>dish.id).sort().join('|');
  if(mode==='price')return 'price:'+priceStudyScopeKey()+':'+pool.map(entry=>entry.id).sort().join('|');
  if(referenceStrengthStudyMode(mode))return mode+':'+referenceStrengthStudyScope()+':'+pool.map(entry=>entry.id).sort().join('|');
  if(mode==='build-field')return 'build-field:'+(pool.length===2&&namedOriginalFieldStudyPair()?'named:':'')+selectedBuildStudyField()+':'+pool.map(entry=>entry.id).sort().join('|');
  if(mode==='pairing'&&pool.length===2&&namedPairingStudyPair())return 'named-pairing:'+namedPairingStudyPair().dish.id+':'+pool.map(entry=>entry.id).sort().join('|');
  if(mode==='reference'){
    // Invalidate a changed reference without storing source text or answers.
    const refs=pool.map(entry=>{const ref=getIndependentTastingReference(entry);return [entry.id,ref.sourceUrl,ref.dateLabel,ref.rows];}).sort((a,b)=>a[0].localeCompare(b[0]));
    // A narrower stage can have the same IDs as the full review. Keep its
    // pause/resume identity distinct, while preserving the old full-review key.
    const named=namedIndependentStudyPair(),stage=referencePracticeStage();
    const signature=JSON.stringify(named?['named',stage,refs]:stage===ADDITIONAL_TASTING_SCOPE?refs:[stage,refs]);
    return (named?'named-reference:':'reference:')+studyFingerprint(signature)+':'+refs.map(row=>row[0]).join('|');
  }
  const primaryStage=mode==='tasting'?primaryStudyStage():'';
  const named=mode==='tasting'&&pool.length===2?namedPrimaryStudyPair():null;
  if(named){const signature=studyFingerprint(JSON.stringify(pool.map(entry=>[entry.id,studyNotes(entry),entry.research?.profileLevel,entry.research?.ambiguityStatus,studyEvidence(entry).map(source=>[source.url,source.accessed,source.title])]).sort((a,b)=>a[0].localeCompare(b[0]))));return 'named-primary:'+named.stage+':'+signature+':'+pool.map(entry=>entry.id).sort().join('|');}
  // Non-palate stage cards have a different answer and independent
  // pause identity. Keep the original ID-only key for ordinary palate
  // practice; the new stage key also detects changed source observations.
  const primarySignature=primaryStage&&primaryStage!=='Palate'?studyFingerprint(JSON.stringify(pool.map(entry=>[entry.id,studyNotes(entry),studyEvidence(entry).map(source=>[source.url,source.accessed,source.title])]).sort((a,b)=>a[0].localeCompare(b[0])))):'';
  const scope=primarySignature?'primary:'+primaryStage+':'+primarySignature+':':mode==='style' ? JSON.stringify([state.family,state.category])+':' : mode==='pairing' ? state.dish+':' : mode==='table-pairing'?JSON.stringify((validTableStudyPair()||[]).map(d=>d.id))+':' : mode==='terms'?JSON.stringify(pool.map(card=>[card.id,card.examples.map(e=>e.recipeId).sort()]).sort())+':':mode==='products'?JSON.stringify([Boolean(state.trainingOnly),pool.map(card=>[card.id,card.examples.map(e=>e.recipeId).sort()]).sort(),...(state.trainingOnly&&state.trainingField?[state.trainingField]:[])])+':':'';
  return scope + pool.map(entry => entry.id).sort().join('|');
}
function namedOriginalFieldStudyPair(){
  if(state.scope!=='all'||state.pendingDish||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||searchTimer||searchComposing)return null;
  const pair=exactNamedDrinkComparison(state.query),field=originalCompareField(pair?.unit);
  if(!field||!pair?.entry||!pair.second)return null;
  const entries=[pair.entry,pair.second];
  return filterCatalog(entries,{...state,query:''}).length===2?{field,entries}:null;
}
function selectedBuildStudyField(){return state.trainingOnly&&Object.hasOwn(TRAINING_FIELDS,state.trainingField)?state.trainingField:namedOriginalFieldStudyPair()?.field||'';}
function originalFieldStudyEligible(entry,field){return Boolean(getBuildSheet(entry)?.text?.[field]?.some(line=>typeof line==='string'&&line.trim()));}
function buildFieldStudyPool(results=null){
  const named=namedOriginalFieldStudyPair(),field=selectedBuildStudyField();
  const eligible=field?resolveStudyRoster(named?.entries,results,getFiltered).filter(entry=>originalFieldStudyEligible(entry,field)):[];
  return named&&eligible.length!==2?[]:eligible;
}
function buildStudyPool(results = getFiltered()) {
  // This mode tests the supplied training reference, not the active tasting
  // evidence or inferred house proportions. Exact mapped PDFs only.
  return results.filter(entry => Boolean(getBuildSheet(entry)?.text));
}
function isPairingStudyEligible(entry,dish) {
  const pair=entry.pairings?.restaurant?.find(item=>item.dishId===dish?.id);
  const review=entry.research?.flavorCheck;
  if (!pair?.reason?.trim() || !safeUrl(pair.sourceUrl) || entry.menu?.status!=='listed'
    || !['High','Medium'].includes(entry.research?.confidence) || !review?.status
    || /unresolved|inherited/i.test(review.status)) return false;
  // Exact editorial source application can support a narrower useful fact.
  const editorial=pair.editorialReview;
  if (editorial?.kind==='editorial-source-application' && editorial.checkedAt
    && safeUrl(editorial.foodSourceUrl) && safeUrl(editorial.drinkSourceUrl)
    && editorial.drinkFacts && editorial.dishFacts && editorial.scope
    && review.evidenceUrls?.includes(editorial.drinkSourceUrl)) return true;
  return !/partial/i.test(review.status) && studyEvidence(entry).length > 0;
}
function namedPairingStudyPair(){
  if(state.scope!=='all'||state.foodUnavailable||state.pendingDish||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||searchTimer||searchComposing)return null;
  const pair=exactNamedDrinkComparison(state.query);
  if(pair?.unit!=='pairing-compare'||!pair.dish||pair.dish.status!=='listed')return null;
  const entries=[pair.entry,pair.second];
  return filterCatalog(entries,{...state,query:''}).length===2?{dish:pair.dish,entries}:null;
}
function pairingPracticeDish(){return namedPairingStudyPair()?.dish||state.food.find(item=>item.id===state.dish&&item.status==='listed');}
function pairingStudyPool(results = null) {
  const named=namedPairingStudyPair(),dish=pairingPracticeDish();
  if(!dish||state.foodUnavailable)return [];
  if(exactNamedDrinkComparison(state.query)?.unit==='pairing-compare'){
    if(!named)return [];
    const eligible=named.entries.filter(entry=>isPairingStudyEligible(entry,dish));
    return eligible.length===2?eligible:[];
  }
  return resolveStudyRoster(null,results,getFiltered).filter(entry=>isPairingStudyEligible(entry,dish));
}
function validTableStudyPair(){
  if(state.foodUnavailable||!tablePairing?.open||tablePairing.primary!==state.dish||
     !tablePairing.second||tablePairing.second===state.dish)return null;
  const primary=state.food.find(d=>d.id===state.dish&&d.status==='listed');
  const secondary=state.food.find(d=>d.id===tablePairing.second&&d.status==='listed');
  return primary&&secondary?[primary,secondary]:null;
}
function tablePairingStudyPool(results=getFiltered()){
  const dishes=validTableStudyPair();
  if(!dishes)return [];
  return results.filter(entry=>!entry.duplicateOf&&dishes.every(d=>isPairingStudyEligible(entry,d)));
}

function validStudyCheckpoint(value){
  const ids=(items,max)=>Array.isArray(items)&&items.length<=max
    && items.every(id=>typeof id==='string'&&id.length>0&&id.length<=240)
    && new Set(items).size===items.length;
  return value && typeof value==='object' && typeof value.key==='string' && value.key.length>0 && value.key.length<=65536
    && ids(value.cards,STUDY_STEP)&&value.cards.length>0&&ids(value.remaining,2048)&&ids(value.revisit,2048)
    && Number.isInteger(value.index)&&value.index>=0&&value.index<=value.cards.length
    && typeof value.revealed==='boolean'&&(!value.revealed||value.index<value.cards.length)
    && typeof value.styleGuideOpen==='boolean'
    && Boolean(value.index<value.cards.length||value.remaining.length||value.revisit.length);
}
function readStudyCheckpoints(){
  const rounds=new Map();
  try{
    const raw=window.sessionStorage.getItem(STUDY_CHECKPOINT_KEY);
    if(!raw||raw.length>STUDY_CHECKPOINT_LIMIT)return rounds;
    const value=JSON.parse(raw);
    if(value?.version!==1||!value.rounds)return rounds;
    for(const mode of STUDY_MODES){
      const snapshot=value.rounds[mode];
      // 208–209 stored a focused primary stage in the tasting slot. Move
      // that exact key into its own slot without discarding old palate data.
      if(validStudyCheckpoint(snapshot))rounds.set(studyCheckpointSlot(mode,snapshot.key,snapshot.referenceStage),snapshot);
    }
    const namedPairing=value.rounds['pairing:named'];
    if(validStudyCheckpoint(namedPairing)&&studyCheckpointSlot('pairing',namedPairing.key)==='pairing:named'&&typeof namedPairing.sourceFingerprint==='string')rounds.set('pairing:named',namedPairing);
    for(const slot of BUILD_FIELD_CHECKPOINTS){
      const snapshot=value.rounds[slot];
      if(validStudyCheckpoint(snapshot)&&studyCheckpointSlot('build-field',snapshot.key)===slot&&typeof snapshot.sourceFingerprint==='string')rounds.set(slot,snapshot);
    }
    for(const slot of PRICE_STUDY_CHECKPOINTS){
      const snapshot=value.rounds[slot];
      if(validStudyCheckpoint(snapshot)&&studyCheckpointSlot('price',snapshot.key)===slot)rounds.set(slot,snapshot);
    }
    for(const slot of STRENGTH_STUDY_CHECKPOINTS){
      const snapshot=value.rounds[slot];
      if(validStudyCheckpoint(snapshot)&&studyCheckpointSlot(slot.split(':')[0],snapshot.key)===slot&&typeof snapshot.sourceFingerprint==='string')rounds.set(slot,snapshot);
    }
    for(const slot of DISH_PRICE_STUDY_CHECKPOINTS){
      const snapshot=value.rounds[slot];
      if(validStudyCheckpoint(snapshot)&&studyCheckpointSlot('dish-price',snapshot.key)===slot)rounds.set(slot,snapshot);
    }
    for(const slot of DISH_DETAIL_STUDY_CHECKPOINTS){
      const snapshot=value.rounds[slot];
      if(validStudyCheckpoint(snapshot)&&studyCheckpointSlot('dish-details',snapshot.key)===slot)rounds.set(slot,snapshot);
    }
    for(const slot of PRIMARY_STAGE_CHECKPOINTS){
      const snapshot=value.rounds[slot];
      if(validStudyCheckpoint(snapshot)&&studyCheckpointSlot('tasting',snapshot.key)===slot)rounds.set(slot,snapshot);
    }
    for(const slot of REFERENCE_STAGE_CHECKPOINTS){
      const snapshot=value.rounds[slot];
      if(validStudyCheckpoint(snapshot)&&studyCheckpointSlot('reference',snapshot.key,snapshot.referenceStage)===slot)rounds.set(slot,snapshot);
    }
  }catch{studyCheckpointUnavailable=true;}
  return rounds;
}
function studyCheckpoint(round){
  if(!round || !(round.index<round.cards.length||round.remaining.length||round.revisit.length))return null;
  const ids=items=>items.map(item=>item.id);
  return {key:round.key,cards:ids(round.cards),remaining:ids(round.remaining),revisit:ids(round.revisit),
    index:round.index,revealed:round.revealed,styleGuideOpen:Boolean(round.styleGuideOpen),...(round.sourceFingerprint!==undefined?{sourceFingerprint:round.sourceFingerprint}:{}),...(round.mode==='terms'?{termVersion:2}:{}),...(round.mode==='reference'?{referenceStage:round.referenceStage,referenceContext:round.referenceContext,referenceCatalogIds:round.referenceCatalogIds}:{}),...(round.mode==='strength-source'?{strengthSourceContext:round.strengthSourceContext,strengthSourceCatalogIds:round.strengthSourceCatalogIds}:{}),...(round.revealed&&round.examplesExpanded&&['terms','products'].includes(round.mode)?{examplesExpanded:true}:{})};
}
function restoreStudyCheckpoint(mode,value,pool,key){
  if(!validStudyCheckpoint(value)||value.key!==key)return null;
  const sourceFingerprint=practiceSourceFingerprint(mode,pool);
  if((['table-pairing','build-field','price','strength','strength-source','dish-price','dish-details'].includes(mode)||mode==='pairing'&&key.startsWith('named-pairing:'))&&value.sourceFingerprint!==sourceFingerprint)return null;
  if(sourceFingerprint!==undefined&&value.sourceFingerprint!==undefined&&value.sourceFingerprint!==sourceFingerprint)return null;
  const byId=new Map(pool.map(entry=>[entry.id,entry]));
  const listed=[...value.cards,...value.remaining,...value.revisit];
  if(listed.some(id=>!byId.has(id)))return null;
  const reserved=new Set([...value.cards,...value.revisit]);
  const upcoming=new Set(value.cards.slice(value.index));
  if(value.remaining.some(id=>reserved.has(id))||value.revisit.some(id=>upcoming.has(id)))return null;
  const entries=ids=>ids.map(id=>byId.get(id));
  return {mode,key,cards:entries(value.cards),remaining:entries(value.remaining),revisit:entries(value.revisit),
    index:value.index,revealed:value.revealed,styleGuideOpen:value.styleGuideOpen,...(sourceFingerprint!==undefined?{sourceFingerprint}:{}),...(mode==='reference'?referenceCheckpointMeta():{}),...(mode==='strength-source'?strengthSourceCheckpointMeta():{}),examplesExpanded:value.examplesExpanded===true&&value.revealed&&['terms','products'].includes(mode)&&Boolean(byId.get(value.cards[value.index])?.examples?.length>3)};
}
// Cycle 143 added four vocabulary cards without changing any existing
// example IDs. Upgrade only a legacy term checkpoint whose complete old
// selection signature still matches the current pool minus those four cards.
// Never migrate a version-2 checkpoint or widen an unrelated paused selection.
const ADDED_TERM_IDS_143=new Set(['technique:strain','technique:stir','technique:muddle','technique:build-in-glass']);
function migrateAdditiveTermCheckpoint(value,pool,key){
  if(!validStudyCheckpoint(value)||value.termVersion!==undefined||value.key===key)return null;
  const oldPool=pool.filter(card=>!ADDED_TERM_IDS_143.has(card.id));
  const newCards=pool.filter(card=>ADDED_TERM_IDS_143.has(card.id));
  if(!newCards.length)return null;
  const oldKey=studySelectionKey(oldPool,'terms');
  if(!restoreStudyCheckpoint('terms',value,oldPool,oldKey))return null;
  const next={...value,key,remaining:[...value.remaining,...newCards.map(card=>card.id)],termVersion:2};
  return restoreStudyCheckpoint('terms',next,pool,key)?next:null;
}

// 259 added three brand-level reference cards, without altering existing
// products or their exact example recipe memberships. Recover only a prior
// checkpoint whose full historical selection key matches (including its
// training-only and field scope); unrelated selections remain untouched.
const ADDED_PRODUCT_IDS_259=new Set(['product:benchmark-bourbon-reference','product:chinola-reference','product:ferrand-cognac-reference']);
function migrateAdditiveProductCheckpoint(value,pool,key){
  if(!validStudyCheckpoint(value)||value.key===key||state.pendingDish)return null;
  const oldPool=pool.filter(card=>!ADDED_PRODUCT_IDS_259.has(card.id));
  const newCards=pool.filter(card=>ADDED_PRODUCT_IDS_259.has(card.id));
  if(!oldPool.length||!newCards.length||!restoreStudyCheckpoint('products',value,oldPool,studySelectionKey(oldPool,'products')))return null;
  const next={...value,key,remaining:[...value.remaining,...newCards.map(card=>card.id)]};
  return restoreStudyCheckpoint('products',next,pool,key)?next:null;
}

// Known additive style guide: recover only the exact old Spirit All pool.
function migrateAdditiveStyleCheckpoint(value,pool,key){
  if(!validStudyCheckpoint(value)||value.key===key||state.family!=='Spirit'||state.category!=='All')return null;
  const oldPool=pool.filter(card=>!card.id.startsWith('aperitifs-liqueurs:'));
  const newCards=pool.filter(card=>card.id.startsWith('aperitifs-liqueurs:'));
  if(!newCards.length||!oldPool.length||!restoreStudyCheckpoint('style',value,oldPool,studySelectionKey(oldPool,'style')))return null;
  const next={...value,key,remaining:[...value.remaining,...newCards.map(card=>card.id)]};
  return restoreStudyCheckpoint('style',next,pool,key)?next:null;
}

// Modern snapshots prove the old catalog membership and identical filter.
// The legacy metadata-free all-corpus checkpoint corresponds to exactly
// these 43 historical IDs, recovered from the verified pre-addition roster.
// Keep this baseline immutable: future additive references are not members,
// and the old evidence fingerprint still must match in full. Changed,
// removed or unrelated old references block migration.
const LEGACY_REFERENCE_IDS=new Set([
  'amaro-di-angostura','amaro-nonino-quintessentia','appleton-estate-12-year-old-rare-casks',
  'aviation-american-gin','beefeater-london-dry-gin','belle-meade-sour-mash-straight-bourbon-whiskey',
  'bernheim-original-wheat-whiskey','campari','casamigos-blanco',
  'casamigos-mezcal-joven','don-fulano-anejo','don-fulano-blanco',
  'don-fulano-reposado','empress-1908-indigo-gin','espolon-blanco',
  'evan-williams-1783-small-batch','evan-williams-black-label','evan-williams-bottled-in-bond-100-proof',
  'jameson-black-barrel','jim-beam-black','licor-43-original',
  'luxardo-maraschino-originale','monkey-47-schwarzwald-dry-gin','pikesville-straight-rye',
  'rabbit-hole-cavehill-bourbon','rittenhouse-rye-bottled-in-bond','sagamore-spirit-double-oak-rye',
  'sagamore-spirit-rye-whiskey','santa-teresa-1796','sipsmith-london-dry-gin',
  'st-george-terroir-gin','stgermain-elderflower-liqueur','stoli-vanil',
  'teremana-blanco','teremana-reposado','the-glenlivet-12-year',
  'the-glenlivet-18-year','whistlepig-10-year','whistlepig-15-year-estate-oak-rye',
  'whistlepig-piggyback-6-year-rye','widow-jane-decadence','widow-jane-lucky-thirteen',
  'yellow-spot-12-year',
]);
function migrateAdditiveReferenceCheckpoint(value,pool,key){
  if(!validStudyCheckpoint(value)||value.key===key||!additionalTastingSelected()||state.pendingDish||!pool.length)return null;
  const current=referenceCheckpointMeta();
  let isNew;
  if(value.referenceContext!==undefined||value.referenceCatalogIds!==undefined){
    const ids=value.referenceCatalogIds;
    if(value.referenceContext!==current.referenceContext||!Array.isArray(ids)||ids.length>2048||
      !ids.every(id=>typeof id==='string'&&id.length>0&&id.length<=240)||new Set(ids).size!==ids.length)return null;
    const previous=new Set(ids);
    isNew=card=>!previous.has(card.id);
  }else{
    // A legacy snapshot has no filter fingerprint; only the unfiltered
    // reference scope is recoverable by the exact known historical roster.
    if(state.family!=='All'||state.category!=='All'||state.scope!=='all'||normalizeText(state.query)||state.dish||state.flavor||state.menu||state.menuSection||state.strengthScope||state.confidence!=='All'||state.pairingsOnly||state.caveatsOnly)return null;
    isNew=card=>!LEGACY_REFERENCE_IDS.has(card.id);
  }
  const oldPool=pool.filter(card=>!isNew(card)),newCards=pool.filter(isNew);
  if(!newCards.length||!oldPool.length)return null;
  const oldKey=studySelectionKey(oldPool,'reference');
  if(!restoreStudyCheckpoint('reference',value,oldPool,oldKey))return null;
  const next={...value,...current,key,remaining:[...value.remaining,...newCards.map(card=>card.id)]};
  return restoreStudyCheckpoint('reference',next,pool,key)?next:null;
}

// 839 source-only snapshots have no selection hash, so only the exact
// original all-family unfiltered corpus (or its explicit ABV band) can
// migrate. Later snapshots identify the old global source-eligible roster;
// adding a bookmark/filter match is not evidence newly becoming available.
const LEGACY_STRENGTH_SOURCE_IDS_839=Object.freeze([
  "abita-purple-haze","amaro-nonino-quintessentia","aperol","balcones-texas-pot-still-bourbon",
  "basil-hayden","basil-hayden-dark-rye","buffalo-trace-bourbon","bulleit-95-rye",
  "cynar-70-proof","elijah-craig-straight-rye","elit-vodka-by-stoli","fortaleza-blanco",
  "green-chartreuse","grey-goose-vodka","high-noon-black-cherry","high-west-campfire",
  "high-west-double-rye","high-west-rendezvous-rye","horse-soldier-small-batch-bourbon-whiskey","horse-soldier-straight-bourbon-whiskey",
  "iron-smoke-straight-bourbon-whiskey","jack-daniels-old-no-7-tennessee-whiskey","jack-daniels-single-barrel-select","james-e-pepper-1776-straight-rye",
  "larceny-small-batch","licor-43-original","los-vecinos-del-campo-espadin","makers-mark",
  "makers-mark-46","old-forester-1897-bottled-in-bond","old-forester-1910-old-fine-whisky","old-forester-1920-prohibition-style",
  "old-forester-rye","old-rip-van-winkle-10-year","pappy-van-winkle-family-reserve-15-year","pappy-van-winkle-family-reserve-20-year",
  "pappy-van-winkle-family-reserve-23-year","pernod-absinthe-superieure","pikesville-straight-rye","planteray-3-stars",
  "planteray-original-dark","planteray-stiggins-fancy-pineapple","redemption-high-rye-bourbon","rittenhouse-rye-bottled-in-bond",
  "spearfish-amber","stgermain-elderflower-liqueur","titos-handmade-vodka","tx-straight-bourbon",
  "van-winkle-family-reserve-rye-13-year","van-winkle-special-reserve-12-year-lot-b","whistlepig-10-year","whistlepig-piggyback-6-year-rye",
  "woodford-reserve-kentucky-straight-bourbon-whiskey","woodford-reserve-rye","yellow-chartreuse"
]);
function migrateAdditiveStrengthSourceCheckpoint(value,pool,key){
  if(!validStudyCheckpoint(value)||value.key===key||!referenceStrengthStudyScope()||referenceStrengthStudyScope().startsWith('named:')||!pool.length)return null;
  const current=strengthSourceCheckpointMeta();
  let oldIds;
  if(value.strengthSourceContext!==undefined||value.strengthSourceCatalogIds!==undefined){
    oldIds=value.strengthSourceCatalogIds;
    if(value.strengthSourceContext!==current.strengthSourceContext||!Array.isArray(oldIds)||oldIds.length>2048||
      !oldIds.every(id=>typeof id==='string'&&id.length>0&&id.length<=240)||new Set(oldIds).size!==oldIds.length)return null;
  }else{
    if(state.family!=='All'||state.category!=='All'||state.scope!=='all'||state.savedGroup||normalizeText(state.query)||state.dish||state.flavor||state.menu||state.menuSection||state.confidence!=='All'||state.pairingsOnly||state.caveatsOnly)return null;
    oldIds=LEGACY_STRENGTH_SOURCE_IDS_839;
  }
  const previous=new Set(oldIds),now=new Set(current.strengthSourceCatalogIds);
  if(oldIds.some(id=>!now.has(id)))return null;
  const oldPool=pool.filter(card=>previous.has(card.id)),newCards=pool.filter(card=>!previous.has(card.id));
  if(!oldPool.length||!newCards.length||!restoreStudyCheckpoint('strength-source',value,oldPool,studySelectionKey(oldPool,'strength-source')))return null;
  const next={...value,...current,key,remaining:[...value.remaining,...newCards.map(card=>card.id)],sourceFingerprint:practiceSourceFingerprint('strength-source',pool)};
  return restoreStudyCheckpoint('strength-source',next,pool,key)?next:null;
}

function saveStudyCheckpoints(){
  const rounds=Object.fromEntries(pausedStudyRounds);
  const active=studyCheckpoint(studyRound);
  if(active)rounds[studyCheckpointSlot(studyRound.mode,active.key,active.referenceStage)]=active;
  try{
    if(Object.keys(rounds).length){
      const raw=JSON.stringify({version:1,rounds});
      if(raw.length>STUDY_CHECKPOINT_LIMIT)throw new Error('Practice checkpoint too large');
      window.sessionStorage.setItem(STUDY_CHECKPOINT_KEY,raw);
    }else window.sessionStorage.removeItem(STUDY_CHECKPOINT_KEY);
    studyCheckpointUnavailable=false;
  }catch{studyCheckpointUnavailable=true;}
}
const STUDY_CONTROLS = {
  tasting: ['study-start','Study selection','Resume tasting'],
  reference: ['study-start','Study additional references','Resume additional references'],
  build: ['study-start-build','Study builds','Resume builds'],
  'build-field':['study-start-build-field','Study training field','Resume training field'],
  pairing: ['study-start-pairing','Study pairings','Resume pairings'],
  'table-pairing':['study-start-table-pairing','Study both dishes','Resume both dishes'],
  style: ['study-start-style','Practice styles','Resume styles'],
  terms: ['study-start-terms','Study terms','Resume terms'],
  products: ['study-start-products','Study products','Resume products'],
  price: ['study-start-price','Study published prices','Resume published prices'],
  strength: ['study-start-strength','Study reference strengths','Resume reference strengths'],
  'strength-source':['study-start-strength-source','Study sourced strengths','Resume sourced strengths'],
  'dish-price':['study-start-dish-price','Study published dish prices','Resume published dish prices'],
  'dish-details':['study-start-dish-details','Study recorded dish details','Resume recorded dish details'],
};
function refreshStudyLabels(onlyMode=null) {
  for (const [mode,[action,start,resume]] of Object.entries(STUDY_CONTROLS)) {
    if(onlyMode&&mode!==onlyMode)continue;
    if((mode==='tasting'&&referencePracticeSelected())||(mode==='reference'&&!referencePracticeSelected()))continue;
    const button=document.querySelector(`[data-action="${action}"]`);
    const available=availableStudySelections[mode];
    if(!available)continue;
    const paused=pausedStudyRounds.get(currentStudyCheckpointSlot(mode,available.key));
    const matching=paused?.key===available.key && available.count>0;
    const position=matching && paused.index<paused.cards.length ? `${paused.index+1} of ${paused.cards.length}` : 'next round';
    const primaryStage=mode==='tasting'?primaryStudyStage():'';
    const practiceStage=referencePracticeStage(),referenceStage=mode==='reference'&&practiceStage!==ADDITIONAL_TASTING_SCOPE?practiceStage.toLowerCase():'';
    const buildField=mode==='build-field'?selectedBuildStudyField():'';
    const focusStage=buildField?TRAINING_FIELDS[buildField].toLowerCase():primaryStage?primaryStage.toLowerCase():referenceStage;
    const special=mode==='price'&&specialPriceStudyScope(),programPrice=mode==='price'&&priceStudyScopeKey().startsWith('program:');
    const dishSpecial=mode==='dish-price'&&dishPriceStudySpecial();
    const dishOptions=mode==='dish-details'&&dishDetailStudyScope().startsWith('options:');
    const dishCombo=mode==='dish-details'&&dishDetailStudyScope()==='program:you-pick-2';
    const orderingLabel=mode==='dish-details'&&dishDetailStudyScope().startsWith('ordering:')?orderingStudyLabel(dishDetailStudyScope()):'';
    const named=mode==='tasting'&&available.count===2?namedPrimaryStudyPair():null;
    const namedBuild=mode==='build-field'&&available.count===2?namedOriginalFieldStudyPair():null;
    const namedReference=mode==='reference'&&available.count===2?namedIndependentStudyPair():null;
    const namedPairing=mode==='pairing'&&available.count===2?namedPairingStudyPair():null;
    const namedPrice=mode==='price'&&available.count===2?namedPriceStudyPair():null;
    const namedStrength=mode==='strength-source'&&available.count===2?namedStrengthStudyPair():null;
    const namedReferenceSuffix=namedReference&&namedReference.stage!==ADDITIONAL_TASTING_SCOPE?' · '+namedReference.stage.slice('Additional '.length).toLowerCase():'';
    const label=namedStrength?(matching?`Resume named ${namedStrengthUnitLabel(namedStrength.unit)} (${position})`:`Study named ${namedStrengthUnitLabel(namedStrength.unit)} (${available.count})`):namedPrice?(matching?`Resume named prices (${position})`:`Study named prices (${available.count})`):namedPairing?(matching?`Resume named pairings (${position})`:`Study named pairings (${available.count})`):namedReference?(matching?`Resume named independent pair${namedReferenceSuffix} (${position})`:`Study named independent pair${namedReferenceSuffix} (${available.count})`):namedBuild?(matching?`Resume named builds · ${focusStage} (${position})`:`Study named builds · ${focusStage} (${available.count})`):named?(matching?`Resume named pair · ${named.stage.toLowerCase()} (${position})`:`Study named pair · ${named.stage.toLowerCase()} (${available.count})`):orderingLabel?(matching?`Resume ${orderingLabel} (${position})`:`Study ${orderingLabel} (${available.count})`):dishCombo?(matching?`Resume recorded combination choices (${position})`:`Study recorded combination choices (${available.count})`):dishOptions?(matching?`Resume recorded ordering options (${position})`:`Study recorded ordering options (${available.count})`):dishSpecial?(matching?`Resume published dish special rates (${position})`:`Study published dish special rates (${available.count})`):programPrice?(matching?`Resume program group rates (${position})`:`Study program group rates (${available.count})`):special?(matching?`Resume published special rates (${position})`:`Study published special rates (${available.count})`):focusStage?(matching?`Resume ${focusStage} (${position})`:`Study ${focusStage} (${available.count})`):matching ? `${resume} (${position})` : `${start} (${available.count})`;
    if(button.textContent!==label)button.textContent=label;
    if(button.hasAttribute('data-named-study-adjacent')){
      const pair=exactNamedDrinkComparison(state.query);
      if(pair){const accessible=namedStudyActionLabel(label,pair);if(button.getAttribute('aria-label')!==accessible)button.setAttribute('aria-label',accessible);}
    }
  }
}
// A distinct named-product search may have zero ordinary profile matches.
// Reuse the exact eligible note associations instead of collecting unrelated
// ingredient notes from the matching recipes.
function productPracticePool(results,navigationCounts) {
  if(!navigationCounts){
    navigationCounts=createNavigationCounts();
    results=getFiltered(navigationCounts);
  }
  if(!navigationCounts.supplementalCandidates?.size)return getProductStudyCards(results,{trainingOnly:state.trainingOnly,trainingField:state.trainingField});
  const selection=new Map();
  for(const id of navigationCounts.supplementalEligible){
    const refs=navigationCounts.supplementalCandidates.get(id)||[];
    if(refs.length)selection.set(id,new Set(refs.map(row=>row.product.id)));
  }
  return getProductStudyCards(state.entries.filter(entry=>selection.has(entry.id)),{trainingOnly:state.trainingOnly,trainingField:state.trainingField,referenceSelection:selection});
}
function updateStudyCheckpointSelections(pools,{replace=false}={}){
  const selections=Object.fromEntries(Object.entries(pools).map(([mode,pool])=>[mode,{count:pool.length,key:studySelectionKey(pool,mode)}]));
  if(replace)availableStudySelections=selections;else Object.assign(availableStudySelections,selections);
  // Restore only if every queued ID still belongs to this exact eligible
  // source set. A different selection may simply be a temporary detour.
  let migratedCheckpoint=false;
  const changedPracticeSources=[];
  for(const [mode,{key}] of Object.entries(selections)){
    const slot=currentStudyCheckpointSlot(mode,key);
    if(mode==='reference'&&!referencePracticeSelected()||mode==='price'&&!priceStudyScopeKey()||referenceStrengthStudyMode(mode)&&!referenceStrengthStudyScope()||mode==='dish-price'&&!dishPriceStudyService()||mode==='dish-details'&&!dishDetailStudyScope())continue;
    let paused=pausedStudyRounds.get(slot);
    // A pre-stage-slot reference checkpoint may be scoped or broad. Move
    // it only after the exact old key or additive source proof matches
    // this current selection; otherwise keep it isolated from new rounds.
    if(mode==='reference'&&!namedIndependentStudyPair()&&!paused){
      const legacy=pausedStudyRounds.get('reference:legacy');
      if(legacy){
        const recovered=legacy.key===key&&restoreStudyCheckpoint(mode,legacy,pools[mode],key)
          ? {...legacy,...referenceCheckpointMeta()}
          : migrateAdditiveReferenceCheckpoint(legacy,pools[mode],key);
        if(recovered){
          pausedStudyRounds.delete('reference:legacy');
          pausedStudyRounds.set(slot,recovered);paused=recovered;migratedCheckpoint=true;
        }
      }
    }
    if(!paused)continue;
    if(paused.key===key&&!restoreStudyCheckpoint(mode,paused,pools[mode],key)){
      if(['build','build-field','pairing','table-pairing','price','strength','strength-source','dish-price','dish-details'].includes(mode)&&(['table-pairing','build-field','price','strength','strength-source','dish-price','dish-details'].includes(mode)||paused.sourceFingerprint!==undefined)&&paused.sourceFingerprint!==practiceSourceFingerprint(mode,pools[mode])){
        changedPracticeSources.push(mode);migratedCheckpoint=true;
      }
      pausedStudyRounds.delete(slot);
    }
    else if(mode==='terms'){
      const migrated=migrateAdditiveTermCheckpoint(paused,pools[mode],key);
      if(migrated){pausedStudyRounds.set(slot,migrated);migratedCheckpoint=true;}
    }else if(mode==='products'){
      const migrated=migrateAdditiveProductCheckpoint(paused,pools[mode],key);
      if(migrated){pausedStudyRounds.set(slot,migrated);migratedCheckpoint=true;}
    }else if(mode==='style'){
      const migrated=migrateAdditiveStyleCheckpoint(paused,pools[mode],key);
      if(migrated){pausedStudyRounds.set(slot,migrated);migratedCheckpoint=true;}
    }else if(mode==='reference'){
      const migrated=migrateAdditiveReferenceCheckpoint(paused,pools[mode],key);
      if(migrated){pausedStudyRounds.set(slot,migrated);migratedCheckpoint=true;}
    }else if(mode==='strength-source'){
      const migrated=migrateAdditiveStrengthSourceCheckpoint(paused,pools[mode],key);
      if(migrated){pausedStudyRounds.set(slot,migrated);migratedCheckpoint=true;}
    }
  }
  if(migratedCheckpoint)saveStudyCheckpoints();
  return changedPracticeSources;
}
function updateLocalDishStudyButton(mode,pool){
  const dishPriceButton=document.querySelector('[data-action="study-start-'+mode+'"]');
  const disabled=!pool.length,hidden=disabled||Boolean(studyRound);
  if(dishPriceButton.disabled!==disabled)dishPriceButton.disabled=disabled;
  if(dishPriceButton.hidden!==hidden)dishPriceButton.hidden=hidden;
}
function reconcileActiveStudySelection(pools,changedPracticeSources){
  if(!studyRound||!Object.hasOwn(pools,studyRound.mode))return;
  if(studyRound && studyRound.key!==availableStudySelections[studyRound.mode].key)closeStudy();
  else if(studyRound?.sourceFingerprint!==undefined&&studyRound.sourceFingerprint!==practiceSourceFingerprint(studyRound.mode,pools[studyRound.mode])){
    changedPracticeSources.push(studyRound.mode);
    closeStudy({discard:true});
  }
}
function showChangedStudySources(changedPracticeSources){
  if(changedPracticeSources.length){
    const notice=document.querySelector('#studyRecoveryNotice');
    const label=changedPracticeSources.map(mode=>mode==='table-pairing'?'two-dish':mode==='build-field'?'training field':mode==='dish-price'?'dish price':mode==='dish-details'?'dish details':mode==='strength-source'?'source-matched strength':mode).join(' and ');
    notice.textContent='Paused '+label+' practice source changed. Start a fresh round for the updated answers.'+
      (studyCheckpointUnavailable?' Browser could not clear the old checkpoint; it may reappear on reload.':'');
    notice.hidden=false;
  }
}
function updateSourcedStrengthStudyButton(){
  const button=document.querySelector('[data-action="study-start-strength-source"]'),all=availableStudySelections.strength,source=availableStudySelections['strength-source'];
  const paused=source&&pausedStudyRounds.get(currentStudyCheckpointSlot('strength-source',source.key));
  button.disabled=!(source?.count&&(namedStrengthStudyPair()||source.count<(all?.count||0)||paused?.key===source.key));
  button.hidden=button.disabled||Boolean(studyRound);
  button.title=namedStrengthStudyPair()?'Practice only the explicitly sourced unit for both exact products':'Recall only product references with explicitly matching numeric source support';
}
function syncStudySelection(results,navigationCounts) {
  const strengths=referenceStrengthStudyPool(results);
  const pools={
    tasting:referencePracticeSelected()?[]:studyPool(results),reference:referenceStudyPool(results),build:buildStudyPool(results),'build-field':buildFieldStudyPool(results),pairing:pairingStudyPool(results),'table-pairing':tablePairingStudyPool(results),
    style:getStyleStudyCards(state.family,state.category),terms:getTermStudyCards(results),products:productPracticePool(results,navigationCounts),price:publishedPriceStudyPool(results),strength:strengths,'strength-source':referenceStrengthStudyPool(results,true),'dish-price':dishPriceStudyPool(),'dish-details':dishDetailStudyPool(),
  };
  const changedPracticeSources=updateStudyCheckpointSelections(pools,{replace:true});
  const button = document.querySelector('[data-action="study-start"]');
  const buildButton = document.querySelector('[data-action="study-start-build"]');
  const pairingButton = document.querySelector('[data-action="study-start-pairing"]');
  button.disabled = !(referencePracticeSelected()?pools.reference:pools.tasting).length;
  pairingButton.disabled = !pools.pairing.length;
  pairingButton.hidden = !pools.pairing.length || Boolean(studyRound);
  pairingButton.title = namedPairingStudyPair()&&pools.pairing.length===2?'Practice both reviewed pairing reasons for the named dish':'Recall editorial pairing reasons and caveats for this dish';
  buildButton.disabled = !pools.build.length;
  buildButton.hidden = !pools.build.length || Boolean(studyRound);
  const buildFieldButton=document.querySelector('[data-action="study-start-build-field"]');
  buildFieldButton.disabled=!pools['build-field'].length;buildFieldButton.hidden=buildFieldButton.disabled||Boolean(studyRound);
  buildFieldButton.title=namedOriginalFieldStudyPair()&&pools['build-field'].length===2?'Practice only the requested field from the two exact original sources':'Practice only the selected original training field; full builds remain separate';
  const termsButton=document.querySelector('[data-action="study-start-terms"]');
  const termContext=state.family!=='All'||state.category!=='All'||state.trainingOnly||state.scope!=='all'||Boolean(normalizeText(state.query)||state.dish||state.menuSection);
  termsButton.disabled=!pools.terms.length||!termContext;
  termsButton.hidden=termsButton.disabled||Boolean(studyRound);
  termsButton.title='Recall sourced ingredient and technique terms in these profiles';
  const productButton=document.querySelector('[data-action="study-start-products"]');
  productButton.disabled=!pools.products.length||!termContext;
  productButton.hidden=productButton.disabled||Boolean(studyRound);
  productButton.title='Recall named ingredient product references in this selection';
  const priceButton=document.querySelector('[data-action="study-start-price"]');
  priceButton.disabled=!pools.price.length;priceButton.hidden=priceButton.disabled||Boolean(studyRound);
  priceButton.title = namedPriceStudyPair()&&pools.price.length===2?'Practice the two exact prices for one shared regular placement':'Recall dated published menu price references within this exact selection';
  const strengthButton=document.querySelector('[data-action="study-start-strength"]');strengthButton.disabled=!pools.strength.length;strengthButton.hidden=strengthButton.disabled||Boolean(studyRound);
  strengthButton.title='Recall numeric product references only, not measured venue pours';
  updateSourcedStrengthStudyButton();
  updateLocalDishStudyButton('dish-price',pools['dish-price']);
  updateLocalDishStudyButton('dish-details',pools['dish-details']);
  reconcileActiveStudySelection(pools,changedPracticeSources);
  showChangedStudySources(changedPracticeSources);
  refreshStudyLabels();
  placeNamedStudyAction(pools);
  button.title = referencePracticeSelected()?'Practice separately sourced independent tasting references':namedPrimaryStudyPair()&&pools.tasting.length===2?'Practice only the two named, source-backed tasting references':pools.tasting.length ? 'Practice up to ten drinks from these results' : 'No source-backed tasting cards in these results';
  buildButton.title = 'Practice up to ten exact original training sheets from these results';
}
// A named round inspection is an explicit detour, not a new practice
// request. After a same-tab reload, recover only the exact revealed card
// from the matching named selection and its existing validated checkpoint.
// Plain shared profile links, unrelated history and changed sources remain
// ordinary profile reads; never create a fresh round during reload.
function namedStudyInspectionPool(mode){
  if(mode==='tasting'&&namedPrimaryStudyPair())return studyPool();
  if(mode==='reference'&&namedIndependentStudyPair())return referenceStudyPool();
  if(mode==='build-field'&&namedOriginalFieldStudyPair())return buildFieldStudyPool();
  if(mode==='pairing'&&namedPairingStudyPair())return pairingStudyPool();
  if(mode==='price'&&namedPriceStudyPair())return publishedPriceStudyPool();
  if(mode==='strength-source'&&namedStrengthStudyPair())return referenceStrengthStudyPool(null,true);
  return [];
}
// Only the exact active round created by an explicit comparison detour
// offers one-tap pause/return; standalone study remains unchanged.
function activeComparisonStudyReturn(){
  if(!studyRound||state.selectedId||searchTimer||searchComposing||state.pendingDish||history.length<2)return null;
  const marker=comparisonStudyReturnMatches(history.state?.voodoo?.comparisonStudyReturn,location.pathname+location.search);
  if(!marker)return null;
  const mode=namedPracticeMode(exactNamedDrinkComparison(state.query));
  if(!mode||mode!==studyRound.mode)return null;
  const pool=namedStudyInspectionPool(mode);
  return pool.length===2&&studySelectionKey(pool,mode)===studyRound.key?marker:null;
}
function namedStudyReturnOrigin(id){
  const origin={kind:'study'},round=studyRound;
  if(round?.revealed&&round.cards[round.index]?.id===id){
    const pool=namedStudyInspectionPool(round.mode);
    if(pool.length===2&&studySelectionKey(pool,round.mode)===round.key){
      origin.namedMode=round.mode;origin.namedKey=round.key;
    }
  }
  return origin;
}
function restoreNamedStudyInspection(){
  const snapshot=history.state?.voodoo,origin=returnOrigin,id=state.selectedId;
  if(studyRound||!id||history.length<2||snapshot?.depth!==1||snapshot.selectedId!==id||returnId!==id||
     !snapshot.profileKey||origin?.kind!=='study'||!origin.namedMode||!origin.namedKey)return;
  const mode=origin.namedMode,pool=namedStudyInspectionPool(mode);
  if(pool.length!==2)return;
  const key=studySelectionKey(pool,mode);
  if(key!==origin.namedKey)return;
  const slot=currentStudyCheckpointSlot(mode,key),round=restoreStudyCheckpoint(mode,pausedStudyRounds.get(slot),pool,key);
  if(!round?.revealed||round.cards[round.index]?.id!==id)return;
  studyRound=round;
  pausedStudyRounds.delete(slot);
  refreshStudyLabels();
  updateShortcutUI();
  renderStudy();
}
function startStudy(mode = 'tasting') {
  if (studyRound) return;
  const priorPause=pausedStudyRounds.get(currentStudyCheckpointSlot(mode,availableStudySelections[mode]?.key));
  const requestedResume=priorPause && priorPause.key===availableStudySelections[mode]?.key;
  // The visible start button may still belong to the previous search.
  if (searchTimer) {
    cancelSearch(); state.visible = PAGE_STEP; syncUrl(); renderLibrary();
  }
  if(['terms','products','build-field','price','strength','strength-source','dish-price','dish-details'].includes(mode)&&document.querySelector('[data-action="study-start-'+mode+'"]').disabled){focusSearchResults();return;}
  const pool = mode === 'style' ? getStyleStudyCards(state.family,state.category) : mode === 'build' ? buildStudyPool() : mode==='build-field'?buildFieldStudyPool(): mode === 'pairing' ? pairingStudyPool() : mode==='table-pairing'?tablePairingStudyPool():mode==='terms'?getTermStudyCards(getFiltered()):mode==='products'?productPracticePool():mode==='price'?publishedPriceStudyPool():referenceStrengthStudyMode(mode)?referenceStrengthStudyPool(null,mode==='strength-source'):mode==='dish-price'?dishPriceStudyPool():mode==='dish-details'?dishDetailStudyPool():mode==='reference'?referenceStudyPool():referencePracticeSelected()?[]:studyPool();
  if (!pool.length) { elements.resultCount.focus({preventScroll:true}); return; }
  const key=studySelectionKey(pool,mode);
  // A visible Resume belongs to that exact old selection. Settling a
  // pending query must not turn it into an unsolicited fresh round.
  if(requestedResume && priorPause.key!==key){
    elements.resultCount.focus({preventScroll:true});return;
  }
  const slot=currentStudyCheckpointSlot(mode,key);
  const paused=restoreStudyCheckpoint(mode,pausedStudyRounds.get(slot),pool,key);
  if(requestedResume&&!paused&&['build','build-field','pairing','table-pairing','price','strength','strength-source','dish-price','dish-details'].includes(mode)){
    // The selected IDs can still match after a source correction. Never
    // reinterpret an explicit Resume click as consent to a new round.
    renderLibrary();elements.resultCount.focus({preventScroll:true});return;
  }
  if(localDishStudyMode(mode))checkpointCollectionPosition();
  if(paused) {
    studyRound=paused;
    if(mode==='style')studyRound.styleGuideOpen=document.querySelector('#styleGuide').open;
  } else {
    const cards = [...pool];
    // Shuffle once so every new-card batch in this session is distinct.
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    studyRound = { mode, cards: cards.slice(0, STUDY_STEP), remaining:cards.slice(STUDY_STEP), key, index: 0, revealed: false, revisit: [],
      styleGuideOpen:mode==='style' && document.querySelector('#styleGuide').open,...(['build','build-field','pairing','table-pairing','price','strength','strength-source','dish-price','dish-details'].includes(mode)?{sourceFingerprint:practiceSourceFingerprint(mode,pool)}:{}),...(mode==='reference'?referenceCheckpointMeta():{}),...(mode==='strength-source'?strengthSourceCheckpointMeta():{}) };
  }
  pausedStudyRounds.delete(slot);
  refreshStudyLabels();
  updateShortcutUI();
  renderStudy();
  document.querySelector(studyRound.revealed?'#studyAnswer':'#studyQuestion')?.focus();
  if(!studyRound.revealed)document.querySelector('#studyPanel')?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
}
// The selected pool can change while the search debounce is outstanding.
// Commit that search first, and never act on a removed round's controls.
function currentStudyAction(trigger) {
  if (searchTimer) renderLibrary();
  if (!studyRound || !trigger.isConnected) {
    if (!studyRound) elements.resultCount.focus({preventScroll:true});
    return false;
  }
  return true;
}
function advanceStudy(marked) {
  const card=studyRound.cards[studyRound.index];
  if (!card || (marked && !studyRound.revealed)) return;
  // Skipping or explicitly setting aside a revealed card is an invitation
  // to another optional pass, not an assessment of the user's knowledge.
  if (marked || !studyRound.revealed) studyRound.revisit.push(card);
  studyRound.index++;
  studyRound.revealed=false;
  studyRound.examplesExpanded=false;
  renderStudy();
  document.querySelector('#studyQuestion')?.focus();
}
function continueStudy(reviewOnly=false) {
  if (studyRound.index < studyRound.cards.length) return;
  // Present new cards from the original shuffled pool once per session.
  // Deferred cards stay separate and can be reviewed in bounded batches.
  // Retain the full original selection key for invalidation on filter changes.
  const queue=reviewOnly?studyRound.revisit:studyRound.remaining;
  if(!queue.length)return;
  studyRound.cards=queue.splice(0,STUDY_STEP);
  studyRound.index=0;
  studyRound.revealed=false;
  studyRound.examplesExpanded=false;
  renderStudy();
  document.querySelector('#studyQuestion')?.focus();
}
// Synthetic group/package cards are source references, not drink profiles.
// Use the same real-catalog guard for the visible action and its handler.
function inspectableStudyProfile(){
  const card=studyRound?.cards[studyRound.index];
  if(!studyRound?.revealed||!card||['style','terms','products','dish-price','dish-details'].includes(studyRound.mode)||
     studyRound.mode==='price'&&priceStudyScopeKey().startsWith('program:'))return null;
  return state.entries.find(entry=>entry.id===card.id)||null;
}
function studyActionsMarkup() {
  const {revealed,index,cards}=studyRound;
  return `<div class="study-actions">${revealed ? '' : '<button class="button button--primary" data-action="study-reveal">Reveal answer</button>'}
    <button class="text-button" data-action="study-next">${revealed ? (index+1===cards.length?(studyRound.remaining.length||studyRound.revisit.length?'Finish round':'Finish'):'Next card') : 'Skip card'}</button>
    ${revealed?'<button class="text-button" data-action="study-mark" title="Set this card aside and continue">Review again later</button>':''}
    ${inspectableStudyProfile()?'<button type="button" class="text-button" data-action="study-open-profile">' + (studyRound.mode==='reference'?'Inspect tasting reference':'Inspect full profile') + '</button>':''}</div>`;
}

function visibleStudyExamples(card){
  return studyRound?.revealed&&studyRound.examplesExpanded?card.examples:card.examples.slice(0,3);
}
function renderStudy() {
  renderVenueDayQuery();
  renderPairingQuestion();renderDrinkQuestion();renderIngredientQuestion();renderTastingQuestion();renderSearchQuestionHelp();
  renderPartialFoodProgramRecovery();
  refreshSelectedDishProgramActions();renderSelectedDishNoteReturn();
  document.querySelector('.dish-ordering-shortcuts').hidden=true;
  refreshLabelCandidateActions();renderLabelChecklistExport();
  saveStudyCheckpoints();
  const notice=document.querySelector('#studyRecoveryNotice');
  notice.hidden=true;notice.textContent='';
  const panel = document.querySelector('#studyPanel');
  const button = document.querySelector('[data-action="study-start"]');
  panel.hidden = false;
  const buildButton = document.querySelector('[data-action="study-start-build"]');
  const pairingButton = document.querySelector('[data-action="study-start-pairing"]');
  button.hidden = true;
  buildButton.hidden = true;
  const buildFieldButton=document.querySelector('[data-action="study-start-build-field"]');buildFieldButton.hidden=true;
  pairingButton.hidden = true;
  const tableStudyButton=document.querySelector('[data-action="study-start-table-pairing"]');tableStudyButton.hidden=true;tableStudyButton.disabled=true;
  const termsButton=document.querySelector('[data-action="study-start-terms"]');termsButton.hidden=true;
  const productButton=document.querySelector('[data-action="study-start-products"]');productButton.hidden=true;
  const priceButton=document.querySelector('[data-action="study-start-price"]');priceButton.hidden=true;
  const strengthButton=document.querySelector('[data-action="study-start-strength"]');strengthButton.hidden=true;
  const sourcedStrengthButton=document.querySelector('[data-action="study-start-strength-source"]');sourcedStrengthButton.hidden=true;
  const dishPriceButton=document.querySelector('[data-action="study-start-dish-price"]');dishPriceButton.hidden=true;
  const dishDetailsButton=document.querySelector('[data-action="study-start-dish-details"]');dishDetailsButton.hidden=true;
  if(localDishStudyMode(studyRound.mode))hideDishPricePracticeClues();
  if(studyRound.mode==='price'){
    document.querySelector('#regularPriceScanToggle').hidden=true;
    document.querySelector('#drinkRegularPriceScope').hidden=true;
    document.querySelector('#drinkProgramPriceScope').hidden=true;
    document.querySelector('#menuSectionScope').hidden=true;
    elements.menuSectionSelect.removeAttribute('aria-describedby');
    document.querySelector('#beverageHappyHourRates').hidden=true;
    renderStageHeader(getFiltered());
  }
  const guide=document.querySelector('#styleGuide');
  const styleStart=guide.querySelector('[data-action="study-start-style"]');
  styleStart.disabled=true;
  if (studyRound.mode==='style') { guide.hidden=true; styleStart.setAttribute('aria-expanded','true'); }
  else (studyRound.mode === 'build' ? buildButton : studyRound.mode==='build-field'?buildFieldButton:studyRound.mode === 'pairing' ? pairingButton : studyRound.mode==='table-pairing'?tableStudyButton:studyRound.mode==='terms'?termsButton:studyRound.mode==='products'?productButton:studyRound.mode==='price'?priceButton:studyRound.mode==='strength'?strengthButton:studyRound.mode==='strength-source'?sourcedStrengthButton:studyRound.mode==='dish-price'?dishPriceButton:studyRound.mode==='dish-details'?dishDetailsButton:button).setAttribute('aria-expanded', 'true');
  elements.catalogDeck.hidden = true;
  document.querySelector('#drinkPriceLookupScope').hidden=true;
  document.querySelector('#drinkAvailabilityLookupScope').hidden=true;
  elements.supplementalProductResults.hidden=true;
  document.querySelector('#menuScopeRecovery').hidden=true;
  document.querySelector('#orderingReferenceAlternative').hidden=true;
    document.querySelector('#dailyDrinkReference').hidden=true;renderProgramReferenceChooser();renderProgramFoodNavigation();renderProgramSearchReturn();renderSectionQueryReturn();renderSectionProgramReference();
    document.querySelector('#menuSectionQueryJump').hidden=true;document.querySelector('#menuSectionQueryJump').disabled=true;
  elements.loadMoreWrap.hidden = true;
  document.querySelector('#dishExamples').hidden = true;
  document.querySelector('#tablePairing').hidden = true;
  renderTableSecondMenuContext(null,null);
  updateDishLookupJump();
  const tableJump=document.querySelector('#tablePairingJump');tableJump.hidden=true;tableJump.disabled=true;tableJump.setAttribute('aria-expanded','false');
  if(programReturnMatches(history.state?.voodoo?.programReturn)||history.state?.voodoo?.comparisonStudyReturn)refreshExplorationReturn();
  const { mode, cards, index, revealed } = studyRound;
  const entry = cards[index];
  const unfinished=Boolean(entry||studyRound.remaining.length||studyRound.revisit.length);
  const comparisonReturn=activeComparisonStudyReturn();
  const backLabel=mode==='style'?'Back to style guide':'Back to results';
  const header = `<div class="study-heading"><h2 id="studyTitle">${mode === 'style' ? 'Style practice' : mode === 'build' ? 'Training builds' : mode==='build-field'?'Training · '+escapeHtml(TRAINING_FIELDS[selectedBuildStudyField()]||'source field'):mode === 'pairing' ? (namedPairingStudyPair()?'Named dish pairing practice':'Dish pairing practice') : mode==='table-pairing'?'Two-dish pairing practice':mode==='terms'?'Ingredient & technique terms':mode==='products'?'Ingredient product practice':mode==='price'?(priceStudyScopeKey().startsWith('program:')?'Published group rate practice':'Published menu price practice'):mode==='strength'?'Product-reference strength practice':mode==='strength-source'?'Source-matched strength practice':mode==='dish-price'?'Published dish price practice':mode==='dish-details'?(dishDetailStudyScope().startsWith('options:')?'Recorded ordering option practice':dishDetailStudyScope()==='program:you-pick-2'?'Recorded combination choice practice':'Recorded dish detail practice'):mode==='reference'?('Additional tasting practice'+(referencePracticeStage()!==ADDITIONAL_TASTING_SCOPE?' · '+escapeHtml(referencePracticeStage().slice('Additional '.length)):'')):primaryStudyStage()?'Study '+primaryStudyStage().toLowerCase():'Study selection'}</h2><div class="study-return-actions"><button class="text-button" data-action="study-exit"${unfinished?' title="Keep this practice in the current tab only"':''}>${unfinished?'Pause &amp; '+(mode==='style'?'return to guide':'browse results'):backLabel}</button>${unfinished?'<button class="text-button" data-action="study-end">End practice</button>':''}${comparisonReturn?`<button type="button" class="text-button" data-action="study-return-comparison">${unfinished?'Pause &amp; return to comparison':'Return to comparison'}</button>`:''}</div></div>${studyCheckpointUnavailable?'<p class="study-recovery-note" role="status">Reload recovery unavailable. You can still pause while this page stays open.</p>':''}`;
  if (!entry) {
    const count=studyRound.revisit.length,remaining=studyRound.remaining.length;
    const reviewLabel=count>STUDY_STEP?`Review ${STUDY_STEP} of ${count} cards`:`Review ${count} card${count===1?'':'s'} again`;
    const nextLabel=`Next ${Math.min(remaining,STUDY_STEP)} new card${remaining===1?'':'s'}`;
    panel.innerHTML = `${header}<h3 id="studyQuestion" tabindex="-1">Round complete</h3>
      <p>Reviewed or skipped ${cards.length} card${cards.length===1?'':'s'}. ${remaining?`${remaining} new card${remaining===1?'':'s'} remaining in this selection.`:'No new cards remaining in this session.'} ${count?`${count} set aside for optional review.`:''}</p>
      ${remaining||count?`<div class="study-actions">
        ${remaining?`<button class="button button--primary" data-action="study-continue">${nextLabel}</button>`:''}
        ${count?`<button class="${remaining?'text-button':'button button--primary'}" data-action="study-repeat">${reviewLabel}</button>`:''}</div>`:''}`;
    return;
  }
  if(mode==='dish-details'){
    const scope=dishDetailStudyScope(),evidence=dishDetailEvidence(entry,scope);
    if(!evidence){closeStudy({discard:true});return;}
    if(evidence.kind==='ordering'){
      const kids=scope==='ordering:kids',dessert=scope==='ordering:dessert',label=orderingStudyLabel(scope);
      panel.innerHTML=`${header}<p id="studyProgress" role="status">${index+1} of ${cards.length} · ${label}</p>
        <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
        <p>${kids?'Recall the exact published ordering choices.':dessert?'Recall the published additional scoop charge or listed flavors.':'Recall the published standalone Brunch side price.'}</p>
        ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><ul class="study-price-rows">${evidence.answer.map(answer=>`<li class="study-price-row">${escapeHtml(answer)}</li>`).join('')}</ul>
        <p class="service-scope">${kids?'Kids Menu only. Prices, drink choices and meal hours not stated; dessert is not stated as included.':dessert?'Lunch and Dinner dessert sections only. This is not a standalone dessert price or Kids Menu charge.':'Standalone menu price, not an included side, substitution or add-on charge.'} Confirm current availability and preparation; not an allergen statement.</p>
        <p class="service-scope">Source checked ${escapeHtml(evidence.checkedAt)}.</p>${studyActionsMarkup()}<a class="training-source-link" href="${escapeAttribute(evidence.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated ordering source (opens in new tab)">Menu source ↗</a></div>`:studyActionsMarkup()}`;
      panel.querySelector('#studyTitle').textContent=label+' practice';
      return;
    }
    const options=evidence.kind==='options';
    if(evidence.kind==='combination'){
      panel.innerHTML=`${header}<p id="studyProgress" role="status">${index+1} of ${cards.length} · Recorded You Pick 2 choice</p>
        <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
        <p>Recall this named combination choice, its stated group or portion, and any exact limitation.</p>
        ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>${escapeHtml(lunchChoiceLabel(evidence.group))}</h4><p>${escapeHtml(evidence.detail)}</p>${evidence.specialComponents?`<p>${escapeHtml(evidence.specialComponents)}</p>`:''}
          <p class="service-scope">This is the recorded lunch-special choice, not the regular menu recipe. No per-item or upgrade price is established here. Confirm current choices and preparation; not an allergen statement.</p>
          <p class="service-scope">Source checked ${escapeHtml(evidence.checkedAt)}.</p>
          ${studyActionsMarkup()}<a class="training-source-link" href="${escapeAttribute(evidence.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated combination choice source (opens in new tab)">Menu source ↗</a></div>`:studyActionsMarkup()}`;
      return;
    }
    const sideMarkup=evidence.sideChoices?.length?`<section class="study-side-choices"><h4>Separate recorded side-choice sources</h4>${evidence.sideChoices.map(note=>`<div><p><b>${escapeHtml(note.label)}</b></p><p>${escapeHtml(note.detail)}</p><small>Source checked ${escapeHtml(note.checkedAt)}</small> <a class="training-source-link" href="${escapeAttribute(note.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read ${escapeAttribute(note.label)} (opens in new tab)">Source ↗</a></div>`).join('')}</section>`:'';
    panel.innerHTML=`${header}<p id="studyProgress" role="status">${index+1} of ${cards.length} · ${options?'Recorded regular ordering options':'Recorded menu details'} · ${escapeHtml(evidence.service)}</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>${options?'Recall the separately listed options and any specific menu request.':evidence.sideChoices?.length?'Recall the recorded menu components and the separate side-choice lists, not a complete recipe.':'Recall the recorded menu components, not a complete recipe.'}</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>${options?'Regular Lunch / Dinner options':'Recorded menu components'}</h4>
        ${options?`<ul class="study-price-rows">${evidence.addOns.map(addOn=>`<li class="study-price-row">${escapeHtml(addOn)}</li>`).join('')}</ul>${evidence.request?`<p>${escapeHtml(evidence.request)}</p>`:''}<p class="service-scope">Separate from the base dish; not confirmed for specials. Add-on prices not stated here; confirm current options and charges.</p>`:`<p>${escapeHtml(evidence.components)}</p>${evidence.context?`<p><b>Menu context:</b> ${escapeHtml(evidence.context)}</p>`:''}<p class="service-scope">${escapeHtml(evidence.service)} · Recorded menu description, not a complete recipe or allergen statement. Confirm current ingredients and preparation.</p>`}
        <p class="service-scope">Source checked ${escapeHtml(evidence.checkedAt)}.</p>
        ${studyActionsMarkup()}<a class="training-source-link" href="${escapeAttribute(evidence.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated menu detail source (opens in new tab)">Menu source ↗</a>${sideMarkup}</div>`:studyActionsMarkup()}`;
    return;
  }
  if(mode==='dish-price'){
    const service=dishPriceStudyService(),rate=service&&scopedDishPriceStudyRate(entry,service);
    if(!rate){closeStudy({discard:true});return;}
    const special=dishPriceStudySpecial(service),label=dishLookupServiceLabel(service);
    const description=special?(rate.comboOnly?'standard combination':rate.label):rate.service+' regular';
    const regularStudyLabel=service==='Dessert'?'Lunch / Dinner dessert':service;
    const regularPromptService=service==='Dessert'?rate.service:service;
    const details=special?[rate.detail,rate.window||rate.scope]:[rate.portion];
    const noteUrl=special&&rate.noteSourceUrl!==rate.sourceUrl?safeUrl(rate.noteSourceUrl):'';
    panel.innerHTML=`${header}<p id="studyProgress" role="status">${index+1} of ${cards.length} · ${special?'Published special rate · '+escapeHtml(label):'Published regular '+escapeHtml(regularStudyLabel)+' price'}</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>${special?'Recall the published special rate, portion and conditions for this exact program.':'Recall the published regular dish price and any stated portion for '+escapeHtml(regularPromptService)+'.'}</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Published rates</h4>
        <ul class="study-price-rows"><li class="study-price-row"><strong>${escapeHtml(rate.rate)}</strong> · ${escapeHtml(description)}${details.filter(Boolean).map(detail=>`<span class="study-price-window">${escapeHtml(detail)}</span>`).join('')}</li></ul>
        <p class="service-scope">Source checked ${escapeHtml(rate.checkedAt)}; confirm current ${special?'price, portion and eligibility':'price and portion'}.</p>
        ${studyActionsMarkup()}<a class="training-source-link" href="${escapeAttribute(safeUrl(rate.sourceUrl))}" target="_blank" rel="noopener noreferrer" aria-label="Read dated ${special?'special':'regular dish'} menu prices (opens in new tab)">Menu source ↗</a>${noteUrl?` <a class="training-source-link" href="${escapeAttribute(noteUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read separate recorded special service note (opens in new tab)">Service note source ↗</a>`:''}</div>`:studyActionsMarkup()}`;
    return;
  }
  if(mode==='price'){
    const scope=priceStudyScopeKey(),rate=scope&&scopedPriceStudyRate(entry,scope);
    if(!rate){closeStudy({discard:true});return;}
    const program=scope.startsWith('program:'),named=scope.startsWith('named:regular:'),label=priceStudyScopeLabel(scope);
    const rows=rate.brunchPrices||[rate];
    const sources=new Map(rows.map(row=>[row.sourceUrl+'|'+row.checkedAt,row]));
    panel.innerHTML=`${header}
      <p id="studyProgress" role="status">${index+1} of ${cards.length} · Published price reference · ${escapeHtml(label)}</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name+(program&&rate.programLabel?' · '+rate.programLabel:''))}</h3>
      <p>${named?'Recall the named drink’s price in this shared regular placement only.':program?'Recall the published group or package rate and scope, not a live product price.':specialPriceStudyScope(scope)?'Recall the published special rate and conditions, not a live quote.':'Recall the published price and its placement or unit, not a live quote.'}</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Published rates</h4>
        <ul class="study-price-rows">${rows.map(row=>`<li class="study-price-row"><strong>${escapeHtml(row.rate)}</strong> · ${escapeHtml(row.heading||label)}${row.window?`<span class="study-price-window">${escapeHtml(row.window)}${row.heading==='Daily Specials · Brunch Special'?'; duration not restated.':''}</span>`:''}</li>`).join('')}</ul>
        <p class="service-scope">Source checked ${escapeHtml(rate.checkedAt)}; confirm current price, unit, eligibility and availability.${program?' Not an exact product price or pairing; do not infer a served expression or serving size.':''}${named?' Shared placement only; not an overall ranking. Other published placements remain separate. '+escapeHtml(namedPriceUnitScope(rate)):''}${rows.length>1?' Separate listings; do not combine rates.':''}</p>
        ${studyActionsMarkup()}${[...sources.values()].map(row=>`<a class="training-source-link" href="${escapeAttribute(safeUrl(row.sourceUrl))}" target="_blank" rel="noopener noreferrer" aria-label="Read dated menu price source (opens in new tab)">Menu source ↗</a>`).join('')}</div>`:''}
      ${revealed?'':studyActionsMarkup()}`;
    return;
  }
  if(referenceStrengthStudyMode(mode)){
    const named=mode==='strength-source'?namedStrengthStudyPair():null;
    if(named){
      const unit=named.unit,label=namedStrengthUnitLabel(unit),sources=explicitStrengthUnitEvidence(entry,unit).slice(0,2);
      if(!sources.length){closeStudy({discard:true});return;}
      panel.innerHTML=`${header}<p id="studyProgress" role="status">${index+1} of ${cards.length} · Explicitly sourced ${escapeHtml(label)} reference</p>
        <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3><p>Recall the explicitly sourced ${escapeHtml(label)} of this product reference, not the actual venue pour.</p>
        ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Recorded product reference · ${escapeHtml(label)}</h4><p><strong>${escapeHtml(namedStrengthNumber(entry,unit))}</strong></p>
        <p class="service-scope">${escapeHtml(entry.research?.profileLevel||'Reference profile')}. ${escapeHtml(entry.strength.note||'Reference only.')}</p>
        <p class="service-scope">Product reference, not verified venue strength or serving size. Confirm the served bottle or package before quoting.</p>
        ${studyActionsMarkup()}${sources.map(source=>`<a class="training-source-link" href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">Reference source · ${escapeHtml(source.title)} · checked ${escapeHtml(source.accessed)} ↗</a>`).join('')}</div>`:studyActionsMarkup()}`;
      return;
    }
    if(!referenceStrengthStudyScope()||!referenceStrengthStudyEligible(entry)||mode==='strength-source'&&!referenceStrengthEvidence(entry).matching.length){closeStudy({discard:true});return;}
    const strength=entry.strength,proof=Number.isFinite(strength.proof)&&strength.proof>=0&&strength.proof<=200?strength.proof+' proof':'';
    const sources=referenceStrengthEvidence(entry).matching.slice(0,2);
    panel.innerHTML=`${header}
      <p id="studyProgress" role="status">${index+1} of ${cards.length} · Product reference · ${escapeHtml(STRENGTH_SCOPES[referenceStrengthStudyScope()])}</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>Recall the recorded product-reference ABV and any explicitly recorded proof, not the actual venue pour.</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Recorded product strength</h4>
        <p><strong>${escapeHtml(strength.abv+'% ABV')}</strong>${proof?' · '+escapeHtml(proof):''}</p>
        ${entry.research?.profileLevel?`<p class="service-scope">${escapeHtml(entry.research.profileLevel)}</p>`:''}
        ${strength.note?`<p class="service-scope">${escapeHtml(strength.note)}</p>`:''}
        <p class="service-scope">Product reference, not verified venue strength or serving size. Confirm the served bottle or package before quoting.</p>
        ${sources.length?'':'<p class="service-scope">The recorded source does not explicitly confirm this number; use it as a catalog reference only until checked.</p>'}
        ${studyActionsMarkup()}${sources.map(source=>`<a class="training-source-link" href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer" aria-label="Read strength-related reference: ${escapeAttribute(source.title)} (opens in new tab)">Reference source · ${escapeHtml(source.title)}${source.separateStrengthReference?' · checked '+escapeHtml(source.accessed):''} ↗</a>${source.separateStrengthReference&&['abv-only','proof-only'].includes(source.numericScope)?'<p class="service-scope">'+escapeHtml(source.supports)+'</p>':''}`).join('')}</div>`:studyActionsMarkup()}`;
    return;
  }
  if(['terms','products'].includes(mode)){
    const productMode=mode==='products';
    panel.innerHTML=`${header}
      <p id="studyProgress" role="status">${index+1} of ${cards.length} · ${productMode?'Named product references':'General vocabulary'}</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.question)}</h3>
      <p>${productMode?'Recall the documented character of a named ingredient, not a specific current recipe.':'Recall the general meaning of a term recorded in these selected profiles, not a specific current recipe.'}</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>${escapeHtml(entry.term)}</h4><p>${escapeHtml(entry.answer)}</p><p class="service-scope">${escapeHtml(entry.scope)}</p>
        ${studyActionsMarkup()}
        <small class="source-meta">${productMode?'Ingredient reference':'General education'} · Source checked ${escapeHtml(entry.checkedAt)}</small>
        <div class="ingredient-note-links"><a href="${escapeAttribute(safeUrl(entry.sourceUrl))}" target="_blank" rel="noopener noreferrer">${escapeHtml(entry.sourceLabel)} ↗</a>${productMode&&entry.additionalSource?`<a href="${escapeAttribute(safeUrl(entry.additionalSource))}" target="_blank" rel="noopener noreferrer">Product details ↗</a>`:''}${productMode&&entry.menuContext?`<a href="https://voodoobayou.com/menu/" target="_blank" rel="noopener noreferrer">Venue menu ↗</a>`:''}</div>
        <h4>Recorded examples in selection (${entry.examples.length})</h4>
        ${entry.examples.length>3?`<button type="button" class="text-button" data-action="study-toggle-examples" aria-expanded="${Boolean(studyRound.examplesExpanded)}" aria-controls="studyExamples">${studyRound.examplesExpanded?'Show fewer examples':'Show all '+entry.examples.length+' recorded profiles'}</button>`:''}
        <div id="studyExamples">${visibleStudyExamples(entry).map(example=>`<div class="note-group">${productMode||entry.type==='ingredient'
          ?`<button type="button" class="training-technique-source-link" data-action="study-open-ingredient-note" data-recipe-id="${escapeAttribute(example.recipeId)}" data-study-note-type="${escapeAttribute(entry.type)}" data-study-note-id="${escapeAttribute(entry.id.slice(entry.type.length+1))}" aria-label="Open ${escapeAttribute(example.recipeName)} · ${escapeAttribute(entry.term)} reference"><strong>${escapeHtml(example.recipeName)}</strong> · Read exact note ↗</button>`
          :`<strong>${escapeHtml(example.recipeName)}</strong>`}${example.lines.map(line=>mode==='terms'&&entry.type==='technique'&&line.trainingField
          ?`<button type="button" class="training-technique-source-link" data-action="study-open-training-line" data-recipe-id="${escapeAttribute(example.recipeId)}" data-study-training-field="${escapeAttribute(line.trainingField)}" data-study-training-line="${escapeAttribute(line.line)}" aria-label="Open ${escapeAttribute(example.recipeName)} · original ${escapeAttribute(line.trainingField)} line: ${escapeAttribute(line.line)}">${escapeHtml(line.field)}: ${escapeHtml(line.line)}</button>`
          :`<p>${escapeHtml(line.field)}: ${escapeHtml(line.line)}</p>`).join('')}</div>`).join('')}
        </div>${entry.examples.length>3&&!studyRound.examplesExpanded?`<small>Showing 3 of ${entry.examples.length} recorded profiles.</small>`:''}</div>`:''}
      ${revealed?'':studyActionsMarkup()}`;
    return;
  }
  if (mode==='style') {
    panel.innerHTML=`${header}
      <p id="studyProgress" role="status">${index+1} of ${cards.length} · General style education</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.question)}</h3>
      <p>Recall the category distinction, not a particular drink. Guide topics follow the selected collection, not drink search filters.</p>
      ${revealed ? `<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>${escapeHtml(entry.label)} · ${escapeHtml(entry.title)}</h4><p>${escapeHtml(entry.answer)}</p>
        <small class="source-meta">Guide sources checked ${entry.checkedAt||STYLE_GUIDES_CHECKED_AT} · General education, not a venue bottle claim.</small>
        ${studyActionsMarkup()}<ul class="source-links">${entry.sources.map(source=>`<li><a href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)} ↗</a></li>`).join('')}</ul></div>` : ''}
      ${revealed?'':studyActionsMarkup()}`;
    return;
  }
  if(mode==='build-field'){
    const field=selectedBuildStudyField(),label=TRAINING_FIELDS[field],sheet=getBuildSheet(entry);
    const source=sheet.href;// Exact static mapped original PDF, same as full-build answer.
    panel.innerHTML=`${header}
      <p id="studyProgress" role="status">${index+1} of ${cards.length} · Original training field</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>Recall only ${escapeHtml(label.toLowerCase())} from original training page ${sheet.page}${entry.menu?.status==='not-found'?' · Historical reference':''}. Not a confirmed current house recipe.</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>${escapeHtml(label)} as listed</h4><ul>${sheet.text[field].map(line=>`<li>${escapeHtml(line)}</li>`).join('')}</ul><p class="service-scope">Original training page ${sheet.page}${entry.menu?.status==='not-found'?' · Historical reference':''}; confirm current house instructions.</p>${studyActionsMarkup()}${source?`<a class="training-source-link" href="${escapeAttribute(source)}" target="_blank" rel="noopener noreferrer">Open original source PDF ↗</a>`:''}</div>`:''}
      ${revealed?'':studyActionsMarkup()}`;return;
  }
  if (mode === 'build') {
    const sheet = getBuildSheet(entry);
    panel.innerHTML = `${header}
      <p id="studyProgress" role="status">${index + 1} of ${cards.length} · Original training sheets</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>Recall the ingredients, build, ice and presentation from original training page ${sheet.page}${entry.menu?.status === 'not-found' ? ' · Historical reference' : ''}. This is practice of the supplied source, not current house instructions.</p>
      ${revealed ? `<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Original training reference</h4>${trainingReferenceMarkup(entry,sheet,false,studyActionsMarkup())}</div>` : ''}
      ${revealed?'':studyActionsMarkup()}`;
    return;
  }
  if(mode==='table-pairing'){
    const dishes=validTableStudyPair();
    if(!dishes){closeStudy();return;}
    const [primary,secondary]=dishes;
    const lunchScope=exactLunchTablePair(primary,secondary)?' For the ordinary dish, notes may describe its regular preparation, not the special. Confirm current service and portion.':'';
    const answer=()=>{
      const pairs=dishes.map(dish=>entry.pairings.restaurant.find(p=>p.dishId===dish.id));
      const {shared,first,second}=splitSharedPairingCautions(...pairs.map(pair=>pair?pairingGuidance(entry,pair):[]));
      const sharedMarkup=shared.length?`<section class="study-shared-pairing-cautions"><h4>Consider for both dishes</h4><ul>${shared.map(note=>`<li>${escapeHtml(note)}</li>`).join('')}</ul></section>`:'';
      const sections=dishes.map((dish,i)=>{
        const pair=pairs[i];
        if(!pair)return {reason:'',evidence:''};
        const cautions=i===0?first:second;
        const evidence=pair.editorialReview?editorialPairingEvidence(pair):
          `<p class="service-scope">Drink reference and recorded menu components; menu checked ${escapeHtml(dish.checkedAt)}.</p><ul class="source-links"><li><a href="${escapeAttribute(safeUrl(pair.sourceUrl))}" target="_blank" rel="noopener noreferrer">Menu reference ↗</a></li>${studyEvidence(entry).map(source=>`<li><a href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title||'Drink reference')} ↗</a><small class="source-meta">${escapeHtml(source.accessed)} · ${escapeHtml(accessStatusLabel(source.accessStatus))}</small></li>`).join('')}</ul>`;
        return {reason:`<section class="study-table-pair study-table-reason"><h4>${escapeHtml(dish.name)}</h4><p>${escapeHtml(pair.reason)}</p>${cautions.length?`<h4>Consider</h4><ul>${cautions.map(note=>`<li>${escapeHtml(note)}</li>`).join('')}</ul>`:''}</section>`,evidence:`<section class="study-table-pair study-table-pair-evidence"><h4>${escapeHtml(dish.name)} · evidence</h4>${evidence}</section>`};
      });
      return sections.map(row=>row.reason).join('')+sharedMarkup+'<p>Editorial suggestions, not tested compatibility or a venue endorsement. Confirm the actual service, bottle and recipe; flavor notes are not allergen guarantees.</p>'+studyActionsMarkup()+sections.map(row=>row.evidence).join('');
    };
    panel.innerHTML=`${header}
      <p id="studyProgress" role="status">${index+1} of ${cards.length} · Reviewed shared pairing suggestions</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>For <strong>${escapeHtml(primary.name)}</strong> and <strong>${escapeHtml(secondary.name)}</strong>, what connects this drink to each dish? What would you qualify?</p>
      <p class="service-scope">${escapeHtml(tableMenuContextText(primary,secondary)+lunchScope)}</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Recorded reasons for both dishes</h4>${answer()}</div>`:''}
      ${revealed?'':studyActionsMarkup()}`;
    return;
  }
  if (mode === 'pairing') {
    const dish = pairingPracticeDish();
    const pair = entry.pairings.restaurant.find(item=>item.dishId===dish.id);
    const cautions=pairingGuidance(entry,pair);
    const evidence=pair.editorialReview ? editorialPairingEvidence(pair)
      : `<p class="service-scope">Drink reference and recorded menu components; menu checked ${escapeHtml(dish.checkedAt)}.</p>
        <ul class="source-links"><li><a href="${escapeAttribute(safeUrl(pair.sourceUrl))}" target="_blank" rel="noopener noreferrer">Menu reference ↗</a></li>
        ${studyEvidence(entry).map(source=>`<li><a href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title || 'Drink reference')} ↗</a><small class="source-meta">${escapeHtml(source.accessed)} · ${escapeHtml(accessStatusLabel(source.accessStatus))}</small></li>`).join('')}</ul>`;
    panel.innerHTML = `${header}
      <p id="studyProgress" role="status">${index + 1} of ${cards.length} · Reviewed editorial suggestions</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>For <strong>${escapeHtml(dish.name)}</strong>, what connects this drink to the dish? What would you qualify when describing it?</p>
      ${revealed ? `<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Recorded pairing reason</h4><p>${escapeHtml(pair.reason)}</p>
        ${cautions.length ? `<h4>Consider</h4><ul>${cautions.map(note=>`<li>${escapeHtml(note)}</li>`).join('')}</ul>` : ''}
        <p>Editorial suggestion, not tested compatibility or a venue endorsement. Flavor notes are not allergen or ingredient guarantees.</p>${studyActionsMarkup()}${evidence}</div>` : ''}
      ${revealed?'':studyActionsMarkup()}`;
    return;
  }
  if(mode==='reference'){
    const reference=getIndependentTastingReference(entry);
    const stage=referencePracticeStage(),narrowSuggestion=stage!==ADDITIONAL_TASTING_SCOPE;
    const stageLabel=narrowSuggestion?stage.slice('Additional '.length):'review impressions';
    const scopedReference=narrowSuggestion?{...reference,rows:tastingMatchLines(entry,'',stage).map(row=>({stage:row.field,line:row.line}))}:reference;
    panel.innerHTML=`${header}
      <p id="studyProgress" role="status">${index+1} of ${cards.length} · Additional independent tasting cards</p>
      <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
      <p>Recall the separately documented ${escapeHtml(stageLabel)} from ${escapeHtml(reference.sourceName)} · ${escapeHtml(reference.dateLabel)}.</p>
      ${revealed?`<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>Additional independent tasting${narrowSuggestion?' · '+escapeHtml(stageLabel):''}</h4>${independentTastingBody(entry,scopedReference,true,studyActionsMarkup())}</div>`:''}
      ${revealed?'':studyActionsMarkup()}`;
    return;
  }
  const recipe = ['Cocktail', 'Mocktail'].includes(entry.family);
  const primaryStage=primaryStudyStage();
  const sourceMarkup = studyEvidence(entry).map(source =>
    `<li><a href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title || 'Audit source')} ↗</a><small class="source-meta">${escapeHtml(source.accessed)} · ${escapeHtml(accessStatusLabel(source.accessStatus))}</small></li>`).join('');
  panel.innerHTML = `${header}
    <p id="studyProgress" role="status">${index + 1} of ${cards.length} · Source-backed reference cards</p>
    <h3 id="studyQuestion" tabindex="-1">${escapeHtml(entry.name)}</h3>
    <p>${primaryStage?`Recall the ${recipe?'expected':'documented'} ${primaryStage.toLowerCase()} for this ${recipe?'recipe reference':'profile'}.`:`What ${recipe ? 'flavors would you expect from the documented ingredients?' : 'tasting notes are documented for this reference?'}`}</p>
    ${revealed ? `<div id="studyAnswer" tabindex="-1" class="study-answer"><h4>${primaryStage?(recipe?'Expected ':'Reference ')+primaryStage.toLowerCase():recipe ? 'Expected flavors' : 'Reference palate'}</h4>
      <p>${escapeHtml(studyNotes(entry).join(' · '))}</p>
      <p class="service-scope">${escapeHtml(entry.research.profileLevel || 'Reference profile')}</p>
      <p>${escapeHtml(entry.research.ambiguityStatus || 'Reference only; venue pour not inspected.')}</p>
      ${studyActionsMarkup()}<ul class="source-links">${sourceMarkup}</ul></div>` : ''}
    ${revealed?'':studyActionsMarkup()}`;
}
function closeStudy({restoreFocus=false,discard=false}={}) {
  const panel = document.querySelector('#studyPanel');
  const hadFocus = panel.contains(document.activeElement);
  const previous=studyRound;
  const mode = previous?.mode;
  const slot=previous?studyCheckpointSlot(mode,previous.key,previous.referenceStage):null;
  if(previous){
    const checkpoint=discard?null:studyCheckpoint(previous);
    if(checkpoint)pausedStudyRounds.set(slot,checkpoint);
    else pausedStudyRounds.delete(slot);
  }
  studyRound = null;
  document.querySelector('.dish-ordering-shortcuts').hidden=false;
  refreshLabelCandidateActions();renderLabelChecklistExport();
  if(previous){
    saveStudyCheckpoints();
    const notice=document.querySelector('#studyRecoveryNotice');
    const paused=pausedStudyRounds.has(slot);
    notice.hidden=!studyCheckpointUnavailable;
    notice.textContent=studyCheckpointUnavailable
      ? paused?'Practice paused in this page, but reload recovery is unavailable.':'Practice ended here, but the browser could not clear its checkpoint. It may reappear after reload.'
      : '';
  }
  const backLabel=elements.profilePanel.querySelector('.profile-back-label');
  if(backLabel)backLabel.textContent='Library';
  panel.hidden = true;
  panel.innerHTML = '';
  elements.catalogDeck.hidden = false;
  elements.supplementalProductResults.hidden=elements.supplementalProductResults.dataset.hasMatches!=='true';
  const menuRecovery=document.querySelector('#menuScopeRecovery');
  menuRecovery.hidden=menuRecovery.dataset.hasAlternative!=='true';
  const orderingAlternative=document.querySelector('#orderingReferenceAlternative');orderingAlternative.hidden=orderingAlternative.dataset.hasAlternative!=='true';
  renderDailyDrinkReference();renderMenuSectionQueryJump();renderProgramReferenceChooser();renderPartialFoodProgramRecovery();
  elements.loadMoreWrap.hidden = false;
  const examples = document.querySelector('#dishExamples');
  examples.hidden = examples.dataset.hasExamples !== 'true';
  renderTablePairing(tablePairing?.open?getFiltered():[]);
  updateDishLookupJump();
  const button = document.querySelector('[data-action="study-start"]');
  const buildButton = document.querySelector('[data-action="study-start-build"]');
  const pairingButton = document.querySelector('[data-action="study-start-pairing"]');
  button.hidden = false;
  buildButton.hidden = buildButton.disabled;
  const buildFieldButton=document.querySelector('[data-action="study-start-build-field"]');buildFieldButton.hidden=buildFieldButton.disabled;buildFieldButton.setAttribute('aria-expanded','false');
  pairingButton.hidden = pairingButton.disabled;
  const termsButton=document.querySelector('[data-action="study-start-terms"]');termsButton.hidden=termsButton.disabled;termsButton.setAttribute('aria-expanded','false');
  const productButton=document.querySelector('[data-action="study-start-products"]');productButton.hidden=productButton.disabled;productButton.setAttribute('aria-expanded','false');
  const priceButton=document.querySelector('[data-action="study-start-price"]');priceButton.hidden=priceButton.disabled;priceButton.setAttribute('aria-expanded','false');
  const strengthButton=document.querySelector('[data-action="study-start-strength"]');strengthButton.hidden=strengthButton.disabled;strengthButton.setAttribute('aria-expanded','false');
  const sourcedStrengthButton=document.querySelector('[data-action="study-start-strength-source"]');updateSourcedStrengthStudyButton();sourcedStrengthButton.setAttribute('aria-expanded','false');
  const dishPriceButton=document.querySelector('[data-action="study-start-dish-price"]');dishPriceButton.hidden=dishPriceButton.disabled;dishPriceButton.setAttribute('aria-expanded','false');
  const dishDetailsButton=document.querySelector('[data-action="study-start-dish-details"]');dishDetailsButton.hidden=dishDetailsButton.disabled;dishDetailsButton.setAttribute('aria-expanded','false');
  if(localDishStudyMode(mode)){
    document.querySelector('#selectedDish').hidden=!state.food.some(dish=>dish.id===state.dish);
    document.querySelector('#dishLookupResults').hidden=false;
    document.querySelector('#dishLookupCount').hidden=false;
    if(document.querySelector('#dishLookup').open&&!state.foodUnavailable)renderDishLookup({syncStudy:false});
    renderResults();
    renderDishExamples(getFiltered());
    checkpointCollectionPosition();
  }
  if(mode==='price'){
    document.querySelector('#menuSectionScope').hidden=false;
    elements.menuSectionSelect.setAttribute('aria-describedby','menuSectionScope');
    document.querySelector('#beverageHappyHourRates').hidden=state.menuSection!=='happy-hour';
    const results=getFiltered();
    renderStageHeader(results);
    renderResults();
    renderDishExamples(results);
  }
  button.setAttribute('aria-expanded', 'false');
  buildButton.setAttribute('aria-expanded', 'false');
  pairingButton.setAttribute('aria-expanded', 'false');
  const tableStudyButton=document.querySelector('[data-action="study-start-table-pairing"]');tableStudyButton.setAttribute('aria-expanded','false');
  const guide=document.querySelector('#styleGuide');
  const styleStart=guide.querySelector('[data-action="study-start-style"]');
  const stylePool=getStyleStudyCards(state.family,state.category);
  const sameGuide=mode==='style' && previous.key===studySelectionKey(stylePool,'style');
  styleStart.disabled=!stylePool.length;
  styleStart.setAttribute('aria-expanded','false');
  if (mode==='style') {
    guide.hidden=!stylePool.length;
    if (sameGuide) guide.open=previous.styleGuideOpen;
  }
  if(programReturnMatches(history.state?.voodoo?.programReturn)||history.state?.voodoo?.comparisonStudyReturn)refreshExplorationReturn();
  refreshStudyLabels();
  updateShortcutUI();
  const origin = mode==='style' ? (sameGuide && guide.open ? styleStart : elements.resultCount) : mode === 'build' ? buildButton : mode==='build-field'?buildFieldButton:mode === 'pairing' ? pairingButton : mode==='table-pairing'?tableStudyButton:mode==='terms'?termsButton:mode==='products'?productButton:mode==='price'?priceButton:mode==='strength'?strengthButton:mode==='strength-source'?sourcedStrengthButton:mode==='dish-price'?dishPriceButton:mode==='dish-details'?dishDetailsButton:button;
  if (restoreFocus || hadFocus) {
    const target=origin.disabled||(['table-pairing','build-field','price','strength','strength-source','dish-price','dish-details'].includes(mode)&&(origin.hidden||origin.closest('[hidden]')||localDishStudyMode(mode)&&origin.closest('details:not([open])'))) ? (localDishStudyMode(mode)&&document.querySelector('#dishLookup').open&&!document.querySelector('#dishLookup').hidden?document.querySelector('#dishServiceSelect'):elements.resultCount) : origin;
    target.focus({preventScroll:true});
    if (mode==='style'||mode==='table-pairing'||localDishStudyMode(mode)) target.scrollIntoView?.({block:'nearest',behavior:'instant'});
  }
}

function legacyDishMessage(dish=state.food.find(item=>item.id===state.dish)) {
  const old=dish?.legacyDishes?.find(item=>item.id===state.dishLegacy);
  return old?`Old link: ${old.name} was not found on the refreshed menu. Showing ${dish.name}, a separate dish, not the old recipe.`:'';
}
function legacyDishNotice(dish) {
  const text=legacyDishMessage(dish);
  return text?`<small class="legacy-dish-note">${escapeHtml(text)}</small>`:'';
}

// Existing dish context is provenance, not another ingredient or special.
function dishMenuLinksMarkup(dish){
  const rows=getDishMenuLinks(state.food,dish.id);
  if(!rows.length)return '';
  const label=rows[0].kind==='plate'?'Also listed on these plates':'Listed standalone sides';
  return `<details class="dish-menu-links"><summary>${label} (${rows.length})</summary><p>Menu links only. Pairings are for each exact dish; preparation may differ. Confirm dietary needs with the venue.</p><small>Menu links checked ${escapeHtml(rows[0].checkedAt)}</small> <a href="${escapeAttribute(rows[0].sourceUrl)}" target="_blank" rel="noopener noreferrer">Menu source ↗</a><div class="dish-menu-link-choices">${rows.map(row=>`<button type="button" data-action="browse-menu-linked-dish" data-origin-dish="${escapeAttribute(dish.id)}" data-dish="${escapeAttribute(row.dish.id)}"><b>${escapeHtml(row.dish.name)}</b><small>${dishSuggestionCount(row.dish.id)} in full library</small></button>`).join('')}</div></details>`;
}

function dishRegularOptionsMarkup(dish,{table=false}={}){
  const row=dish?.regularOptions;
  if(dish?.status!=='listed'||dish.service!=='Lunch / Dinner'||row?.scope!=='Lunch / Dinner'||!row.addOns?.length)return '';
  const url=safeUrl(row.sourceUrl);
  if(!url)return '';
  return `<details class="dish-regular-options">
    <summary>${table?`Second dish · ${escapeHtml(dish.name)} · `: ''}Regular Lunch &amp; Dinner options</summary>
    <p><b>Add-ons:</b> ${escapeHtml(row.addOns.join(' · '))}</p>
    ${row.request?`<p>${escapeHtml(row.request)}</p>`:''}
    <p class="dish-regular-options__scope">Separate from the base dish; not confirmed for specials. Add-on prices not stated here; confirm current options and charges.${table?' Shared pairing suggestions are not recalculated for add-ons or requests.':''}</p>
    <small>Source checked ${escapeHtml(row.checkedAt)}</small> <a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="Read regular menu options source for ${escapeAttribute(dish.name)} (opens in a new tab)">Menu source ↗</a>
  </details>`;
}
function dishMenuContextMarkup(dish) {
  if(!dish||dish.status==='not-found')return '';
  const options=dishRegularOptionsMarkup(dish);
  if(!dish.note?.trim())return options;
  const url=safeUrl(dish.sourceUrl);
  return `<div class="dish-menu-context"><b>Menu context</b><p>${escapeHtml(dish.note)}</p><small>${dish.checkedAt?.trim()?'Source checked '+escapeHtml(dish.checkedAt):'Check date not recorded'}</small>${url?` <a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated menu source for ${escapeAttribute(dish.name)} (opens in a new tab)">Menu source ↗</a>`:''}</div>${options}`;
}

function dishServiceEvidenceMarkup(dish,{selected=false}={}) {
  const notes=dish?.serviceEvidence||[];
  if(!notes.length)return '';
  const rates=getPublishedDishServiceRates(dish);
  return `<details class="dish-service-evidence">
    <summary>Special service notes (${notes.length})</summary>
    <p class="dish-service-evidence__scope"${selected?' id="selected-dish-service-scope"':''}>Dated listing context only, not confirmation of current service or dietary clearance.</p>
    <ul>${notes.map((note,index)=>{
      const url=safeUrl(note.sourceUrl),program=selected?selectedDishProgramTarget(dish,note):null;
      const rate=rates.find(r=>r.label===note.label&&r.noteSourceUrl===note.sourceUrl);
      return `<li><h4${selected?' tabindex="-1" aria-describedby="selected-dish-service-scope"':''}>${escapeHtml(note.label)}</h4>${note.aliases?.length?`<small>Recorded program: ${escapeHtml(note.aliases.join(" · "))}</small>`:""}<p>${escapeHtml(note.detail)}</p>${rate?`<p class="dish-evidence-rate" data-program="${escapeAttribute(rate.programId)}">${escapeHtml(rate.rate)} · ${escapeHtml(rate.detail)} Published ${escapeHtml(rate.program)}, ${escapeHtml(rate.scope)}; source checked ${escapeHtml(rate.checkedAt)}. Confirm current price and portion.${rate.sourceUrl!==rate.noteSourceUrl?` <a href="${escapeAttribute(rate.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read the separately checked HTML price listing (opens in a new tab)">HTML price source ↗</a>`:''}</p>`:''}<small>Source checked ${escapeHtml(note.checkedAt)}</small>${url?`<a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="Read source for ${escapeAttribute(note.label)} (opens in a new tab)">Read source ↗</a>`:''}${program?`<button type="button" class="text-button dish-kids-jump" data-action="dish-note-food-program" data-dish="${escapeAttribute(dish.id)}" data-note-index="${index}" data-note-label="${escapeAttribute(note.label)}" data-service="${escapeAttribute(program.service)}" data-count="${program.count}" hidden disabled>Browse ${escapeHtml(DISH_PROGRAMS[program.service].label)} (${program.count} menu dish${program.count===1?'':'es'})</button>`:''}</li>`;
    }).join('')}</ul>
  </details>`;
}
function dishNonalcoholicCount(id) {
  return state.entries.filter(entry=>!entry.duplicateOf&&entry.menu?.status==='listed'&&
    strengthScope(entry.strength)==='menu-nonalcoholic'&&entry.pairings?.restaurant?.some(pair=>pair.dishId===id)).length;
}
function menuNonalcoholicCount() {
  return state.entries.filter(entry=>!entry.duplicateOf&&entry.menu?.status==='listed'&&strengthScope(entry.strength)==='menu-nonalcoholic').length;
}
function dishNonalcoholicMarkup(dish) {
  if(dish.status!=='listed'||state.foodUnavailable)return '';
  const count=dishNonalcoholicCount(dish.id);
  if(!count){
    const general=menuNonalcoholicCount();
    return general?`<div class="dish-nonalcoholic-shortcut"><button type="button" class="text-button dish-nonalcoholic-action" data-action="dish-browse-menu-nonalcoholic" data-dish="${escapeAttribute(dish.id)}" aria-describedby="dish-nonalcoholic-gap-scope">Browse non-alcoholic (${general})</button><small id="dish-nonalcoholic-gap-scope">No reviewed non-alcoholic pairing for this dish. Browse menu-listed drinks; clears dish and drink filters.</small></div>`:'';
  }
  return `<div class="dish-nonalcoholic-shortcut"><button type="button" class="text-button dish-nonalcoholic-action" data-action="dish-menu-nonalcoholic" data-dish="${escapeAttribute(dish.id)}" aria-describedby="dish-nonalcoholic-scope" aria-label="Non-alcoholic (${count}) · show options">Non-alcoholic (${count})</button><small id="dish-nonalcoholic-scope">Menu-listed · clears other drink filters</small></div>`;
}
function dishSuggestionCount(id) {
  const count = facets.dishCounts.get(id) || 0;
  return `${count} reviewed drink suggestion${count===1?'':'s'}`;
}
function updateDishLookupJump(){
  const action=document.querySelector('#dishLookupJump'),lookup=document.querySelector('#dishLookup');
  action.hidden=state.foodUnavailable||lookup.hidden||Boolean(state.pendingDish||studyRound);
  action.disabled=action.hidden||Boolean(searchTimer);
  action.setAttribute('aria-expanded',String(!action.hidden&&lookup.open));
  const resultsJump=document.querySelector('#selectedDish [data-action="dish-results-jump"]');
  if(resultsJump){
    resultsJump.hidden=Boolean(state.foodUnavailable||state.pendingDish||studyRound);
    resultsJump.disabled=resultsJump.hidden||Boolean(searchTimer);
  }
}
// Reuse one dated source chart in the two existing Happy Hour lookups.
// Opening it does not change the drink/dish selection or route.
function happyHourRateMarkup(id){
  const r=HAPPY_HOUR_RATE_REFERENCE;
  return `<details id="${id}" class="happy-hour-rate-reference" hidden><summary>Published Happy Hour prices</summary><p>${escapeHtml(r.window)}</p><dl>${r.rows.map(([label,rate])=>`<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(rate)}</dd></div>`).join('')}</dl><p>${escapeHtml(r.exceptions)}</p><p class="happy-hour-rate-scope">Source checked ${escapeHtml(r.checkedAt)}. ${escapeHtml(r.scope)} <a href="${escapeAttribute(r.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated venue Happy Hour menu (opens in a new tab)">Menu source ↗</a></p></details>`;
}
function updateHappyHourRateVisibility(id,show){
  const guide=document.querySelector('#'+id);
  if(!guide)return;
  guide.hidden=!show;
  if(!show)guide.open=false;
}

// A scoped result set has one dated source/caution, associated with
// each price-bearing action. Keep the original detailed evidence in profiles.
function regularDishPricesMarkup(dish,{table=false,priceQuery=null}={}){
  const rates=getPublishedRegularDishRates(dish);
  if(!rates.length)return !table&&regularDishPriceNeedsRecheck(dish)?'<p class="dish-price-recheck service-scope">Regular menu price needs recheck; confirm current amount and portion.</p>':'';
  const context=!table&&selectedDishPriceContext?.id===dish.id?selectedDishPriceContext:null;
  const matches=context?matchingRegularDishPriceRates(dish,context.query,context.service):table&&priceQuery?matchingRegularDishPriceRates(dish,priceQuery):[];
  const equivalent=rates.length===2&&rates[0].service==='Lunch'&&rates[1].service==='Dinner'&&rates[0].rate===rates[1].rate&&rates[0].portion===rates[1].portion&&rates[0].sourceUrl===rates[1].sourceUrl&&rates[0].checkedAt===rates[1].checkedAt;
  const projected=equivalent&&matches.find(ref=>ref.service==='Lunch / Dinner'&&ref.rate===rates[0].rate&&ref.portion===rates[0].portion);
  const both=equivalent&&matches.length===2&&matches[0].service==='Lunch'&&matches[1].service==='Dinner'&&JSON.stringify(matches[0].matchedParts)===JSON.stringify(matches[1].matchedParts);
  const same=equivalent&&(!matches.length||projected||both);
  const groups=same?[{...rates[0],service:'Lunch / Dinner'}]:rates;
  const rows=groups.map(rate=>{
    const matched=same&&(projected||both&&matches[0])||matches.find(ref=>ref.service===rate.service&&ref.rate===rate.rate&&ref.portion===rate.portion);
    const value=matched?rate.rate.split(' / ').map(part=>matched.matchedParts.includes(part)?'<strong>'+escapeHtml(part)+'</strong>':escapeHtml(part)).join(' / '):'<strong>'+escapeHtml(rate.rate)+'</strong>';
    return `<span class="dish-regular-price-line${matched?' dish-selected-price-match':''}">${matched?'Matched price · ':''}${escapeHtml(rate.service)} ${value}</span>`;
  }).join('');
  const portions=[...new Set(rates.map(rate=>rate.portion).filter(Boolean))];
  return `<div class="dish-regular-prices"><p>Published regular menu prices${table?' · '+escapeHtml(dish.name):''}</p>${rows}<small>${portions.length?escapeHtml(portions.join(' · '))+' · ':''}Checked ${escapeHtml(rates[0].checkedAt)}; confirm current price and portion.</small> <a href="${escapeAttribute(rates[0].sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Published regular dish price source${table?' for '+escapeAttribute(dish.name):''} (opens in new tab)">Menu source ↗</a></div>`;
}
function comboPriceMarkup(ref=YOU_PICK_TWO_PRICE_REFERENCE){
  return `Published ${escapeHtml(ref.program)}: <strong>${escapeHtml(ref.rate)}</strong> standard combination · ${escapeHtml(ref.scope)}. ${escapeHtml(ref.detail)} Checked ${escapeHtml(ref.checkedAt)}; confirm current price and portion. <a href="${escapeAttribute(ref.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated You Pick 2 combination price source (opens in a new tab)">Menu source ↗</a>`;
}

function renderProgramPriceScope(id,rate,dish) {
  const node=document.querySelector('#'+id);
  if(!node)return;
  const url=rate&&safeUrl(rate.sourceUrl);
  const markup=rate&&url?rate.comboOnly?comboPriceMarkup(rate):rate.brunchPrices?`Published Brunch menu: ${rate.brunchBottomless&&rate.brunchDaily?'both ':''}Sat–Sun open–3 PM.${rate.brunchBottomless?' Bottomless: 2-hour limit.':''}${rate.brunchDaily?' Separate Daily Special: dine-in only; charging unit and duration not restated.':''} Checked ${escapeHtml(rate.checkedAt)}; confirm current price, unit and eligibility. <a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated brunch price source (opens in new tab)">Menu source ↗</a>`:rate.regular?`Published ${escapeHtml(rate.service)} regular menu prices. Checked ${escapeHtml(rate.checkedAt)}; confirm current price and portion. <a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated regular menu price source (opens in new tab)">Menu source ↗</a>`:`Published ${escapeHtml(rate.program)} rates · ${dish&&rate.window?`general program window: ${escapeHtml(rate.window)} Row-specific conditions below.`:escapeHtml(rate.scope)+'.'} Checked ${escapeHtml(rate.checkedAt)}; confirm current price${dish?', portion and eligibility':' and eligibility'}. <a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated venue program price source (opens in a new tab)">Menu source ↗</a>`:'';
  if(node.innerHTML!==markup){
    if(node.contains(document.activeElement)){
      const tableToggle=id==='tableSeparateRegularPriceScope'?document.querySelector('#tableRegularPriceToggle'):null;
      const fallback=tableToggle&&!tableToggle.hidden&&!tableToggle.disabled?tableToggle
        :(id==='tablePairingPriceScope'||id==='tableSeparateRegularPriceScope')?document.querySelector('#tablePairingSelect')
        :dish?document.querySelector('#dishLookupInput'):elements.resultCount;
      fallback?.focus({preventScroll:true});
    }
    node.innerHTML=markup;
  }
  node.hidden=!markup;
}

function hideDishPricePracticeClues(){
  for(const id of ['dishLookupResults','dishLookupCount','dishExactMatchToggle','dishSpecialDescriptionsToggle','dishRegularPriceScope','dishProgramPriceScope','dishProgramDrinkContext','dishPriceLookupScope','dishNamedPriceReference','dishLookupEmpty','dishHappyHourRates','dishKidsMenu','dishBrunchStandalone','dishDessertScoopReference','dishAllergenGuides','selectedDish'])document.querySelector('#'+id).hidden=true;
  document.querySelector('#dishSpecialDescriptionsToggle').disabled=true;
  document.querySelector('[data-action="dish-lookup-more"]').hidden=true;
}
// Local lookup controls do not alter the shareable drink selection. Refresh
// the existing practice manager only when the lookup has (or had) a price pool.
function syncLocalDishPracticeFromLookup(lookupResults=null){
  if(!dishPriceStudyService()&&!dishDetailStudyScope()&&!availableStudySelections['dish-price']?.count&&!availableStudySelections['dish-details']?.count&&!localDishStudyMode(studyRound?.mode))return;
  if(searchTimer){renderLibrary();return;}
  // The rendered dish rows already reflect the local query and the last
  // committed drink counts. Leave all unrelated beverage pools untouched.
  const pools={'dish-price':dishPriceStudyPool(lookupResults),'dish-details':dishDetailStudyPool(lookupResults)};
  const changed=updateStudyCheckpointSelections(pools);
  for(const [mode,pool] of Object.entries(pools))updateLocalDishStudyButton(mode,pool);
  reconcileActiveStudySelection(pools,changed);
  showChangedStudySources(changed);
  refreshStudyLabels('dish-price');
  refreshStudyLabels('dish-details');
}
// Exact-name selection never changes the default component search. Its
// explicit local ID is valid only while the complete typed name or alias
// resolves to one listed dish; no partial-name or first-result inference.
function exactListedDishName(query){
  if(state.foodUnavailable||!query||dishProgramNames.has(query))return null;
  // The normalized food roster is immutable until a new menu load. Avoid
  // renormalizing all dish/alias names on every local keystroke.
  let index=exactDishNameIndexes.get(state.food);
  if(!index){
    index=new Map();
    for(const dish of state.food){
      if(dish.status!=='listed')continue;
      for(const label of new Set([dish.name,...(dish.aliases||[])].map(normalizeText).filter(Boolean))){
        if(!index.has(label))index.set(label,dish);
        else if(index.get(label)?.id!==dish.id)index.set(label,null);
      }
    }
    exactDishNameIndexes.set(state.food,index);
  }
  return index.get(query)||null;
}
function validateExactDishLookup(){
  const field=document.querySelector('#dishLookupInput'),query=normalizeText(field?.value||'');
  if(state.foodUnavailable)return null;
  if(!query||document.querySelector('#dishRegularOptionsOnly')?.checked||dishProgramNames.has(query)){dishLookupExactId='';return null;}
  const match=exactListedDishName(query);
  if(dishLookupExactId&&dishLookupExactId!==match?.id)dishLookupExactId='';
  return match;
}
function isAllergenReferenceQuery(value){return /^(?:(?:brunch|lunch|dinner) )?allerg(?:y|en) (?:menu|guides?)$/.test(normalizeText(value));}
function isKidsMenuQuery(value){return /^(?:kids?|children|childrens)(?: |$)/.test(normalizeText(value));}
function localDishLookupCandidates(service,{broad=false}={}){
  const field=document.querySelector('#dishLookupInput'),options=document.querySelector('#dishRegularOptionsOnly').checked;
  const only=document.querySelector('#dishMatchesOnly').checked;
  if(!options&&(isKidsMenuQuery(field.value)||isAllergenReferenceQuery(field.value)))return [];
  if(dishLookupExactId)validateExactDishLookup();
  const search=options?searchDishRegularOptions:searchDishLookup;
  return search(state.food,field.value,service).filter(dish=>(!only||selectionDishCounts.get(dish.id)>0)&&(broad||!dishLookupExactId||dish.id===dishLookupExactId));
}
function renderDishLookup({syncStudy=true}={}) {
  if (state.foodUnavailable) return;
  const field = document.querySelector('#dishLookupInput');
  const only = document.querySelector('#dishMatchesOnly').checked;
  const service = document.querySelector('#dishServiceSelect');
  const optionsOnly=document.querySelector('#dishRegularOptionsOnly').checked;
  const kidsScope=!optionsOnly&&isKidsMenuQuery(field.value);
  const allergenScope=!optionsOnly&&isAllergenReferenceQuery(field.value);
  const scoopScope=!optionsOnly&&['','Lunch','Dinner','Dessert'].includes(service.value)&&
    (isDessertScoopQuery(field.value)||(service.value==='Dessert'&&!field.value.trim()));
  const scoopPanel=document.querySelector('#dishDessertScoopReference');
  if(!scoopScope&&scoopPanel.contains(document.activeElement))field.focus({preventScroll:true});
  scoopPanel.hidden=!scoopScope||localDishStudyMode(studyRound?.mode);

  const allergenPanel=document.querySelector('#dishAllergenGuides');
  if(!allergenScope&&allergenPanel.contains(document.activeElement))field.focus({preventScroll:true});
  allergenPanel.hidden=!allergenScope||localDishStudyMode(studyRound?.mode);
  const kids=document.querySelector('#dishKidsMenu');
  if(!kidsScope&&kids.contains(document.activeElement))field.focus({preventScroll:true});
  kids.hidden=!kidsScope||localDishStudyMode(studyRound?.mode);
  const kidsMatch=kidsMenuQueryMatch(kidsScope?field.value:'kids menu');
  const kidsSummary=document.querySelector('#dishKidsMatch'),kidsGroups=document.querySelector('#dishKidsGroups');
  kidsSummary.hidden=!kidsMatch.specific;
  const matchedGroups=KIDS_MENU_REFERENCE.groups.filter(group=>kidsMatch.groupIds.includes(group.id));
  const otherGroups=KIDS_MENU_REFERENCE.groups.filter(group=>!kidsMatch.groupIds.includes(group.id));
  const kidsSummaryText=kidsMatch.items.length?'Matched listed choices: '+kidsMatch.items.join(' · '):matchedGroups.length?matchedGroups[0].label+' · '+matchedGroups[0].items.length+' listed choices first':kidsMatch.specific?'No exact listed Kids Menu choice matches these words; full reference below.':'';
  if(kidsSummary.textContent!==kidsSummaryText)kidsSummary.textContent=kidsSummaryText;
  const kidsMarkup=[...matchedGroups,...otherGroups].map(group=>`<h4>${escapeHtml(group.label)}</h4><ul>${group.items.map(item=>`<li>${kidsMatch.items.includes(item)?'<strong class="kids-menu-match">'+escapeHtml(item)+'</strong>':escapeHtml(item)}</li>`).join('')}</ul>`).join('');
  if(kidsGroups.innerHTML!==kidsMarkup)kidsGroups.innerHTML=kidsMarkup;
  const standalone=optionsOnly||kidsScope||allergenScope?[]:searchBrunchStandaloneOrdering(field.value,service.value);
  const standalonePanel=document.querySelector('#dishBrunchStandalone'),standaloneRows=document.querySelector('#dishBrunchStandaloneRows');
  if(!standalone.length&&standalonePanel.contains(document.activeElement))field.focus({preventScroll:true});
  standalonePanel.hidden=!standalone.length||localDishStudyMode(studyRound?.mode);
  const standaloneMarkup=standalone.map(row=>`<li>${escapeHtml(row.name)} · ${escapeHtml(row.rate)}</li>`).join('');
  if(standaloneRows.innerHTML!==standaloneMarkup)standaloneRows.innerHTML=standaloneMarkup;
  const priceQuery=!optionsOnly&&parseRegularDishPriceQuery(field.value);
  const lookupSearch=optionsOnly?searchDishRegularOptions:searchDishLookup;
  const matchesSelection=dish=>!only||selectionDishCounts.get(dish.id)>0;
  const optionsCount=searchDishRegularOptions(state.food,field.value,service.value).filter(matchesSelection).length;
  const optionLabel=document.querySelector('#dishRegularOptionsLabel');
  const label='Regular add-ons & requests only ('+optionsCount+')';
  if(optionLabel.textContent!==label)optionLabel.textContent=label;
  const searchLabel=document.querySelector('label[for="dishLookupInput"]');
  const searchText=optionsOnly?'Search recorded regular add-ons or requests':'Search recorded dishes or special names';
  if(searchLabel.textContent!==searchText)searchLabel.textContent=searchText;
  const placeholder=optionsOnly?'e.g. High Life, shrimp, herb butter':'e.g. crab, Wednesday, under $20';
  if(field.placeholder!==placeholder)field.placeholder=placeholder;
  document.querySelector('#dishRegularOptionsScope').hidden=!optionsOnly;
  document.querySelector('#dishOrdinaryLookupNote').hidden=Boolean(optionsOnly||priceQuery||kidsScope||allergenScope);
  const priceLookupScope=document.querySelector('#dishPriceLookupScope');
  if(!priceQuery&&priceLookupScope.contains(document.activeElement))field.focus({preventScroll:true});
  priceLookupScope.hidden=!priceQuery;
  updateHappyHourRateVisibility('dishHappyHourRates',!optionsOnly&&!kidsScope&&!allergenScope&&['program:happy-hour','program:happy-hour-bar-bites','program:happy-hour-oysters','program:happy-hour-wings'].includes(service.value));
  const exact=kidsScope||allergenScope?(dishLookupExactId='',null):validateExactDishLookup();
  // Validate once for this synchronous render, then share the same exact ID
  // across all prospective service counts without rerunning name resolution.
  const prepared=optionsOnly||priceQuery?null:prepareDishSearch(state.food,field.value);
  const broadCandidates=value=>kidsScope||allergenScope?[]:(prepared?prepared.search(value):lookupSearch(state.food,field.value,value)).filter(matchesSelection);
  const narrow=rows=>dishLookupExactId?rows.filter(dish=>dish.id===dishLookupExactId):rows;
  const prospectiveBroad=broadCandidates(''),prospective=narrow(prospectiveBroad);
  const shortcut=!optionsOnly&&document.querySelector('#dishLookup').open&&!field.value.trim()&&!service.value?getVenueDishDayShortcut(new window.Date()):null;
  let shortcutCount=0;
  // Counts and result rows share the exact same helper, including isolated
  // program membership. Only the current local service constraint is excluded.
  let results=[],currentBroad=[];
  for(const option of service.options){
    const allMatches=option.value?broadCandidates(option.value):prospectiveBroad;
    const matches=option.value?narrow(allMatches):prospective;
    if(shortcut&&option.value===shortcut.service)shortcutCount=matches.length;
    const label=dishLookupServiceLabel(option.value)+' ('+matches.length+')';
    if(option.textContent!==label)option.textContent=label;
    if(option.value===service.value){results=matches;currentBroad=allMatches;}
  }
  const shortcutWrap=document.querySelector('#dishDayShortcutWrap'),shortcutButton=document.querySelector('#dishDayShortcut');
  if(!shortcutCount&&document.activeElement===shortcutButton)service.focus({preventScroll:true});
  shortcutWrap.hidden=!shortcutCount;
  shortcutButton.dataset.day=shortcutCount?shortcut.day:'';
  shortcutButton.dataset.service=shortcutCount?shortcut.service:'';
  const shortcutLabel=shortcutCount?shortcut.day+' · '+shortcut.label+' ('+shortcutCount+')':'';
  if(shortcutButton.textContent!==shortcutLabel)shortcutButton.textContent=shortcutLabel;

  const exactButton=document.querySelector('#dishExactMatchToggle');
  const broad=exact?currentBroad:[];
  const canNarrow=Boolean(exact&&broad.length>1&&broad.some(dish=>dish.id===exact.id));
  const exactVisible=Boolean(dishLookupExactId||canNarrow);
  if(!exactVisible&&document.activeElement===exactButton)field.focus({preventScroll:true});
  const exactDisabled=!exactVisible,exactTarget=exactVisible?exact.id:'',exactPressed=String(Boolean(dishLookupExactId));
  if(exactButton.hidden!==exactDisabled)exactButton.hidden=exactDisabled;
  if(exactButton.disabled!==exactDisabled)exactButton.disabled=exactDisabled;
  if(exactButton.dataset.exactDish!==exactTarget)exactButton.dataset.exactDish=exactTarget;
  if(exactButton.getAttribute('aria-pressed')!==exactPressed)exactButton.setAttribute('aria-pressed',exactPressed);
  const exactLabel=dishLookupExactId?(broad.length?`Show all ${broad.length} matching dishes`:'Show all matching dishes'):canNarrow?`Only ${exact.name} (1)`:'';
  if(exactButton.textContent!==exactLabel)exactButton.textContent=exactLabel;
  const deck = document.querySelector('#dishLookupResults');
  const focused=deck.contains(document.activeElement)?document.activeElement:null;
  const focusedId=focused?.dataset?.dish;
  const empty=document.querySelector('#dishLookupEmpty');
  const recoveryFocus=empty.contains(document.activeElement)?document.activeElement:null;
  const more=document.querySelector('[data-action="dish-lookup-more"]');
  const moreFocused=document.activeElement===more;
  empty.hidden=kidsScope||allergenScope||scoopScope||standalone.length>0||results.length>0;
  if(!empty.hidden){
    const recorded=lookupSearch(state.food,field.value,service.value).filter(dish=>!dishLookupExactId||dish.id===dishLookupExactId);
    const message=priceQuery?.kind==='range'&&!priceQuery.valid?regularPriceRangeNote(priceQuery).trim():priceQuery&&Object.hasOwn(DISH_PROGRAMS,service.value)?'Regular price lookup does not search special rates. Show all services or choose an ordinary meal service.':dishLookupExactId?'The selected exact dish has no matches with this service and drink selection. Change service or show all matching dishes.':only&&recorded.length
      ? 'No dishes match these drink filters and dish search. Turn off “Only dishes with matching drinks” to see matching menu dishes.'
      : optionsOnly?'No recorded regular add-ons or requests match these words and service. These choices are documented only for regular Lunch/Dinner.'
      : 'No recorded dishes match these words and service. Try changing only the dish lookup.';
    document.querySelector('#dishLookupEmptyMessage').textContent=message;
    const queryCount=field.value.trim()?lookupSearch(state.food,'',service.value).filter(matchesSelection).length:0;
    const serviceCount=service.value?prospective.length:0;
    const includeCount=only?recorded.length:0;
    const ordinaryCount=optionsOnly?searchDishes(state.food,field.value,service.value).filter(matchesSelection).length:0;
    const resetCount=!queryCount&&!serviceCount&&!includeCount&&!ordinaryCount&&(field.value.trim()||service.value||only||optionsOnly)?searchDishes(state.food).length:0;
    for(const [kind,label,amount] of [
      ['query','Clear dish search',queryCount],['service','Show all services',serviceCount],
      ['include','Include menu dishes',includeCount],['ordinary','Search dishes instead',ordinaryCount],['reset','Reset dish lookup',resetCount],
    ]){
      const button=empty.querySelector('[data-recovery="'+kind+'"]');
      button.hidden=!amount;
      if(amount)button.textContent=label+' ('+amount+')';
    }
  }
  const count = document.querySelector('#dishLookupCount');
  const explicitCombo=!optionsOnly&&service.value==='program:you-pick-2';
  const comboEvidence=explicitCombo?new Map(results.map(d=>[d.id,exactLunchChoiceEvidence(d)])):null;
  const knownCombo=comboEvidence&&results.length<=11&&results.every(d=>comboEvidence.get(d.id)?.group);
  const visible=knownCombo?(field.value.trim()?results:[...results].sort((a,b)=>Number(comboEvidence.get(a.id).group==='entree')-Number(comboEvidence.get(b.id).group==='entree'))):results.slice(0,dishLookupVisible);
  const priced=visible.map(dish=>({dish,rate:optionsOnly||priceQuery?null:getPublishedDishLookupRate(dish,field.value,service.value),regularRate:optionsOnly?null:regularDishLookupRate(dish,service.value),comboScope:optionsOnly||priceQuery?null:getPublishedLunchComboScope(dish,field.value,service.value),priceMatches:priceQuery?matchingRegularDishPriceRates(dish,priceQuery,service.value):[]}));
  renderProgramPriceScope("dishProgramPriceScope",optionsOnly?null:priced.find(row=>row.rate)?.rate||priced.find(row=>row.comboScope)?.comboScope,true);
  const programDrinkContext=document.querySelector('#dishProgramDrinkContext');
  const drinkGroup=!optionsOnly&&!priceQuery&&!kidsScope&&!allergenScope&&service.value==='program:fat-tuesdays'&&results.length?DAILY_DRINK_GROUP_RATES.hurricanes:null;
  if(!drinkGroup&&programDrinkContext.contains(document.activeElement))field.focus({preventScroll:true});
  programDrinkContext.hidden=!drinkGroup||localDishStudyMode(studyRound?.mode);
  const drinkGroupMarkup=drinkGroup?`<strong>Separate beverage listing: ${escapeHtml(drinkGroup.label)} · ${escapeHtml(drinkGroup.rate)}</strong>. ${escapeHtml(drinkGroup.scope)} Not an exact product price or pairing. Checked ${escapeHtml(drinkGroup.checkedAt)}. <a href="${escapeAttribute(drinkGroup.sourceUrl)}" target="_blank" rel="noopener noreferrer">Menu source ↗</a>`:'';
  if(programDrinkContext.innerHTML!==drinkGroupMarkup)programDrinkContext.innerHTML=drinkGroupMarkup;

  renderProgramPriceScope("dishRegularPriceScope",priceQuery?null:priced.find(row=>row.regularRate)?.regularRate,true);
  const priceSource=priceQuery?priced.find(row=>row.priceMatches.length)?.priceMatches[0]:null;
  const priceSourceUrl=priceSource&&safeUrl(priceSource.sourceUrl);
  const priceScopeMarkup=priceQuery?'Published regular menu price search. A dish matches if at least one listed base price or portion matches. Matching parts are emphasized; other portions are shown for context. Specials, combinations and add-ons are separate. Confirm current prices and portions.'+regularPriceRangeNote(priceQuery)+(priceSourceUrl?` Checked ${escapeHtml(priceSource.checkedAt)}. <a href="${escapeAttribute(priceSourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read dated regular menu price source (opens in a new tab)">Menu source ↗</a>`:''):'';
  if(priceLookupScope.innerHTML!==priceScopeMarkup){
    if(priceLookupScope.contains(document.activeElement))field.focus({preventScroll:true});
    priceLookupScope.innerHTML=priceScopeMarkup;
  }
  const specialDescriptionsScope=!optionsOnly&&Object.hasOwn(DISH_PROGRAMS,service.value)&&!explicitCombo?service.value:'';
  if(dishSpecialDescriptionsScope!==specialDescriptionsScope)dishSpecialDescriptionsScope='';
  const hasRegularDescription=dish=>DISH_SERVICES.some(meal=>dishServiceMatches(dish,meal))&&Boolean(dish.components?.trim());
  const showDescriptionToggle=Boolean(specialDescriptionsScope&&priced.some(row=>hasRegularDescription(row.dish)));
  const descriptionsShown=Boolean(specialDescriptionsScope&&dishSpecialDescriptionsScope===specialDescriptionsScope);
  const descriptionButton=document.querySelector('#dishSpecialDescriptionsToggle');
  if(!showDescriptionToggle&&document.activeElement===descriptionButton)service.focus({preventScroll:true});
  if(descriptionButton.hidden===showDescriptionToggle)descriptionButton.hidden=!showDescriptionToggle;
  if(descriptionButton.disabled===showDescriptionToggle)descriptionButton.disabled=!showDescriptionToggle;
  const scopeKey=showDescriptionToggle?specialDescriptionsScope:'';
  if(descriptionButton.dataset.specialScope!==scopeKey)descriptionButton.dataset.specialScope=scopeKey;
  const expanded=String(descriptionsShown&&showDescriptionToggle);
  if(descriptionButton.getAttribute('aria-pressed')!==expanded)descriptionButton.setAttribute('aria-pressed',expanded);
  const descriptionLabel=(descriptionsShown?'Hide':'Show')+' regular dish descriptions';
  if(descriptionButton.textContent!==descriptionLabel)descriptionButton.textContent=descriptionLabel;

  const summary = allergenScope?'Official allergen guides · source links only':kidsScope?'Kids Menu reference · 13 listed choices':`${results.length} ${results.length===1?'dish':'dishes'} · Showing ${visible.length}`+(standalone.length?' · '+standalone.length+' standalone brunch '+(standalone.length===1?'reference':'references'):'')+(scoopScope?' · additional ice cream scoop reference':'');
  if (count.textContent !== summary) count.textContent = summary;
  const namedSource=namedComponentQuestionIntent(state.query)?foodProgramQueryProspect():null;
  const markup = priced.map(({dish,rate,regularRate,comboScope,priceMatches})=>{
    const componentWords=namedSource?.reuse&&namedSource.kind==='dish-detail'&&namedSource.exactId===dish.id?namedSource.componentWords:'';
    const componentHit=componentWords&&exactComponentMention(dish.components,componentWords);
    const componentScope=componentWords?'<small class="dish-context-match">Menu wording only · not allergen verification'+(componentHit?' · matching description':' · no exact mention; not evidence of absence')+'</small>':'';
    if(optionsOnly){
      const match=dishRegularOptionMatches(dish,field.value,service.value);
      return `<button type="button" class="dish-lookup-choice" data-action="choose-dish" data-dish="${escapeAttribute(dish.id)}" data-regular-options="true" aria-pressed="${state.dish===dish.id}" aria-describedby="dishRegularOptionsScope"><strong>${escapeHtml(dish.name)}</strong>${match.addOns.length?`<small class="dish-context-match">Regular add-on${match.addOns.length===1?'':'s'}: ${escapeHtml(match.addOns.join(' · '))}</small>`:''}${match.request?`<small class="dish-context-match">Recorded request: ${escapeHtml(match.request)}</small>`:''}<small>Regular Lunch / Dinner · Source checked ${escapeHtml(match.checkedAt)} · ${selectionDishCounts.get(dish.id)||0} in your selection · ${dishSuggestionCount(dish.id)} overall</small><small>Open recorded options &amp; source</small></button>`;
    }
    const context=priceQuery?'':rate?.label||dishServiceContextMatch(dish,field.value,service.value);
    if(lunchComboLookupContext(dish,field.value,service.value,context,comboScope)){
      const evidence=comboEvidence?comboEvidence.get(dish.id):exactLunchChoiceEvidence(dish);
      const detail=comboScope?evidence?.detail.replace(/^Listed Monday–Friday from open–3 PM; choose one soup, salad or side and one entree\. /,''):evidence?.detail;
      return `<button type="button" class="dish-lookup-choice" data-action="choose-dish" data-dish="${escapeAttribute(dish.id)}" data-combo-context="true"${evidence?.group?` data-combo-group="${escapeAttribute(evidence.group)}"`:''} aria-pressed="${state.dish===dish.id}"${comboScope?' aria-describedby="dishProgramPriceScope"':''}><strong>${escapeHtml(dish.name)}</strong>${evidence?`<small class="dish-context-match">${escapeHtml(lunchChoiceLabel(evidence.group))}</small><span>${escapeHtml(detail)}</span>${evidence.specialComponents?`<span>${escapeHtml(evidence.specialComponents)}</span>`:''}<small>Recorded You Pick 2 · Source checked ${escapeHtml(evidence.checkedAt)} · ${selectionDishCounts.get(dish.id)||0} in your selection · ${dishSuggestionCount(dish.id)} overall</small>`:'<small>Exact combination choice details unavailable; do not assume the regular dish.</small>'}<small>Select to read the special note &amp; pairing suggestions</small></button>`;
    }
    const alias=dishSearchAlias(dish,field.value);
    const scopedSpecial=Boolean(rate||specialDescriptionsScope),regularDescription=scopedSpecial&&hasRegularDescription(dish);
    const priceMatchMarkup=priceMatches.map(ref=>{
      const value=ref.rate.split(' / ').map(part=>ref.matchedParts.includes(part)?'<strong>'+escapeHtml(part)+'</strong>':escapeHtml(part)).join(' / ');
      return `<small class="dish-price-match${regularRate?' dish-regular-rate':''}"${regularRate?' data-service="'+escapeAttribute(ref.service)+'"':''}>${escapeHtml(ref.service)} regular · ${value}${ref.portion&&!/ small| half dozen/i.test(ref.rate)?' · '+escapeHtml(ref.portion):''}</small>`;
    }).join('');
    return `<button type="button" class="dish-lookup-choice" data-action="choose-dish" data-dish="${escapeAttribute(dish.id)}" aria-pressed="${state.dish===dish.id}"${priceQuery?' aria-describedby="dishPriceLookupScope"':rate?' aria-describedby="dishProgramPriceScope"':regularRate?' aria-describedby="dishRegularPriceScope"':''}><strong>${escapeHtml(dish.name)}</strong>${rate?`<small class="dish-program-rate" data-program="${escapeAttribute(rate.programId)}"><strong>${escapeHtml(rate.rate)}</strong> · published special · ${escapeHtml(rate.groupOnly?'Confirm offered choice, portion and final price.':rate.detail)}</small>`:specialDescriptionsScope?'<small>Special price not verified for this note · select to read source</small>':''}${priceQuery?priceMatchMarkup:regularRate?`<small class="dish-regular-rate" data-service="${escapeAttribute(regularRate.service)}"><strong>${escapeHtml(regularRate.rate)}</strong> · ${escapeHtml(regularRate.service)} regular${regularRate.portion&&!/ small| half dozen/i.test(regularRate.rate)?' · '+escapeHtml(regularRate.portion):''}</small>`:regularDishPriceNeedsRecheck(dish,service.value)&&service.value?'<small class="dish-price-recheck">Price needs recheck</small>':''}${alias?`<small>Recorded alias: ${escapeHtml(alias)}</small>`:''}${context&&(!rate||field.value.trim()||context!==rate.label)?`<small class="dish-context-match">Matches special service note: ${escapeHtml(context)} · ${Object.hasOwn(DISH_PROGRAMS,service.value)?'recorded dish service below':'ordinary service below'}</small>`:''}${componentScope}<span${componentHit?' data-component-source-hit="true"':''}${regularDescription?` class="regular-dish-components"${specialDescriptionsScope&&!descriptionsShown?' hidden':''}`:''}>${scopedSpecial?(regularDescription?'Regular menu: ':'Recorded special: '):''}${escapeHtml(dish.components)}</span><small>${dish.menuSection?escapeHtml(dish.menuSection)+' · ':''}${escapeHtml(dish.service)} · ${selectionDishCounts.get(dish.id)||0} in your selection · ${dishSuggestionCount(dish.id)} overall</small>${dish.note?.trim()?`<small class="dish-menu-context-marker">Menu context available</small>`:''}${dish.regularOptions?`<small class="dish-menu-context-marker">Regular menu options available · select to read</small>`:''}${dish.serviceEvidence?.length?`<small>Special service notes (${dish.serviceEvidence.length}) · select to read</small>`:''}</button>`;
  }).join('');
  // Avoid replacing the focused row on a redraw that changes no dish content.
  if (renderedDishLookupMarkup !== markup) {
    renderedDishLookupMarkup=markup; deck.innerHTML=markup;
    if (focused && !focused.isConnected) {
      const replacement=[...deck.querySelectorAll('[data-dish]')].find(node=>node.dataset.dish===focusedId);
      (replacement||field).focus({preventScroll:true});
    }
  }
  more.hidden = visible.length>=results.length;
  more.textContent = `Show ${Math.min(DISH_LOOKUP_STEP,results.length-visible.length)} more dishes`;
  if(syncStudy)syncLocalDishPracticeFromLookup(results);
  if(localDishStudyMode(studyRound?.mode))hideDishPricePracticeClues();
  else {
    deck.hidden=false;count.hidden=false;
    // External Saved/group changes can resolve an empty result or shrink
    // the current preview without any local click to restore keyboard focus.
    if(recoveryFocus&&(empty.hidden||recoveryFocus.hidden)&&
       (document.activeElement===recoveryFocus||document.activeElement===document.body)){
      const target=recoveryFocus.dataset.recovery==='service'?service:
        recoveryFocus.dataset.recovery==='include'?document.querySelector('#dishMatchesOnly'):field;
      target.focus({preventScroll:true});
    }else if(moreFocused&&more.hidden&&(document.activeElement===more||document.activeElement===document.body)){
      (deck.lastElementChild||field).focus({preventScroll:true});
    }
  }
  renderProgramFoodNavigation();
}

function hasExactTablePairing(entry,primary,secondary){
  return Boolean(primary&&secondary&&primary!==secondary&&!entry.duplicateOf&&
    [primary,secondary].every(id=>entry.pairings?.restaurant?.some(p=>p.dishId===id)));
}
function sharedMenuNonalcoholic(primary,secondary){
  return state.entries.filter(entry=>hasExactTablePairing(entry,primary,secondary)&&entry.menu?.status==='listed'&&strengthScope(entry.strength)==='menu-nonalcoholic');
}
let renderedSeparateOptionsMarkup='';
function clearSeparateTableOptions(){
  const detail=document.querySelector('#tablePairingSeparateNonalcoholic'),content=document.querySelector('#tableSeparateOptions');
  if(detail.contains(document.activeElement)){
    const table=document.querySelector('#tablePairing'),select=document.querySelector('#tablePairingSelect');
    (table.hidden?elements.resultCount:table.open&&!select.disabled?select:table.querySelector('summary')).focus({preventScroll:true});
  }
  detail.hidden=true;detail.open=false;delete detail.dataset.pair;delete detail.dataset.previewKey;
  const field=document.querySelector('#tableSeparateSearch'),search=document.querySelector('#tableSeparateSearchControls'),clear=search.querySelector('button');
  search.hidden=true;field.disabled=true;field.value='';clear.hidden=true;clear.disabled=true;
  document.querySelector('#tableSeparateSearchCount').textContent='';
  renderedSeparateOptionsMarkup='';
  renderProgramPriceScope('tableSeparateRegularPriceScope',null,false);
  refreshSeparateFirstPriceJump(null,'');
  if(content.innerHTML)content.replaceChildren();
}
function exactMenuNonalcoholicScope(){
  return state.scope==='all'&&state.menu==='listed'&&state.strengthScope==='menu-nonalcoholic'&&
    Object.entries(FILTER_DEFAULTS).every(([key,value])=>['dish','dishLegacy','menu','strengthScope'].includes(key)||state[key]===value);
}
function individualMenuNonalcoholic(id){
  return state.entries.flatMap(entry=>{
    if(entry.duplicateOf||entry.menu?.status!=='listed'||strengthScope(entry.strength)!=='menu-nonalcoholic')return [];
    const pair=entry.pairings?.restaurant?.find(p=>p.dishId===id);
    return pair?[{entry,pair}]:[];
  }).sort((a,b)=>a.entry.name.localeCompare(b.entry.name)||a.entry.id.localeCompare(b.entry.id));
}
// Reuse the separate-option disclosure for an explicit public family,
// category or valid regular-price scope. Never widen arbitrary text,
// private selections, other evidence filters, or historical-only results.
const SEPARATE_TABLE_PREVIEW=6;
// Three full cards span several screens at larger text.
const SEPARATE_TABLE_JUMP_THRESHOLD=3;
function validSeparatePreviewCheckpoint(value){
  return value&&typeof value.key==='string'&&value.key.length<=1000&&Array.isArray(value.counts)&&value.counts.length===2&&value.counts.every(count=>Number.isInteger(count)&&count>=SEPARATE_TABLE_PREVIEW&&count<=360)?{key:value.key,counts:[...value.counts]}:null;
}
function validSeparateNameSearchCheckpoint(value){
  return value&&typeof value.key==='string'&&value.key.length<=1000&&typeof value.query==='string'&&value.query.length<=80?{key:value.key,query:value.query}:null;
}
function validSeparateReasonCheckpoint(value){
  return value&&typeof value.key==='string'&&value.key.length<=1000&&Array.isArray(value.keys)&&value.keys.length<=720&&value.keys.every(key=>typeof key==='string'&&key.length<=400)?{key:value.key,keys:[...new Set(value.keys)].sort()}:null;
}
function eligibleSeparateReasonKeys(prospect){
  return new Set(prospect.shown.flatMap((rows,index)=>rows.map(({entry})=>JSON.stringify([prospect.dishes[index].id,entry.id]))));
}
function setSeparateReasonCheckpoint(key,keys){
  const next=keys.length?{key,keys:[...new Set(keys)].sort()}:undefined;
  if(JSON.stringify(tablePairing?.separateReasons)===JSON.stringify(next))return false;
  if(next)tablePairing.separateReasons=next;else delete tablePairing.separateReasons;
  return true;
}
function separateTableSelection(){
  if(exactMenuNonalcoholicScope())return {legacy:true,label:'non-alcoholic',key:'na'};
  if(state.scope!=='all'||state.menu==='not-found')return null;
  const budget=activeRegularDrinkPriceQuery();
  if(state.query.trim()&&(!budget||budget.valid===false))return null;
  if(state.family==='All'&&state.category==='All'&&!budget)return null;
  if(!Object.entries(FILTER_DEFAULTS).every(([key,value])=>['dish','dishLegacy','query','family','category','menu','menuSection'].includes(key)||state[key]===value))return null;
  const label=state.category!=='All'?state.category:state.family!=='All'?state.family:'budget-matching drink';
  return {label,budget,key:JSON.stringify([state.family,state.category,state.query,state.menu,state.menuSection])};
}
// Compute the exact shared test and single-dish groups from the same
// scope. General options use only menu-listed records and bounded
// alphabetical previews, not a recommendation rank.
function separateTableProspect(primary,secondary){
  if(state.foodUnavailable||state.pendingDish||!primary||!secondary||primary===secondary)return null;
  const selection=separateTableSelection();
  if(!selection)return null;
  const dishes=[primary,secondary].map(key=>state.food.find(d=>d.id===key&&d.status==='listed'));
  if(dishes.some(d=>!d))return null;
  let groups;
  if(selection.legacy){
    if(sharedMenuNonalcoholic(primary,secondary).length)return null;
    groups=[individualMenuNonalcoholic(primary),individualMenuNonalcoholic(secondary)];
    if(groups.some(rows=>!rows.length))return null;
  }else{
    const entries=filterCatalog(state.entries,{...state,dish:'',dishLegacy:''}).filter(entry=>!entry.duplicateOf);
    if(entries.some(entry=>hasExactTablePairing(entry,primary,secondary)))return null;
    groups=dishes.map(dish=>entries.flatMap(entry=>{
      const pair=entry.menu?.status==='listed'&&entry.pairings?.restaurant?.find(p=>p.dishId===dish.id);
      return pair?[{entry,pair}]:[];
    }).sort((a,b)=>a.entry.name.localeCompare(b.entry.name)||a.entry.id.localeCompare(b.entry.id)));
    if(groups.every(rows=>!rows.length))return null;
  }
  const key=JSON.stringify([primary,secondary,selection.key]);
  const canSearch=!selection.legacy&&groups.some(rows=>rows.length>SEPARATE_TABLE_PREVIEW);
  const search=validSeparateNameSearchCheckpoint(tablePairing?.separateSearch);
  const query=canSearch&&search?.key===key?search.query:'';
  const words=normalizeText(query).split(/\s+/).filter(Boolean);
  const filtered=words.length?groups.map(rows=>rows.filter(({entry})=>[entry.name,...(entry.aliases||[])].some(name=>{
    const tokens=normalizeText(name).split(/\s+/);return words.every(word=>tokens.some(token=>token.startsWith(word)));
  }))):groups;
  const previewKey=JSON.stringify([key,query]);
  const preview=validSeparatePreviewCheckpoint(tablePairing?.separatePreview);
  const counts=preview?.key===previewKey?preview.counts:[SEPARATE_TABLE_PREVIEW,SEPARATE_TABLE_PREVIEW];
  const shown=selection.legacy?groups:filtered.map((rows,index)=>rows.slice(0,counts[index]));
  return {selection,dishes,groups,filtered,shown,key,previewKey,canSearch,query};
}
// A separate inspection is eligible only for a current explicit option.
// This also revalidates history, reload and Back without changing either dish.
function validSeparateTableChoice(primary,secondary,choice,id){
  if(primary!==state.dish||primary!==tablePairing?.primary||secondary!==tablePairing?.second||!tablePairing?.open||![primary,secondary].includes(choice))return null;
  const prospect=separateTableProspect(primary,secondary);if(!prospect)return null;
  const index=choice===primary?0:1,match=prospect.shown[index].find(row=>row.entry.id===id);
  return match?{dish:prospect.dishes[index],selection:prospect.selection,...match}:null;
}
function validatedSeparateOriginChoice(origin,id){
  if(origin?.kind!=='table-separate')return null;
  const context=validSeparateTableChoice(origin.dish,origin.second,origin.choice,id);
  // Old published non-alcoholic checkpoints had no scope key. Preserve
  // those only in their exact legacy scope, never borrow their identity for
  // a different family, price or menu section.
  return context&&(origin.scopeKey===context.selection.key||context.selection.legacy&&origin.scopeKey===undefined)?context:null;
}
function separateTableRegularLabels(entry,selection,{includeDate=false}={}){
  if(!selection?.budget)return [];
  return matchingRegularDrinkPriceRates(entry,selection.budget,state.menuSection).map(rate=>[rate.rate,(rate.section==='brunch'?'Brunch · ':'')+rate.heading+' regular',rate.window,includeDate?'checked '+rate.checkedAt:''].filter(Boolean).join(' · '));
}
function updateSeparateTableNameSearch(value){
  const detail=document.querySelector('#tablePairingSeparateNonalcoholic'),field=document.querySelector('#tableSeparateSearch');
  if(searchTimer||searchComposing||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||!tablePairing?.open||
    detail.hidden||!detail.open||field.disabled)return false;
  const prospect=separateTableProspect(tablePairing.primary,tablePairing.second);
  if(!prospect?.canSearch)return false;
  const query=value.slice(0,80);
  if(query!==prospect.query){tablePairing.separateSearch={key:prospect.key,query};delete tablePairing.separatePreview;}
  renderSeparateTableOptions(...prospect.dishes,false);renderTablePriceToggle([]);syncUrl();return true;
}
function separateTableGuidance(entry,pair,selection){
  if(selection.legacy)return pairingGuidance(entry,pair);
  const notes=pairingGuidance(entry,pair,{includeReferenceNote:false});
  if(entry.pairingReview?.conditional||pair.conditional)notes.unshift('Reference match; confirm bottle or recipe.');
  return notes;
}
function separateTablePalateMarkup(entry){
  const preview=pairingPrimaryPreviewMarkup(entry,'table-pairing-flavor table-separate-palate');
  const reference=entry.research?.profileLevel||'';
  // A dated wine reference is not evidence of the current venue vintage.
  // Leave the exact stored source wording intact; conditional preview scopes
  // already explain their own identity and need no duplicate label.
  return preview+(entry.family==='Wine'&&!entry._previewScope&&/\b(?:19|20)\d{2}\b/.test(reference)?'<small class="preview-reference">'+escapeHtml(reference+' · confirm current vintage.')+'</small>':'');
}
// Price navigation points to an existing visible exact card, never an
// unpriced or hidden result, and never creates another price citation.
function firstSeparatePricedChoice(prospect,scope){
  if(!prospect||prospect.selection.budget||!scope||regularPriceScanScope!==scope||studyRound)return null;
  for(const [groups,visible] of [[prospect.shown,true],[prospect.filtered,false]]){
    for(let index=0;index<groups.length;index++){
      const position=groups[index].findIndex(({entry})=>scopedRegularPrice(entry,scope));
      if(position>=0){const entry=groups[index][position].entry;return {entry,dish:prospect.dishes[index],index,position,visible,rate:scopedRegularPrice(entry,scope),rateId:'tableSeparateRate'+index+'-'+entry.id};}
    }
  }
  return null;
}
function refreshSeparateFirstPriceJump(prospect,scope){
  const button=document.querySelector('#tableSeparateFirstPriceJump'),detail=document.querySelector('#tablePairingSeparateNonalcoholic');
  const choice=firstSeparatePricedChoice(prospect,scope);
  if(!choice&&button===document.activeElement){
    const field=document.querySelector('#tableSeparateSearch');
    (!field.disabled&&detail.open&&!detail.hidden?field:detail.querySelector('summary')).focus({preventScroll:true});
  }
  button.hidden=!choice;button.disabled=!choice;button.dataset.scopeKey=choice?prospect.previewKey:'';
  button.dataset.priceDrink=choice?.entry.id||'';button.dataset.priceDish=choice?.dish.id||'';
  const label=choice&&!choice.visible?'Show first recorded price beyond preview ↓':'First recorded price ↓';
  if(button.textContent!==label)button.textContent=label;
  if(choice){button.setAttribute('aria-controls',choice.visible?choice.rateId:'tableSeparateOptions');button.setAttribute('aria-label',label+' · '+choice.entry.name+' for '+choice.dish.name);}
  else{button.removeAttribute('aria-controls');button.removeAttribute('aria-label');}
}
function renderSeparateTableOptions(primary,second,hasShared){
  const prospect=!hasShared&&second&&separateTableProspect(primary.id,second.id);
  if(!prospect){if(tablePairing&&!state.foodUnavailable&&!state.pendingDish){delete tablePairing.separatePreview;delete tablePairing.separateSearch;delete tablePairing.separateReasons;}clearSeparateTableOptions();return;}
  const {selection,dishes,groups,filtered,shown,key,previewKey,canSearch,query}=prospect;
  const detail=document.querySelector('#tablePairingSeparateNonalcoholic'),content=document.querySelector('#tableSeparateOptions'),scope=document.querySelector('#tableSeparateScope');
  if(tablePairing?.separatePreview&&tablePairing.separatePreview.key!==previewKey)delete tablePairing.separatePreview;
  if(tablePairing?.separateSearch&&tablePairing.separateSearch.key!==key)delete tablePairing.separateSearch;
  if(detail.dataset.pair!==key){detail.open=false;detail.dataset.pair=key;}
  const samePreview=detail.dataset.previewKey===previewKey;
  const reasonCheckpoint=validSeparateReasonCheckpoint(tablePairing.separateReasons),eligibleReasons=eligibleSeparateReasonKeys(prospect);
  const canKeepReasons=!selection.legacy&&state.density==='compact';
  const recoverReasons=canKeepReasons&&(samePreview&&content.querySelector('details.table-separate-reason')
    ?[...content.querySelectorAll('details.table-separate-reason[open]')].map(node=>node.dataset.reasonKey)
    :reasonCheckpoint?.key===previewKey?reasonCheckpoint.keys:[]);
  const openedReasons=new Set(recoverReasons?recoverReasons.filter(key=>eligibleReasons.has(key)):[]);
  setSeparateReasonCheckpoint(previewKey,[...openedReasons]);
  detail.dataset.previewKey=previewKey;
  const reasonMarkup=(entry,pair,dish)=>{
    const reason='<p>'+escapeHtml(pair.reason||'No specific pairing reason documented.')+'</p>';
    if(selection.legacy||state.density!=='compact')return reason;
    const reasonKey=JSON.stringify([dish.id,entry.id]);
    return '<details class="table-separate-reason" data-reason-key="'+escapeAttribute(reasonKey)+'"'+'><summary aria-label="'+escapeAttribute('Why this dish? · '+entry.name+' · '+dish.name)+'">Why this dish?</summary>'+reason+'</details>';
  };
  const summary=detail.querySelector('summary'),label='Separate '+selection.label+' options ('+groups.map(rows=>rows.length).join(' + ')+')';
  if(summary.textContent!==label)summary.textContent=label;
  const search=document.querySelector('#tableSeparateSearchControls'),field=document.querySelector('#tableSeparateSearch'),clear=search.querySelector('button'),searchCount=document.querySelector('#tableSeparateSearchCount');
  if(!canSearch&&search.contains(document.activeElement))summary.focus({preventScroll:true});
  search.hidden=!canSearch;field.disabled=!canSearch;clear.hidden=!canSearch||!query;clear.disabled=clear.hidden;
  if(field.value!==query)field.value=query;
  const matchCount=filtered.reduce((sum,rows)=>sum+rows.length,0),fullCount=groups.reduce((sum,rows)=>sum+rows.length,0);
  const searchLabel=query?matchCount+' matching of '+fullCount+' separate options · name only.':fullCount+' separate options · names only; library filters stay active.';
  if(searchCount.textContent!==searchLabel)searchCount.textContent=searchLabel;
  const text=selection.legacy?'There is no reviewed menu-listed non-alcoholic suggestion for both dishes. This is an evidence gap, not a claim that a shared pairing is impossible. These are separate editorial suggestions; confirm the current recipe and service.':
    'No shared reviewed '+selection.label+' pairing in this selection. Evidence gap, not proof none works. Separate editorial menu-listed options; confirm recipe and service.'+
    (selection.budget?' '+state.query+' · recorded regular placements only; confirm price and unit.':'')+
    (state.menuSection?' Menu section: '+BEVERAGE_MENU_SECTIONS[state.menuSection]+'.':'')+
    (groups.some(rows=>rows.length>SEPARATE_TABLE_PREVIEW)?' More alphabetically; filters stay. Swap dishes to browse the full selection.':'');
  if(scope.textContent!==text)scope.textContent=text;
  const scanScope=regularPriceScanKey(),scanActive=!selection.budget&&scanScope&&regularPriceScanScope===scanScope&&!studyRound;
  const scanRates=scanActive?shown.flatMap(rows=>rows.map(({entry})=>scopedRegularPrice(entry,scanScope)).filter(Boolean)):[];
  const firstPriced=firstSeparatePricedChoice(prospect,scanScope);
  renderProgramPriceScope('tableSeparateRegularPriceScope',regularPriceScopeReference(scanRates.length?scanRates:firstPriced?[firstPriced.rate]:[],scanScope),false);
  const priceMarkup=(entry,index)=>{
    const id='tableSeparateRate'+index+'-'+entry.id;
    const wrap=(rows,description='')=>rows?{markup:'<div id="'+escapeAttribute(id)+'">'+rows+'</div>',describedBy:id+(description?' '+description:'')}:{markup:'',describedBy:''};
    if(selection.budget)return wrap(separateTableRegularLabels(entry,selection,{includeDate:true}).map(label=>'<small class="table-separate-price">'+escapeHtml(label)+'</small>').join(''),'tableSeparateScope');
    if(!scanActive){
      return wrap(scanScope&&state.menuSection&&beverageMenuPriceNeedsRecheck(entry,scanScope)?'<small class="table-separate-price-recheck">Price needs recheck</small>':'');
    }
    const rate=scopedRegularPrice(entry,scanScope);
    if(!rate){
      const recheck=beverageMenuPriceNeedsRecheck(entry,scanScope);
      return wrap('<small class="'+(recheck?'table-separate-price-recheck':'table-separate-price-unrecorded')+'">'+(recheck?'Price needs recheck':'No recorded price in this selection')+'</small>');
    }
    return wrap((rate.brunchPrices||[rate]).map(row=>'<small class="table-separate-price table-separate-scan-price">'+escapeHtml(row.rate+' · '+(row.heading||BEVERAGE_MENU_SECTIONS[row.section]||scanScope.slice(7))+(rate.brunchPrices?'':' regular'))+'</small>').join(''),'tableSeparateRegularPriceScope');
  };
  const priceReturnMarkup=(entry,dish)=>firstPriced?.entry.id===entry.id&&firstPriced.dish.id===dish.id
    ?'<button type="button" id="tableSeparateFirstPriceReturn" class="text-button table-separate-navigation" data-action="table-separate-price-return" data-scope-key="'+escapeAttribute(previewKey)+'" data-price-drink="'+escapeAttribute(entry.id)+'" data-price-dish="'+escapeAttribute(dish.id)+'" aria-controls="tableSeparateFirstPriceJump">Back to price controls ↑</button>':'';
  const moreMarkup=(dish,index)=>{
    const count=shown[index].length,total=filtered[index].length;
    return count<total?'<button type="button" class="text-button table-separate-more" data-action="table-separate-more" data-dish="'+escapeAttribute(dish.id)+'" data-shown="'+count+'" data-total="'+total+'" data-scope-key="'+escapeAttribute(previewKey)+'" aria-controls="tableSeparateOptions">Show '+Math.min(SEPARATE_TABLE_PREVIEW,total-count)+' more · '+escapeHtml(dish.name)+'</button>':'';
  };
  const jumpEnabled=!selection.legacy&&shown[0].length>=SEPARATE_TABLE_JUMP_THRESHOLD;
  const groupNav=(forward)=>{
    if(!jumpEnabled)return '';
    const label=forward?'Jump to second dish ↓':'Back to first dish ↑';
    return '<button type="button" id="'+(forward?'tableSeparateSecondJump':'tableSeparateFirstReturn')+'" class="text-button table-separate-navigation" data-action="'+(forward?'table-separate-second-jump':'table-separate-first-return')+'" data-scope-key="'+escapeAttribute(previewKey)+'" aria-controls="tableSeparateDish'+(forward?'1':'0')+'" aria-label="'+escapeAttribute(label+' · '+dishes[forward?1:0].name)+'">'+label+'</button>';
  };
  const markup=groupNav(true)+dishes.map((dish,index)=>`<section data-separate-dish="${escapeAttribute(dish.id)}" aria-labelledby="tableSeparateDish${index}"><h3 id="tableSeparateDish${index}" tabindex="-1">${escapeHtml(dish.name)} (${query?filtered[index].length+' of '+groups[index].length+' matching':groups[index].length})</h3>${index===1?groupNav(false):''}${shown[index].length<filtered[index].length?'<p>First '+shown[index].length+' alphabetically; not a ranking.</p>':''}${!groups[index].length?'<p>No reviewed menu-listed suggestion in this selection.</p>':!filtered[index].length?'<p>No separate option matches this name search.</p>':''}<ul>${shown[index].map(({entry,pair})=>{const price=priceMarkup(entry,index);return `<li data-separate-drink="${escapeAttribute(entry.id)}"><button type="button" class="text-button table-separate-open" data-drink-id="${escapeAttribute(entry.id)}" data-separate-dish="${escapeAttribute(dish.id)}" data-table-primary="${escapeAttribute(primary.id)}" data-table-secondary="${escapeAttribute(second.id)}" aria-label="Open ${escapeAttribute(entry.name)} for ${escapeAttribute(dish.name)}"${price.describedBy?' aria-describedby="'+escapeAttribute(price.describedBy)+'"':''}><strong>${escapeHtml(entry.name)}</strong> ↗</button>${price.markup}${priceReturnMarkup(entry,dish)}${selection.legacy?'':separateTablePalateMarkup(entry)}${reasonMarkup(entry,pair,dish)}${separateTableGuidance(entry,pair,selection).map(note=>`<small>${escapeHtml(note)}</small>`).join('')}</li>`;}).join('')}</ul>${moreMarkup(dish,index)}</section>`).join('');
  // Compare canonical markup instead of serialized browser HTML. Native
  // disclosure state is restored only for the exact current preview.
  if(!samePreview||renderedSeparateOptionsMarkup!==markup){
    const focused=document.activeElement,hadFocus=content.contains(focused),oldRow=hadFocus?focused.closest('[data-separate-drink]'):null;
    const oldDish=oldRow?.closest('section[data-separate-dish]')?.dataset.separateDish;
    const oldId=oldRow?.dataset.separateDrink,wasReason=Boolean(focused?.closest('.table-separate-reason'));
    const fixedFocus=hadFocus&&['tableSeparateDish0','tableSeparateDish1','tableSeparateSecondJump','tableSeparateFirstReturn'].includes(focused.id)?focused.id:'';
    const moreDish=hadFocus&&focused.matches('[data-action="table-separate-more"]')?focused.dataset.dish:'';

    renderedSeparateOptionsMarkup=markup;content.innerHTML=markup;
    for(const node of content.querySelectorAll('details.table-separate-reason'))node.open=openedReasons.has(node.dataset.reasonKey);
    if(hadFocus){
      const row=samePreview&&[...content.querySelectorAll('li[data-separate-drink]')].find(node=>node.dataset.separateDrink===oldId&&node.closest('section[data-separate-dish]')?.dataset.separateDish===oldDish);
      const exactFixed=samePreview&&fixedFocus?content.querySelector('#'+fixedFocus):null;
      const exactMore=samePreview&&moreDish?[...content.querySelectorAll('[data-action="table-separate-more"]')].find(node=>node.dataset.dish===moreDish):null;
      const target=row?(wasReason?row.querySelector('details summary')||row.querySelector('button'):row.querySelector('button')):exactFixed||exactMore||summary;
      target?.focus({preventScroll:true});
    }
  }
  detail.hidden=false;
  refreshSeparateFirstPriceJump(prospect,scanScope);
}
function exactSharedSelection(current,target){
  if(current.length!==target.length)return false;
  const ids=new Set(target.map(entry=>entry.id));
  return current.every(entry=>ids.has(entry.id));
}
// Menu labels document the respective retrieved menus, not which dishes
// can actually be served together. Keep special/date scope exactly as recorded.
function dishTableOptionLabel(dish,query){
  const note=dishServiceContextMatch(dish,query);
  return [dish.name,...new Set([dish.menuSection,dish.service].filter(Boolean)),...(note?['Matched special note: '+note]:[])].join(' · ');
}
function tableMenuContextText(primary,secondary,query=''){
  if(!primary?.service||!secondary?.service)return '';
  const scope=primary.service===secondary.service
    ? `Both recorded under ${primary.service}. Confirm current service.`
    : `${primary.name} · ${primary.service}; ${secondary.name} · ${secondary.service}. Different recorded menu service labels; confirm simultaneous service.`;
  const note=dishServiceContextMatch(secondary,query);
  return scope+(note?` Search matches recorded special note: ${note}. Ordinary pairing reasons may not describe its special preparation.`:'');
}
function pairingPrimaryPreviewScope(){
  // A profile preview is not the exact matched evidence when the user has
  // selected another corpus; retain the existing wording and scope.
  return additionalTastingSelected()?'Primary profile · not the matched additional reference':
    state.trainingOnly?'Primary profile · not the matched training line':
    state.ingredientsOnly?'Primary profile · not the matched ingredient list':
    state.tastingOnly?'Primary profile · not the matched tasting-note excerpt':'';
}
// When the selection already shows its exact corpus evidence, the primary
// palate is secondary context. Keep its full wording available, without
// putting that second long tasting block in front of the pairing reasons.
function pairingPrimaryPreviewMarkup(entry,flavorClass){
  const scope=pairingPrimaryPreviewScope();
  const preview=`<p class="${flavorClass}">${flavorPreviewMarkup(entry)}</p>${entry._previewScope?previewReferenceMarkup(entry):''}`;
  return scope?`<details class="pairing-primary-preview"><summary class="table-pairing-preview-scope" aria-label="${escapeAttribute(entry.name+' · '+scope)}">${escapeHtml(scope)}</summary>${preview}</details>`:preview;
}
// Restore transient disclosure state only for an identical rendered card
// (including both dish identities, exact evidence, cautions and reasons).
// No persistence or cross-selection guessing. A changed/removed card
// returns local card focus to the surrounding visible selection control.
function replacePairingCards(deck,markup,fallback,keep=true){
  const focused=document.activeElement;
  const prior=new Map();
  const focusSelectors=['.pairing-primary-preview > summary','.pairing-reason-jump','[data-pairing-reason-target]','.pairing-reason-back'];
  const focusSelector=deck.contains(focused)?focusSelectors.find(selector=>focused.matches(selector)):null;
  const key=card=>{
    const copy=card.cloneNode(true);
    copy.querySelector('.pairing-primary-preview')?.removeAttribute('open');
    // Prices are a separate live annotation, not a change to the tasting,
    // pairing, source or dish identity that controls disclosure recovery.
    if(copy.querySelector('[data-pairing-price-ref]')){
      copy.querySelector('[data-pairing-price-ref]').remove();
      copy.querySelector('.table-pairing-open,.dish-example-open')?.removeAttribute('aria-describedby');
    }
    return copy.outerHTML;
  };
  if(keep)for(const card of deck.children){
    const detail=card.querySelector('.pairing-primary-preview');
    const hadFocus=focusSelector&&card.contains(focused)?focusSelector:null;
    if(detail?.open||hadFocus)prior.set(key(card),{open:Boolean(detail?.open),focus:hadFocus});
  }
  deck.innerHTML=markup;
  let restored=false;
  if(prior.size)for(const card of deck.children){
    const previous=prior.get(key(card));
    if(!previous)continue;
    const detail=card.querySelector('.pairing-primary-preview');
    if(detail)detail.open=previous.open;
    if(previous.focus){card.querySelector(previous.focus)?.focus({preventScroll:true});restored=true;}
  }
  if(focusSelector&&!restored)fallback.focus({preventScroll:true});
}

// The same exact source/field excerpts as the library selection. Do not
// infer a tasting claim from a broad-text hit or substitute a primary note
// for a separately dated sample. Ordinary unfiltered cards stay compact.
function pairingSelectionEvidenceMarkup(entry){
  const source=state.trainingOnly?trainingCardMarkup(entry):state.ingredientsOnly?ingredientCardMarkup(entry):state.tastingOnly?tastingCardMarkup(entry,{pairing:true}):searchContextMarkup(entry);
  const flavor=flavorCardMarkup(entry);
  return source||flavor?`<div class="pairing-selection-evidence">${source}${flavor}</div>`:'';
}
// A scoped source match may take several screens to read at large text.
// Provide a local route to the existing reasons, not a duplicate summary.
function pairingReasonNavigation(entry,primary,secondary=null){
  if(!pairingPrimaryPreviewScope())return {top:'',wrap:markup=>markup};
  const key=(secondary?'table':'example')+'-'+entry.id;
  const groupId='pairing-reasons-'+key,jumpId='pairing-reason-jump-'+key;
  const identity=`data-pairing-drink="${escapeAttribute(entry.id)}" data-pairing-primary="${escapeAttribute(primary.id)}" data-pairing-secondary="${escapeAttribute(secondary?.id||'')}"`;
  const scope=[entry.name,primary.name,secondary?.name].filter(Boolean).join(' · ');
  const label=secondary?'Why these dishes?':'Why this dish?';
  const top=`<button type="button" id="${escapeAttribute(jumpId)}" class="text-button pairing-reason-action pairing-reason-jump" data-action="pairing-reason-jump" ${identity} aria-controls="${escapeAttribute(groupId)}" aria-label="${escapeAttribute(label+' · '+scope)}">${label} ↓</button>`;
  return {top,wrap:markup=>`<div class="pairing-card-reasons" id="${escapeAttribute(groupId)}" data-pairing-reason-target role="group" tabindex="-1" aria-label="${escapeAttribute(scope+' · Editorial pairing reasons')}">${markup}<button type="button" class="text-button pairing-reason-action pairing-reason-back" data-action="pairing-reason-back" ${identity} aria-controls="${escapeAttribute(jumpId)}" aria-label="${escapeAttribute(entry.name+' · Back to matched evidence')}">Back to matched evidence ↑</button></div>`};
}
function navigatePairingReasons(control,forward){
  if(searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
     !pairingPrimaryPreviewScope()||!control.isConnected||control.disabled||
     control.closest('details:not([open]),[hidden],[inert]'))return;
  const card=control.closest('article.table-pairing-card,article.dish-example');
  if(!card)return;
  const shared=card.classList.contains('table-pairing-card');
  const deck=document.querySelector(shared?'#tablePairingResults':'#dishExamplesResults');
  const trigger=card.querySelector(shared?'.table-pairing-open':'.dish-example-open');
  const {pairingDrink:id,pairingPrimary:primary,pairingSecondary:secondary}=control.dataset;
  const entry=state.entries.find(item=>item.id===id);
  if(!deck.contains(card)||deck.hidden||!trigger||trigger.dataset.drinkId!==id||
     primary!==state.dish||!entry||!card.querySelector('.pairing-selection-evidence'))return;
  if(shared){
    if(!tablePairing?.open||!secondary||tablePairing.primary!==primary||tablePairing.second!==secondary||
       trigger.dataset.tablePrimary!==primary||trigger.dataset.tableSecondary!==secondary||
       !hasExactTablePairing(entry,primary,secondary))return;
  }else if(secondary||renderedDishExamplesId!==primary||
     !entry.pairings?.restaurant?.some(pair=>pair.dishId===primary))return;
  const current=card.querySelector(forward?'.pairing-reason-jump':'.pairing-reason-back');
  const target=card.querySelector(forward?'[data-pairing-reason-target]':'.pairing-reason-jump');
  if(control!==current||!target||control.getAttribute('aria-controls')!==target.id||
     target.closest('details:not([open]),[hidden],[inert]'))return;
  target.focus({preventScroll:true});target.scrollIntoView?.({block:forward?'start':'center',behavior:'instant'});
  checkpointCollectionPosition();
}
// Keep the shared price switch and global switch in the same transient scope.
// Reuse the switch for exact reviewed shared or separate scoped options.
function tableRegularPriceProspect(matches,scope){
  const empty={kind:'shared',previewKey:'',count:0};
  if(!scope||studyRound||searchTimer||searchComposing||activeRegularDrinkPriceQuery()||!tablePairing?.second||!tablePairing.open||state.foodUnavailable||state.pendingDish)return empty;
  if(matches.length)return {...empty,count:matches.filter(({entry})=>scopedRegularPrice(entry,scope)).length};
  const separate=document.querySelector('#tablePairingSeparateNonalcoholic');
  if(separate.hidden)return empty;
  const prospect=separateTableProspect(tablePairing.primary,tablePairing.second);
  if(!prospect||prospect.selection.budget)return empty;
  const options=prospect.filtered.flat();
  return {kind:'separate',previewKey:prospect.previewKey,count:options.filter(({entry})=>scopedRegularPrice(entry,scope)).length,total:options.length};
}
function renderTablePriceToggle(matches){
  const button=document.querySelector('#tableRegularPriceToggle'),scope=regularPriceScanKey();
  const scan=tableRegularPriceProspect(matches,scope),available=Boolean(scan.count),hadFocus=document.activeElement===button;
  if(!available&&hadFocus){
    const detail=document.querySelector('#tablePairingSeparateNonalcoholic'),nameField=document.querySelector('#tableSeparateSearch');
    const local=button.dataset.scanKind==='separate'&&!detail.hidden&&detail.open&&!nameField.disabled&&!nameField.closest('[hidden],[inert],details:not([open])');
    (local?nameField:elements.resultCount).focus({preventScroll:true});
  }
  const anchor=document.querySelector(scan.kind==='separate'?'#tablePairingSeparateNonalcoholic':'#tableDrinkProgramPriceScope');
  if(button.nextElementSibling!==anchor)anchor.before(button);
  button.hidden=!available;button.disabled=!available;
  button.dataset.scanScope=available?scope:'';
  button.dataset.pair=available?tablePairing.primary+'|'+tablePairing.second:'';
  button.dataset.scanKind=scan.kind;button.dataset.scanPreview=scan.previewKey;
  button.setAttribute('aria-controls',scan.kind==='separate'?'tableSeparateOptions':'tablePairingResults');
  const active=available&&regularPriceScanScope===scope;
  button.setAttribute('aria-pressed',String(active));
  const pricedCount=scan.kind==='separate'&&scan.count<scan.total?scan.count+' of '+scan.total:String(scan.count);
  const label=(active?'Hide':'Show')+(scope==='section:brunch'?' brunch prices':' regular prices')+(available?' ('+pricedCount+' '+scan.kind+')':'');
  if(button.textContent!==label)button.textContent=label;
  if(available&&hadFocus&&document.activeElement!==button)button.focus({preventScroll:true});
}
// Decorate existing card nodes rather than rebuilding them when the user
// changes price visibility. Scope notices describe just the rendered rates.
function refreshPairingPriceRows(deck,entries,prefix){
  if(!deck)return;
  const selected=new Map(entries.map(entry=>[entry.id,entry])),programs=[],regulars=[];
  for(const card of deck.children){
    const trigger=card.querySelector('.table-pairing-open,.dish-example-open');
    if(!trigger)continue;
    const entry=selected.get(trigger.dataset.drinkId);
    const refs=entry?selectionPriceRefs(entry):{programRate:null,regularRate:null};
    const {programRate,regularRate,priceRecheck,lookupRates}=refs,programId=prefix+'ProgramRate-'+trigger.dataset.drinkId,regularId=prefix+'RegularRate-'+trigger.dataset.drinkId;
    const programScope=prefix+'ProgramPriceScope',regularScope=prefix+'RegularPriceScope';
    const markup=selectionPriceMarkup(refs,programId,regularId);
    const existing=card.querySelector('[data-pairing-price-ref]');
    if(markup){
      let slot=existing;
      if(!slot){slot=document.createElement('div');slot.dataset.pairingPriceRef='';(card.querySelector('.table-pairing-type')||trigger.closest('h3')).after(slot);}
      if(slot.innerHTML!==markup)slot.innerHTML=markup;
      trigger.setAttribute('aria-describedby',[...(programRate?[programId,programScope]:[]),...(regularRate?[regularId,regularScope]:[]),...(priceRecheck?[regularId+'-recheck']:[]),...(lookupRates?.length?[regularId,'drinkPriceLookupScope']:[])].join(' '));
      if(programRate)programs.push(programRate);
      if(regularRate)regulars.push(regularRate);
    }else if(existing){existing.remove();trigger.removeAttribute('aria-describedby');}
  }
  renderProgramPriceScope(prefix+'ProgramPriceScope',programs[0]||null,false);
  renderProgramPriceScope(prefix+'RegularPriceScope',regularPriceScopeReference(regulars,regularPriceScanKey()),false);
}
function tablePairingQuickReadMarkup(entry){
  return `<div class="table-pairing-quick-read">${pairingSelectionEvidenceMarkup(entry)}${pairingPrimaryPreviewMarkup(entry,'table-pairing-flavor')}<p class="table-pairing-strength"><strong>${escapeHtml(formatStrength(entry.strength)||'Not published')}</strong> · ${escapeHtml(selectionStrengthLabel(entry))}${strengthConflictBadge(entry)}${selectionStrengthEvidenceMarkup(entry)}</p></div>`;
}
function tablePairingCardMarkup(entry,first,second,primary,secondary){
  const pairs=[first,second];
  const qualified=pair=>Boolean(entry.pairingReview?.conditional||pair.conditional);
  const bothQualified=pairs.every(qualified);
  const qualification='Reference-dependent; confirm bottle or recipe';
  // Share only identical caution text and leave each unique note on its dish.
  const cautions=splitSharedPairingCautions(...pairs.map(pair=>pairingGuidance(entry,pair,{includeReferenceNote:false})));
  const sharedMarkup=cautions.shared.length?`<div class="table-pairing-shared-cautions"><strong>Consider for both dishes</strong>${cautions.shared.map(note=>`<p class="table-pairing-caution">${escapeHtml(note)}</p>`).join('')}</div>`:'';
  const nav=pairingReasonNavigation(entry,primary,secondary);
  const reasons=`<p class="table-pairing-evidence">Editorial suggestions for both dishes${bothQualified?' · '+qualification:''}</p>${pairs.map((p,i)=>`<div class="table-pairing-reason"><strong>${escapeHtml(p.name)}</strong>${!bothQualified&&qualified(p)?`<small>${qualification}</small>`:''}<p>${escapeHtml(p.reason||'No specific pairing reason documented.')}</p>${(i===0?cautions.first:cautions.second).map(note=>`<p class="table-pairing-caution">${escapeHtml(note)}</p>`).join('')}</div>`).join('')}${sharedMarkup}`;
  return `<article class="table-pairing-card"><h3><button type="button" class="table-pairing-open" data-drink-id="${escapeAttribute(entry.id)}" data-table-primary="${escapeAttribute(primary.id)}" data-table-secondary="${escapeAttribute(secondary.id)}">${escapeHtml(entry.name)}</button></h3><p class="table-pairing-type">${escapeHtml([entry.family,entry.category&&entry.category!==entry.family?entry.category:entry.subtype].filter(Boolean).join(' · '))}</p>${nav.top}${tablePairingQuickReadMarkup(entry)}${nav.wrap(reasons)}</article>`;
}
function refreshTableStudyControl(results,show=true){
  const button=document.querySelector('[data-action="study-start-table-pairing"]');
  const hadFocus=document.activeElement===button;
  if(studyRound){button.hidden=true;button.disabled=true;return;}
  const pool=show?tablePairingStudyPool(results):[];
  const key=studySelectionKey(pool,'table-pairing');
  availableStudySelections['table-pairing']={count:pool.length,key};
  const paused=pausedStudyRounds.get('table-pairing');
  if(paused?.key===key&&!restoreStudyCheckpoint('table-pairing',paused,pool,key)){
    pausedStudyRounds.delete('table-pairing');
    saveStudyCheckpoints();
    if(paused.sourceFingerprint!==practiceSourceFingerprint('table-pairing',pool)){
      const notice=document.querySelector('#studyRecoveryNotice');
      notice.textContent='Paused two-dish practice source changed. Start a fresh round for the updated answers.'+
        (studyCheckpointUnavailable?' Browser could not clear the old checkpoint; it may reappear on reload.':'');
      notice.hidden=false;
    }
  }
  button.hidden=!pool.length;button.disabled=!pool.length;
  if(hadFocus&&button.hidden){
    const panel=document.querySelector('#tablePairing'),select=panel.querySelector('#tablePairingSelect');
    const target=panel.hidden?elements.resultCount:panel.open&&!select.disabled?select:panel.querySelector('summary');
    target.focus({preventScroll:true});
  }
  refreshStudyLabels();
}
// These are only shortcuts to existing visible shared results, not a
// separate set or a new selection. Remove old count/identity before recovery.
function updateTableResultsNavigation(primary='',secondary='',total=0){
  const jump=document.querySelector('#tablePairingResultsJump'),back=document.querySelector('#tablePairingResultsBack');
  const nav=document.querySelector('#tablePairingResultsNavigation');
  const available=Boolean(primary&&secondary&&total>0);
  // External collection changes may remove the final shared result while
  // the user is on its heading or reciprocal navigation control.
  if(!available&&(document.activeElement===jump||nav.contains(document.activeElement))){
    const table=document.querySelector('#tablePairing'),select=document.querySelector('#tablePairingSelect');
    const target=table.hidden?elements.resultCount:table.open&&!select.disabled?select:table.querySelector('summary');
    target.focus({preventScroll:true});
  }
  nav.hidden=!available;
  for(const button of [jump,back]){
    button.hidden=!available;button.disabled=!available;
    if(available){button.dataset.primary=primary;button.dataset.secondary=secondary;}
    else{delete button.dataset.primary;delete button.dataset.secondary;}
  }
  const label=available?'View '+total+' shared profile'+(total===1?'':'s')+' ↓':'Shared profiles';
  if(jump.textContent!==label)jump.textContent=label;
}

// The name jump uses the exact same current intersection as the cards,
// not all profiles in either dish or just the currently rendered page.
function renderTableDrinkPicker(matches,preserve=false){
  const group=document.querySelector('#tableDrinkPicker'),field=document.querySelector('#tableDrinkSelect'),button=document.querySelector('#tableDrinkOpen');
  const hadFocus=group.contains(document.activeElement);
  const available=matches.length>TABLE_PAIRING_STEP;
  const entries=available?matches.map(row=>row.entry).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id)):[];
  const key=JSON.stringify(entries.map(entry=>[entry.id,entry.name]));
  if(field.dataset.options!==key){
    const placeholder=new window.Option(available?'Choose from '+entries.length+' shared drinks':'Choose a shared drink','');
    field.replaceChildren(placeholder,...entries.map(entry=>new window.Option(entry.name,entry.id)));
    field.dataset.options=key;
  }
  const selected=entries.some(e=>e.id===tablePairing?.drink)?tablePairing.drink:'';
  if(tablePairing&&!preserve)tablePairing.drink=selected;
  field.value=selected;
  group.hidden=!available;field.disabled=!available;button.disabled=!available||!selected;
  if(hadFocus&&!available){
    const select=document.querySelector('#tablePairingSelect'),table=document.querySelector('#tablePairing');
    const target=!table.hidden&&table.open&&!select.disabled?select:elements.resultCount;
    target.focus({preventScroll:true});
  }else if(hadFocus&&button.disabled&&document.activeElement===button)field.focus({preventScroll:true});
}
function validTableDrinkPicker(field,id,{allowEmpty=false}={}){
  if(field!==document.querySelector('#tableDrinkSelect')||field.disabled||field.closest('[hidden],[inert],details:not([open])')||
     searchTimer||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
     tablePairing?.primary!==state.dish||!tablePairing.second||!tablePairing.open)return false;
  const current=getFiltered().filter(entry=>hasExactTablePairing(entry,tablePairing.primary,tablePairing.second));
  return current.length>TABLE_PAIRING_STEP&&(!id?allowEmpty:current.some(entry=>entry.id===id)&&[...field.options].some(option=>option.value===id&&!option.disabled));
}

// Exact menu context is independent of the filtered reviewed drinks.
// Render the two optional regions independently so opening a price cannot
// replace the options disclosure (or its focused source), and vice versa.
function renderTableSecondMenuRegion(id,markup,primary,second,flag){
  const group=document.querySelector('#'+id);
  const table=document.querySelector('#tablePairing'),select=document.querySelector('#tablePairingSelect');
  const pair=markup?JSON.stringify([primary.id,second.id]):'';
  const key=markup?JSON.stringify([pair,markup]):'';
  const previous=renderedTableSecondMenuRegions.get(id);
  const hadFocus=group.contains(document.activeElement);
  const changed=key!==previous?.key;
  const restored=previous?.state!==tablePairing;
  // A price-query redraw within the same pair must not undo a just-opened
  // disclosure before its native toggle event has run.
  if(changed&&!restored&&pair&&previous?.pair===pair&&group.firstElementChild){
    if(group.firstElementChild.open)tablePairing[flag]=second.id;else delete tablePairing[flag];
  }
  renderedTableSecondMenuRegions.set(id,{key,pair,state:tablePairing});
  if(changed){
    group.innerHTML=markup;
    if(hadFocus){
      const target=!table.hidden&&table.open&&!select.disabled?select:!table.hidden?table.querySelector('summary'):elements.resultCount;
      target?.focus({preventScroll:true});
    }
    const box=group.firstElementChild;
    if(box)box.addEventListener('toggle',()=>{
      // Detached/stale disclosures must not change the active pair or route.
      if(!box.isConnected||group.firstElementChild!==box||group.hidden||table.hidden||!table.open||
         state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
         tablePairing?.primary!==primary.id||state.dish!==primary.id||tablePairing.second!==second.id)return;
      const wanted=box.open?second.id:'';
      if((tablePairing[flag]||'')===wanted)return;
      if(wanted)tablePairing[flag]=wanted;else delete tablePairing[flag];
      if(!searchTimer)syncUrl();
    });
  }
  group.hidden=!markup;
  if(primary&&second&&!markup&&tablePairing?.[flag]===second.id)delete tablePairing[flag];
  const box=group.firstElementChild;
  // A native toggle event may not have fired yet. Never undo an
  // in-flight user toggle during an unrelated same-pair redraw.
  if(box&&(changed||restored)){
    const open=tablePairing?.[flag]===second.id;
    if(box.open!==open)box.open=open;
  }
}
function renderTableSecondMenuContext(primary,second){
  const priceQuery=primary&&second?parseRegularDishPriceQuery(tablePairing?.query||''):null;
  const regular=primary&&second?regularDishPricesMarkup(second,{table:true,priceQuery}):'';
  const matched=priceQuery?matchingRegularDishPriceRates(second,priceQuery):[];
  const groups=new Map();
  for(const rate of matched){const amount=rate.matchedParts.join(' / ');if(!groups.has(amount))groups.set(amount,[]);groups.get(amount).push(rate.service);}
  const labels=[...groups].map(([amount,services])=>services.join(' / ')+' '+amount);
  const title=labels.length?'Second dish · matched '+labels[0]+(labels.length>1?' + '+(labels.length-1)+' more':'')+' · full prices':'Second dish · regular menu prices';
  const primaryRegular=regular&&primary?regularDishPricesMarkup(primary,{table:true}):'';
  const primaryContext=regular?`<section id="tablePrimaryPriceContext" class="table-primary-price-context"><h4>Primary dish · ${escapeHtml(primary.name)}</h4>${primaryRegular||'<p class="table-pairing-note">Published regular price not verified; confirm current price separately.</p>'}</section>`:'';
  const prices=regular?`<details class="table-second-regular-prices"><summary aria-label="${escapeAttribute(title+' · '+second.name)}">${escapeHtml(title)}</summary>${regular}${primaryContext}<p class="table-pairing-note">Published regular menu rates only, not special or combination rates and not a calculated table total. Separate optional charges appear only if stated.</p></details>`:'';
  const options=primary&&second?dishRegularOptionsMarkup(second,{table:true}):'';
  renderTableSecondMenuRegion('tableSecondRegularPrices',prices,primary,second,'regularPricesOpen');
  renderTableSecondMenuRegion('tableSecondRegularOptions',options,primary,second,'regularOptionsOpen');
}
// A price-only recovery is useful only when removing that exact query
// produces shared suggestions under every other active collection filter.
function tablePriceRecoveryProspect(currentCount=null){
  const primary=state.dish,second=tablePairing?.second;
  if(!activeRegularDrinkPriceQuery()||searchTimer||searchComposing||state.selectedId||studyRound||state.foodUnavailable||state.pendingDish||
     !primary||!second||primary===second||tablePairing?.primary!==primary||!tablePairing.open||
     ![primary,second].every(id=>state.food.some(d=>d.id===id&&d.status==='listed')))return null;
  if(currentCount===null?getFiltered().some(entry=>hasExactTablePairing(entry,primary,second)):currentCount!==0)return null;
  const group=state.scope==='favorites'?activeSavedGroup():null,members=group?new Set(group.ids):null;
  const count=filterCatalog(state.entries,{...state,query:''},{members}).filter(entry=>hasExactTablePairing(entry,primary,second)).length;
  return count?{primary,second,count,route:routeUrl(location.pathname,state)}:null;
}
function validTablePriceRecoveryReturn(marker,targetRoute){
  const primary=state.pendingDish||state.dish,second=tablePairing?.second;
  if(!marker||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||marker.targetRoute!==targetRoute||
     typeof marker.budget!=='string'||!parseRegularDrinkPriceQuery(marker.budget)||state.query!==''||state.selectedId||
     state.trainingOnly||state.ingredientsOnly||state.tastingOnly||!primary||!second||primary===second||
     marker.primary!==primary||marker.second!==second||tablePairing?.primary!==primary||!tablePairing.open||
     typeof marker.tableQuery!=='string'||marker.tableQuery!==(tablePairing.query||''))return null;
  if(!state.foodUnavailable&&![primary,second].every(id=>state.food.some(d=>d.id===id&&d.status==='listed')))return null;
  if(state.foodUnavailable&&state.pendingDish!==primary)return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute||
       routeUrl(location.pathname,{...state,dish:primary,query:marker.budget})!==marker.originRoute)return null;
  }catch{return null;}
  return marker;
}
function availableTablePriceRecoveryReturn(){
  if(searchTimer||searchComposing||studyRound||state.selectedId||state.foodUnavailable||state.pendingDish||history.length<2)return null;
  const route=location.pathname+location.search;
  return routeUrl(location.pathname,state)===route?validTablePriceRecoveryReturn(history.state?.voodoo?.tablePriceRecoveryReturn,route):null;
}
function renderTablePairing(results){
  const details=document.querySelector('#tablePairing'),select=document.querySelector('#tablePairingSelect'),count=document.querySelector('#tablePairingCount'),deck=document.querySelector('#tablePairingResults'),more=document.querySelector('[data-action="table-pairing-more"]');
  const clear=document.querySelector('[data-action="table-pairing-clear"]'),program=document.querySelector('#tablePairingProgram'),menuContext=document.querySelector('#tablePairingMenuContext'),recover=document.querySelector('[data-action="table-pairing-browse-all"]');
  const focusedAction=[more,recover].includes(document.activeElement)?document.activeElement:null;
  const field=document.querySelector('#tablePairingSearch'),searchCount=document.querySelector('#tablePairingSearchCount'),searchClear=document.querySelector('[data-action="table-pairing-search-clear"]');
  const orderingJump=details.querySelector('[data-action="table-ordering-reference"]');
  const hideSearch=()=>{field.disabled=true;searchCount.hidden=true;searchClear.hidden=true;orderingJump.hidden=true;delete orderingJump.dataset.reference;delete orderingJump.dataset.count;};
  const swap=document.querySelector('[data-action="table-pairing-swap"]');
  swap.hidden=true;delete swap.dataset.primary;delete swap.dataset.secondary;
  recover.hidden=true;delete recover.dataset.primary;delete recover.dataset.secondary;delete recover.dataset.count;
  const recoverPrice=details.querySelector('[data-action="table-pairing-clear-price"]'),restorePrice=details.querySelector('[data-action="table-pairing-restore-price"]');
  recoverPrice.hidden=true;recoverPrice.disabled=true;delete recoverPrice.dataset.primary;delete recoverPrice.dataset.secondary;delete recoverPrice.dataset.count;delete recoverPrice.dataset.route;
  restorePrice.hidden=true;restorePrice.disabled=true;
  const recoveryScope=document.querySelector('#tablePriceRecoveryScope');recoveryScope.hidden=true;

  const nonalcoholicGroup=document.querySelector('#tablePairingNonalcoholic'),nonalcoholic=nonalcoholicGroup.querySelector('button');
  nonalcoholicGroup.hidden=true;delete nonalcoholic.dataset.primary;delete nonalcoholic.dataset.secondary;delete nonalcoholic.dataset.count;
  const resetOptions=()=>{
    if(select.options.length!==1||select.querySelector('optgroup')){const option=document.createElement('option');option.value='';option.textContent='Choose a second dish';select.replaceChildren(option);}
    renderTableSecondMenuContext(null,null);
    delete select.dataset.tableGroups;program.hidden=true;menuContext.hidden=true;menuContext.textContent='';select.setAttribute('aria-describedby','tablePairingCount');clearSeparateTableOptions();refreshTableStudyControl([],false);updateTableResultsNavigation();renderTableDrinkPicker([],true);renderTablePriceToggle([]);refreshPairingPriceRows(deck,[],'tableDrink');
  };
  const primary=state.food.find(d=>d.id===state.dish&&d.status==='listed');
  const reviewedPrimary=primary&&Boolean(facets.dishCounts.get(primary.id));
  const primaryContext=document.querySelector('#tablePairingPrimary'),primaryText=reviewedPrimary?'First dish: '+primary.name+'.':'';
  if(primaryContext.textContent!==primaryText)primaryContext.textContent=primaryText;
  details.hidden=state.foodUnavailable||!reviewedPrimary||Boolean(studyRound);
  const jump=document.querySelector('#tablePairingJump');
  jump.hidden=details.hidden||Boolean(state.pendingDish);
  jump.disabled=jump.hidden||Boolean(searchTimer);
  jump.setAttribute('aria-expanded',String(!jump.hidden&&Boolean(tablePairing?.primary===primary?.id&&tablePairing?.open)));

  if(!reviewedPrimary){
    renderProgramPriceScope("tablePairingPriceScope",null,true);
    if(!state.foodUnavailable)tablePairing=null;
    details.open=false;select.disabled=true;deck.hidden=true;more.hidden=true;clear.hidden=true;resetOptions();hideSearch();
    if(renderedTablePairingMarkup!==''){replacePairingCards(deck,'',details.hidden?elements.resultCount:details.querySelector('summary'),false);renderedTablePairingMarkup='';}
    return;
  }
  if(tablePairing?.primary!==primary.id)tablePairing={primary:primary.id,second:'',open:false,visible:TABLE_PAIRING_STEP,query:''};
  const choices=state.food.filter(d=>d.status==='listed'&&d.id!==primary.id);
  if(!choices.some(d=>d.id===tablePairing.second)){tablePairing.second='';tablePairing.drink='';delete tablePairing.regularOptionsOpen;delete tablePairing.regularPricesOpen;delete tablePairing.separatePreview;delete tablePairing.separateSearch;delete tablePairing.separateReasons;}
  if(details.open!==tablePairing.open)details.open=tablePairing.open;
  if(!details.open||details.hidden){
    renderProgramPriceScope("tablePairingPriceScope",null,true);
    resetOptions();select.disabled=true;deck.hidden=true;more.hidden=true;clear.hidden=true;hideSearch();
    if(renderedTablePairingMarkup!==''){replacePairingCards(deck,'',details.hidden?elements.resultCount:details.querySelector('summary'),false);renderedTablePairingMarkup='';}
    return;
  }
  select.disabled=false;
  field.disabled=false;
  const query=tablePairing.query||'';
  if(field.value!==query)field.value=query;
  clear.hidden=!tablePairing.second;
  const pairsByDish=new Map();
  for(const entry of results){
    if(entry.duplicateOf)continue;
    const pairs=entry.pairings?.restaurant||[];
    const first=pairs.find(p=>p.dishId===primary.id);
    if(!first)continue;
    const seen=new Set();
    for(const pair of pairs){
      if(pair.dishId===primary.id||seen.has(pair.dishId))continue;
      seen.add(pair.dishId);
      if(!pairsByDish.has(pair.dishId))pairsByDish.set(pair.dishId,[]);
      pairsByDish.get(pair.dishId).push({entry,first,second:pair});
    }
  }
  const primaryLunchGroup=Object.hasOwn(TABLE_LUNCH_CHOICES,primary.id)?exactLunchChoiceEvidence(primary)?.group:null;
  const lunch=primaryLunchGroup?TABLE_LUNCH_CHOICES[primary.id]:null;
  // Both the exact menu roster and retained evidence are required. Other
  // ordinary dish choices remain available; no filtering or new route state.
  const lunchChoices=lunch?choices.filter(d=>{const group=exactLunchChoiceEvidence(d)?.group;return lunch.ids.includes(d.id)&&group&&group!==primaryLunchGroup;}):[];
  const priceQuery=parseRegularDishPriceQuery(query);
  const matching=query.trim()?searchDishLookup(choices,query):choices;
  const {kind:ordering,count:orderingCount}=tableOrderingReference(query,matching.length);
  if(!ordering&&orderingJump===document.activeElement)field.focus({preventScroll:true});
  orderingJump.hidden=!ordering;orderingJump.dataset.reference=ordering;orderingJump.dataset.count=String(orderingCount);
  if(ordering)orderingJump.textContent=orderingCount?'Open '+orderingCount+' separate Brunch side price'+(orderingCount===1?'':'s'):'Open '+orderingReferenceLabel(ordering)+' reference';
  const pinned=choices.find(d=>d.id===tablePairing.second&&!matching.some(row=>row.id===d.id));
  const groupedIds=new Set(lunchChoices.map(d=>d.id));
  const grouped=matching.filter(d=>groupedIds.has(d.id));
  const others=matching.filter(d=>!groupedIds.has(d.id));
  const optionGroups=[
    ...(pinned?[{label:'Current choice · outside search',dishes:[pinned]}]:[]),
    ...(grouped.length?[{label:lunch.label,dishes:grouped}]:[]),
    ...(others.length?[{label:lunchChoices.length?'Other recorded dishes':'',dishes:others}]:[])
  ];
  searchCount.hidden=false;searchClear.hidden=!query;
  const searchLabel=query.trim()
    ? `${matching.length} matching ${matching.length===1?'dish':'dishes'}${pinned?' · current choice retained':''}${priceQuery?' · Published regular price matches; special or combination prices are separate. Check full portion rates and current prices.'+regularPriceRangeNote(priceQuery):''}`
    : `${matching.length} recorded dishes`;
  if(searchCount.textContent!==searchLabel)searchCount.textContent=searchLabel;
  select.disabled=!matching.length&&!pinned;
  const groupKey=JSON.stringify(optionGroups.map(g=>[g.label,g.dishes.map(d=>d.id)]));
  // Match only dated base regular prices. Compact native-option labels
  // retain the actual matched portions, grouped only when rates agree.
  const optionPriceLabel=dish=>{
    if(!priceQuery)return dishTableOptionLabel(dish,query);
    const groups=new Map();
    for(const rate of matchingRegularDishPriceRates(dish,priceQuery)){
      const key=rate.matchedParts.join(' / ');
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(rate.service);
    }
    return dish.name+[...groups].map(([amount,services])=>' · '+services.join(' / ')+' regular '+amount).join('');
  };
  const optionLabels=[['','Choose a second dish'],...optionGroups.flatMap(g=>g.dishes.map(d=>[d.id,`${optionPriceLabel(d)} (${pairsByDish.get(d.id)?.length||0})`]))];
  if(select.dataset.tableGroups!==groupKey){
    const option=id=>{const o=document.createElement('option');o.value=id;return o;};
    const nodes=[option('')];
    for(const g of optionGroups){
      const children=g.dishes.map(d=>option(d.id));
      if(g.label&&children.length){const group=document.createElement('optgroup');group.label=g.label;group.append(...children);nodes.push(group);}
      else nodes.push(...children);
    }
    select.replaceChildren(...nodes);select.dataset.tableGroups=groupKey;
  }
  const second=choices.find(d=>d.id===tablePairing.second),matches=pairsByDish.get(second?.id)||[];
  const lunchContext=Boolean(lunchChoices.length||exactLunchTablePair(primary,second));
  const combo=(!second&&lunchChoices.length)||exactLunchTablePair(primary,second);
  renderProgramPriceScope("tablePairingPriceScope",combo?YOU_PICK_TWO_PRICE_REFERENCE:null,true);
  program.hidden=!lunchContext;
  if(lunchContext){
    const grouping=grouped.length&&!pinned?'Recorded You Pick 2 complementary choices are grouped first.':lunchChoices.length?'Recorded You Pick 2 complementary choices are labeled when shown.':'Recorded You Pick 2 combination.';
    const text=grouping+' Confirm current service and portion; reasons for an ordinary dish may describe its regular preparation, not the special.';
    if(program.textContent!==text)program.textContent=text;
  }
  const menuText=tableMenuContextText(primary,second,query);
  menuContext.hidden=!menuText;if(menuContext.textContent!==menuText)menuContext.textContent=menuText;
  select.setAttribute('aria-describedby',['tablePairingCount',lunchContext?'tablePairingProgram':'',combo?'tablePairingPriceScope':'','tablePairingSearchCount',menuText?'tablePairingMenuContext':''].filter(Boolean).join(' '));
  [...select.options].forEach((option,i)=>{if(option.textContent!==optionLabels[i][1])option.textContent=optionLabels[i][1];});
  select.value=tablePairing.second;
  renderTableSecondMenuContext(primary,second);
  if(second&&facets.dishCounts.get(second.id)){
    swap.hidden=false;swap.dataset.primary=primary.id;swap.dataset.secondary=second.id;
    const swapLabel='Swap dishes · show '+second.name+' pairings';
    if(swap.textContent!==swapLabel)swap.textContent=swapLabel;
  }
  let label='Choose a second dish to see shared reviewed suggestions.';
  if(second){
    if(!facets.dishCounts.get(primary.id)||!facets.dishCounts.get(second.id))label=`${!facets.dishCounts.get(primary.id)?primary.name:second.name} has no reviewed drink suggestions. This is an evidence gap, not an unsuitable pairing.`;
    else if(matches.length)label=`${matches.length} reviewed ${matches.length===1?'profile':'profiles'} for both dishes in this selection.`;
    else{
      const overall=state.entries.filter(entry=>hasExactTablePairing(entry,primary.id,second.id)).length;
      if(overall){recover.hidden=false;recover.dataset.primary=primary.id;recover.dataset.secondary=second.id;recover.dataset.count=String(overall);recover.textContent='Show '+overall+' shared · clear drink filters';}
      label=overall?`No shared reviewed pairings in this selection (${overall} in the full library). Your current filters remain active.`:'No shared reviewed pairings in the full library. This does not mean a shared pairing is impossible.';
    }
  }
  if(count.textContent!==label)count.textContent=label;
  if(second){
    const priceRecovery=tablePriceRecoveryProspect(matches.length),priceReturn=availableTablePriceRecoveryReturn();
    if(priceRecovery){
      recoverPrice.hidden=false;recoverPrice.disabled=false;recoverPrice.textContent='Show '+priceRecovery.count+' shared · clear price only';
      recoverPrice.dataset.primary=priceRecovery.primary;recoverPrice.dataset.secondary=priceRecovery.second;recoverPrice.dataset.count=String(priceRecovery.count);recoverPrice.dataset.route=priceRecovery.route;
    }
    restorePrice.hidden=!priceReturn;restorePrice.disabled=!priceReturn;
    recoveryScope.hidden=!priceReturn;if(priceReturn){const text='Price search '+priceReturn.budget+' cleared. Shared options may exceed it or have an unverified price.';if(recoveryScope.textContent!==text)recoveryScope.textContent=text;}
    const available=sharedMenuNonalcoholic(primary.id,second.id);
    renderSeparateTableOptions(primary,second,matches.length>0);
    if(available.length&&!exactSharedSelection(matches.map(row=>row.entry),available)){
      nonalcoholicGroup.hidden=false;nonalcoholic.dataset.primary=primary.id;nonalcoholic.dataset.secondary=second.id;nonalcoholic.dataset.count=String(available.length);
      const label='Non-alcoholic ('+available.length+')';
      if(nonalcoholic.textContent!==label)nonalcoholic.textContent=label;
      nonalcoholic.setAttribute('aria-label',label+' · shared options');
    }
  }else clearSeparateTableOptions();
  refreshTableStudyControl(matches.map(row=>row.entry));
  const visible=details.open&&!details.hidden?matches.slice(0,tablePairing.visible):[];
  const focused=document.activeElement,activeId=deck.contains(focused)?focused.dataset.drinkId:null;
  const markup=visible.map(({entry,first,second:pair})=>tablePairingCardMarkup(entry,first,pair,primary,second)).join('');
  if(markup!==renderedTablePairingMarkup){
    // Only append when every previously rendered card is byte-for-byte the
    // same. Preserve native disclosures and focus on progressive expansion;
    // changed dishes/criteria still replace the old selection.
    if(renderedTablePairingMarkup&&markup.startsWith(renderedTablePairingMarkup)){
      deck.insertAdjacentHTML('beforeend',markup.slice(renderedTablePairingMarkup.length));
    }else replacePairingCards(deck,markup,select);
    renderedTablePairingMarkup=markup;
  }
  deck.hidden=visible.length===0;
  updateTableResultsNavigation(primary.id,second?.id,visible.length?matches.length:0);
  renderTableDrinkPicker(matches);renderTablePriceToggle(matches);refreshPairingPriceRows(deck,visible.map(row=>row.entry),'tableDrink');
  more.hidden=visible.length===0||visible.length>=matches.length;
  more.textContent=`Show ${Math.min(TABLE_PAIRING_STEP,Math.max(0,matches.length-visible.length))} more (${visible.length}/${matches.length})`;
  if(activeId&&!focused.isConnected&&!details.hidden&&details.open)([...deck.querySelectorAll('[data-drink-id]')].find(n=>n.dataset.drinkId===activeId)||select).focus({preventScroll:true});
  // Saved changes in another tab can remove a local paging or recovery
  // action without a click. Keep focus in the same still-visible workflow.
  if(focusedAction&&focusedAction.hidden&&!details.hidden&&details.open&&
     (document.activeElement===focusedAction||document.activeElement===document.body)){
    const target=focusedAction===more?deck.lastElementChild?.querySelector('.table-pairing-open'):null;
    (target||select).focus({preventScroll:true});
  }
}

function renderDishExamples(results) {
  const details = document.querySelector('#dishExamples');
  const deck = document.querySelector('#dishExamplesResults');
  const focused = document.activeElement;
  const hadFocus = details.contains(focused);
  const activeId = focused?.dataset?.drinkId;
  // A small result list is already a shortlist. Preserve the entire deck.
  const picks = state.dish && results.length>=8 ? pairingExamples(results,state.dish) : [];
  const available = picks.length>=3;
  details.dataset.hasExamples = String(available);
  details.hidden = !available || Boolean(studyRound);
  const sameDish=renderedDishExamplesId===state.dish;
  if (!sameDish || !available) details.open = false;
  renderedDishExamplesId = state.dish;
  const summary = details.querySelector('summary');
  const headline = `Browse ${picks.length} reviewed examples`;
  if (summary.textContent !== headline) summary.textContent = headline;
  const markup = available ? picks.map(({entry,pair,style})=>{
    const nav=pairingReasonNavigation(entry,{id:state.dish,name:pair.name});
    const reasons=`<p>${escapeHtml(pair.reason)}</p>
    ${pairingGuidance(entry,pair).map(caution=>`<p class="dish-example-caution">${escapeHtml(caution)}</p>`).join('')}`;
    return `<article class="dish-example">
    <small>${escapeHtml(style)} · ${escapeHtml(entry.category)}</small>
    <h3><button class="dish-example-open" data-drink-id="${escapeAttribute(entry.id)}">${escapeHtml(entry.name)}</button></h3>
    ${nav.top}${pairingSelectionEvidenceMarkup(entry)}
    ${numericStrengthEvidenceActive()?`<p class="dish-example-strength table-pairing-strength"><strong>${escapeHtml(formatStrength(entry.strength)||'Not published')}</strong> · ${escapeHtml(selectionStrengthLabel(entry))}${strengthConflictBadge(entry)}${selectionStrengthEvidenceMarkup(entry)}</p>`:''}
    ${pairingPrimaryPreviewMarkup(entry,'dish-example-flavor')}
    ${nav.wrap(reasons)}
  </article>`;
  }).join('') : '';
  if (renderedDishExamplesMarkup !== markup) { renderedDishExamplesMarkup=markup; replacePairingCards(deck,markup,details.hidden?elements.resultCount:summary,sameDish); }
  refreshPairingPriceRows(deck,available&&!details.hidden?picks.map(row=>row.entry):[],'dishExample');
  if (hadFocus && (details.hidden || (!focused.isConnected && !deck.contains(document.activeElement)))) {
    const next = !details.hidden && details.open && [...deck.querySelectorAll('[data-drink-id]')].find(el=>el.dataset.drinkId===activeId);
    (next || (!details.hidden ? summary : elements.resultCount)).focus({preventScroll:true});
  }
}

function selectedPairing(entry) {
  return state.dish ? entry.pairings?.restaurant?.find(pair => pair.dishId === state.dish) : null;
}

function pairingCardMarkup(entry) {
  const match = selectedPairing(entry);
  if (!match) return entry.pairings?.restaurant?.length
    ? `<p class="catalog-card__pairing">With ${escapeHtml(entry.pairings.restaurant[0].name)}</p>` : '';
  // The compact card's scope line already asks to confirm the reference.
  // Keep every dish-specific caution and the full guidance in profiles/study.
  const cautions = pairingGuidance(entry, match, {includeReferenceNote:false});
  const conditional = entry.pairingReview?.conditional || match.conditional;
  return `<div class="catalog-card__pairing catalog-card__pairing--selected">
    <strong>For ${escapeHtml(match.name)}</strong>
    <small>Editorial suggestion${conditional ? ' · Reference-dependent; confirm bottle or recipe' : ''}</small>
    <p class="catalog-card__pairing-reason">${escapeHtml(match.reason || 'No specific pairing reason documented.')}</p>
    ${cautions.length ? `<div class="catalog-card__pairing-caution"><strong>Consider</strong><ul>${cautions.map(note => `<li>${escapeHtml(note)}</li>`).join('')}</ul></div>` : ''}
  </div>`;
}

function trainingCardMarkup(entry) {
  const sheet = getBuildSheet(entry);
  const labels = {ingredients:'Ingredients',build:'Build',ice:'Ice / method',presentation:'Glass / garnish'};
  const rows = trainingMatchLines(entry,state.query,3,state.trainingField);
  return `<div class="card-training-match"><strong>Original training page ${sheet.page}${entry.menu?.status === 'not-found' ? ' · Historical reference' : ''}</strong><small>Source text, not confirmed current recipe.</small>
    ${rows.length ? `<ul>${rows.map(({field,line})=>`<li><b>${labels[field]}:</b> ${escapeHtml(line)}</li>`).join('')}</ul>` : '<p>Open to read the original training build.</p>'}
  </div>`;
}

function ingredientCardMarkup(entry) {
  const rows=ingredientMatchLines(entry,state.query);
  const visible=rows.slice(0,4);
  return `<div class="card-training-match card-ingredient-match"><strong>${normalizeText(state.query)?'Matching ingredient references':'Recorded ingredient references'}</strong>
    <ul>${visible.map(line=>`<li>${escapeHtml(line)}</li>`).join('')}</ul>
    ${rows.length>visible.length?`<small>${rows.length-visible.length} more matching references; open profile for full list.</small>`:''}
  </div>`;
}

function tastingCardMarkup(entry,{pairing=false}={}) {
  const rows=tastingMatchLines(entry,state.query,state.tastingStage);
  const visible=rows.slice(0,4);
  const context=tastingEvidenceContext(entry);
  const additional=additionalTastingSelected()?getIndependentTastingReference(entry):null;
  // During service, read the matched palate first, but explicitly warn
  // before it that this separate sample is not the venue's bottle.
  const brief=Boolean(pairing&&additional);
  const sample=additional?escapeHtml(additional.sourceName+' · '+additional.dateLabel):'';
  return `<div class="card-training-match card-tasting-match"><strong>${additional?'Additional tasting reference':normalizeText(state.query)?'Matching tasting notes':'Recorded tasting notes'}</strong>
    ${brief?'<small class="pairing-match-caution">Not confirmation of venue taste.</small>':`<small>${additional?sample+' · Not confirmation of venue taste.':escapeHtml(context?.label||'Reference tasting')+(context?.scope?' · '+escapeHtml(context.scope):'')}</small>`}
    <ul>${visible.map(({field,line})=>`<li><b>${escapeHtml(field)}:</b> ${escapeHtml(line)}</li>`).join('')}</ul>
    ${brief?`<small class="pairing-match-sample">${sample}</small>`:''}
    ${rows.length>visible.length?`<small>${rows.length-visible.length} more matching notes; open profile for the full tasting.</small>`:''}
  </div>`;
}

function searchContextMarkup(entry) {
  if (!normalizeText(state.query)||activeExactStrengthQuery()||activeRegularDrinkPriceQuery()||activeMenuAvailabilityQuery()) return '';
  const {labels,direct,partialWord} = searchMatchContext(entry,state.query);
  if (!labels.length) return '';
  // Identity already visible on the card need not be repeated, but hidden
  // aliases/origin and exact evidence in other fields can explain the match.
  const shownIdentity=[entry.name,entry.family,entry.category,entry.subtype||entry.varietal,entry.producer].map(normalizeText);
  const rows=searchMatchExcerpts(entry,state.query).filter(row=>row.group!=='name / identity'||!shownIdentity.includes(normalizeText(row.line)));
  if (!partialWord&&!rows.length&&labels.length===1&&labels[0]==='name / identity')return '';
  const context=(!direct||rows.some(row=>row.contextual));
  const label=partialWord?(context?'Partial-word search matches include contextual text':'Partial-word search matches'):
    (context?'Search matches include contextual text':'Search matches');
  return `<div class="card-search-context"><strong>${label}:</strong> ${labels.map(escapeHtml).join(' · ')}
    ${rows.length?`<ul class="card-search-excerpts" aria-label="Matching text examples">${rows.map(row=>`<li><b>${escapeHtml(row.field)}:</b> ${escapeHtml(row.line)}</li>`).join('')}</ul>`:''}</div>`;
}

function flavorCardMarkup(entry) {
  if (!state.flavor) return '';
  const notes=flavorMatchNotes(entry,state.flavor);
  if (!notes.length) return '';
  const recipe=['Cocktail','Mocktail'].includes(entry.family);
  const scope=recipe?'Ingredient expectation':entry._previewLabel==='Style expectation'?'Style expectation':
    entry._previewLabel?.startsWith('Conditional reference')?'Conditional reference':'Reference note';
  const corpus=state.trainingOnly?' · Profile, not training sheet':state.ingredientsOnly?' · Profile, not ingredient list':additionalTastingSelected()?' · Primary profile':state.tastingOnly&&state.tastingStage?' · Flavor theme across stages':'';
  return `<div class="card-flavor-match"><strong>${escapeHtml(state.flavor)} match · ${scope}${corpus}</strong>
    <ul>${notes.slice(0,2).map(row=>`<li><b>${escapeHtml(row.field)}:</b> ${escapeHtml(row.note)}</li>`).join('')}</ul>
    ${corpus&&entry._previewScope?`<small>${escapeHtml(entry._previewScope)}</small>`:''}</div>`;
}

function flavorPreviewMarkup(entry) {
  return `<b class="preview-stage">${escapeHtml(entry._previewLabel)}:</b> ${escapeHtml(entry._preview)}`;
}
function previewReferenceMarkup(entry) {
  return `<small class="preview-reference">${escapeHtml(entry._previewScope)}</small>`;
}
function strengthConflictBadge(entry) {
  return recordedStrengthConflict(entry)?'<span class="strength-conflict-badge">Menu differs</span>':'';
}
// Numeric lookup, reference scopes and explicit ABV sorting are the only
// contexts that need a row-level source cue. Ordinary palate-first browsing
// keeps the same compact reference label and card geometry.
function numericStrengthEvidenceActive(){
  return Boolean(activeExactStrengthQuery()?.valid || ['reference','reference-source-matched'].includes(state.strengthScope) ||
    Object.hasOwn(REFERENCE_ABV_RANGES,state.strengthScope) ||
    state.scope!=='recent'&&['abv-asc','abv-desc'].includes(state.sort));
}
// A retrieved matching number can be useful even when the exact venue
// expression or barrel still needs checking. Keep the label-check status and
// never add these conditional references to source-matched counts or practice.
function conditionalStrengthSources(entry){
  if(strengthScope(entry.strength)!=='reference'||!needsLabelCheck(entry)||recordedStrengthConflict(entry))return [];
  const evidence=referenceStrengthEvidence(entry);
  return evidence.conflicting?[]:evidence.matching;
}
function alternateStrengthNumbers(ref,separator=' · '){
  return ref.abv+'% ABV'+(Number.isFinite(ref.proof)?separator+ref.proof+' proof':'');
}
function productStrengthEvidenceInfo(entry){
  if(strengthScope(entry.strength)!=='reference')return null;
  const alternate=getAlternateStrengthReference(entry);
  if(alternate)return {status:'label-check',label:`${alternate.kind==='sample'?'Reviewed sample lists':alternate.kind==='label'?'Producer label shows':'Alternate market lists'} ${alternateStrengthNumbers(alternate)} · check label`,source:alternate};
  const evidence=referenceStrengthEvidence(entry);
  if(recordedStrengthConflict(entry)||evidence.conflicting)return {status:'conflict',label:'Strength sources differ · check label'};
  if(needsLabelCheck(entry)){
    const source=conditionalStrengthSources(entry)[0];
    return source?{status:'label-check',label:'Label check needed · reference source available',source}:{status:'label-check',label:'Label check needed'};
  }
  if(!sourceMatchedStrength(entry))return {status:'recorded-only',label:'Recorded reference · no confirmed numeric match'};
  const source=evidence.matching[0];
  const label=source.numericScope==='proof-only'?'Proof explicitly sourced · ABV recorded':
    source.numericScope==='abv-only'?(Number.isFinite(entry.strength.proof)?'ABV explicitly sourced · proof recorded':'ABV explicitly sourced'):'Matching numeric source';
  return {status:'matched',label,source};
}
function selectionStrengthEvidenceMarkup(entry){
  if(!numericStrengthEvidenceActive()||recordedStrengthConflict(entry))return '';
  const info=productStrengthEvidenceInfo(entry);
  if(!info)return '';
  return `<span class="selection-strength-evidence" data-selection-strength-evidence="${info.status}">${escapeHtml(info.label)}</span>`;
}
// Use the stored numeric proof only for an explicitly parsed proof lookup.
// The same label serves the main catalog, dish examples and table results.
function selectionStrengthLabel(entry){
  const proofSearch=activeExactStrengthQuery()?.unit==='proof'&&strengthScope(entry.strength)==='reference'&&Number.isFinite(entry.strength?.proof);
  return (proofSearch?entry.strength.proof+' proof · ':'')+strengthScopeLabel(entry.strength);
}
function cardMarkup(entry, index) {
  const strength = formatStrength(entry.strength);
  const strengthLabel=selectionStrengthLabel(entry);
  const tags = cardTags(entry).slice(0, 2);
  const saved = state.favorites.has(entry.id);
  const subtitle = [entry.subtype || entry.varietal, entry.producer].filter(Boolean).join(' · ');
  const refs=selectionPriceRefs(entry),{programRate,regularRate,priceRecheck,lookupRates}=refs;
  const labelCue=state.strengthScope==='label-check-needed'&&strengthScope(entry.strength)==='reference'&&!recordedStrengthConflict(entry)&&needsLabelCheck(entry);
  const labelCueId='cardLabelCheck-'+entry.id;
  const descriptions=lookupRates?.length?['regularCardRate-'+entry.id,'drinkPriceLookupScope']:programRate?['cardRate-'+entry.id,'drinkProgramPriceScope']:regularRate?['regularCardRate-'+entry.id,'drinkRegularPriceScope']:priceRecheck?['regularCardRate-'+entry.id+'-recheck']:[];
  if(labelCue)descriptions.push(labelCueId);
  return `
    <article class="catalog-card" data-card-id="${escapeAttribute(entry.id)}" style="--card-order:${index % 8}">
      <div class="catalog-card__edge" aria-hidden="true"></div>
      <div class="catalog-card__topline">
        <span class="catalog-card__category">${escapeHtml(entry.category)}</span>
        <button class="card-save ${saved ? 'is-saved' : ''}" data-favorite-id="${escapeAttribute(entry.id)}" aria-pressed="${saved}" aria-label="Save ${escapeAttribute(entry.name)}">${icon('bookmark')}</button>
      </div>
      <div class="catalog-card__body">
        <p class="catalog-card__family">${escapeHtml(entry.family)}</p>
        <h2><button class="card-open" data-drink-id="${escapeAttribute(entry.id)}" aria-label="Open ${escapeAttribute(entry.name)}"${descriptions.length?` aria-describedby="${escapeAttribute(descriptions.join(' '))}"`:''}>${escapeHtml(entry.name)}</button></h2>
        ${subtitle ? `<p class="catalog-card__meta">${escapeHtml(subtitle)}</p>` : ''}
        ${selectionPriceMarkup(refs,'cardRate-'+entry.id,'regularCardRate-'+entry.id)}
        ${labelCue?`<p id="${escapeAttribute(labelCueId)}" class="card-label-check-note card-regular-rate">Check exact expression or release</p>`:''}
        ${state.trainingOnly ? trainingCardMarkup(entry) : state.ingredientsOnly ? ingredientCardMarkup(entry) : state.tastingOnly ? tastingCardMarkup(entry) : `<p class="catalog-card__preview">${flavorPreviewMarkup(entry)}</p>${entry._previewScope?previewReferenceMarkup(entry):''}${searchContextMarkup(entry)}`}
        ${flavorCardMarkup(entry)}
        ${pairingCardMarkup(entry)}
        ${cardLabelCheckMarkup(entry)}
      </div>
      <footer class="catalog-card__footer">
        <div class="micro-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
        <div class="card-strength"><strong>${escapeHtml(strength || 'Not published')}</strong><small>${escapeHtml(strengthLabel)}</small>${strengthConflictBadge(entry)}${selectionStrengthEvidenceMarkup(entry)}</div>
      </footer>
    </article>`;
}

function renderDensityControl() {
  document.querySelectorAll('[data-density]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.density === state.density);
    button.setAttribute('aria-pressed', String(button.dataset.density === state.density));
  });
}

function openProfile(id, trigger = document.activeElement, {studyTrainingSource=null,studyIngredientSource=null,selectionJump=false,drinkQuestion='',drinkQuestionUnit='',drinkCompareId='',drinkPairingDishId=''} = {}) {
  if (closingProfile || profileBackPending || state.selectedId === id || !state.entries.some((entry) => entry.id === id)) return;
  const fromSelection=selectionJump||trigger?.matches?.('.card-open,.table-pairing-open,.dish-example-open');
  const ingredientJump=drinkQuestion==='recorded'||!state.selectedId&&state.ingredientsOnly&&fromSelection;
  const tastingJump=drinkQuestion==='tasting'||!state.selectedId&&state.tastingOnly&&fromSelection;
  const trainingJump=drinkQuestion==='training'||trigger?.dataset?.referenceSource==='reverse'&&trigger.dataset.trainingOnly==='true';
  const reverseTraining=trainingJump?(ingredientReferences.trainingForward.get(id)||[]).find(ref=>ref.productId===state.selectedId):null;
  const reverseCatalog=trigger?.dataset?.referenceSource==='reverse'&&!trainingJump?(ingredientReferences.forward.get(id)||[]).find(ref=>ref.productId===state.selectedId):null;
  const requestedNote=studyIngredientSource?.type==='product'?studyIngredientSource.noteId:trigger?.dataset?.ingredientNoteJump;
  const productNoteJump=requestedNote&&supplementalRecipeReferences.get(requestedNote)?.some(row=>row.recipeId===id)?requestedNote:'';
  cancelSearch();
  if (!state.selectedId) {
    state.scrollY = window.scrollY;
    returnId = id;
    returnOrigin = drinkQuestion ? {kind:'drink-question',mode:drinkQuestion,...(drinkQuestion==='compare'?{second:drinkCompareId}:drinkQuestion==='pairing-check'?{dish:drinkPairingDishId}:{})}
      : trigger?.matches?.('.supplemental-result-link') ? {kind:'supplemental',product:productNoteJump}
      : trigger?.matches?.('.table-separate-open') ? {kind:'table-separate',dish:state.dish,second:tablePairing?.second,choice:trigger.dataset.separateDish,scopeKey:separateTableSelection()?.key}
      : trigger?.id==='tableDrinkOpen' ? {kind:'table-pairing',dish:state.dish,second:tablePairing?.second,picker:true}
      : trigger?.matches?.('.table-pairing-open') ? {kind:'table-pairing',dish:state.dish,second:tablePairing?.second}
      : trigger?.matches?.('.dish-example-open') ? {kind:'example',dish:state.dish}
      : trigger?.matches?.('.card-open') ? {kind:'card'}
      : studyTrainingSource ? {kind:'study-training-line',...studyTrainingSource}
      : studyIngredientSource ? {kind:'study-ingredient-note',...studyIngredientSource}
      : trigger?.dataset?.action==='study-open-profile' ? namedStudyReturnOrigin(id)
      : trigger?.dataset?.action==='random' ? {kind:trigger.closest('.masthead')?'masthead-random':'stage-random'}
      : null;
    // Keep the complete collection position on the entry beneath the dialog.
    syncUrl();
  }
  // Capture disclosure and scroll state even if navigation beats the queued toggle event.
  if (state.selectedId) {
    rememberProfilePosition(trigger);
    flushProfilePosition();
  }
  const currentDepth = history.state?.voodoo?.depth || 0;
  const parentProfileId = state.selectedId || '';
  const depth = parentProfileId ? currentDepth + 1 : 1;
  state.selectedId = id;
  if(drinkQuestion==='compare'&&drinkCompareId&&drinkCompareId!==id)state.sharedCompareId=drinkCompareId;
  syncUrl({ push: true, depth, parentProfileId });
  renderProfile(id,{ingredientJump,tastingJump,trainingJump,reverseTraining,reverseCatalog,productNoteJump,studyTrainingSource,studyIngredientSource,drinkQuestion,drinkQuestionUnit,drinkPairingDishId});
}

// Modal opening can defer focus. Retry only explicit source targets,
// only while focus is unclaimed and the original dialog remains active.
function resetProfileShellScroll(){
  // The reader is the only intended scrolling viewport inside the modal.
  // Fallback for engines where overflow:clip is unsupported.
  if(elements.profilePanel.scrollTop)elements.profilePanel.scrollTop=0;
}
function focusProfileReadingTarget(target){
  target.scrollIntoView?.({block:'start',behavior:'instant'});
  // Price and independent tasting keep their existing source reading order.
  // Their preceding study control should remain visible on an exact jump.
  const preceding=target.previousElementSibling,reader=target.closest('.profile-scroll');
  if(preceding?.id==='compareStudyPrepareSlot'&&!preceding.hidden&&reader){
    const rect=preceding.getBoundingClientRect(),area=reader.getBoundingClientRect();
    if(rect.height>0&&rect.top<area.top)preceding.scrollIntoView?.({block:'start',behavior:'instant'});
  }
  target.focus({preventScroll:true});
  resetProfileShellScroll();
}
function focusProfileSource(target,id,retry=false){
  focusProfileReadingTarget(target);
  const canRetry=()=>retry&&state.selectedId===id&&target.isConnected&&!closingProfile&&!profileBackPending&&
    elements.profileLayer.classList.contains('is-open')&&document.activeElement===document.body;
  if(canRetry())requestAnimationFrame(()=>{
    if(!canRetry())return;
    target.focus({preventScroll:true});resetProfileShellScroll();
    if(canRetry())setTimeout(()=>{if(canRetry()){target.focus({preventScroll:true});resetProfileShellScroll();}},300);
  });
}
function renderProfile(id, { fromHistory = false, ingredientJump = false, tastingJump=false, trainingJump=false, reverseTraining=null, reverseCatalog=null, productNoteJump='', studyTrainingSource=null, studyIngredientSource=null, drinkQuestion='', drinkQuestionUnit='', drinkPairingDishId='' } = {}) {
  const entry = state.entries.find((item) => item.id === id);
  if (entry && history.state?.voodoo?.selectedId===id && !history.state.voodoo.profileKey) syncUrl();
  if (!entry) {
    state.selectedId = null;
    syncUrl();
    hideProfile({ restoreScroll: false });
    return;
  }

  // A practice inspection, including nested related profiles, is not a
  // regular browse or a persisted study record. Explicit bookmark edits
  // still work normally and can change the eligible study collection.
  if (!fromHistory && !studyRound) { recordRecentHistory(id); updateStorageStatus(); }
  document.title = `${entry.name} · Voodoo`;
  const related = getRelated(state.entries, entry, 6);
  const saved = state.favorites.has(entry.id);
  const strength = formatStrength(entry.strength);
  const sourceFields = researchFields(entry);
  const tasting = tastingMarkup(entry);
  const labelTerms = getWhiskeyLabelTerms(entry);
  const snapshot = history.state?.voodoo;
  const parentProfile = snapshot?.selectedId===id && snapshot.depth>0
    ? state.entries.find(item=>item.id===snapshot.parentProfileId && item.id!==id) : null;

  // Reparent the one live notification before replacing profile content.
  // A modal's status/Undo must be inside the dialog, not an inert sibling.
  app.append(elements.toast);
  elements.profilePanel.innerHTML = `
    <header class="profile-toolbar">
      <button class="profile-back" data-action="close-profile">${icon('arrow-left')} <span class="profile-back-label">${studyRound?'Back to practice':'Library'}</span></button>
      <div class="profile-toolbar__actions">
        <button class="icon-button ${saved ? 'is-saved' : ''}" data-favorite-id="${escapeAttribute(entry.id)}" aria-pressed="${saved}" aria-label="Save ${escapeAttribute(entry.name)}" title="${saved ? 'Remove from saved' : 'Save profile'}">${icon('bookmark')}</button>
        <button class="icon-button" data-action="share-profile" aria-label="Share profile" title="Share profile">${icon('share')}</button>
        <button class="icon-button" data-action="close-profile" aria-label="Close profile" title="Close profile">${icon('x')}</button>
      </div>
    </header>
    ${parentProfile ? `<button type="button" class="profile-previous" data-action="previous-profile">
      ${icon('arrow-left')} <span>Previous profile: <strong>${escapeHtml(parentProfile.name)}</strong></span></button>` : ''}

    <div class="share-link" id="shareLink" hidden>
      <label for="profileLink">Profile link</label>
      <input id="profileLink" type="url" readonly value="${escapeAttribute(profileUrl(location.href, entry.id))}" />
    </div>
    <details id="profileSections" class="profile-section-chooser">
      <summary>Jump to section ${icon('chevron-down')}</summary>
      <nav class="profile-chapters" aria-label="Inside this profile">
        <button data-profile-section="profileOverview">Overview</button>
        <button data-profile-section="profileService">Service brief</button>
        ${!studyRound&&getPublishedRegularDrinkPriceRates(entry).length?'<button data-profile-section="'+(entry.family==='Cocktail'?'profileMenuSections':'profileRegularMenuPrice')+'">'+(state.menuSection?'All recorded menu prices':'Recorded menu prices')+'</button>':''}
        ${entry.ingredients?.length ? '<button data-profile-section="profileIngredients">Recorded ingredients</button>' : ''}
        ${getSupplementalIngredientNotes(entry).length ? '<button data-profile-section="profileIngredientNotes">Ingredient product notes</button>' : getIngredientTermNotes(entry).length ? '<button data-profile-section="profileIngredientNotes">Ingredient terms</button>' : getConsolidatedProductNote(entry)?'<button data-profile-section="profileIngredientNotes">Producer product reference</button>':''}
        ${labelTerms.length ? '<button data-profile-section="profileLabelTerms">Label terms</button>' : ''}
        ${getBuildSheet(entry)?.text ? '<button data-profile-section="profileTraining">Training build</button>' : ''}
        ${tasting ? '<button data-profile-section="profileTasting">Tasting profile</button>' : ''}
        <button data-profile-section="profilePairings">Food pairings</button>
        <button data-profile-section="profileCompare">Compare</button>
        <button data-profile-section="profileSources">Accuracy & sources</button>
      </nav>
    </details>
    <div class="profile-scroll">
      <nav class="breadcrumbs" aria-label="Profile breadcrumb">${breadcrumbMarkup(entry)}</nav>
      <section class="profile-hero" id="profileOverview" tabindex="-1" aria-labelledby="profileTitle">
        <div class="profile-hero__index">${String(entry._index + 1).padStart(3, '0')}</div>
        <div class="profile-hero__copy">
          <p>${escapeHtml(entry.family)} <span>·</span> ${escapeHtml(entry.category)}</p>
          <h1 id="profileTitle">${escapeHtml(entry.name)}</h1>
          ${buildSheetMarkup(entry)}
          <div class="profile-badges">${profileBadges(entry).map((badge) => `<span>${escapeHtml(badge)}</span>`).join('')}</div>
        </div>
        <div class="profile-hero__strength">
          <strong>${escapeHtml(strength || 'Not published')}</strong><small>${escapeHtml(strengthScopeLabel(entry.strength))}</small>${strengthConflictBadge(entry)}${sourceMatchedStrength(entry)||conditionalStrengthSources(entry).length||getAlternateStrengthReference(entry)?'<button type="button" class="text-button strength-source-jump" data-action="profile-strength-source-jump" aria-controls="profileSources" aria-expanded="false">'+(sourceMatchedStrength(entry)?'Strength source':'Reference source')+' ↓</button>':''}
        </div>
      </section>

      ${profilePriceLookupMarkup(entry)||profileRegularPriceShortcutMarkup(entry)}
      <section class="profile-facts">
        ${factMarkup('Producer', entry.producer,'profileProducerFact')}
        ${factMarkup('Origin', entry.origin?.display,'profileOriginFact')}
        ${factMarkup(entry.varietal ? 'Varietal' : 'Style', entry.varietal || entry.subtype)}
        ${factMarkup('Proof', entry.strength?.proofDisplay || numberValue(entry.strength?.proof))}
      </section>

      ${quickReadMarkup(entry)}
      ${profileLabelTermsMarkup(labelTerms)}
      ${trainingBuildMarkup(entry)}
      <details id="profileGroups" class="profile-groups" ${saved ? '' : 'hidden'}>
        <summary>Saved groups</summary>
        <p>Optional labels for your Saved collection. Add more than one if useful.</p>
        <div id="groupMemberships"></div>
        <form id="groupForm" class="group-form">
          <label for="groupName">Group name</label>
          <input id="groupName" type="text" maxlength="36" list="groupSuggestions" placeholder="e.g. Shift training" autocomplete="off" />
          <datalist id="groupSuggestions"></datalist>
          <button class="text-button" type="submit" data-action="add-group">Add to group</button>
        </form>
        <p id="groupFeedback" role="status"></p>
      </details>
      <div class="profile-grid">
        <div class="profile-main">
          ${tasting}
          ${compareMarkup(entry, related)}
          ${pairingsMarkup(entry)}
          ${relatedMarkup(entry,related)}
        </div>

        <aside class="profile-aside">
          <details class="research-panel" id="profileSources" tabindex="-1">
            <summary><span>Accuracy & sources</span>${icon('chevron-down')}</summary>
            <div class="research-panel__body">
              <div class="research-status">${researchBadgeMarkup(entry)}</div>
              ${sourceEvidenceMarkup(entry)}
              ${productStrengthEvidenceMarkup(entry)}
              ${sourceFields.map(([label, value]) => `<div class="research-row"><small>${escapeHtml(label)}</small><p>${escapeHtml(value)}</p></div>`).join('')}
              ${sourceHistoryMarkup(entry)}
            </div>
          </details>
        </aside>
      </div>
    </div>
  `;

  elements.profileLayer.classList.add('is-open');
  elements.profileLayer.setAttribute('aria-hidden', 'false');
  elements.profileLayer.inert = false;
  elements.profileLayer.removeAttribute('inert');
  document.querySelector('.workspace').inert = true;
  document.querySelector('.masthead').inert = true;
  document.querySelector('.skip-link').inert = true;
  elements.profilePanel.append(elements.toast);
  document.body.classList.add('profile-open');
  document.body.dataset.family = entry.family || state.family;
  refreshSeparateBudgetReturn(entry);
  if(state.sharedCompareId||(state.missingCompare&&new URLSearchParams(location.search).has('compare')))syncUrl();
  const position = currentProfilePosition();
  const pairingNavTarget=position?.selectedId===id?restoreProfilePairingNavigation(position):null;
  const sharedComparisonHeading=position?.selectedId===id&&position.compareOpen&&position.compareFocus==='heading';
  if (position?.selectedId === id) {
    elements.profilePanel.querySelector('.research-panel').open = Boolean(position.researchOpen);
    if(position.researchOpen&&position.strengthServiceReturn===true&&elements.profilePanel.querySelector('[data-action="service-strength-source-jump"]'))elements.profilePanel.querySelector('.research-panel').dataset.strengthOrigin='service';
    const sourceHistory = elements.profilePanel.querySelector('#sourceHistory');
    if (sourceHistory) sourceHistory.open = Boolean(position.sourceHistoryOpen);
    const training = elements.profilePanel.querySelector('#profileTraining');
    if (training) training.open = Boolean(position.trainingOpen);
    const technique=elements.profilePanel.querySelector('#profileTrainingTerms');
    if(technique)technique.open=Boolean(position.trainingTermsOpen);
    const ingredientNotes=elements.profilePanel.querySelector('#profileIngredientNotes');
    if(ingredientNotes)ingredientNotes.open=Boolean(position.ingredientNotesOpen);
    const palate=elements.profilePanel.querySelector('#profilePalateSearch');
    if(palate)palate.open=Boolean(position.palateOpen||position.palateFocus);
    restoreReferenceExplorePosition(entry,position);
    const terms = elements.profilePanel.querySelector('#profileLabelTerms');
    if (terms) terms.open = Boolean(position.labelTermsOpen);
    elements.profilePanel.querySelector('#profileGroups').open = Boolean(position.groupsOpen);
    const compare=elements.profilePanel.querySelector('#profileCompare');
    const compareSearch=elements.profilePanel.querySelector('#compareSearch');
    compare.open=Boolean(position.compareOpen);
    const directDish=!fromHistory&&drinkQuestion==='compare'&&drinkQuestionUnit==='pairing-compare'?exactNamedDishPairingComparison(state.query):null;
    const directDishId=directDish?.entry.id===id&&directDish.second.id===position.compareId&&directDish.dish.id===drinkPairingDishId?directDish.dish.id:'';
    if (position.compareId) showComparison(position.compareId,{restoring:true,dishChoice:directDishId||position.compareDish,trainingOpen:position.compareTrainingOpen,confirmationOpen:position.compareConfirmationOpen,pairingOpen:[position.comparePairingLeftOpen===true,position.comparePairingRightOpen===true]});
    if (typeof position.compareQuery==='string') {
      compareSearch.value=position.compareQuery.slice(0,240);
      elements.profilePanel.querySelector('#compareResults').dataset.dishScope=position.compareDishScope||'';
      elements.profilePanel.querySelector('#compareResults').dataset.referenceScope=position.compareReferenceScope||'';
      elements.profilePanel.querySelector('#compareResults').dataset.libraryScope=position.compareLibraryScope==='1'?'1':'';
      elements.profilePanel.querySelector('#compareResults').dataset.sourceScope=position.compareSourceScope==='1'?'1':'';
      renderCompareResults(compareSearch.value,{visible:position.compareVisible});
    }
    elements.profilePanel.querySelector('.profile-scroll').scrollTop = position.profileScroll || 0;
  }
  const checkPairing=!fromHistory&&drinkQuestion==='pairing-check'?exactDrinkDishPairingCheck(state.query):null;
  const checkedPairTarget=checkPairing?.entry.id===id&&checkPairing.dish.id===drinkPairingDishId?(checkPairing.pair?[...elements.profilePanel.querySelectorAll('#profilePairings [data-pairing-dish]')].find(node=>node.dataset.pairingDish===drinkPairingDishId):elements.profilePanel.querySelector('#profilePairingCheckNote')):null;
  if(checkedPairTarget&&checkPairing.pair){
    const controls=profilePairingNavControls();
    if(controls?.target(drinkPairingDishId)){controls.select.value=drinkPairingDishId;controls.jump.disabled=false;setProfilePairingNavActive(controls,drinkPairingDishId);}
  }
  const priceQuestionTarget=!fromHistory&&drinkQuestion==='price'?elements.profilePanel.querySelector('#profilePriceLookup'):null;
  const priceCompareTarget=!fromHistory&&drinkQuestion==='compare'&&drinkQuestionUnit==='price-compare'?elements.profilePanel.querySelector('#compareMenuPriceHeading'):null;
  const originalField=originalCompareField(drinkQuestionUnit);
  const buildCompareTarget=!fromHistory&&drinkQuestion==='compare'&&isOriginalComparison(drinkQuestionUnit)?elements.profilePanel.querySelector(originalField?'#compare-build-heading-'+originalField:'#compareBuildFieldScope')||elements.profilePanel.querySelector('#compareBuildGapTitle'):null;
  const comparedBuild=buildCompareTarget?.closest('#compareTraining');
  if(comparedBuild){comparedBuild.open=true;refreshCurrentComparisonStudyShortcut();}
  const pairingCompareTarget=!fromHistory&&drinkQuestion==='compare'&&drinkQuestionUnit==='pairing-compare'&&elements.profilePanel.querySelector('#compareOutput')?.dataset.compareDish===drinkPairingDishId?elements.profilePanel.querySelector('#comparePairingRow h4'):null;
  const ingredientCompareTarget=!fromHistory&&drinkQuestion==='compare'&&['ingredient-compare','component-compare'].includes(drinkQuestionUnit)?elements.profilePanel.querySelector(drinkQuestionUnit==='component-compare'?'#compareComponentHeading':'#compareRecordedIngredientsHeading'):null;
  const independentCompareTarget=!fromHistory&&drinkQuestion==='compare'&&independentCompareStage(drinkQuestionUnit)?elements.profilePanel.querySelector('#compareIndependentTastingTitle'):null;
  const tastingCompareTarget=!fromHistory&&drinkQuestion==='compare'&&primaryCompareStage(drinkQuestionUnit)?elements.profilePanel.querySelector('#compareTastingStart'):null;
  const strengthCompareTarget=!fromHistory&&drinkQuestion==='compare'&&['abv-compare','proof-compare'].includes(drinkQuestionUnit)
    ?elements.profilePanel.querySelector('#compareStrengthHeading'):null;
  const strengthQuestionTarget=!fromHistory&&drinkQuestion==='strength'?(elements.profilePanel.querySelector('#profileServiceStrength')||elements.profilePanel.querySelector('#profileOverview')):null;
  const factQuestionSelector={identity:'#profileOverview',origin:'#profileOriginFact',producer:'#profileProducerFact',availability:'#profileMenuAvailability'}[drinkQuestion];
  const factQuestionTarget=!fromHistory&&factQuestionSelector?elements.profilePanel.querySelector(factQuestionSelector):null;
  const studyInspection=!fromHistory&&studyRound?.revealed&&studyRound.cards[studyRound.index]?.id===id;
  const namedPriceStudyTarget=studyInspection&&studyRound.mode==='price'&&namedPriceStudyPair()?elements.profilePanel.querySelector('#profilePriceLookup'):null;
  const namedStrengthStudyTarget=studyInspection&&studyRound.mode==='strength-source'&&namedStrengthStudyPair()?elements.profilePanel.querySelector('#profileServiceStrength'):null;
  const trainingTarget = !fromHistory&&(trainingJump||studyTrainingSource||state.trainingOnly||(studyInspection&&['build','build-field'].includes(studyRound.mode))) ? elements.profilePanel.querySelector('#profileTraining') : null;
  // An explicit named component question can point out its exact source
  // lines, not unrelated recipe terms or inferred ingredients. Keep recorded
  // notes grouped with their qualification; only a unique training line can
  // replace the original ingredient field landing.
  const restoredComponentMode=(fromHistory||!drinkQuestion)&&snapshot?.selectedId===id&&snapshot.depth===1&&returnId===id&&
    returnOrigin?.kind==='drink-question'&&state.scope==='all'&&!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly
    ?returnOrigin.mode:'';
  const explicitComponentMode=!fromHistory&&['recorded','training'].includes(drinkQuestion)?drinkQuestion:'';
  const componentMode=explicitComponentMode||restoredComponentMode;
  const componentQuery=['recorded','training'].includes(componentMode)?namedComponentQuestionIntent(state.query):null;
  const candidateSources=componentQuery&&exactListedDrinkName(componentQuery.dishWords)?.id===id?drinkComponentReferences(entry,componentQuery.words):null;
  const candidateMode=candidateSources&&(candidateSources.recorded.length||candidateSources.training.length)
    ?(candidateSources.trainingMatches.length&&!candidateSources.recordedMatches.length||!candidateSources.recorded.length?'training':'recorded'):'';
  const componentSources=candidateMode===componentMode?candidateSources:null;
  const ingredientSection=(ingredientJump||reverseCatalog)&&!fromHistory?elements.profilePanel.querySelector('#profileIngredients'):null;
  const markedIngredientSection=componentSources&&componentMode==='recorded'?elements.profilePanel.querySelector('#profileIngredients'):null;
  if(markedIngredientSection){
    const matches=new Set(componentSources.recordedMatches);
    for(const node of markedIngredientSection.querySelectorAll('.note-group > div > span,.note-group > div > button')){
      const line=node.querySelector('strong')?.textContent??node.textContent;
      if(matches.has(line))node.dataset.componentSourceHit='true';
    }
  }
  const exactRecordedLines=reverseCatalog&&ingredientSection?[...ingredientSection.querySelectorAll('button[data-reference-source="catalog"]')].filter(node=>node.dataset.drinkId===reverseCatalog.productId&&node.querySelector('strong')?.textContent===reverseCatalog.line):[];
  const ingredientTarget=exactRecordedLines.length===1?exactRecordedLines[0]:ingredientSection;
  const tastingTarget=!fromHistory&&(tastingJump||studyInspection&&(studyRound.mode==='reference'||studyRound.mode==='tasting'&&primaryStudyStage()))?elements.profilePanel.querySelector(additionalTastingSelected()||studyInspection&&studyRound.mode==='reference'?'#profileIndependentTasting':'#profileTasting'):null;
  const namedStudyDish=studyInspection&&studyRound.mode==='pairing'?namedPairingStudyPair()?.dish:null;
  const namedStudyPairingTarget=namedStudyDish?[...elements.profilePanel.querySelectorAll('#profilePairings [data-pairing-dish]')].find(node=>node.dataset.pairingDish===namedStudyDish.id):null;
  if(namedStudyPairingTarget){const controls=profilePairingNavControls();if(controls?.target(namedStudyDish.id)){controls.select.value=namedStudyDish.id;controls.jump.disabled=false;setProfilePairingNavActive(controls,namedStudyDish.id);}}
  const pairingTarget=studyInspection&&['pairing','table-pairing'].includes(studyRound.mode)?namedStudyPairingTarget||elements.profilePanel.querySelector('#profilePairings'):null;
  const productNoteTarget=!fromHistory&&productNoteJump?[...elements.profilePanel.querySelectorAll('[data-product-note]')].find(node=>node.dataset.productNote===productNoteJump):null;
  const studyIngredientTermTarget=!fromHistory&&studyIngredientSource?.type==='ingredient'?[...elements.profilePanel.querySelectorAll('[data-ingredient-term]')].find(node=>node.dataset.ingredientTerm===studyIngredientSource.noteId):null;
  const ingredientNotesSection=!fromHistory&&studyIngredientSource?elements.profilePanel.querySelector('#profileIngredientNotes'):null;
  const noteTarget=productNoteTarget||studyIngredientTermTarget||ingredientNotesSection;
  if(noteTarget)noteTarget.closest('#profileIngredientNotes').open=true;
  if (trainingTarget) trainingTarget.open = true;
  // A named paired wording answer with one source can explicitly open that
  // separate original. Restore markers only within the original comparison
  // or its exact nested profile, never a forged/unrelated public profile.
  const pairedQuestion=exactNamedDrinkComparison(state.query),singleGap=pairedQuestion?.unit==='component-compare'?exactBuildGap([pairedQuestion.entry,pairedQuestion.second],true):null;
  if(singleGap?.available.length===1&&singleGap.available[0].id===id){
    const training=elements.profilePanel.querySelector('#profileTraining');
    const explicit=drinkQuestion==='training'&&drinkQuestionUnit==='component-compare';
    const resumed=position?.selectedId===id&&position.trainingOpen&&returnOrigin?.kind==='drink-question'&&returnOrigin.mode==='compare'&&returnId===pairedQuestion.entry.id&&returnOrigin.second===pairedQuestion.second.id&&
      (id===pairedQuestion.entry.id&&position.compareId===pairedQuestion.second.id||id===pairedQuestion.second.id&&snapshot?.parentProfileId===pairedQuestion.entry.id);
    const savedSource=position?.trainingOpen&&position?.selectedId===id&&position.singleComponentToken;
    const inPlaceToken=componentInspectionToken(entry,pairedQuestion,true,snapshot);
    const nestedToken=componentInspectionToken(entry,pairedQuestion,false,snapshot);
    const exactInPlace=Boolean(savedSource&&inPlaceToken&&savedSource===inPlaceToken&&position.compareOpen&&exactComparisonPairMatches(pairedQuestion,id,position.compareId));
    const exactNested=Boolean(savedSource&&nestedToken&&savedSource===nestedToken&&snapshot?.parentProfileId&&snapshot.depth>0);
    if(explicit||resumed||exactInPlace||exactNested)markSingleComponentTraining(entry,pairedQuestion,training,exactInPlace||id===pairedQuestion.entry.id&&position?.compareId===pairedQuestion.second.id);
  }
  syncTrainingBuildJump();
  syncServiceEvidenceJump();
  const targetField=drinkQuestion==='training'?(originalCompareField(drinkQuestionUnit)||'ingredients'):reverseTraining?'ingredients':(studyTrainingSource?.field||(studyInspection&&studyRound.mode==='build-field'?selectedBuildStudyField():state.trainingField));
  const fieldTarget=targetField&&[...(trainingTarget?.querySelectorAll('section[data-training-field]')||[])].find(node=>node.dataset.trainingField===targetField);
  const exactTrainingLines=studyTrainingSource&&fieldTarget?[...fieldTarget.querySelectorAll('li[data-training-technique-line]')].filter(node=>node.textContent===studyTrainingSource.line):[];
  const exactReverseLines=reverseTraining&&fieldTarget?[...fieldTarget.querySelectorAll('button[data-reference-source="training"]')].filter(node=>node.dataset.drinkId===reverseTraining.productId&&node.textContent===reverseTraining.line):[];
  const markedTrainingField=componentSources&&componentMode==='training'&&!componentSources.recordedMatches.length?elements.profilePanel.querySelector('#training-field-ingredients'):null;
  const componentTrainingLines=markedTrainingField?[...markedTrainingField.querySelectorAll('li')].filter(node=>componentSources.trainingMatches.includes(node.textContent)):[];
  for(const line of componentTrainingLines)line.dataset.componentSourceHit='true';
  // The reciprocal source control used to sit several screens above a
  // unique exact landing at enlarged mobile text. Move the existing
  // control next to that line without putting action text inside a source
  // list item, duplicating controls, or changing any original line order.
  if(componentTrainingLines.length===1&&componentSources.trainingMatches.length===1){
    const line=componentTrainingLines[0],list=line.parentElement,switchBack=markedTrainingField.querySelector('[data-ingredient-source-switch="recorded"]');
    if(switchBack&&list?.tagName==='UL'&&list.parentElement===markedTrainingField){
      const tail=list.cloneNode(false);
      while(line.nextElementSibling)tail.append(line.nextElementSibling);
      list.after(switchBack);switchBack.classList.add('component-source-return');
      if(tail.childElementCount){tail.setAttribute('aria-label','Remaining original ingredient lines');switchBack.after(tail);}
    }
  }
  const componentTrainingTarget=explicitComponentMode==='training'&&componentTrainingLines.length===1&&componentSources.trainingMatches.length===1?componentTrainingLines[0]:null;
  if(componentTrainingTarget){componentTrainingTarget.tabIndex=-1;componentTrainingTarget.setAttribute('aria-describedby','trainingFieldScope');}
  const exactTrainingTarget=exactTrainingLines.length===1?exactTrainingLines[0]:exactReverseLines.length===1?exactReverseLines[0]:componentTrainingTarget;
  // The separate-original control is an explicit navigation action.
  // Checkpoint its opened field now, not only after deferred focus. A fast
  // reload can otherwise retain the nested profile but lose the exact source
  // scope. The existing deferred focus guard still respects newer actions.
  if(!fromHistory&&drinkQuestion==='training'&&drinkQuestionUnit==='component-compare'&&
     singleGap?.available.length===1&&singleGap.available[0].id===id&&fieldTarget){
    focusProfileReadingTarget(fieldTarget);
    rememberProfilePosition(fieldTarget);
    flushProfilePosition();
  }
  requestAnimationFrame(() => {
    // The close/back action takes priority even before browser traversal
    // updates selectedId. Do not focus a source in a departing dialog.
    if (state.selectedId !== id || closingProfile || profileBackPending || !elements.profileLayer.classList.contains('is-open')) return;
    // A native review scope or note can be focused before the initial
    // animation frame. Never replace an explicit focus in this new panel
    // with an older default landing target, including during food recovery.
    if(elements.profilePanel.contains(document.activeElement)&&document.activeElement.closest?.('#profileAdditionalExplore'))return;
    // A fast explicit comparison action can happen before the first
    // animation frame. Never let the older landing target steal its focus
    // (or silently replace its freshly checkpointed reading position).
    const latest=currentProfilePosition();
    if(position?.profileKey&&latest?.profileKey===position.profileKey&&
       (latest.compareId!==position.compareId||latest.compareFocus!==position.compareFocus)&&
       latest.compareFocus&&comparisonFocusToken(document.activeElement,elements.profilePanel.querySelector('#profileCompare'))===latest.compareFocus)return;
    // The same deferred landing guard applies to a deliberate pairing jump
    // or return while optional food is still being fetched.
    if(position?.profileKey&&latest?.profileKey===position.profileKey&&
       (latest.pairingNavFocus!==position.pairingNavFocus||latest.pairingNavActive!==position.pairingNavActive||latest.pairingNavChoice!==position.pairingNavChoice)&&
       latest.pairingNavFocus&&profilePairingNavFocusToken(document.activeElement,profilePairingNavControls())===latest.pairingNavFocus)return;
    if(position?.profileKey&&latest?.profileKey===position.profileKey&&latest.trainingFocus!==position.trainingFocus&&latest.trainingFocus&&trainingFocusToken(document.activeElement)===latest.trainingFocus)return;
    if(position?.profileKey&&latest?.profileKey===position.profileKey&&latest.namedBrunchFocus!==position.namedBrunchFocus&&latest.namedBrunchFocus&&namedBrunchFocusToken(document.activeElement)===latest.namedBrunchFocus)return;

    if(strengthCompareTarget?.isConnected||priceCompareTarget?.isConnected||tastingCompareTarget?.isConnected||buildCompareTarget?.isConnected||ingredientCompareTarget?.isConnected||pairingCompareTarget?.isConnected||independentCompareTarget?.isConnected){
      focusProfileSource(strengthCompareTarget||priceCompareTarget||tastingCompareTarget||buildCompareTarget||ingredientCompareTarget||pairingCompareTarget||independentCompareTarget,id,true);
      checkpointComparisonPosition();
    } else if(sharedComparisonHeading){
      const heading=elements.profilePanel.querySelector('#compareHeading');
      if(heading)focusProfileSource(heading,id,true);
    } else if(checkedPairTarget?.isConnected){
      focusProfileSource(checkedPairTarget,id,true);
    } else if(priceQuestionTarget?.isConnected||namedPriceStudyTarget?.isConnected){
      focusProfileSource(priceQuestionTarget||namedPriceStudyTarget,id,true);
    } else if(strengthQuestionTarget?.isConnected||namedStrengthStudyTarget?.isConnected){
      focusProfileSource(strengthQuestionTarget||namedStrengthStudyTarget,id,true);
    } else if(factQuestionTarget?.isConnected){
      focusProfileSource(factQuestionTarget,id,true);
    } else if(noteTarget?.isConnected){
      focusProfileSource(noteTarget,id,true);
    } else if(pairingTarget?.isConnected){
      focusProfileReadingTarget(pairingTarget);
    } else if (ingredientTarget?.isConnected){
      focusProfileSource(ingredientTarget,id,Boolean(reverseCatalog||drinkQuestion));
    } else if(tastingTarget?.isConnected){
      focusProfileReadingTarget(tastingTarget);
    } else if (trainingTarget?.isConnected) {
      const destination = exactTrainingTarget || fieldTarget || trainingTarget;
      focusProfileSource(destination,id,Boolean(studyTrainingSource||reverseTraining||drinkQuestion));
      if(trainingFocusToken(destination)&&document.activeElement===destination){rememberProfilePosition(destination);flushProfilePosition();}
    } else {
      const restored=position?.selectedId===id&&position.compareOpen?restoreComparisonFocusTarget(position):null;
      const referenceTrigger=position?.selectedId===id&&position.referenceFocus
        ? [...elements.profilePanel.querySelectorAll('.ingredient-reference-link')].find(button=>button.dataset.referenceSource+'|'+button.dataset.drinkId===position.referenceFocus):null;
      const relatedTrigger = position?.selectedId===id && position.relatedFocus
        ? [...elements.profilePanel.querySelectorAll('.related-card,.ingredient-reference-link')].find(button=>button.dataset.drinkId===position.relatedFocus) : null;
      const pairingTrigger=position?.selectedId===id && position.pairingFocus
        ? [...elements.profilePanel.querySelectorAll('.pairing-explore:not(:disabled)')].find(button=>button.dataset.dish===position.pairingFocus) : null;
      const labelQueueTrigger=position?.selectedId===id&&position.labelQueueFocus?elements.profilePanel.querySelector('[data-action="browse-label-checks"]:not([hidden])')||elements.profilePanel.querySelector('[data-action="label-check-queue"]'):null;
      const programTrigger=position?.selectedId===id&&position.programFocus
        ? [...elements.profilePanel.querySelectorAll('[data-action="browse-beverage-program"]')].find(button=>button.dataset.programQuery===position.programFocus):null;
      const sectionTrigger=position?.selectedId===id&&position.sectionFocus
        ? [...elements.profilePanel.querySelectorAll('[data-action="browse-menu-section"]')].find(button=>button.dataset.section===position.sectionFocus):null;
      const palateTrigger=position?.selectedId===id&&position.palateFocus
        ? [...elements.profilePanel.querySelectorAll('[data-action="browse-palate-note"]')].find(button=>button.dataset.note===position.palateFocus&&(button.dataset.palateDish||'')===(position.palateDishFocus||'')):null;
      const explore=elements.profilePanel.querySelector('#profileAdditionalExplore');
      const exactExplore=position?.selectedId===id&&explore?.open&&explore.dataset.referenceKey===position.referenceExploreKey&&explore.dataset.referenceDish===(position.referenceExploreDish||'');
      const exploreTrigger=exactExplore&&position.referenceExploreNote
        ? [...explore.querySelectorAll('[data-action="browse-reference-note"]')].find(button=>button.dataset.note===position.referenceExploreNote&&button.dataset.stage===position.referenceExploreStage&&(button.dataset.referenceDish||'')===explore.dataset.referenceDish):null;
      const exploreScope=exactExplore&&position.referenceExploreScopeFocus?explore.querySelector('#referenceExploreScope'):null;
      const trainingRestored=position?.selectedId===id?restoreTrainingFocusTarget(position):null;
      const availabilityRestored=position?.selectedId===id?restoreMenuAvailabilityFocus(position):null;
      const namedBrunchRestored=position?.selectedId===id?restoreNamedBrunchFocus(position):null;
      const destination=restored || trainingRestored || availabilityRestored || namedBrunchRestored || pairingNavTarget || referenceTrigger || relatedTrigger || pairingTrigger || sectionTrigger || programTrigger || labelQueueTrigger || palateTrigger || exploreTrigger || exploreScope || elements.profilePanel.querySelector('.profile-back');
      destination?.focus({preventScroll:true});
      if((destination===exploreTrigger||destination===availabilityRestored||destination===namedBrunchRestored)&&document.activeElement===destination){rememberProfilePosition(destination);flushProfilePosition();}
    }
  });
  updateFavoriteUI();
}

function previousProfile() {
  const snapshot=history.state?.voodoo;
  if (closingProfile || profileBackPending || !state.selectedId || snapshot?.selectedId!==state.selectedId ||
      !snapshot.depth || !snapshot.parentProfileId) return;
  profileBackPending=true;
  rememberProfilePosition();
  flushProfilePosition();
  history.back();
}

function closeProfile() {
  if (!state.selectedId || closingProfile || profileBackPending) return;
  const depth = history.state?.voodoo?.depth || 0;
  if (depth > 0) {
    rememberProfilePosition();
    flushProfilePosition();
    closingProfile = true;
    history.go(-depth);
    return;
  }
  // A directly opened link has no in-app collection entry to go back to.
  state.selectedId = null;
  syncUrl();
  renderLibrary();
  hideProfile();
}

// Re-resolve from the particular collection history entry, never from a
// global connected DOM node left by the most recently viewed other drink.
function collectionReturnTarget(origin,id) {
  const usable=node=>node?.isConnected && !node.disabled && !node.closest('[hidden],[inert],details:not([open])');
  const byId=(region,selector)=>[...region.querySelectorAll(selector)].find(node=>node.dataset.drinkId===id);
  if(origin?.kind==='drink-question'){
    const target=drinkQuestionProspect(),button=document.querySelector('#drinkQuestionJump');
    return target?.entry.id===id&&target.mode===origin.mode&&(target.mode!=='compare'||target.second?.id===origin.second)&&(target.mode!=='pairing-check'||target.dish?.id===origin.dish)&&usable(button)?button:elements.resultCount;
  }
  if(origin?.kind==='supplemental'){
    const panel=elements.supplementalProductResults;
    const target=[...panel.querySelectorAll('.supplemental-result-link')].find(node=>node.dataset.drinkId===id&&node.dataset.ingredientNoteJump===origin.product);
    if(target&&!panel.hidden){target.closest('details').open=true;if(usable(target))return target;}
    return elements.resultCount;
  }
  if(origin?.kind==='table-separate'){
    const detail=document.querySelector('#tablePairingSeparateNonalcoholic');
    if(validatedSeparateOriginChoice(origin,id)&&!detail.hidden){
      const exact=[...detail.querySelectorAll('.table-separate-open')].find(node=>node.dataset.drinkId===id&&node.dataset.separateDish===origin.choice);
      if(exact){detail.open=true;if(usable(exact))return exact;}
    }
    const table=document.querySelector('#tablePairing');const select=table?.querySelector('#tablePairingSelect');
    return usable(select)?select:elements.resultCount;
  }
  if(origin?.kind==='table-pairing'){
    const details=document.querySelector('#tablePairing');
    if(origin.dish===state.dish&&origin.second===tablePairing?.second&&!details.hidden){
      if(origin.picker===true){
        const field=document.querySelector('#tableDrinkSelect'),button=document.querySelector('#tableDrinkOpen');
        if(usable(button)&&field.value===id&&tablePairing.drink===id&&validTableDrinkPicker(field,id))return button;
        return usable(field)?field:usable(details.querySelector('#tablePairingSelect'))?details.querySelector('#tablePairingSelect'):elements.resultCount;
      }
      const exact=byId(details,'.table-pairing-open');
      if(exact){details.open=true;tablePairing.open=true;if(usable(exact))return exact;}
      return details.querySelector('#tablePairingSelect');
    }
    return elements.resultCount;
  }
  if(origin?.kind==='example' && origin.dish===state.dish) {
    const details=document.querySelector('#dishExamples');
    const example=byId(details,'.dish-example-open');
    if(example && !details.hidden) {
      details.open=true;
      if(usable(example))return example;
    }
  }
  if(origin?.kind==='study-ingredient-note'){
    if(studyRound?.revealed&&studyRound.cards[studyRound.index]?.id===origin.cardId){
      const source=[...document.querySelectorAll('#studyAnswer [data-action="study-open-ingredient-note"]')].find(node=>
        node.dataset.recipeId===id&&node.dataset.studyNoteType===origin.type&&node.dataset.studyNoteId===origin.noteId);
      if(usable(source))return source;
    }
    return elements.resultCount;
  }
  if(origin?.kind==='study-training-line'){
    if(studyRound?.mode==='terms'&&studyRound.revealed&&studyRound.cards[studyRound.index]?.id===origin.cardId){
      const source=[...document.querySelectorAll('#studyAnswer [data-action="study-open-training-line"]')].find(node=>
        node.dataset.recipeId===id&&node.dataset.studyTrainingField===origin.field&&node.dataset.studyTrainingLine===origin.line);
      if(usable(source))return source;
    }
    return elements.resultCount;
  }
  if(origin?.kind==='study' && studyRound?.revealed && studyRound.cards[studyRound.index]?.id===id) {
    const button=document.querySelector('[data-action="study-open-profile"]');
    if(usable(button))return button;
  }
  if(origin?.kind==='masthead-random'||origin?.kind==='stage-random') {
    const button=document.querySelector(origin.kind==='masthead-random'?'.masthead [data-action="random"]':'.stage-header [data-action="random"]');
    if(usable(button))return button;
  }
  const card=byId(elements.catalogDeck,'.card-open');
  return usable(card)?card:origin?.kind==='study'?elements.resultCount:elements.searchInput;
}

// The deferred return is useful only while it is still the latest
// interaction. A newly focused search or other control must retain focus;
// pending text has not yet updated the URL, so a route check alone is
// insufficient. Normal Back still restores its precise original target.
function scheduleCollectionReturnFocus(route,restore){
  const initialFocus=document.activeElement,interaction=collectionInteractionEpoch;
  requestAnimationFrame(()=>{
    const currentFocus=document.activeElement;
    if(interaction!==collectionInteractionEpoch||state.selectedId||searchTimer||searchComposing||route!==location.pathname+location.search||
       currentFocus===elements.searchInput||(currentFocus!==initialFocus&&currentFocus!==document.body))return;
    restore();
  });
}
function hideProfile({ restoreScroll = true } = {}) {
  elements.profileLayer?.classList.remove('is-open');
  elements.profileLayer?.setAttribute('aria-hidden', 'true');
  if (elements.profileLayer) { elements.profileLayer.inert = true; elements.profileLayer.setAttribute('inert', ''); }
  document.querySelector('.workspace').inert = false;
  document.querySelector('.masthead').inert = false;
  document.querySelector('.skip-link').inert = false;
  if (elements.toast.parentElement !== app) app.append(elements.toast);
  document.body.classList.remove('profile-open');
  document.title = 'Voodoo · Drink Library II';
  document.body.dataset.family = state.family;
  if (restoreScroll) scheduleCollectionReturnFocus(location.pathname+location.search,() => {
    const target=collectionReturnTarget(returnOrigin,returnId);
    window.scrollTo({ top: state.scrollY, behavior: 'auto' });
    target?.focus({ preventScroll: true });
  });
}

function spinRolodex(step) {
  const deck = document.querySelector('.rolodex');
  deck.classList.add('has-turned');
  deck.style.setProperty('--turn-from', step < 0 ? '-48deg' : '48deg');
  const active = document.activeElement;
  if (active?.closest('.rolodex-card')) document.querySelector('.rolodex__viewport').focus({ preventScroll: true });
  rolodexIndex = (rolodexIndex + step + ROLODEX.length) % ROLODEX.length;
  renderRolodex();
}

function renderRolodex() {
  document.querySelectorAll('.rolodex-card').forEach((card, index) => {
    let offset = (index - rolodexIndex + ROLODEX.length) % ROLODEX.length;
    if (offset > ROLODEX.length / 2) offset -= ROLODEX.length;
    card.dataset.offset = String(offset);
    card.inert = offset !== 0;
    card.setAttribute('aria-hidden', String(offset !== 0));
    card.querySelector('a').tabIndex = offset === 0 ? 0 : -1;
  });
  document.querySelector('#rolodexStatus').textContent = `${String(rolodexIndex + 1).padStart(2, '0')} / ${String(ROLODEX.length).padStart(2, '0')} · ${ROLODEX[rolodexIndex].label}`;
}

let renderedLibraryBreadcrumbMarkup=null;
function breadcrumbMarkup(entry) {
  const family = entry?.family || state.family;
  const category = entry?.category || state.category;
  const label = (name) => name === 'Spirit' ? 'Spirits' : name === 'Cocktail' ? 'Cocktails' : name;
  const crumbs = [{ label: 'Library', family: 'All', category: 'All' }];
  if (family !== 'All') crumbs.push({ label: label(family), family, category: 'All' });
  if (category !== 'All') crumbs.push({ label: category, family, category });
  if (entry) crumbs.push({ label: entry.name });
  return '<ol>' + crumbs.map((crumb, index) => {
    if (index === crumbs.length - 1) return `<li><span aria-current="page">${escapeHtml(crumb.label)}</span></li>`;
    const url = routeUrl(window.location.pathname, { ...FILTER_DEFAULTS, family: crumb.family, category: crumb.category, scope: 'all' });
    return `<li><a href="${escapeAttribute(url)}" data-breadcrumb-family="${escapeAttribute(crumb.family)}" data-breadcrumb-category="${escapeAttribute(crumb.category)}">${escapeHtml(crumb.label)}</a></li>`;
  }).join('') + '</ol>';
}

function setFamily(family) {
  settlePendingSearch();
  state.family = FAMILY_ORDER.includes(family) ? family : 'All';
  state.category = 'All';
  state.visible = PAGE_STEP;
  syncUrl({ push: true, depth: 0 });
  renderLibrary();
}

function setScope(scope) {
  if (scope !== state.scope) state.savedGroup = '';
  state.scope = ['all', 'favorites', 'recent'].includes(scope) ? scope : 'all';
  state.visible = PAGE_STEP;
  syncUrl();
  renderLibrary();
}

function clearFilters() {
  cancelSearch();
  Object.assign(state, FILTER_DEFAULTS, { visible: PAGE_STEP, pendingDish: '', savedGroup: '' });
  syncUrl({clearLabelCandidateReturn:true});
  renderAll();
}

function resetState() {
  cancelSearch();selectedDishPriceContext=null;selectedGenericDayFoodContext=null;
  Object.assign(state, {
    query: '', family: 'All', category: 'All', confidence: 'All',
    pairingsOnly: false, caveatsOnly: false, scope: 'all', visible: PAGE_STEP, selectedId: null,
    dish: '', dishLegacy: '', flavor: '', menu: '', menuSection: '', strengthScope: '', trainingOnly: false, trainingField:'', ingredientsOnly:false, tastingOnly:false, tastingStage:'', pendingDish: '', savedGroup: '',
  });
  syncUrl();
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Keep the user's explicit add/remove intent, rather than a stale whole
// collection. Failed edits are replayed over the newest readable snapshot.
function refreshFavoritesFromStorage() {
  const raw = readFavoriteSnapshot();
  favoriteStorageUnreadable = raw === null;
  const merged=new Set(raw!==null?canonicalIds(raw,state.entries,{keepUnknown:true}):favoriteRaw);
  for (const [id,saved] of pendingFavoriteEdits) {
    if (saved) merged.add(id);
    else merged.delete(id);
  }
  favoriteRaw=[...merged];
  state.favorites=new Set(canonicalIds(favoriteRaw,state.entries));
  return raw;
}

function persistFavoriteEdits(edits = []) {
  for (const [id,saved] of edits) pendingFavoriteEdits.set(id,saved);
  const raw = refreshFavoritesFromStorage();
  if (raw === null) return false;
  if (!pendingFavoriteEdits.size) return true;
  // Keep IDs from a newer or different catalog even where this release
  // cannot render them; normalize only known legacy aliases.
  const persisted = saveFavorites(new Set(favoriteRaw));
  if (persisted) pendingFavoriteEdits.clear();
  return persisted;
}

function toggleFavorite(id) {
  const entry = state.entries.find(item=>item.id===id);
  if (!entry) return;
  const saved = !state.favorites.has(id);
  const persisted = persistFavoriteEdits([[id,saved]]);
  const undo = !saved ? () => {
    const ok = persistFavoriteEdits([[id,true]]);
    renderLibrary(); updateStorageStatus();
    return {focusId:id,message:ok ? 'Restored' : 'Restored for this session. Device storage is unavailable.'};
  } : null;
  showToast(persisted ? (saved ? 'Saved to your library' : 'Removed from saved · ' + entry.name)
    : (saved ? 'Saved for this session. Device storage is unavailable.' : 'Removed for this session · ' + entry.name + '. Device storage is unavailable.'),undo);
  updateStorageStatus();
  // The full library render already refreshes bookmark and group controls;
  // other scopes update only those controls, preserving the open reader.
  if (state.scope === 'favorites') renderLibrary();
  else updateFavoriteUI();
}

function updateFavoriteUI() {
  if (!elements.favoriteCount) return;
  const count=String(state.favorites.size);
  if(elements.favoriteCount.textContent!==count)elements.favoriteCount.textContent=count;
  if(elements.savedChipCount.textContent!==count)elements.savedChipCount.textContent=count;
  document.querySelectorAll('[data-favorite-id]').forEach((button) => {
    const saved=state.favorites.has(button.dataset.favoriteId),pressed=String(saved),title=saved?'Remove from saved':'Save profile';
    button.classList.toggle('is-saved',saved);
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
    if(button.title!==title)button.title=title;
  });
  renderProfileGroups();
}

function openRandomProfile() {
  const pending = Boolean(searchTimer);
  const pool = pending ? renderLibrary() : getFiltered();
  const entry = pool[Math.floor(Math.random() * pool.length)];
  if (entry) openProfile(entry.id,document.activeElement,{selectionJump:true});
  else if (pending) focusSearchResults();
}

function activeSavedGroup() {
  const group=state.groups.find(group=>groupKey(group.name)===state.savedGroup);
  if(group)return group;
  // Only the intentional private, exact label-candidate detour may retain a
  // virtual empty group. It is never added to state.groups or storage.
  if(labelQueueReviewAllowed()){
    return {name:LABEL_CHECK_GROUP,ids:[],virtual:true};
  }
  return undefined;
}
function getFiltered(navigationCounts = null) {
  const group = state.scope === 'favorites' ? activeSavedGroup() : null;
  const members = group ? new Set(group.ids) : null;
  if(navigationCounts)navigationCounts.supplementalCandidates=(!state.tastingOnly&&!state.pendingDish&&!activeExactStrengthQuery()&&!activeRegularDrinkPriceQuery()&&!activeMenuAvailabilityQuery()&&!((state.ingredientsOnly||state.trainingOnly&&state.trainingField==='ingredients')&&isQuotedWordQuery(state.query)))?findSupplementalProductMatches(supplementalRecipeReferences,state.query,{trainingOnly:state.trainingOnly,trainingField:state.trainingField}):new Map();
  const filtered = filterCatalog(state.entries, state, {navigationCounts,members});
  if (state.scope === 'recent') {
    const order = new Map(state.recent.map((id, index) => [id, index]));
    return filtered.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
  }
  return sortCatalog(filtered, state.sort, activeRegularDrinkPriceQuery()||activeMenuAvailabilityQuery()?'':state.query, {trainingOnly:state.trainingOnly,tastingOnly:state.tastingOnly,tastingStage:state.tastingStage});
}

// Save only at meaningful checkpoints, not on every scroll event. The
// entry must still describe the visible collection, never a pending query,
// active practice, or fixed-body profile. No new storage key is needed.
function checkpointCollectionPosition() {
  const snapshot=history.state?.voodoo;
  if(!snapshot || state.selectedId || snapshot.selectedId || searchTimer || state.pendingDish ||
      routeUrl(location.pathname,{...state,dish:state.pendingDish||state.dish})!==location.pathname+location.search) return;
  if(studyRound){
    // An equivalent dish search can change its local text without changing
    // the active question roster. Retain only the lookup context, never the
    // practice scroll position or new shareable history state.
    if(localDishStudyMode(studyRound.mode)&&snapshot.collectionCheckpoint===true){
      const lookup=dishLookupCheckpoint();
      if(lookup&&JSON.stringify(snapshot.dishLookup||null)!==JSON.stringify(lookup)){
        try{history.replaceState({...history.state,voodoo:{...snapshot,dishLookup:lookup}},'');}catch{}
      }
    }
    return;
  }
  const scrollY=Math.round(window.scrollY);
  if(!Number.isFinite(scrollY)||scrollY<0||scrollY>10000000)return;
  const visible=Math.max(PAGE_STEP,Math.min(state.entries.length,state.visible));
  state.scrollY=scrollY;
  const dishLookup=dishLookupCheckpoint();
  // Preserve an existing open lookup if the optional menu is temporarily
  // unavailable. Its rows cannot be checkpointed until the menu resolves.
  const retainedLookup=state.foodUnavailable&&snapshot.dishLookup?snapshot.dishLookup:dishLookup;
  if(snapshot.collectionCheckpoint===true&&snapshot.scrollY===scrollY&&snapshot.visible===visible&&
     JSON.stringify(snapshot.dishLookup||null)===JSON.stringify(retainedLookup))return;
  try{history.replaceState({...history.state,voodoo:{...snapshot,visible,scrollY,collectionCheckpoint:true,dishLookup:retainedLookup}},'');}catch{}
}

function currentProfilePosition() {
  const snapshot=history.state?.voodoo;
  const position=snapshot?.profileKey && profilePositions.get(snapshot.profileKey);
  return position ? {...snapshot,...position} : snapshot;
}
function cancelProfilePositionTimer(){
  if(profilePositionTimer!==null)window.clearTimeout(profilePositionTimer);
  profilePositionTimer=null;
}
function flushProfilePosition() {
  cancelProfilePositionTimer();
  const snapshot=history.state?.voodoo;
  const position=snapshot?.profileKey&&profilePositions.get(snapshot.profileKey);
  if(!position || Object.entries(position).every(([key,value])=>snapshot[key]===value))return;
  // A browser may reject or throttle an optional checkpoint. The current
  // session's bounded in-memory snapshot remains available on Back/Forward.
  try {history.replaceState({voodoo:{...snapshot,...position}},'');}catch{}
}
// Compare focus is a bounded semantic token, never a saved DOM selector,
// arbitrary text or a reference to an earlier rendered node.
const COMPARISON_FOCUS_TARGETS=Object.freeze({
  open:'[data-action="compare-open-profile"]',
  'overview-heading':'#compareHeading',
  'study-prepare':'[data-action="compare-study-prepare"]',
  'strength-heading':'#compareStrengthHeading',
  'primary-tasting-heading':'#compareTastingStart',
  'strength-jump':'[data-action="compare-jump-strength"]',
  'strength-return':'[data-action="compare-return-strength"]',
  search:'#compareSearch',
  'source-scope':'[data-action="compare-source-scope"]',
  status:'#compareStatus',
  'dish-select':'#compareDishSelect',
  'recipe-training':'#compareTraining > summary',
  'recipe-field-scope':'#compareBuildFieldScope',
  'recipe-gap-heading':'#compareBuildGapTitle',
  'recipe-gap-open':'#compareBuildGap [data-action="compare-open-single-build"]',
  'component-single-original':'#compareComponentReference [data-action="compare-open-single-build"]',
  'confirmation-summary':'#compareConfirmation > summary',
  'recipe-recorded':'#compareIngredientRow h4',
  'component-compare-heading':'#compareComponentHeading',
  'component-original-jump':'#compareComponentReference [data-action="compare-jump-build"]',
  'component-original-return':'#compareTraining [data-action="compare-component-return"]',
  'recipe-jump':'[data-action="compare-jump-recipe"]',
  ...Object.fromEntries(['ingredients','build','ice','presentation'].flatMap(field=>[
    ['recipe-field-jump-'+field,'#compare-build-jump-'+field],
    ['recipe-field-heading-'+field,'#compare-build-heading-'+field],
    ['recipe-field-return-'+field,'#compareTraining [data-build-field="'+field+'"] [data-action="compare-build-field-return"]']
  ])),
  'pairing-heading':'#comparePairingRow h4',
  'pairing-return':'#comparePairingRow [data-action="compare-return-overview"]',
  'pair-list-left':'#comparePairingRow [data-compare-pair-list="left"] > summary',
  'pair-list-right':'#comparePairingRow [data-compare-pair-list="right"] > summary',
  'pairing-jump':'[data-action="compare-jump-pairings"]',
  'price-source':'#comparePriceSource',
  'availability-source':'#compareAvailabilitySource',
  'price-heading':'#compareMenuPriceHeading',
  'price-jump':'[data-action="compare-jump-price"]',
  'price-return':'[data-action="compare-return-price"]',
  'tasting-heading':'#compareIndependentTastingTitle',
  'tasting-jump':'[data-action="compare-jump-tasting"]',
  'scope-dish':'[data-action="compare-dish-scope"]',
  'scope-library':'[data-action="compare-library-scope"]',
  'scope-reference':'[data-action="compare-reference-scope"]',
});
function usableComparisonFocus(node,compare){
  if(!compare?.open||!node?.isConnected||!compare.contains(node)||node.closest('[hidden],[inert],[aria-hidden="true"],:disabled'))return false;
  for(let parent=node.parentElement;parent&&parent!==compare;parent=parent.parentElement){
    if(parent.matches('details:not([open])')&&!parent.querySelector(':scope > summary')?.contains(node))return false;
  }
  return true;
}
function comparisonFocusToken(active,compare){
  if(!usableComparisonFocus(active,compare))return '';
  return Object.entries(COMPARISON_FOCUS_TARGETS).find(([,selector])=>active.matches(selector))?.[0]||'';
}
function restoreComparisonFocusTarget(position){
  if(typeof position.compareFocus!=='string'||!Object.hasOwn(COMPARISON_FOCUS_TARGETS,position.compareFocus))return null;
  const compare=elements.profilePanel.querySelector('#profileCompare');
  if(!compare?.open)return null;
  const output=compare.querySelector('#compareOutput');
  const target=compare.querySelector(COMPARISON_FOCUS_TARGETS[position.compareFocus]);
  const matchesOutput=!output?.contains(target)||(!output.hidden&&output.dataset.compareId===position.compareId);
  if(matchesOutput&&usableComparisonFocus(target,compare))return target;
  const heading=compare.querySelector('#compareHeading');
  if(usableComparisonFocus(heading,compare)&&output.dataset.compareId===position.compareId)return heading;
  const search=compare.querySelector('#compareSearch');
  return usableComparisonFocus(search,compare)?search:null;
}
// Keep the exact individual original field reachable across a same-entry
// reload or nested Back. Only semantic, bounded field/control tokens are
// recorded. A saved token cannot reopen a source or target arbitrary DOM.
const TRAINING_FOCUS_TARGETS=Object.freeze({
  summary:'#profileTraining > summary',
  navigation:'#trainingFieldNavigation',
  'overview-jump':'[data-action="training-build-jump"]',
  'component-return':'#profileTraining [data-action="profile-component-return"]',
  ...Object.fromEntries(Object.keys(TRAINING_FIELDS).flatMap(field=>[
    ['field-'+field,'#training-field-'+field],
    ['jump-'+field,'#training-jump-'+field],
    ['return-'+field,'#training-field-'+field+' [data-action="training-field-return"]']
  ]))
});
function usableTrainingFocus(node){
  if(!node?.isConnected||!elements.profilePanel.contains(node)||node.closest('[hidden],[inert],[aria-hidden="true"],:disabled'))return false;
  for(let parent=node.parentElement;parent&&parent!==elements.profilePanel;parent=parent.parentElement){
    if(parent.matches('details:not([open])')&&!parent.querySelector(':scope > summary')?.contains(node))return false;
  }
  return true;
}
function trainingFocusToken(node){
  if(!usableTrainingFocus(node))return '';
  return Object.entries(TRAINING_FOCUS_TARGETS).find(([,selector])=>node.matches(selector))?.[0]||'';
}
function restoreTrainingFocusTarget(position){
  const token=position.trainingFocus;
  if(typeof token!=='string'||!Object.hasOwn(TRAINING_FOCUS_TARGETS,token))return null;
  const node=elements.profilePanel.querySelector(TRAINING_FOCUS_TARGETS[token]);
  return usableTrainingFocus(node)?node:null;
}
function checkpointComparisonPosition(){
  rememberProfilePosition();
  flushProfilePosition();
}
// Bounded same-entry focus for explicit exact named availability evidence.
function menuAvailabilityFocusToken(target){
  const snapshot=history.state?.voodoo,id=state.selectedId;
  if(!id||!snapshot?.profileKey||snapshot.selectedId!==id||snapshot.depth!==1||returnId!==id||
     returnOrigin?.kind!=='drink-question'||returnOrigin.mode!=='availability'||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||state.pendingDish)return '';
  const entry=resolveExactAvailabilityDrink(state.entries,namedAvailabilityQuestionSubject(state.query));
  if(entry?.id!==id||!filterCatalog([entry],{...state,query:''}).length)return '';
  const note=elements.profilePanel.querySelector('#profileMenuAvailability');
  if(!note)return '';
  return target===note?'note':target===note.querySelector('a[href]')?'source':'';
}
function restoreMenuAvailabilityFocus(position){
  if(!['note','source'].includes(position?.menuAvailabilityFocus))return null;
  const note=elements.profilePanel.querySelector('#profileMenuAvailability'),target=position.menuAvailabilityFocus==='note'?note:note?.querySelector('a[href]');
  return target&&menuAvailabilityFocusToken(target)===position.menuAvailabilityFocus?target:null;
}
// Bounded same-entry focus for the exact named regular/other-rate detour.
// No selector or user query is persisted; validate the current evidence.
const NAMED_BRUNCH_FOCUS_TARGETS=Object.freeze({regular:'#profilePriceLookup',other:'#namedBrunchOtherRate',daily:'#profileBrunchDailyRate',return:'#namedBrunchRegularReturn'});
function namedBrunchFocusToken(target){
  const snapshot=history.state?.voodoo,id=state.selectedId;
  if(!id||!snapshot?.profileKey||snapshot.selectedId!==id||snapshot.depth!==1||returnId!==id||
     returnOrigin?.kind!=='drink-question'||returnOrigin.mode!=='price'||state.pendingDish)return '';
  const entry=state.entries.find(item=>item.id===id);
  if(!entry||!namedBrunchOtherRateAvailable(entry)||!filterCatalog([entry],{...state,query:''}).length||
     !elements.profilePanel.querySelector('#namedBrunchOtherRate'))return '';
  return Object.entries(NAMED_BRUNCH_FOCUS_TARGETS).find(([,selector])=>target===elements.profilePanel.querySelector(selector))?.[0]||'';
}
function restoreNamedBrunchFocus(position){
  const token=position?.namedBrunchFocus;
  if(typeof token!=='string'||!Object.hasOwn(NAMED_BRUNCH_FOCUS_TARGETS,token))return null;
  const target=elements.profilePanel.querySelector(NAMED_BRUNCH_FOCUS_TARGETS[token]);
  return target&&namedBrunchFocusToken(target)===token?target:null;
}
function rememberProfilePosition(trigger) {
  const snapshot=history.state?.voodoo;
  if (!state.selectedId || snapshot?.selectedId !== state.selectedId || !snapshot.profileKey) return;
  const scroll = elements.profilePanel.querySelector('.profile-scroll');
  const research = elements.profilePanel.querySelector('.research-panel');
  if (!scroll || !research) return;
  const compare=elements.profilePanel.querySelector('#profileCompare');
  const output=elements.profilePanel.querySelector('#compareOutput');
  const choices=elements.profilePanel.querySelector('#compareResults');
  const active=trigger?.matches ? trigger : document.activeElement;
  const pairingNav=profilePairingNavControls();
  const position={profileScroll: scroll.scrollTop, researchOpen: research.open, strengthServiceReturn:Boolean(research.open&&research.dataset.strengthOrigin==='service'&&elements.profilePanel.querySelector('[data-action="service-strength-source-jump"]')), sourceHistoryOpen: Boolean(elements.profilePanel.querySelector('#sourceHistory')?.open), groupsOpen: Boolean(elements.profilePanel.querySelector('#profileGroups')?.open), trainingOpen: Boolean(elements.profilePanel.querySelector('#profileTraining')?.open),
    trainingFocus:trainingFocusToken(active),
    singleComponentToken:elements.profilePanel.querySelector('#profileTraining[open]')?.dataset.singleComponentToken||'',
    menuAvailabilityFocus:menuAvailabilityFocusToken(active),
    namedBrunchFocus:namedBrunchFocusToken(active),
    labelTermsOpen:Boolean(elements.profilePanel.querySelector('#profileLabelTerms')?.open),
    trainingTermsOpen:Boolean(elements.profilePanel.querySelector('#profileTrainingTerms')?.open),
    ingredientNotesOpen:Boolean(elements.profilePanel.querySelector('#profileIngredientNotes')?.open),
    compareOpen:Boolean(compare?.open), compareQuery:choices?.dataset.query?.slice(0,240) || '',
    compareVisible:Number(choices?.dataset.visible)||COMPARE_STEP,
    compareDishScope:choices?.dataset.dishScope||'',
    compareReferenceScope:choices?.dataset.referenceScope||'',
    compareLibraryScope:choices?.dataset.libraryScope||'',
    compareSourceScope:choices?.dataset.sourceScope||'',
    compareId:output && !output.hidden ? output.dataset.compareId || '' : '',
    compareDish:output && !output.hidden ? output.dataset.compareDish || 'library' : 'library',
    compareConfirmationOpen:Boolean(output&&!output.hidden&&output.querySelector('#compareConfirmation')?.open),
    compareTrainingOpen:Boolean(output && !output.hidden && output.querySelector('#compareTraining')?.open),
    comparePairingLeftOpen:Boolean(output&&!output.hidden&&output.querySelector('[data-compare-pair-list="left"]')?.open),
    comparePairingRightOpen:Boolean(output&&!output.hidden&&output.querySelector('[data-compare-pair-list="right"]')?.open),
    compareFocus:comparisonFocusToken(active,compare),
    relatedFocus:active?.matches?.('.related-card') ? active.dataset.drinkId : '',
    referenceFocus:active?.matches?.('.ingredient-reference-link') ? active.dataset.referenceSource+'|'+active.dataset.drinkId : '',
    pairingFocus:active?.dataset?.action==='pair-dish' ? active.dataset.dish : '',
    pairingNavChoice:pairingNav?.target(pairingNav.select.value)?.dataset.pairingDish||'',
    pairingNavActive:pairingNav?.target(pairingNav.nav.dataset.activeDish)?.dataset.pairingDish||'',
    pairingNavFocus:profilePairingNavFocusToken(active,pairingNav),
    sectionFocus:active?.dataset?.action==='browse-menu-section' ? active.dataset.section : '',
    programFocus:active?.dataset?.action==='browse-beverage-program'?active.dataset.programQuery:'',
    palateOpen:Boolean(elements.profilePanel.querySelector('#profilePalateSearch')?.open),
    palateFocus:active?.dataset?.action==='browse-palate-note'?active.dataset.note:'',
    palateDishFocus:active?.dataset?.action==='browse-palate-note'?active.dataset.palateDish||'':'',
    referenceExploreKey:elements.profilePanel.querySelector('#profileAdditionalExplore')?.dataset.referenceKey||'',
    referenceExploreDish:elements.profilePanel.querySelector('#profileAdditionalExplore')?.dataset.referencePendingDish||elements.profilePanel.querySelector('#profileAdditionalExplore')?.dataset.referenceDish||'',
    referenceExploreScopeFocus:active?.id==='referenceExploreScope',
    referenceExploreOpen:Boolean(elements.profilePanel.querySelector('#profileAdditionalExplore')?.open),
    referenceExploreNote:active?.dataset?.action==='browse-reference-note'?active.dataset.note:elements.profilePanel.querySelector('#profileAdditionalExplore')?.dataset.referencePendingNote||'',
    referenceExploreStage:active?.dataset?.action==='browse-reference-note'?active.dataset.stage:elements.profilePanel.querySelector('#profileAdditionalExplore')?.dataset.referencePendingStage||'',
    labelQueueFocus:active?.dataset?.action==='browse-label-checks',
  };
  const key=snapshot.profileKey;
  profilePositions.delete(key);
  profilePositions.set(key,position);
  if(profilePositions.size>128)profilePositions.delete(profilePositions.keys().next().value);
  cancelProfilePositionTimer();
  // Store immediately in memory, checkpoint once after the burst stops.
  // Capture the unique entry key to avoid updating another visited profile.
  profilePositionTimer=window.setTimeout(()=>{
    profilePositionTimer=null;
    if(history.state?.voodoo?.profileKey===key)flushProfilePosition();
  },400);
}

function hydrateFromUrl({ initial = false } = {}) {
  Object.assign(state, readRoute(location.search, state.entries, state.food, initial && !location.search ? preferences.sort : DEFAULT_SORT));
  state.pendingDish = state.foodUnavailable ? new URLSearchParams(location.search).get('dish') || '' : '';
  const snapshot = history.state?.voodoo;
  selectedDishPriceContext=restoredSelectedDishPriceContext(snapshot?.selectedDishPriceContext);
  selectedGenericDayFoodContext=restoredGenericDayFoodContext(snapshot?.selectedGenericDayFoodContext);
  state.savedGroup = state.scope === 'favorites' && state.groups.some(group=>groupKey(group.name)===snapshot?.savedGroup) ? snapshot.savedGroup : '';
  if(!state.savedGroup&&state.scope==='favorites'&&snapshot?.savedGroup===groupKey(LABEL_CHECK_GROUP)&&
    (snapshot.labelQueueReview===true||validLabelCandidateReturn(snapshot.labelCandidateReturn,location.pathname+location.search)||validProfileLabelQueueReview(snapshot.labelQueueReturn)))state.savedGroup=snapshot.savedGroup;
  state.visible = Math.max(PAGE_STEP, Math.min(state.entries.length, Number(snapshot?.visible) || PAGE_STEP));
  state.scrollY = Math.max(0, Number(snapshot?.scrollY) || 0);
  returnId = snapshot?.returnId || null;
  returnOrigin = snapshot?.returnOrigin || null;
  const table=snapshot?.tablePairing;
  tablePairing=table&&typeof table.primary==='string'&&typeof table.second==='string'&&table.primary===(state.dish||state.pendingDish)&&table.second!==table.primary?{primary:table.primary,second:table.second,open:table.open===true,visible:Math.min(360,Math.max(TABLE_PAIRING_STEP,Math.floor(Number(table.visible)||TABLE_PAIRING_STEP))),query:typeof table.query==='string'?table.query.slice(0,100):'',drink:typeof table.drink==='string'?table.drink.slice(0,200):'',...(table.second&&table.regularOptionsOpen===table.second?{regularOptionsOpen:table.second}:{}),...(table.second&&table.regularPricesOpen===table.second?{regularPricesOpen:table.second}:{}),...(table.second&&validSeparatePreviewCheckpoint(table.separatePreview)?{separatePreview:validSeparatePreviewCheckpoint(table.separatePreview)}:{}),...(table.second&&validSeparateNameSearchCheckpoint(table.separateSearch)?{separateSearch:validSeparateNameSearchCheckpoint(table.separateSearch)}:{}),...(table.second&&validSeparateReasonCheckpoint(table.separateReasons)?{separateReasons:validSeparateReasonCheckpoint(table.separateReasons)}:{})}:null;
}

function palateReturnMatches(origin) {
  return Boolean(origin?.id&&state.scope==='all'&&state.family===origin.family&&state.tastingOnly&&state.tastingStage==='Palate'&&state.query===origin.note&&(!origin.dish||state.dish===origin.dish));
}
function referenceExploreReturnMatches(origin,{allowPending=false}={}){
  const dish=origin?.dish||'',second=origin?.second||'';
  if(second&&(!dish||second===dish||tablePairing?.primary!==dish||tablePairing.second!==second||!tablePairing.open||
     !(allowPending&&state.foodUnavailable&&state.pendingDish===dish)&&
     (state.foodUnavailable||![dish,second].every(id=>state.food.some(item=>item.id===id&&item.status==='listed')))))return false;
  return Boolean(history.length>=2&&origin?.id&&origin.key&&!searchTimer&&!studyRound&&
    (!state.pendingDish||(allowPending&&state.pendingDish===dish))&&(state.dish||state.pendingDish||'')===dish&&state.scope==='all'&&
    state.query===origin.note&&state.family===origin.family&&state.tastingOnly&&
    REFERENCE_EXPLORE_STAGES.includes(origin.stage)&&state.tastingStage===origin.stage&&
    Object.entries(FILTER_DEFAULTS).every(([key,value])=>['query','family','tastingOnly','tastingStage','dish'].includes(key)||state[key]===value));
}
function syncUrl({ push = false, depth, parentProfileId, pairingReturn, sectionReturn, programReturn, labelQueueReturn, labelCandidateReturn, clearLabelCandidateReturn=false, palateReturn, referenceExploreReturn, nonalcoholicReturn, programSearchReturn, sectionQueryReturn, pairingQuestionReturn, ingredientQuestionReturn, tastingQuestionReturn, tablePriceRecoveryReturn, drinkMultiRecoveryReturn, comparisonStudyReturn, nameChoiceReturn } = {}) {
  const url = routeUrl(location.pathname, { ...state, dish: state.pendingDish || state.dish });
  if(push)flushProfilePosition();
  else cancelProfilePositionTimer();
  const previous = currentProfilePosition();
  const detour=nonalcoholicReturn||(!push&&previous?.nonalcoholicReturn)||null;
  // An incoming shared pair seeds a normal per-entry reading checkpoint.
  // The normal profile route remains canonical; later changes are private.
  const shared=state.selectedId&&state.sharedCompareId;
  const incomingComparison=Boolean(shared||state.missingCompare);
  if(incomingComparison&&previous?.profileKey)profilePositions.delete(previous.profileKey);
  state.sharedCompareId=null;
  const snapshot = {
    profileKey:state.selectedId ? (!push && previous?.selectedId===state.selectedId && previous.profileKey || profileSessionKey+'-'+(++profileSequence)) : '',
    depth: depth ?? (state.selectedId ? history.state?.voodoo?.depth || 0 : 0),
    visible: state.visible, scrollY: state.scrollY, returnId, returnOrigin, selectedId: state.selectedId,
    collectionCheckpoint:Boolean(!state.selectedId && !push && previous?.collectionCheckpoint===true && location.pathname+location.search===url),
    dishLookup:!state.selectedId&&!push&&previous?.dishLookup?.route===url?previous.dishLookup:null,
    selectedDishPriceContext:selectedDishPriceCheckpoint(),
    selectedGenericDayFoodContext:restoredGenericDayFoodContext(selectedGenericDayFoodContext),
    tablePairing:tablePairing?.primary===(state.dish||state.pendingDish)&&(tablePairing.open||tablePairing.second)?{...tablePairing}:null,
    savedGroup: state.scope === 'favorites' ? state.savedGroup : '',
    pairingReturn: !state.selectedId ? (pairingReturn || (!push && previous?.pairingReturn?.dish === (state.pendingDish || state.dish) ? previous.pairingReturn : null)) : null,
    nonalcoholicReturn: !state.selectedId&&validNonalcoholicReturn(detour,url)?detour:null,

    // Choice focus belongs to the exact original collection entry. Keep it
    // through a same-entry reload, never copy it onto a new or edited route.
    comparisonFirstNameFocus:!push?validChoiceFocusCheckpoint(previous?.comparisonFirstNameFocus,url,'first'):null,
    availabilityChoiceFocus:!push?validChoiceFocusCheckpoint(previous?.availabilityChoiceFocus,url,'catalog'):null,
    menuPriceChoiceFocus:!push?validChoiceFocusCheckpoint(previous?.menuPriceChoiceFocus,url,'menu'):null,
    nameChoiceReturn:validNameChoiceReturn(nameChoiceReturn||(!push&&previous?.nameChoiceReturn),url,{allowPending:true}),
    sectionQueryReturn:validSectionQueryReturn(sectionQueryReturn||(!push&&previous?.sectionQueryReturn),url),
    pairingQuestionReturn:validPairingQuestionReturn(pairingQuestionReturn||(!push&&previous?.pairingQuestionReturn),url),
    tablePriceRecoveryReturn:validTablePriceRecoveryReturn(tablePriceRecoveryReturn||(!push&&previous?.tablePriceRecoveryReturn),url),
    ingredientQuestionReturn:validIngredientQuestionReturn(ingredientQuestionReturn||(!push&&previous?.ingredientQuestionReturn),url),
    tastingQuestionReturn:validTastingQuestionReturn(tastingQuestionReturn||(!push&&previous?.tastingQuestionReturn),url),
    drinkMultiRecoveryReturn:validDrinkMultiRecoveryReturn(drinkMultiRecoveryReturn||(!push&&previous?.drinkMultiRecoveryReturn),url,{allowPending:true}),
    comparisonStudyReturn:comparisonStudyReturnMatches(comparisonStudyReturn||(!push&&previous?.comparisonStudyReturn),url,{allowPending:true}),
    programSearchReturn:validProgramSearchReturn(programSearchReturn||(!push&&previous?.programSearchReturn),url),
    programReturn:!state.selectedId&&programReturnMatches(programReturn||(!push&&previous?.programReturn))?(programReturn||previous.programReturn):null,
    sectionReturn:!state.selectedId?(sectionReturn||(!push&&previous?.sectionReturn?.section===state.menuSection?previous.sectionReturn:null)):null,
    palateReturn:!state.selectedId?(palateReturn||(!push&&palateReturnMatches(previous?.palateReturn)?previous.palateReturn:null)):null,
    referenceExploreReturn:!state.selectedId?(referenceExploreReturn||(!push&&referenceExploreReturnMatches(previous?.referenceExploreReturn,{allowPending:true})?previous.referenceExploreReturn:null)):null,
    labelCandidateReturn:clearLabelCandidateReturn?null:validLabelCandidateReturn(labelCandidateReturn||(!push&&previous?.labelCandidateReturn),url),
    labelQueueReview:Boolean(!state.selectedId&&state.scope==='favorites'&&state.savedGroup===groupKey(LABEL_CHECK_GROUP)&&!clearLabelCandidateReturn&&
      (labelCandidateReturn||validProfileLabelQueueReview(labelQueueReturn)||previous?.labelQueueReview===true||validProfileLabelQueueReview(previous?.labelQueueReturn)||previous?.savedGroup===state.savedGroup&&previous?.labelCandidateReturn?.group===state.savedGroup&&previous.labelCandidateReturn.targetRoute===location.pathname+location.search)),
    labelQueueReturn:!state.selectedId&&state.scope==='favorites'?(labelQueueReturn||(!push&&previous?.labelQueueReturn?.group===state.savedGroup?previous.labelQueueReturn:null)):null,
    parentProfileId: parentProfileId ?? (state.selectedId && previous?.selectedId === state.selectedId ? previous.parentProfileId || '' : ''),
    profileScroll: previous?.selectedId === state.selectedId ? previous?.profileScroll || 0 : 0,
    researchOpen: previous?.selectedId === state.selectedId ? Boolean(previous?.researchOpen) : false,
    strengthServiceReturn:!push&&previous?.selectedId===state.selectedId&&previous?.strengthServiceReturn===true,
    sourceHistoryOpen: previous?.selectedId === state.selectedId ? Boolean(previous?.sourceHistoryOpen) : false,
    groupsOpen: previous?.selectedId === state.selectedId ? Boolean(previous?.groupsOpen) : false,
    trainingOpen: previous?.selectedId === state.selectedId ? Boolean(previous?.trainingOpen) : false,
    trainingFocus: previous?.selectedId === state.selectedId&&typeof previous?.trainingFocus==='string' ? previous.trainingFocus : '',
    singleComponentToken: !push&&!incomingComparison&&previous?.selectedId===state.selectedId&&typeof previous?.singleComponentToken==='string'&&previous.singleComponentToken.length<=1000?previous.singleComponentToken:'',
    menuAvailabilityFocus:!push&&previous?.selectedId===state.selectedId&&['note','source'].includes(previous?.menuAvailabilityFocus)?previous.menuAvailabilityFocus:'',
    namedBrunchFocus:!push&&previous?.selectedId===state.selectedId&&typeof previous?.namedBrunchFocus==='string'&&Object.hasOwn(NAMED_BRUNCH_FOCUS_TARGETS,previous.namedBrunchFocus)?previous.namedBrunchFocus:'',
    labelTermsOpen: previous?.selectedId === state.selectedId ? Boolean(previous?.labelTermsOpen) : false,
    compareOpen: incomingComparison ? Boolean(shared) : previous?.selectedId === state.selectedId ? Boolean(previous?.compareOpen) : false,
    compareQuery: incomingComparison ? '' : previous?.selectedId === state.selectedId ? previous?.compareQuery || '' : '',
    compareVisible: incomingComparison ? COMPARE_STEP : previous?.selectedId === state.selectedId ? previous?.compareVisible || COMPARE_STEP : COMPARE_STEP,
    compareDishScope: incomingComparison ? '' : previous?.selectedId === state.selectedId ? previous?.compareDishScope || '' : '',
    compareReferenceScope: incomingComparison ? '' : previous?.selectedId === state.selectedId ? previous?.compareReferenceScope || '' : '',
    compareLibraryScope: incomingComparison ? '' : previous?.selectedId === state.selectedId ? previous?.compareLibraryScope || '' : '',
    compareSourceScope: incomingComparison ? '' : previous?.selectedId === state.selectedId ? previous?.compareSourceScope || '' : '',
    compareId: incomingComparison ? shared||'' : previous?.selectedId === state.selectedId ? previous?.compareId || '' : '',
    compareDish: incomingComparison ? 'library' : previous?.selectedId === state.selectedId ? previous?.compareDish || 'library' : 'library',
    compareConfirmationOpen:!incomingComparison&&previous?.selectedId===state.selectedId&&previous?.compareConfirmationOpen===true,
    compareTrainingOpen: incomingComparison ? false : previous?.selectedId === state.selectedId ? Boolean(previous?.compareTrainingOpen) : false,
    comparePairingLeftOpen:!incomingComparison&&previous?.selectedId===state.selectedId&&previous?.comparePairingLeftOpen===true,
    comparePairingRightOpen:!incomingComparison&&previous?.selectedId===state.selectedId&&previous?.comparePairingRightOpen===true,
    relatedFocus: previous?.selectedId === state.selectedId ? previous?.relatedFocus || '' : '',
    referenceFocus: previous?.selectedId === state.selectedId ? previous?.referenceFocus || '' : '',
    pairingFocus: previous?.selectedId === state.selectedId ? previous?.pairingFocus || '' : '',
    pairingNavChoice:previous?.selectedId===state.selectedId?previous?.pairingNavChoice||'':'',
    pairingNavActive:previous?.selectedId===state.selectedId?previous?.pairingNavActive||'':'',
    pairingNavFocus:previous?.selectedId===state.selectedId?previous?.pairingNavFocus||'':'',
    sectionFocus:previous?.selectedId===state.selectedId?previous?.sectionFocus||'':'',
    programFocus:previous?.selectedId===state.selectedId?previous?.programFocus||'':'',
    palateOpen:previous?.selectedId===state.selectedId?Boolean(previous?.palateOpen):false,
    palateFocus:previous?.selectedId===state.selectedId?previous?.palateFocus||'':'',
    palateDishFocus:previous?.selectedId===state.selectedId?previous?.palateDishFocus||'':'',
    referenceExploreKey:previous?.selectedId===state.selectedId?previous?.referenceExploreKey||'':'',
    referenceExploreDish:previous?.selectedId===state.selectedId?previous?.referenceExploreDish||'':'',
    referenceExploreScopeFocus:previous?.selectedId===state.selectedId?Boolean(previous?.referenceExploreScopeFocus):false,
    referenceExploreOpen:previous?.selectedId===state.selectedId?Boolean(previous?.referenceExploreOpen):false,
    referenceExploreNote:previous?.selectedId===state.selectedId?previous?.referenceExploreNote||'':'',
    referenceExploreStage:previous?.selectedId===state.selectedId?previous?.referenceExploreStage||'':'',
    labelQueueFocus:previous?.selectedId===state.selectedId?Boolean(previous?.labelQueueFocus):false,
    compareFocus: incomingComparison ? (shared?'heading':'') : previous?.selectedId === state.selectedId && typeof previous.compareFocus==='string' ? previous.compareFocus : '',
  };
  history[push ? 'pushState' : 'replaceState']({ voodoo: snapshot }, '', url);
  if(!state.selectedId&&(snapshot.referenceExploreReturn?.second||previous?.referenceExploreReturn?.second||document.querySelector('#tablePairingResultsNavigation > .pairing-return')))refreshExplorationReturn();
}

function notifyUnavailableComparison(){
  state.missingCompare=false;
  if(state.selectedId)showToast('That comparison is unavailable. Showing the first profile.');
}

let shareSequence = 0;
async function sharePublicLink({url,title,kind,valid}) {
  const panel=elements.profilePanel.querySelector('#shareLink');
  if(!panel)return;
  const sequence=++shareSequence;
  const current=()=>sequence===shareSequence&&panel.isConnected&&valid();
  panel.hidden=true;
  if(navigator.share){
    try{await navigator.share({title,text:title+' — Voodoo Drink Library',url});return;}
    catch(error){if(error?.name==='AbortError')return;}
  }
  if(!current())return;
  try{
    await navigator.clipboard.writeText(url);
    if(current())showToast(kind+' link copied');
  }catch{
    if(!current())return;
    panel.querySelector('label').textContent=kind+' link';
    const input=panel.querySelector('input');
    input.value=url;panel.hidden=false;input.focus();input.select();
    showToast('Select and copy this '+kind.toLowerCase()+' link');
  }
}
async function shareCurrentProfile() {
  const entry=state.entries.find(item=>item.id===state.selectedId);
  if(!entry)return;
  return sharePublicLink({url:profileUrl(location.href,entry.id),title:entry.name,kind:'Profile',valid:()=>state.selectedId===entry.id});
}
async function shareCurrentComparison(){
  const left=state.entries.find(item=>item.id===state.selectedId);
  const output=elements.profilePanel.querySelector('#compareOutput');
  const right=state.entries.find(item=>item.id===output?.dataset.compareId);
  if(!left||!right||left.id===right.id||output.hidden)return;
  return sharePublicLink({url:comparisonUrl(location.href,left.id,right.id),title:left.name+' vs '+right.name,kind:'Comparison',valid:()=>state.selectedId===left.id&&output.isConnected&&!output.hidden&&output.dataset.compareId===right.id});
}

function relatedReasonMarkup(origin,entry) {
  const reasons=relatedReasons(origin,entry);
  return reasons.length?`<span class="related-reason">${escapeHtml(reasons.join(" · "))}</span>`:'';
}

// In an explicit numeric comparison lookup, expose the same exact
// reference status before opening a second profile. Ordinary related/name
// choices remain unchanged and no scope or ordering is altered.
function comparisonLookupEvidenceMarkup(entry,query){
  if(!query?.valid)return '';
  const info=productStrengthEvidenceInfo(entry);
  if(!info)return '';
  const label=recordedStrengthConflict(entry)?'Menu differs · check label':info.label;
  return `<span class="compare-lookup-evidence" data-compare-lookup-evidence="${info.status}">${escapeHtml(label)}</span>`;
}
function compareChoices(entries,origin=null,exactStrength=null,priceQuery=null,priceSection='') {
  return entries.map((entry) => `<button type="button" class="compare-option" data-action="compare-choice" data-compare-id="${escapeAttribute(entry.id)}"><strong>${escapeHtml(entry.name)}</strong><span>${escapeHtml(entry.category)}${entry.menu?.status === 'not-found' ? ' · Historical reference' : ''}</span>${entry.producer? `<span>Reference producer: ${escapeHtml(entry.producer)}</span>`:''}${exactStrength?`<span>${escapeHtml(formatStrength(entry.strength))}${exactStrength.unit==='proof'?' · '+escapeHtml(String(entry.strength.proof))+' proof':''} · Numeric product reference</span>`:''}${comparisonLookupEvidenceMarkup(entry,exactStrength)}${priceQuery?matchingRegularDrinkPriceRates(entry,priceQuery,priceSection).map(rate=>`<span class="compare-price-match"><strong>${escapeHtml(rate.rate)}</strong> · ${escapeHtml(rate.section==='brunch'?'Brunch · '+rate.heading:rate.heading)} regular</span>`).join(''):''}${origin?relatedReasonMarkup(origin,entry):''}</button>`).join('');
}

function currentComparisonDishChoice(){
  const output=elements.profilePanel.querySelector('#compareOutput');
  return output&&!output.hidden?validCompareDish(output.dataset.compareDish):'before-comparison';
}
// The private ordered table identity is distinct from every ordinary dish ID.
// Use the same origin guard as the shared service brief; a copied public route
// or a nested profile cannot acquire the second dish.
function sharedComparisonContext(origin){
  if(history.length<2)return null;
  const table=tableProfileSecondary(origin);
  if(!table)return null;
  const {primary,dish:second}=table;
  return {id:'table:'+primary.id+'|'+second.id,name:primary.name+' + '+second.name,shared:true,primary,second};
}
function pendingSharedComparisonKey(origin){
  if(!origin||history.length<2||!state.foodUnavailable||!state.pendingDish||
     returnId!==origin.id||returnOrigin?.kind!=='table-pairing'||history.state?.voodoo?.depth!==1||
     tablePairing?.primary!==state.pendingDish||returnOrigin.dish!==tablePairing.primary||
     returnOrigin.second!==tablePairing.second||!tablePairing.open||
     returnOrigin.picker===true&&tablePairing.drink!==origin.id||
     !hasExactTablePairing(origin,tablePairing.primary,tablePairing.second))return '';
  return 'table:'+tablePairing.primary+'|'+tablePairing.second;
}
function comparisonDishCandidateContext(origin,choice=currentComparisonDishChoice()) {
  const shared=sharedComparisonContext(origin);
  if(shared&&(choice==='before-comparison'||choice===shared.id)){
    return {dish:shared,entries:state.entries.filter(item=>item.id!==origin.id&&hasExactTablePairing(item,shared.primary.id,shared.second.id))};
  }
  const dishId=comparisonDishId(choice);
  const dish=state.foodUnavailable?null:state.food.find(item=>item.id===dishId&&item.status==='listed');
  const entries=dish?state.entries.filter(item=>item.id!==origin.id&&!item.duplicateOf&&item.pairings?.restaurant?.some(pair=>pair.dishId===dish.id)):[];
  return {dish,entries};
}
// Only an expressly selected additional-review corpus can activate this
// candidate filter. The stage itself is public route context, not a new
// preference, and partial references must actually contain that stage.
function comparisonReferenceStage(){
  return additionalTastingSelected()?state.tastingStage:'';
}
function hasComparisonReferenceStage(entry,stage){
  return Boolean(stage&&getIndependentTastingReference(entry)&&tastingMatchLines(entry,'',stage).length);
}
function comparisonReferenceCandidates(origin,stage,pool=state.entries){
  return stage?pool.filter(entry=>entry.id!==origin.id&&!entry.duplicateOf&&hasComparisonReferenceStage(entry,stage)):[];
}
// Use the exact existing library result set rather than reinterpreting
// its flavor, recipe, menu and identity filters in comparison search.
function comparisonLibraryCandidates(origin,context,stage,selection,keepRedundant=false){
  if(state.pendingDish||state.scope==='all'&&!Object.entries(FILTER_DEFAULTS).some(([key,value])=>state[key]!==value))return [];
  if(!selection){
    // Comparison orders candidates by name/identity separately, so don't
    // sort the entire filtered library just to obtain its exact members.
    const group=state.scope==='favorites'?activeSavedGroup():null;
    selection=filterCatalog(state.entries,state,{members:group?new Set(group.ids):null});
  }
  if(!selection.some(entry=>entry.id===origin.id))return [];
  const entries=selection.filter(entry=>entry.id!==origin.id&&!entry.duplicateOf);
  const ids=new Set(entries.map(entry=>entry.id));
  const same=pool=>pool.length===entries.length&&pool.every(entry=>ids.has(entry.id));
  if(!entries.length||entries.length===state.entries.length-1||!keepRedundant&&(same(context.entries)||stage&&same(comparisonReferenceCandidates(origin,stage))))return [];
  return entries;
}
function comparisonLibraryKey(entries){return entries.map(entry=>entry.id).sort().join('|');}
function syncCompareLibraryScopeControl(results,origin,context,selection){
  const active=results.dataset.libraryScope==='1';
  const entries=comparisonLibraryCandidates(origin,context,comparisonReferenceStage(),selection,active);
  const available=active||Boolean(entries.length);
  results.dataset.libraryKey=comparisonLibraryKey(entries);

  const button=elements.profilePanel.querySelector('[data-action="compare-library-scope"]');
  if(button){
    button.hidden=!available;
    button.setAttribute('aria-pressed',String(active));
    const dishScoped=results.dataset.dishScope&&context.dish?.id===results.dataset.dishScope;
    const stage=comparisonReferenceStage(),stageScoped=stage&&results.dataset.referenceScope===stage;
    const ids=dishScoped?new Set(context.entries.map(e=>e.id)):null;
    const count=entries.filter(entry=>(!ids||ids.has(entry.id))&&(!stageScoped||hasComparisonReferenceStage(entry,stage))).length;
    const label='Library matches ('+count+')';
    if(button.textContent!==label)button.textContent=label;
  }
  return {active,entries};
}
// Storage and group edits can change the library while the profile stays
// open. Refresh only if candidate IDs changed, using the already-computed
// list; retain an active empty scope and never commit a pending IME draft.
function refreshCompareLibrarySelection(selection){
  const origin=state.entries.find(item=>item.id===state.selectedId);
  const results=elements.profilePanel.querySelector('#compareResults');
  const input=elements.profilePanel.querySelector('#compareSearch');
  if(!origin||!results||!input||results.dataset.originId!==origin.id)return;
  const context=comparisonDishCandidateContext(origin);
  const key=comparisonLibraryKey(comparisonLibraryCandidates(origin,context,comparisonReferenceStage(),selection,results.dataset.libraryScope==='1'));
  if(key===results.dataset.libraryKey)return;
  const activeElement=document.activeElement;
  const focusedId=results.contains(activeElement)?activeElement.dataset.compareId:'';
  const more=elements.profilePanel.querySelector('[data-action="compare-more"]');
  const moreFocused=activeElement===more;
  const scoped=results.dataset.libraryScope==='1';
  if(!scoped){syncCompareLibraryScopeControl(results,origin,context,selection);
    if(activeElement?.dataset?.action==='compare-library-scope'&&activeElement.hidden)input.focus({preventScroll:true});
    return;
  }
  renderCompareResults(results.dataset.query||'',{visible:Number(results.dataset.visible)||COMPARE_STEP,librarySelection:selection});
  if(focusedId){
    const replacement=[...results.children].find(node=>node.dataset.compareId===focusedId);
    (replacement||input).focus({preventScroll:true});
  }else if(moreFocused&&more?.hidden&&
    (document.activeElement===more||document.activeElement===document.body)){
    (results.lastElementChild||input).focus({preventScroll:true});
  }
  rememberProfilePosition();
}
function syncCompareReferenceScopeControl(results,origin,context,scoped,library){
  const stage=comparisonReferenceStage();
  const all=comparisonReferenceCandidates(origin,stage);
  const available=Boolean(stage&&all.length);
  const active=available&&results.dataset.referenceScope===stage;
  if(!active)results.dataset.referenceScope='';
  const entries=scoped?comparisonReferenceCandidates(origin,stage,context.entries):all;
  const count=library?.active?entries.filter(entry=>library.entries.some(item=>item.id===entry.id)).length:entries.length;
  const button=elements.profilePanel.querySelector('[data-action="compare-reference-scope"]');
  if(button){
    button.hidden=!available;
    button.setAttribute('aria-pressed',String(active));
    const label=stage?stage+' ('+count+')':'Additional references';
    if(button.textContent!==label)button.textContent=label;
  }
  return {stage,active,entries};
}
function comparisonDishScopeLabel(dish,count){
  return dish? (dish.shared?'Both dish matches':'Dish matches: '+dish.name)+' ('+count+')':'Dish matches';
}
function syncCompareDishScopeControl(results,context,library) {
  const button=elements.profilePanel.querySelector('[data-action="compare-dish-scope"]');
  const available=Boolean(context.dish&&context.entries.length);
  const active=available&&results.dataset.dishScope===context.dish.id;
  const pending=pendingSharedComparisonKey(state.entries.find(entry=>entry.id===state.selectedId));
  if(!active&&(!pending||results.dataset.dishScope!==pending))results.dataset.dishScope='';
  if(button){
    button.hidden=!available;
    button.setAttribute('aria-pressed',String(active));
    const stage=comparisonReferenceStage();
    const stageScoped=stage&&results.dataset.referenceScope===stage;
    const count=context.entries.filter(entry=>(!stageScoped||hasComparisonReferenceStage(entry,stage))&&(!library?.active||library.entries.some(item=>item.id===entry.id))).length;
    const label=comparisonDishScopeLabel(context.dish,count);
    if(button.textContent!==label)button.textContent=label;
  }
  return active;
}
// Follow an explicit comparison dish change only if the reader had
// already enabled candidate scoping; never automatically enable a filter.
function refreshCompareCandidateScope({followChoice=false}={}){
  const origin=state.entries.find(item=>item.id===state.selectedId);
  const results=elements.profilePanel.querySelector('#compareResults');
  const input=elements.profilePanel.querySelector('#compareSearch');
  if(!origin||!results||!input)return;
  const previous=results.dataset.dishScope||'',previousReference=results.dataset.referenceScope||'',previousLibrary=results.dataset.libraryScope||'';
  const context=comparisonDishCandidateContext(origin);
  if(followChoice&&previous)results.dataset.dishScope=context.dish&&context.entries.length?context.dish.id:pendingSharedComparisonKey(origin)===previous?previous:'';
  const library=syncCompareLibraryScopeControl(results,origin,context);
  const scoped=syncCompareDishScopeControl(results,context,library);
  syncCompareReferenceScopeControl(results,origin,context,scoped,library);
  const recoveringShared=scoped&&previous.startsWith('table:')&&previous===results.dataset.dishScope&&results.dataset.renderedDishScope==='';
  if(previous!==(results.dataset.dishScope||'')||previousReference!==(results.dataset.referenceScope||'')||previousLibrary!==(results.dataset.libraryScope||'')||library.active||scoped&&results.dataset.renderedDishScope!==results.dataset.dishScope){
    // A dish selector cannot commit text still being composed in the
    // separate comparison search field.
    renderCompareResults(results.dataset.query||'',recoveringShared?{visible:Number(results.dataset.visible)||COMPARE_STEP}:{});
    if(['compare-dish-scope','compare-library-scope','compare-reference-scope'].includes(document.activeElement?.dataset?.action)&&document.activeElement.hidden)input.focus({preventScroll:true});
  }
}
function emptyRelatedComparisonMessage(entry){
  return tastingSummary(entry).label==='Reference needs confirmation'
    ? 'Identity unconfirmed; search for another drink to compare documented references.'
    : `No closely related ${entry.family} reference. Search for another drink.`;
}
function comparisonSameStrengthQuery(entry){
  if(strengthScope(entry?.strength)!=='reference')return '';
  if(['Whiskey','Spirit'].includes(entry.family)&&Number.isFinite(entry.strength.proof))return entry.strength.proof+' proof';
  return entry.strength.abv+'% ABV';
}
function comparisonSameStrengthLabel(query,count){
  const parsed=parseReferenceStrengthQuery(query);
  return `Same ${parsed?.value}${parsed?.unit==='proof'?' proof':'% ABV'} reference (${count})`;
}
function syncCompareSameStrengthControl(origin,pool,query,sourceScoped=false){
  const button=elements.profilePanel.querySelector('[data-action="compare-same-strength"]');
  if(!button)return;
  const matchingQuery=comparisonSameStrengthQuery(origin), a=parseReferenceStrengthQuery(matchingQuery), b=parseReferenceStrengthQuery(query);
  const count=matchingQuery?searchComparison(pool,origin.id,matchingQuery).filter(entry=>!sourceScoped||sourceMatchedStrength(entry)).length:0;
  button.hidden=!count||Boolean(a&&b&&!b.range&&!b.cutoff&&a.unit===b.unit&&a.value===b.value);
  if(matchingQuery){
    const label=comparisonSameStrengthLabel(matchingQuery,count);
    if(button.textContent!==label)button.textContent=label;
  }
  if(button.hidden&&document.activeElement===button)elements.profilePanel.querySelector('#compareStatus')?.focus({preventScroll:true});
}
function compareMarkup(entry, related) {
  const context=comparisonDishCandidateContext(entry,'before-comparison');
  const stage=comparisonReferenceStage(),referenceCandidates=comparisonReferenceCandidates(entry,stage);
  const libraryCandidates=comparisonLibraryCandidates(entry,context,stage);
  const sameStrength=comparisonSameStrengthQuery(entry),sameCount=sameStrength?searchComparison(state.entries,entry.id,sameStrength).length:0;
  return `<details id="profileCompare" class="comparison-panel" tabindex="-1">
    <summary>Compare with another drink ${icon('chevron-down')}</summary>
    <p class="comparison-hint">Compare the documented tasting and strength references, not measured venue pours.</p>
    <label for="compareSearch">Find by name, producer, price or reference strength</label>
    <input type="search" class="select-control comparison-search" id="compareSearch" maxlength="240" placeholder="Name, under $15, or 90–100 proof" autocomplete="off" />
    <button type="button" class="text-button compare-dish-scope" data-action="compare-dish-scope" aria-pressed="false" aria-controls="compareResults"${context.dish&&context.entries.length?'':' hidden'}>${escapeHtml(comparisonDishScopeLabel(context.dish,context.entries.length))}</button>
    <button type="button" class="text-button compare-reference-scope" data-action="compare-reference-scope" aria-pressed="false" aria-controls="compareResults"${stage&&referenceCandidates.length?'':' hidden'}>${escapeHtml(stage?stage+' ('+referenceCandidates.length+')':'Additional references')}</button>
    <button type="button" class="text-button compare-library-scope" data-action="compare-library-scope" aria-pressed="false" aria-controls="compareResults"${libraryCandidates.length?'':' hidden'}>Library matches (${libraryCandidates.length})</button>
    <button type="button" class="text-button compare-same-strength" data-action="compare-same-strength" aria-controls="compareResults"${sameCount?'':' hidden'}>${sameStrength?escapeHtml(comparisonSameStrengthLabel(sameStrength,sameCount)):'Same reference strength'}</button>
    <button type="button" class="text-button compare-source-scope" data-action="compare-source-scope" aria-pressed="false" aria-controls="compareResults" hidden>Matching numeric source</button>
    <p id="compareStatus" role="status" aria-live="polite" tabindex="-1" class="comparison-hint">${related.length ? 'Related references to compare' : escapeHtml(emptyRelatedComparisonMessage(entry))}</p>
    <a id="comparePriceSource" class="text-button compare-price-source" target="_blank" rel="noopener noreferrer" aria-label="Read dated regular drink menu price source (opens in a new tab)" hidden>Menu source ↗</a>
    <div id="compareResults" class="compare-results" data-origin-id="${escapeAttribute(entry.id)}" data-library-key="${escapeAttribute(comparisonLibraryKey(libraryCandidates))}" data-query="" data-visible="${Math.min(related.length,6)}">${compareChoices(related.filter(item => item.id !== entry.id).slice(0, 6),entry)}</div>
    <button type="button" class="text-button compare-more" data-action="compare-more" hidden>Show more matches</button>
    <section id="compareOutput" aria-labelledby="compareHeading" hidden></section>
  </details>`;
}

// Keep a stable link outside the live status so equivalent queries retain
// focus. Only a currently matching, dated regular rate can expose it.
function syncComparePriceSource(rate=null){
  const link=elements.profilePanel.querySelector('#comparePriceSource');
  if(!link)return;
  const url=rate?.checkedAt&&safeUrl(rate.sourceUrl);
  if(!url){
    if(document.activeElement===link)elements.profilePanel.querySelector('#compareSearch')?.focus({preventScroll:true});
    link.hidden=true;
    link.removeAttribute('href');
  }else{
    if(link.getAttribute('href')!==url)link.setAttribute('href',url);
    link.hidden=false;
  }
}
function renderCompareResults(query,{visible=COMPARE_STEP,append=false,librarySelection}={}) {
  const origin = state.entries.find(item => item.id === state.selectedId);
  const results = elements.profilePanel.querySelector('#compareResults');
  const status = elements.profilePanel.querySelector('#compareStatus');
  const more = elements.profilePanel.querySelector('[data-action="compare-more"]');
  if (!origin || !results || !status || !more) return;
  const normalized = normalizeText(query);
  const exactStrength=parseReferenceStrengthQuery(query);
  const sourceButton=elements.profilePanel.querySelector('[data-action="compare-source-scope"]');
  if(!exactStrength?.valid)results.dataset.sourceScope='';
  const sourceScoped=exactStrength?.valid&&results.dataset.sourceScope==='1';
  if(sourceButton){
    sourceButton.setAttribute('aria-pressed',String(Boolean(sourceScoped)));
    if(!exactStrength?.valid){sourceButton.hidden=true;if(document.activeElement===sourceButton)elements.profilePanel.querySelector('#compareSearch')?.focus({preventScroll:true});}
  }
  const context=comparisonDishCandidateContext(origin);
  const library=syncCompareLibraryScopeControl(results,origin,context,librarySelection);
  const scoped=syncCompareDishScopeControl(results,context,library);
  const reference=syncCompareReferenceScopeControl(results,origin,context,scoped,library);
  const previous=Number(results.dataset.visible)||0;
  const same=results.dataset.query===query&&results.dataset.renderedDishScope===results.dataset.dishScope&&results.dataset.renderedReferenceScope===results.dataset.referenceScope&&results.dataset.renderedLibraryScope===results.dataset.libraryScope&&results.dataset.renderedSourceScope===results.dataset.sourceScope;
  results.dataset.query=query;
  results.dataset.renderedDishScope=scoped?results.dataset.dishScope:'';
  const pendingKey=pendingSharedComparisonKey(origin);
  if(pendingKey&&results.dataset.dishScope===pendingKey){
    // Do not silently broaden a previously chosen exact shared search while
    // the optional menu is unavailable. The existing comparison stays readable.
    results.replaceChildren();results.dataset.visible=String(Math.max(COMPARE_STEP,Math.min(state.entries.length,Math.trunc(Number(visible))||COMPARE_STEP)));
    status.textContent='Both-dish matches unavailable until the food menu is restored.';syncComparePriceSource();
    more.hidden=true;if(sourceButton)sourceButton.hidden=true;syncCompareSameStrengthControl(origin,[],query);return;
  }
  results.dataset.renderedReferenceScope=results.dataset.referenceScope;
  results.dataset.renderedLibraryScope=results.dataset.libraryScope;
  results.dataset.renderedSourceScope=results.dataset.sourceScope;
  const originalPool=reference.active?reference.entries:scoped?context.entries:state.entries;
  const pool=library.active?originalPool.filter(entry=>library.entries.some(item=>item.id===entry.id)):originalPool;
  syncCompareSameStrengthControl(origin,pool,query,sourceScoped);
  if (!normalized&&!scoped&&!reference.active&&!library.active) {
    const related = getRelated(state.entries, origin, 6);
    results.innerHTML = compareChoices(related,origin);
    results.dataset.visible=String(related.length);
    status.textContent = related.length ? 'Related references to compare' : emptyRelatedComparisonMessage(origin);syncComparePriceSource();
    more.hidden=true;
    return;
  }
  const priceQuery=parseRegularDrinkPriceQuery(query),priceSection=library.active?state.menuSection:'';
  const allMatches=normalized?searchComparison(pool,origin.id,query,{priceSection}):[...pool].sort((a,b)=>a.name.localeCompare(b.name));
  const sourceMatches=exactStrength?.valid?allMatches.filter(sourceMatchedStrength):[];
  if(sourceButton&&exactStrength?.valid){
    sourceButton.hidden=!sourceScoped&&(!sourceMatches.length||sourceMatches.length===allMatches.length);
    sourceButton.textContent='Matching numeric source ('+sourceMatches.length+')';
    if(sourceButton.hidden&&document.activeElement===sourceButton)elements.profilePanel.querySelector('#compareSearch')?.focus({preventScroll:true});
  }
  const matches=sourceScoped?sourceMatches:allMatches;
  const count=Math.min(matches.length,Math.max(COMPARE_STEP,Math.trunc(Number(visible))||COMPARE_STEP));
  if (append && same && previous===results.children.length && previous<count) {
    results.insertAdjacentHTML('beforeend',compareChoices(matches.slice(previous,count),null,exactStrength,priceQuery,priceSection));
  } else results.innerHTML=compareChoices(matches.slice(0,count),null,exactStrength,priceQuery,priceSection);
  results.dataset.visible=String(count);
  if(library.active){
    const restriction='current library selection'+(scoped?' for '+context.dish.name:'')+(reference.active?' with '+reference.stage:'');
    status.textContent=matches.length?`${count} of ${matches.length} matches in ${restriction}`:`No matching drink in ${restriction}. Turn off a candidate scope to widen.`;
  }else if(reference.active){
    const restriction=scoped?`reviewed suggestions for ${context.dish.name} with ${reference.stage}`:`matches with ${reference.stage}`;
    status.textContent=matches.length?`${count} of ${matches.length} ${restriction}`
      :scoped?`No matching drink for ${context.dish.name} with ${reference.stage}. Turn off a candidate scope to widen.`
        :`No matching drink with ${reference.stage}. Turn off the additional reference scope to search all drinks.`;
  }else status.textContent = scoped
    ? matches.length?`${count} of ${matches.length} reviewed suggestions for ${context.dish.name}`:`No matching drink for ${context.dish.name}. Turn off Dish matches to search all drinks.`
    : matches.length ? `${count} of ${matches.length} matches` : 'No matching drink. Try another name, producer or category.';
  if(exactStrength)status.textContent+=exactStrength.valid?` · ${exactStrength.range||exactStrength.cutoff?'':'Exact '}${formatReferenceStrengthQuery(exactStrength)}${exactStrength.range?' inclusive range of product references':exactStrength.cutoff?' '+(exactStrength.inclusive?'inclusive':'exclusive')+' cutoff of product references':' product reference'}; not venue pours.`:' · Invalid strength or range; check the reference bounds.';
  if(exactStrength?.valid&&(allMatches.length||sourceScoped)){
    status.textContent+=` ${sourceMatches.length} of ${allMatches.length} have matching numeric source.`;
    if(sourceScoped)status.textContent+=' Sourced matches only; turn off Matching numeric source to see all numeric references.';
  }
  const firstRate=priceQuery&&matches.length?matchingRegularDrinkPriceRates(matches[0],priceQuery,priceSection)[0]:null;
  syncComparePriceSource(firstRate);
  if(priceQuery){
    status.textContent+=' · Published regular price lookup; printed units remain distinct, special rates are excluded. Confirm current price and service.'+regularPriceRangeNote(priceQuery)+(firstRate?' Checked '+firstRate.checkedAt+'.':' No published regular price matches this selection.');
  }
  more.hidden=count>=matches.length;
  more.textContent=`Show ${Math.min(COMPARE_STEP,matches.length-count)} more matches`;
}

function expandCompareResults() {
  const input=elements.profilePanel.querySelector('#compareSearch');
  const results=elements.profilePanel.querySelector('#compareResults');
  const more=elements.profilePanel.querySelector('[data-action="compare-more"]');
  if (!input || !results || !more || more.hidden || compareComposing.has(input)) return;
  if (input.value!==results.dataset.query) {
    renderCompareResults(input.value);
    rememberProfilePosition();
    input.focus();
    return;
  }
  const previous=Number(results.dataset.visible)||0;
  renderCompareResults(input.value,{visible:previous+COMPARE_STEP,append:true});
  results.children[previous]?.focus();
  checkpointComparisonPosition();
}


function comparisonPairingRow(dishId=state.dish) {
  const dish = state.food.find(item=>item.id===dishId);
  const get = entry => {
    if (!dish) return entry.pairings?.restaurant?.map(pair=>pair.name).join(' · ') || 'Not documented';
    const match = entry.pairings?.restaurant?.find(pair=>pair.dishId===dish.id);
    if (!match) return 'No reviewed suggestion for this dish. Missing evidence is not incompatibility.';
    return [match.reason || 'No specific pairing reason documented.', ...pairingGuidance(entry, match)].join(' ');
  };
  return [dish ? `Selected dish · ${dish.name}` : 'Food pairing suggestions',get,'comparePairingRow',dish?.id||''];
}
function comparisonPairingListMarkup(entry,side,get){
  const names=(entry.pairings?.restaurant||[]).map(pair=>pair.name);
  const speaker=`<span class="comparison-sr">${escapeHtml(entry.name)}: </span>`;
  if(names.length<PROFILE_PAIRING_NAV_MIN)return `<p>${speaker}${escapeHtml(get(entry))}</p>`;
  return `<div class="compare-pairing-list"><p>${speaker}${names.length} recorded dishes · ${escapeHtml(names.slice(0,3).join(' · '))}</p><details data-compare-pair-list="${side}"><summary aria-label="Show all ${names.length} recorded dishes for ${escapeAttribute(entry.name)}">Show all ${names.length} recorded dishes</summary><ul>${names.map(name=>`<li>${escapeHtml(name)}</li>`).join('')}</ul></details></div>`;
}
function directPrimaryTastingMarkup(entries,get,contexts,stage='Palate'){
  // Put the actual first source row at the direct landing, not the names
  // and introductory buttons above it. Reference and expectation labels
  // travel with each cell, including conditional and unresolved wording.
  return `<div class="compare-row" id="comparePrimaryTasting"><h4 id="compareTastingStart" tabindex="-1">Primary tasting references</h4>
    <p class="comparison-hint">${escapeHtml(stage)} · Reference notes or expectations, not venue taste or ranking.</p>
    <div class="compare-columns">${entries.map(entry=>`<div><p><strong>${escapeHtml(entry.name)}</strong></p>${tastingEvidenceScopeMarkup(contexts.get(entry.id))}<p>${escapeHtml(get(entry))}</p></div>`).join('')}</div>
  </div>`;
}
function comparisonRowMarkup([label,get,id,dishId,tail],entries) {
  const pairing=id==='comparePairingRow';
  const service=pairing&&dishId?pairingMenuServiceText(dishId):'';
  return `<div class="compare-row"${id ? ` id="${id}"` : ''}><h4${pairing?' tabindex="-1"':''}>${escapeHtml(label)}</h4>${service?`<small class="pairing-service-context" data-compare-pairing-service>${escapeHtml(service)}</small>`:''}${pairing?'<button type="button" class="text-button compare-return-overview" data-action="compare-return-overview" aria-controls="compareHeading">Back to comparison top ↑</button>':''}<div class="compare-columns">${entries.map((entry,index)=>pairing&&!dishId?comparisonPairingListMarkup(entry,index===0?'left':'right',get):`<p><span class="comparison-sr">${escapeHtml(entry.name)}: </span>${escapeHtml(get(entry))}</p>`).join('')}</div>${tail||''}</div>`;
}
// Reuse the exact existing per-dish reason/guidance logic twice, retaining
// one pairing jump and one return. Names stay visible on stacked screens.
function comparisonPairingMarkup(choice,entries){
  // For an already chosen named comparison, the drinks' exact saved
  // pairing references survive loss of the optional menu. Do not replace
  // the selected-dish answer with unrelated dish names or invent service.
  const pending=state.foodUnavailable&&choice!=='library'&&choice!=='all'&&!String(choice).startsWith('table:')
    ?exactNamedDishPairingComparison(state.query,true):null;
  if(pending?.entry.id===entries[0].id&&pending.second.id===entries[1].id){
    const pair=entry=>entry.pairings?.restaurant?.find(row=>row.dishId===choice),names=[...new Set(entries.map(entry=>pair(entry)?.name).filter(Boolean))];
    const label='Stored pairing reference'+(names.length===1?' · '+names[0]:' · selected dish')+' · menu source unavailable';
    const get=entry=>{const match=pair(entry);return match?[match.reason||'No specific pairing reason documented.',...pairingGuidance(entry,match),'Confirm current dish and preparation.'].join(' '):'No reviewed suggestion for the selected stored dish. Missing evidence is not incompatibility.';};
    return comparisonRowMarkup([label,get,'comparePairingRow',choice],entries);
  }
  const shared=sharedComparisonContext(entries[0]);
  if(!shared||choice!==shared.id)return comparisonRowMarkup(comparisonPairingRow(comparisonDishId(choice)),entries);
  const groups=[shared.primary,shared.second].map(dish=>{
    const [,get]=comparisonPairingRow(dish.id),service=pairingMenuServiceText(dish.id);
    return `<section class="compare-table-dish" data-compare-table-dish="${escapeAttribute(dish.id)}"><h5>${escapeHtml(dish.name)}</h5>${service?`<small class="pairing-service-context" data-compare-pairing-service>${escapeHtml(service)}</small>`:''}<div class="compare-columns">${entries.map(entry=>`<p><span class="comparison-sr">${escapeHtml(entry.name)}: </span>${escapeHtml(get(entry))}</p>`).join('')}</div></section>`;
  }).join('');
  return `<div class="compare-row" id="comparePairingRow"><h4 tabindex="-1">Both selected dishes</h4><button type="button" class="text-button compare-return-overview" data-action="compare-return-overview" aria-controls="compareHeading">Back to comparison top ↑</button>${groups}</div>`;
}
function comparisonPairingOpen(output){
  return ['left','right'].map(side=>Boolean(output?.querySelector('[data-compare-pair-list="'+side+'"]')?.open));
}
function restoreComparisonPairingOpen(output,values){
  ['left','right'].forEach((side,i)=>{const detail=output.querySelector('[data-compare-pair-list="'+side+'"]');if(detail)detail.open=values?.[i]===true;});
}

// Compare only exact published individual prices, retaining distinct contexts.
function comparisonMenuPriceRows(entry){
  const groups=new Map();
  for(const price of getPublishedRegularCocktailPrices(entry)){
    const key=JSON.stringify([price.rate,price.checkedAt,price.sourceUrl]);
    if(!groups.has(key))groups.set(key,{...price,sections:[]});
    groups.get(key).sections.push(BEVERAGE_MENU_SECTIONS[price.section]);
  }
  const regular=[...groups.values()].map(price=>({...price,label:price.sections.join(' · ')+' · regular'}));
  const other=getPublishedOtherMenuPrice(entry);
  const brunch=getPublishedBrunchCocktailPrices(entry);
  const specials=getBeverageMenuSections(entry).map(section=>getPublishedCocktailProgramRate(entry,section)).filter(Boolean);
  return {rows:[...regular,...(other?[{...other,label:other.heading+(other.heading==='Whiskey flights'?' · flight total':' · regular')}]:[]),
    ...brunch.map(price=>({...price,label:price.heading+' · '+price.window})),
    ...specials.map(price=>({...price,label:price.program+' · '+price.scope}))],brunchConflict:brunch.length>1};
}
function comparisonMenuPriceMarkup(entries){
  const prices=entries.map(comparisonMenuPriceRows);
  const all=prices.flatMap(price=>price.rows);
  // Carry the exact named regular-price question into its source row
  // for the same two exact identities in either display order. The normal comparison retains
  // all its menu placements and no stale rank when the second changes.
  const question=exactNamedDrinkComparison(state.query);
  const comparison=question?.unit==='price-compare'&&exactComparisonPairMatches(question,entries[0].id,entries[1].id)?exactPriceComparisonContext(entries[0],entries[1],question.direction):null;
  const general=!question||!question.unit&&exactComparisonPairMatches(question,entries[0].id,entries[1].id);
  const manual=general?exactPriceComparisonContext(entries[0],entries[1]):null;
  const manualRate=manual?.difference?manual.rows[0].rate:null;
  const manualPlacement=manualRate?[manualRate.section==='brunch'?'Brunch':'',manualRate.heading,manualRate.window].filter(Boolean).join(' · '):'';
  const manualDifference=manualRate?'<p id="compareManualPriceDifference" class="comparison-hint">'+escapeHtml(['same published placement',manualPlacement,manual.rows[0].comparable.unit||'unit not separately stated','checked '+manualRate.checkedAt,manual.difference,state.menuSection?'Current menu section only':''].filter(Boolean).join(' · '))+'</p>':'';
  const budget=activeRegularDrinkPriceQuery();
  if(!all.length&&!comparison&&!budget)return '';
  const budgetScope=budget?'Library price search: '+state.query+'. Matching recorded regular prices only; other rates are separate.'+(budget.valid===false?' Invalid price range.':''):'';
  const budgetMatch=entry=>{
    if(!budget)return '';
    const matches=matchingRegularDrinkPriceRates(entry,budget,state.menuSection);
    const text=matches.length?'Matches: '+matches.map(row=>row.rate+' · '+(row.section==='brunch'?'Brunch · ':'')+row.heading).join(' · '):'No matching recorded regular price in this selection.';
    return '<p class="comparison-hint" data-compare-price-match="'+escapeAttribute(entry.id)+'">'+escapeHtml(text)+'</p>';
  };
  const scope= comparison?[comparison.rank,comparison.scope,comparison.difference,state.menuSection?'Current menu section only':'Regular price scope only','Separate displayed placements and promotions are not part of this ranking.'].filter(Boolean).join(' · '):'';
  const sharedPrices=comparison?.shared||manual?.shared||[];
  const shared= sharedPrices.length?'<section id="compareSharedPricePlacements" aria-label="Exact shared regular price placements"><p class="comparison-hint"><strong>Same placement amounts only</strong> · not an overall ranking.</p>'+sharedPrices.map(pair=>'<p>'+escapeHtml(sharedRegularPriceLabel(pair,entries))+'</p>').join('')+'</section>':'';
  const sources=new Map();
  for(const row of all){
    const url=safeUrl(row.sourceUrl);
    if(!url)continue;
    if(!sources.has(url))sources.set(url,new Set());
    sources.get(url).add(row.checkedAt);
  }
  const sourceMarkup=[...sources].map(([url,dates])=>`Checked ${[...dates].sort().map(escapeHtml).join(' · ')}. <a class="training-source-link" href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="Published drink price source (opens in new tab)">Menu source ↗</a>`).join(' ');
  return `<section id="compareMenuPriceReference" aria-labelledby="compareMenuPriceHeading"><h4 id="compareMenuPriceHeading" tabindex="-1">Published menu price references</h4>${budget?`<p id="comparePriceBudget" role="note" class="comparison-hint">${escapeHtml(budgetScope)}</p>`:''}${shared}<div class="compare-columns">${prices.map(({rows,brunchConflict},index)=>`<div><span class="comparison-sr">${escapeHtml(entries[index].name)}: </span>${budgetMatch(entries[index])}${rows.length?rows.map(row=>`<p><strong>${escapeHtml(row.rate)}</strong> · ${escapeHtml(row.label)}</p>`).join(''):'<p>No exact published price recorded.</p>'}${brunchConflict?'<p class="comparison-hint">Different published rates; confirm current price and charging unit.</p>':''}</div>`).join('')}</div>${manualDifference}${scope?`<p id="compareRegularPriceQuestion" class="comparison-hint" role="note">${escapeHtml(scope)}</p>`:''}<p class="comparison-hint">${sourceMarkup} Confirm current price, portion and eligibility; not an availability or package-size guarantee.</p><button type="button" class="text-button compare-return-overview" data-action="compare-return-price" aria-controls="compareHeading">Back to comparison top ↑</button></section>`;
}
// Mark only literal source text shared within the same field. Never infer
// equivalent products, quantities, recipes or absent ingredients from a list.
function sharedComparisonWording(lists) {
  const [left=[],right=[]]=lists;
  const other=new Set(right);
  return new Set(left.filter(line=>typeof line==='string' && line.trim() && !/^n\/a$/i.test(line.trim()) && other.has(line)));
}
function comparisonLineList(lines,shared,componentWords='') {
  return `<ul class="compare-ingredient-list">${lines.map(line=>`<li><span class="compare-source-line"${componentWords&&exactComponentMention(line,componentWords)?' data-component-source-hit="true"':''}>${escapeHtml(line)}</span>${shared.has(line)?' <span class="compare-shared-wording">Same wording</span>':''}</li>`).join('')}</ul>`;
}
function comparisonSharedPalateMarkup(entries,contexts) {
  if(entries.some(entry=>contexts.get(entry.id)||tastingSummary(entry).label!=='Reference palate'))return '';
  const shared=sharedComparisonWording(entries.map(entry=>tastingMatchLines(entry,'','Palate').map(row=>row.line)));
  return shared.size?`<p class="comparison-hint" id="compareSharedPalate"><strong>Both reference palates mention:</strong> ${escapeHtml([...shared].join(' · '))}. Separate samples, not identical tastes.</p>`:'';
}
function componentComparisonSource(rows,matches,name,missing,words){
  return {label:!rows.length?missing:name+(matches.length?' exact mention'+(matches.length===1?'':'s')+':':' · no exact mention of “'+words+'”'),matches};
}
function componentComparisonRows(entry,words){
  const {recorded,training,recordedMatches,trainingMatches}=drinkComponentReferences(entry,words);
  return [componentComparisonSource(recorded,recordedMatches,'Recorded notes','No recorded ingredient list available',words),
    componentComparisonSource(training,trainingMatches,'Original training lines','No original training ingredient list available',words)];
}
// Exact same-entry token stores only the deliberately opened comparison
// source context; ordinary training expansion or a fresh shared link cannot
// create it. Recompute against the current named pair and current profile.
function componentInspectionToken(entry,question,inPlace,snapshot=history.state?.voodoo){
  const other=inPlace?elements.profilePanel.querySelector('#compareOutput')?.dataset.compareId:snapshot?.parentProfileId;
  if(!entry||snapshot?.selectedId!==entry.id||!snapshot.profileKey||!exactComparisonPairMatches(question,entry.id,other))return '';
  return JSON.stringify([snapshot.profileKey,entry.id,other,question.componentWords,inPlace?'in-place':'nested',state.query]);
}
function clearSingleComponentTraining(training){
  if(training)delete training.dataset.singleComponentToken;
  for(const node of training?.querySelectorAll('[data-single-component-hit]')||[]){delete node.dataset.singleComponentHit;delete node.dataset.componentSourceHit;}
  training?.querySelector('[data-action="profile-component-return"]')?.remove();
}
function markSingleComponentTraining(entry,question,training,returnInPlace=false){
  if(!training)return;
  clearSingleComponentTraining(training);
  const matches=new Set(drinkComponentReferences(entry,question.componentWords).trainingMatches);
  const field=training.querySelector('#training-field-ingredients');
  if(!field)return;
  const token=componentInspectionToken(entry,question,returnInPlace);if(token)training.dataset.singleComponentToken=token;
  for(const node of field.querySelectorAll('li'))if(matches.has(node.textContent)){node.dataset.componentSourceHit='true';node.dataset.singleComponentHit='true';}
  if(returnInPlace)field.insertAdjacentHTML('beforeend','<button type="button" class="text-button training-field-return" data-action="profile-component-return" aria-controls="compareComponentHeading">Back to paired wording ↑</button>');
}
function componentComparisonMarkup(entries,words,hasTraining){
  const single=entries.filter(entry=>getBuildSheet(entry)?.text);
  const cells=entries.map(entry=>{
    const sheet=getBuildSheet(entry),contrast=recipeQuestionScope(entry);
    const sources=componentComparisonRows(entry,words).map(({label,matches},i)=>'<p><strong>'+escapeHtml(label)+'</strong></p>'+(matches.length?comparisonLineList(matches,new Set()):'')+(i===1&&sheet?.text?'<p><a class="training-source-link" href="'+escapeAttribute(sheet.href)+'" target="_blank" rel="noopener noreferrer">Original training page '+sheet.page+' PDF ↗</a></p>':'')).join('');
    return '<div><p><strong>'+escapeHtml(entry.name)+'</strong></p>'+sources+(contrast?'<p class="comparison-hint">'+escapeHtml(contrast)+'</p>':'')+'</div>';
  }).join('');
  return '<section id="compareComponentReference" aria-labelledby="compareComponentHeading"><h5 id="compareComponentHeading" tabindex="-1" aria-describedby="compareComponentScope">Exact wording · '+escapeHtml(words)+'</h5><p id="compareComponentScope" class="comparison-hint">Recorded and original references are separate; not allergen verification. Missing mentions are not evidence of absence. Confirm current recipe.</p><div class="compare-columns">'+cells+'</div>'+(hasTraining?'<button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-build" aria-controls="compare-build-heading-ingredients">Open full original ingredient lines ↓</button>':single.length===1?'<button type="button" class="text-button training-product-note-jump" data-action="compare-open-single-build" data-profile-id="'+escapeAttribute(single[0].id)+'">Open separate original ingredient lines for '+escapeHtml(single[0].name)+' ↓</button>':'')+'</section>';
}
function comparisonIngredientMarkup(entries,hasTraining) {
  const question=exactNamedDrinkComparison(state.query),explicit=['ingredient-compare','component-compare'].includes(question?.unit)&&exactComparisonPairMatches(question,entries[0].id,entries[1].id);
  const componentWords=explicit&&question.unit==='component-compare'?question.componentWords:'';
  const component=componentWords?componentComparisonMarkup(entries,componentWords,hasTraining):'';
  if(!entries.some(entry=>entry.ingredients?.length)&&!explicit)return '';
  const shared=sharedComparisonWording(entries.map(entry=>entry.ingredients||[]));
  return `<div class="compare-row" id="compareIngredientRow"><h4 id="compareRecordedIngredientsHeading" tabindex="-1" aria-describedby="compareRecordedIngredientScope">Recorded ingredients</h4>
    ${component}
    <button type="button" class="text-button compare-return-overview" data-action="compare-return-recipe" aria-controls="compareHeading">Back to comparison top ↑</button>
    ${hasTraining&&!componentWords?'<button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-build" aria-controls="compareTraining">Original training builds ↓</button>':''}
    <p id="compareRecordedIngredientScope" class="comparison-hint">Recorded lists may be incomplete or describe different versions. Not allergen verification.${shared.size?' Same wording marks exact matching text in both lists, not equivalent recipes or quantities.':''}</p>
    <div class="compare-columns">${entries.map(entry=>{
      const contrast=getRecipeContrast(entry);
      const warning=contrast?.kind==='menu-warning'?`<p class="compare-menu-warning"><strong>Menu warning:</strong> ${escapeHtml(contrast.menu)} Confirm with the venue. <a href="${escapeAttribute(contrast.menuUrl)}" target="_blank" rel="noopener noreferrer">Menu ↗</a></p>`:'';
      return `<div><span class="comparison-sr">${escapeHtml(entry.name)}: </span>${entry.ingredients?.length?comparisonLineList(entry.ingredients,shared,componentWords):'<p>No ingredient list recorded. Not evidence of absence.</p>'}${warning}</div>`;
    }).join('')}</div></div>`;
}

// Only when both exact source pages exist; never compare an inferred build.
const TRAINING_REFERENCE_FIELDS = [
  ['ingredients', 'Ingredients as listed'],
  ['build', 'Build / batch pour as listed'],
  ['ice', 'Ice / method as listed'],
  ['presentation', 'Glass and garnish as listed'],
];
function exactBuildGap(entries,includeComponent=false){
  const question=exactNamedDrinkComparison(state.query);
  if(!(isOriginalComparison(question?.unit)||includeComponent&&question?.unit==='component-compare')||!exactComparisonPairMatches(question,entries[0]?.id,entries[1]?.id))return null;
  const available=entries.filter(entry=>getBuildSheet(entry)?.text),missing=entries.filter(entry=>!getBuildSheet(entry)?.text);
  return missing.length?{available,missing}:null;
}
function buildComparisonGapMarkup(entries){
  const gap=exactBuildGap(entries);if(!gap)return '';
  const available=gap.available[0];
  return `<section id="compareBuildGap" aria-labelledby="compareBuildGapTitle" class="compare-row"><h4 id="compareBuildGapTitle" tabindex="-1">Original comparison unavailable</h4><p class="comparison-hint">No two-source original comparison. Separate original training references are not confirmed current house recipes.</p><p>${gap.missing.map(entry=>escapeHtml(entry.name)+' · no exact original training page').join(' · ')}</p>${available?`<button type="button" class="text-button training-product-note-jump" data-action="compare-open-single-build" data-profile-id="${escapeAttribute(available.id)}">Open separate original for ${escapeHtml(available.name)} ↓</button>`:''}</section>`;
}
function comparisonTrainingMarkup(entries) {
  const sheets=entries.map(getBuildSheet);
  if(!sheets.every(sheet=>sheet?.text))return '';
  const question=exactNamedDrinkComparison(state.query),componentWords=question?.unit==='component-compare'&&exactComparisonPairMatches(question,entries[0].id,entries[1].id)?question.componentWords:'';
  const headers=entries.map((entry,i)=>{
    const sheet=sheets[i];
    const contrast=getRecipeContrast(entry);
    return `<div><strong>${escapeHtml(entry.name)}</strong>
      <p>Original training page ${sheet.page}${entry.menu?.status==='not-found'?' · Historical reference':''}${sheet.text.kind?' · '+escapeHtml(sheet.text.kind):''}</p>
      ${contrast?`<p>${escapeHtml(contrast.menu)} ${escapeHtml(contrast.confirm)} <a href="${escapeAttribute(contrast.menuUrl)}" target="_blank" rel="noopener noreferrer">Menu ↗</a></p>`:sheet.note?`<p>${escapeHtml(sheet.note)}</p>`:''}
      <a class="training-source-link" href="${escapeAttribute(sheet.href)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeAttribute(entry.name)} original training PDF">Original source PDF ↗</a></div>`;
  }).join('');
  const fields=TRAINING_REFERENCE_FIELDS.map(([key,label])=>({key,label,shared:sharedComparisonWording(sheets.map(sheet=>sheet.text[key]))}));
  return `<details id="compareTraining" class="compare-training"><summary>Compare original training builds</summary>
    <nav id="compareBuildFieldNavigation" aria-label="Jump to compared original field"><p id="compareBuildFieldScope" tabindex="-1" class="comparison-hint">Two original training pages · not confirmed current house recipes.</p><div class="training-field-jumps">${fields.map(({key})=>`<button type="button" class="text-button" id="compare-build-jump-${key}" data-action="compare-build-field-jump" data-field="${key}" aria-controls="compare-build-heading-${key}">${escapeHtml(TRAINING_FIELDS[key])} ↓</button>`).join('')}</div></nav>
    <button type="button" class="text-button compare-return-overview" data-action="compare-return-recipe" aria-controls="compareHeading">Back to comparison top ↑</button>
    ${entries.some(entry=>entry.ingredients?.length)?'<button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-recorded" aria-controls="compareIngredientRow">Recorded ingredients ↑</button>':''}
    <p class="comparison-hint">These transcriptions are not confirmed current house recipes. Ingredient measures and batch pours are separate; batch preparation may not be included. Confirm current service instructions. Not allergen verification.${fields.some(field=>field.shared.size)?' Same wording marks exact matching text in the same field on both pages, not equivalent recipes.':''}</p>
    <div class="compare-columns compare-build-sources">${headers}</div>
    ${fields.map(({key,label,shared})=>`<section class="compare-build-field" data-build-field="${key}"><h4 id="compare-build-heading-${key}" tabindex="-1" aria-describedby="compareBuildFieldScope">${label}</h4><button type="button" class="text-button training-field-return" data-action="compare-build-field-return" data-field="${key}" aria-controls="compareBuildFieldNavigation">Back to fields ↑</button><div class="compare-columns">${entries.map((entry,i)=>`<div><span class="comparison-sr">${escapeHtml(entry.name)}: </span>${comparisonLineList(sheets[i].text[key],shared,key==='ingredients'?componentWords:'')}</div>`).join('')}</div>${key==='ingredients'&&componentWords?'<button type="button" class="text-button compare-return-overview" data-action="compare-component-return" aria-controls="compareComponentHeading">Back to exact wording ↑</button>':''}</section>`).join('')}
    <button type="button" class="text-button compare-return-overview" data-action="compare-return-recipe" aria-controls="compareHeading">Back to comparison top ↑</button>
    </details>`;
}

function validCompareDish(choice) {
  if (choice==='library' || choice==='all') return choice;
  if(typeof choice==='string'&&choice.startsWith('table:')){
    const origin=state.entries.find(entry=>entry.id===state.selectedId);
    return (sharedComparisonContext(origin)?.id===choice||pendingSharedComparisonKey(origin)===choice)?choice:'library';
  }
  if (typeof choice==='string' && choice.length<=200 &&
      (state.foodUnavailable || state.food.some(dish=>dish.id===choice && dish.status==='listed'))) return choice;
  return 'library';
}
function locallyChosenComparisonDish(choice){return Boolean(choice&&choice!=='library'&&choice!=='before-comparison'&&choice!=='all'&&!String(choice).startsWith('table:'));}
function comparisonDishId(choice) {
  return choice==='library'||choice==='before-comparison'?state.dish:choice==='all'||String(choice).startsWith('table:')?'':choice;
}
function compareDishControlMarkup() {
  return `<div id="compareDishControl" class="compare-dish-control">
    <label for="compareDishSelect">Compare pairing for a dish</label>
    <select class="select-control" id="compareDishSelect" aria-describedby="compareDishHint"></select>
    <p id="compareDishHint" class="comparison-hint">Only this comparison changes; the library dish stays the same. Suggestions are editorial references, not tested matches.</p>
  </div>`;
}
function updateCompareDishControl(output,left,right) {
  const select=output.querySelector('#compareDishSelect');
  const control=output.querySelector('#compareDishControl');
  if (!select || !control) return;
  const choice=validCompareDish(output.dataset.compareDish);
  output.dataset.compareDish=choice;
  const libraryDish=state.food.find(dish=>dish.id===state.dish);
  const leftIds=new Set((left.pairings?.restaurant||[]).map(pair=>pair.dishId));
  const rightIds=new Set((right.pairings?.restaurant||[]).map(pair=>pair.dishId));
  const groups=[['Both drinks',[]],[`Only ${left.name}`,[]],[`Only ${right.name}`,[]]];
  for (const dish of state.food.filter(d=>d.status==='listed').sort((a,b)=>a.name.localeCompare(b.name))) {
    const a=leftIds.has(dish.id),b=rightIds.has(dish.id);
    if (a||b) groups[a&&b?0:a?1:2][1].push(dish);
  }
  const nameWithService=dish=>dish.name+(pairedDishService(dish.id)?' · '+dish.service:'');
  const option=(value,label)=>`<option value="${escapeAttribute(value)}">${escapeHtml(label)}</option>`;
  const current=state.food.find(dish=>dish.id===choice);
  const shared=sharedComparisonContext(left),pending=pendingSharedComparisonKey(left);
  const markup=option('library',libraryDish?`Library: ${nameWithService(libraryDish)}`:'Library: all suggestions')+
    (shared?option(shared.id,'Both selected dishes'):pending&&choice===pending?option(pending,'Both selected dishes · unavailable'):'')+
    (libraryDish||choice==='all'?option('all','All recorded suggestions'):'')+
    // Retain a chosen dish across a changed comparison, even if neither new
    // reference has a suggestion for it. Absence is not incompatibility.
    (current&&!leftIds.has(choice)&&!rightIds.has(choice)?option(choice,`Selected: ${nameWithService(current)}`):'')+
    groups.filter(([,items])=>items.length).map(([label,items])=>
      `<optgroup label="${escapeAttribute(label+' · '+items.length)}">${items.map(dish=>option(dish.id,nameWithService(dish))).join('')}</optgroup>`).join('');
  if (select.dataset.options!==markup) {select.dataset.options=markup;select.innerHTML=markup;}
  select.value=choice;
  select.disabled=state.foodUnavailable;
  control.hidden=!state.foodUnavailable && !libraryDish && !current && !groups.some(([,items])=>items.length);
  const jump=output.querySelector('[data-action="compare-jump-pairings"]');
  const back=output.querySelector('[data-action="compare-return-overview"]');
  const hasPairing=Boolean(libraryDish||current||leftIds.size||rightIds.size);
  const activeDish=state.food.find(dish=>dish.id===comparisonDishId(choice));
  if(jump){
    jump.hidden=!hasPairing;
    jump.textContent=shared&&choice===shared.id?'Jump to both dishes ↓':activeDish?'Jump to '+activeDish.name+' pairing ↓':'Jump to food pairing suggestions ↓';
  }
  if(back)back.hidden=!hasPairing;
  output.querySelector('#compareDishHint').textContent=state.foodUnavailable
    ? 'Dish details are currently unavailable; recorded pairing names remain below.'
    : 'Only this comparison changes; the library dish stays the same. Suggestions are editorial references, not tested matches.'+(choice==='library'&&legacyDishMessage()?' '+legacyDishMessage():'');
}
function refreshComparisonDish(output) {
  const left=state.entries.find(item=>item.id===state.selectedId);
  const right=state.entries.find(item=>item.id===output.dataset.compareId);
  const row=output.querySelector('#comparePairingRow');
  if (!left || !right || !row || output.hidden) return;
  output.dataset.compareDish=validCompareDish(output.dataset.compareDish);
  const markup=comparisonPairingMarkup(output.dataset.compareDish,[left,right]);
  const template=document.createElement('template');template.innerHTML=markup;const next=template.content.firstElementChild;
  // In a still-unselected overview, menu repair must not close a list or replace its focused summary.
  restoreComparisonPairingOpen(next,comparisonPairingOpen(row));
  const back=next.querySelector('[data-action="compare-return-overview"]');
  if(back)back.hidden=Boolean(row.querySelector('[data-action="compare-return-overview"]')?.hidden);
  // The contextual study action is not part of the pairing evidence.
  // Compare the source rows without it, retaining the real action if a
  // selected dish or optional menu recovery requires replacing the row.
  const slot=row.querySelector('#compareStudyPrepareSlot');
  const evidenceRow=slot?row.cloneNode(true):row;
  if(slot)evidenceRow.querySelector('#compareStudyPrepareSlot')?.remove();
  if(!evidenceRow.isEqualNode(next)){
    const active=document.activeElement;const side=active?.closest('[data-compare-pair-list]')?.dataset.comparePairList;
    const heading=active===row.querySelector('h4');
    const returning=active===row.querySelector('[data-action="compare-return-overview"]');
    if(slot){
      if(slot.contains(active))output.querySelector('#compareDishSelect')?.focus({preventScroll:true});
      output.querySelector('.compare-output-heading')?.after(slot);
    }
    row.replaceWith(next);
    if(side==='left'||side==='right') (next.querySelector('[data-compare-pair-list="'+side+'"] > summary')||next.querySelector('h4')).focus({preventScroll:true});
    else if(heading||returning) (returning&&back&&!back.hidden?back:next.querySelector('h4')).focus({preventScroll:true});
  }
  updateCompareDishControl(output,left,right);
  refreshComparisonStudyShortcut(output,left,right);
}

function comparisonStudyButtonMarkup(choice){
  return choice?`<button type="button" class="text-button compare-study-prepare compare-pairing-jump" data-action="compare-study-prepare" data-query="${escapeAttribute(choice.query)}" data-right="${escapeAttribute(choice.right)}" data-dish="${escapeAttribute(choice.dish||'')}">Prepare ${escapeHtml(choice.label)} study (2)</button>`:'';
}
// A direct named source question can land far below the comparison overview.
// Keep one prepare action beside its exact source heading instead
// of asking the reader to scroll several screens back to the overview.
function positionComparisonStudyShortcut(output,slot,choice,left,right){
  const question=exactNamedDrinkComparison(state.query);
  const unit=choice&&exactComparisonPairMatches(question,left.id,right.id)?question.unit:'';
  const original=originalCompareField(unit);
  const heading=choice?.dish?'#comparePairingRow h4':['abv-compare','proof-compare'].includes(unit)?'#compareStrengthHeading':unit==='price-compare'?'#compareMenuPriceHeading':primaryCompareStage(unit)?'#compareTastingStart':independentCompareStage(unit)?'#compareIndependentTastingTitle':
    original&&output.querySelector('#compareTraining')?.open?'#compare-build-heading-'+original:'';
  const anchor=(heading&&output.querySelector(heading))||output.querySelector('.compare-output-heading');
  // Preserve the established uninterrupted price and sample reading order.
  // The single action precedes these headings; other sections keep it after.
  if(anchor?.matches('#compareMenuPriceHeading,#compareIndependentTastingTitle')){
    if(anchor.previousElementSibling!==slot)anchor.before(slot);
  }else if(anchor&&anchor.nextElementSibling!==slot)anchor.after(slot);
}
function refreshCurrentComparisonStudyShortcut(){
  if(!originalCompareField(exactNamedDrinkComparison(state.query)?.unit))return;
  const output=elements.profilePanel.querySelector('#compareOutput');
  if(!output||output.hidden)return;
  const left=state.entries.find(row=>row.id===state.selectedId),right=state.entries.find(row=>row.id===output.dataset.compareId);
  if(left&&right)refreshComparisonStudyShortcut(output,left,right);
}
function refreshComparisonStudyShortcut(output,left,right){
  const slot=output.querySelector('#compareStudyPrepareSlot');if(!slot)return;
  const choice=!studyRound&&!searchTimer&&!searchComposing?comparisonStudyProspect(left,right,state,comparisonDishId(output.dataset.compareDish),locallyChosenComparisonDish(output.dataset.compareDish)):null;
  const button=slot.querySelector('[data-action="compare-study-prepare"]');
  const same=!choice&&!button||choice&&button?.dataset.query===choice.query&&button.dataset.right===choice.right&&button.dataset.dish===(choice.dish||'');
  const focused=slot.contains(document.activeElement);
  if(focused&&!same)output.querySelector('#compareDishSelect')?.focus({preventScroll:true});
  positionComparisonStudyShortcut(output,slot,choice,left,right);
  if(same){if(focused&&button&&document.activeElement!==button)button.focus({preventScroll:true});return;}
  slot.innerHTML=comparisonStudyButtonMarkup(choice);slot.hidden=!choice;
}

// Preserve the exact existing strength display. Only numeric product
// references receive an evidence status; recipe/vintage/other scopes retain
// their original text. A linked source is never presented as venue evidence.
function comparisonStrengthMarkup(entries,strength){
  const numeric=entries.some(entry=>strengthScope(entry.strength)==='reference');
  const cells=entries.map(entry=>{
    const value=`<p><span class="comparison-sr">${escapeHtml(entry.name)}: </span>${escapeHtml(strength(entry))}</p>`;
    if(strengthScope(entry.strength)!=='reference')return `<div>${value}</div>`;
    const {status,label,source}=productStrengthEvidenceInfo(entry);
    const link=source?`<a class="training-source-link" href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer" aria-label="Read ${status==='label-check'?'conditional reference':'matching strength'} source for ${escapeAttribute(entry.name)} (opens in new tab)">${status==='label-check'?'Reference source':'Strength source'} ↗</a>`:'';
    return `<div data-strength-evidence="${status}">${value}<p class="compare-strength-status">${escapeHtml(label)}</p>${link}</div>`;
  }).join('');
  const question=exactNamedDrinkComparison(state.query),difference=question&&!question.practice&&['abv-compare','proof-compare'].includes(question.unit)&&exactComparisonPairMatches(question,entries[0].id,entries[1].id)?exactNumericComparisonAnswer(entries[0],entries[1],question.unit,question.direction).difference:'';
  const general=!question||!question.unit&&exactComparisonPairMatches(question,entries[0].id,entries[1].id);
  const manualDifferences=general?['abv-compare','proof-compare'].map(unit=>exactNumericComparisonAnswer(entries[0],entries[1],unit).difference).filter(Boolean):[];
  const manualDifference=manualDifferences.length?'<p id="compareManualStrengthDifference" class="comparison-hint">'+escapeHtml(manualDifferences.join(' · '))+'</p>':'';
  return `<div class="compare-row" id="compareStrengthReference"><h4 id="compareStrengthHeading" tabindex="-1">Strength reference</h4><div class="compare-columns">${cells}</div>${difference?'<p id="compareStrengthDifference" class="comparison-hint">'+escapeHtml(difference)+'</p>':''}${manualDifference}${numeric?'<p class="compare-strength-caveat">Product references, not verified venue strength or serving size.</p>':''}<button type="button" class="text-button compare-return-overview" data-action="compare-return-strength" aria-controls="compareHeading">Back to comparison top ↑</button></div>`;
}

// Keep material verification alongside the compared reference strengths.
// Only flagged profiles appear; each retains its own latest review and
// primary source links without substituting the separate sample notes.
function comparisonConfirmationMarkup(entries){
  const flagged=entries.filter(hasMaterialServiceEvidence);
  if(!flagged.length)return '';
  return `<details id="compareConfirmation" class="compare-confirmation">
    <summary id="compareConfirmationSummary">Confirm before recommending · ${flagged.length} drink${flagged.length===1?'':'s'}</summary>
    <p class="service-scope">Primary review evidence, not confirmation of current venue bottles, recipes or availability.</p>
    ${flagged.map(entry=>{
      const review=entry.research.flavorCheck,{current,unmatched}=partitionSources(entry.research);
      const contrast=getRecipeContrast(entry);
      return `<article class="compare-confirmation-entry"><h5>${escapeHtml(entry.name)}</h5>
        <p class="source-review-status">${escapeHtml(reviewStatusLabel(review.status))} · ${escapeHtml(review.checkedAt||'Date not recorded')}</p>
        ${contrast?.confirm?`<p>${escapeHtml(contrast.confirm)}</p>`:''}
        ${recordedStrengthConflict(entry)?'<p>Check the served package or keg before stating ABV.</p>':''}
        ${review.summary?`<p>${escapeHtml(review.summary)}</p>`:''}
        ${current.length?sourceListMarkup(current):'<p>No matching dated source records for this review.</p>'}
        ${unmatched.length?'<p class="source-limit">Some listed evidence URLs do not have a dated source record for this review.</p>':''}
      </article>`;
    }).join('')}
    <button type="button" class="text-button compare-confirmation-close" data-action="compare-confirmation-close" aria-controls="compareConfirmation">Close checks &amp; return ↑</button>
  </details>`;
}
function showComparison(id, {restoring=false,dishChoice,trainingOpen,confirmationOpen,pairingOpen} = {}) {
  if(!restoring)clearSingleComponentTraining(elements.profilePanel.querySelector('#profileTraining'));
  const left = state.entries.find(item => item.id === state.selectedId);
  const right = state.entries.find(item => item.id === id);
  const output = elements.profilePanel.querySelector('#compareOutput');
  if (!left || !right || left.id === right.id || !output) return;
  if(output.dataset.compareId!==id&&elements.profilePanel.querySelector('#shareLink label')?.textContent==='Comparison link')elements.profilePanel.querySelector('#shareLink').hidden=true;
  const shared=sharedComparisonContext(left);
  const activeShared=shared&&elements.profilePanel.querySelector('#compareResults')?.dataset.dishScope===shared.id;
  const defaultChoice=output.dataset.compareDish&&output.dataset.compareDish!=='library'?output.dataset.compareDish:activeShared?shared.id:'library';
  const choice=validCompareDish(dishChoice ?? defaultChoice);
  const pairListsOpen=pairingOpen??(output.dataset.compareId===id?comparisonPairingOpen(output):[]);
  const checksOpen=confirmationOpen??(output.dataset.compareId===id&&Boolean(output.querySelector('#compareConfirmation')?.open));
  const buildsOpen=trainingOpen??(output.dataset.compareId===id&&Boolean(output.querySelector('#compareTraining')?.open));
  const list = values => values?.length ? values.join(' · ') : 'Not documented';
  const contexts=new Map([left,right].map(entry=>[entry.id,tastingEvidenceContext(entry)]));
  const sensory=(entry,value)=>contexts.get(entry.id)?.kind==='context' && value!=='Not documented'?'Recorded context only: '+value:value;
  const strength = entry => [[formatStrength(entry.strength) || 'Not published',strengthScope(entry.strength)==='reference'&&Number.isFinite(entry.strength.proof)?entry.strength.proofDisplay||entry.strength.proof+' proof':''].filter(Boolean).join(' · '), entry.strength?.note].filter(Boolean).join(' — ');
  const tastingRows = [
    ['Palate', entry => sensory(entry,list(entry.tasting?.flavor))],
    ['Aroma', entry => sensory(entry,list(entry.tasting?.aroma))],
    ['Body', entry => sensory(entry,entry.tasting?.body || 'Not documented')],
    ['Finish', entry => sensory(entry,entry.tasting?.finish || 'Not documented')],
  ];
  // Only a material exact menu qualification moves this existing row.
  // Keep ordinary comparisons, tasting order and strength references intact.
  const menuQualifier=[left,right].map(getWhiskeyMenuAvailabilityQualifier).find(Boolean);
  const menuSource=menuQualifier?`<a id="compareAvailabilitySource" class="training-source-link compare-availability-source" href="${escapeAttribute(menuQualifier.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Read menu availability source checked ${escapeAttribute(menuQualifier.checkedAt)} (opens in a new tab)">Menu availability source ↗</a>`:'';
  const serviceMarkup=comparisonRowMarkup(['Evidence and availability', entry=>[entry.research?.profileLevel,entry.research?.ambiguityStatus,comparisonMenuAvailability(entry)].filter(Boolean).join(' — '),'compareMenuEvidence','',menuSource],[left,right]);
  const independentCount=[left,right].filter(getIndependentTastingReference).length;
  const priceMarkup=comparisonMenuPriceMarkup([left,right]);
  const trainingMarkup=comparisonTrainingMarkup([left,right]);
  const ingredientMarkup=comparisonIngredientMarkup([left,right],Boolean(trainingMarkup));
  const tastingQuestion=exactNamedDrinkComparison(state.query);
  const directTasting=exactComparisonPairMatches(tastingQuestion,left.id,right.id)?primaryCompareStage(tastingQuestion.unit):'';
  const directIndependent=exactComparisonPairMatches(tastingQuestion,left.id,right.id)?independentCompareStage(tastingQuestion.unit):'';
  const prepareStudy=!studyRound&&!searchTimer&&!searchComposing?comparisonStudyProspect(left,right,state,comparisonDishId(choice),locallyChosenComparisonDish(choice)):null;
  const studyMarkup=comparisonStudyButtonMarkup(prepareStudy);
  output.innerHTML = `<div class="compare-output-heading"><h3 id="compareHeading" tabindex="-1">Drink comparison</h3><div class="compare-output-actions"><button type="button" class="text-button" data-action="share-comparison">Share comparison</button><button class="text-button" data-action="compare-clear">Clear comparison</button></div></div>
    <div id="compareStudyPrepareSlot"${studyMarkup?'':' hidden'}>${studyMarkup}</div>
    ${buildComparisonGapMarkup([left,right])}
    <button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-strength" aria-controls="compareStrengthReference">Jump to strength references ↓</button>
    <button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-pairings" aria-controls="comparePairingRow" hidden>Jump to food pairing suggestions ↓</button>
    ${priceMarkup?'<button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-price" aria-controls="compareMenuPriceReference">Jump to menu prices ↓</button>':''}
    ${independentCount?`<button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-tasting" aria-controls="compareIndependentTasting">Jump to additional tasting (${independentCount} reference${independentCount===1?'':'s'}) ↓</button>`:''}
    ${trainingMarkup||ingredientMarkup?`<button type="button" class="text-button compare-pairing-jump" data-action="compare-jump-recipe" aria-controls="${trainingMarkup?'compareTraining':'compareIngredientRow'}">Jump to ${trainingMarkup?'original training builds':'recorded ingredients'} ↓</button>`:''}
    <div class="compare-columns compare-name-row"><div><strong>${escapeHtml(left.name)}</strong>${tastingEvidenceScopeMarkup(contexts.get(left.id))}</div><div><strong>${escapeHtml(right.name)}</strong>${tastingEvidenceScopeMarkup(contexts.get(right.id))}<button type="button" class="text-button compare-open-profile" data-action="compare-open-profile" data-profile-id="${escapeAttribute(right.id)}" aria-label="Open ${escapeAttribute(right.name)} profile">Open profile ↗</button></div></div>
    ${comparisonSharedPalateMarkup([left,right],contexts)}
    ${tastingRows.map(row=>directTasting===row[0]?directPrimaryTastingMarkup([left,right],row[1],contexts,row[0]):comparisonRowMarkup(row,[left,right])).join('')}
    ${comparisonStrengthMarkup([left,right],strength)}
    ${comparisonConfirmationMarkup([left,right])}
    ${menuQualifier?serviceMarkup:''}
    ${priceMarkup}
    ${comparisonIndependentTastingMarkup([left,right],directIndependent)}
    ${ingredientMarkup}
    ${trainingMarkup}
    ${compareDishControlMarkup()}${comparisonPairingMarkup(choice,[left,right])}
    ${menuQualifier?'':serviceMarkup}
    <p class="comparison-hint">These are reference notes and conditional editorial pairings, not a firsthand tasting or restaurant endorsement.</p>`;
  output.hidden = false;
  output.dataset.compareId=id;
  output.dataset.compareDish=choice;
  const checks=output.querySelector('#compareConfirmation');
  if(checks)checks.open=checksOpen===true;
  const builds=output.querySelector('#compareTraining');
  if(builds)builds.open=Boolean(buildsOpen);
  positionComparisonStudyShortcut(output,output.querySelector('#compareStudyPrepareSlot'),prepareStudy,left,right);
  restoreComparisonPairingOpen(output,pairListsOpen);
  updateCompareDishControl(output,left,right);
  if (!restoring) {
    refreshCompareCandidateScope({followChoice:true});
    output.querySelector('#compareHeading').focus();
    checkpointComparisonPosition();
  }
}

function clearComparison() {
  clearSingleComponentTraining(elements.profilePanel.querySelector('#profileTraining'));
  const output = elements.profilePanel.querySelector('#compareOutput');
  if (!output) return;
  if(elements.profilePanel.querySelector('#shareLink label')?.textContent==='Comparison link')elements.profilePanel.querySelector('#shareLink').hidden=true;
  output.hidden = true;
  output.innerHTML = '';
  delete output.dataset.compareId;
  delete output.dataset.compareDish;
  refreshCompareCandidateScope({followChoice:true});
  elements.profilePanel.querySelector('#compareSearch')?.focus();
  checkpointComparisonPosition();
}

function tastingEvidenceContext(entry) {
  const summary=tastingSummary(entry);
  if(summary.label==='Reference needs confirmation')return {kind:'context',label:'Recorded context only · specific tasting not established',scope:entry.research?.profileLevel||''};
  if(summary.label.startsWith('Conditional reference'))return {kind:'conditional',label:'Conditional reference',scope:summary.scope};
  if(summary.label==='Style expectation')return {kind:'style',label:'Style expectation',scope:summary.scope};
  if(['Cocktail','Mocktail'].includes(entry.family))return {kind:'recipe',label:'Ingredient-based expectation',scope:''};
  return null;
}
function tastingEvidenceScopeMarkup(context) {
  return context?`<p class="tasting-evidence-scope"><strong>${escapeHtml(context.label)}</strong>${context.scope?' · '+escapeHtml(context.scope):''}</p>`:'';
}

function independentTastingBody(entry,reference,includeScope=true,afterAnswer="",directCompare=false) {
  return `<p class="service-scope">${directCompare?"":escapeHtml(reference.sourceName)+" · "}${escapeHtml(reference.dateLabel)}</p>
    ${reference.rows.map(row=>`<p><strong>${escapeHtml(row.stage)}:</strong> ${escapeHtml(row.line)}</p>`).join('')}
    <p class="service-scope">${includeScope?'Reference tasting only, not confirmation of the current venue bottle. ':''}${directCompare?escapeHtml(reference.sourceName)+" · ":""}Source checked ${reference.checkedAt}.</p>
    ${afterAnswer}<a class="training-source-link" href="${escapeAttribute(reference.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(reference.sourceName)} independent tasting review for ${escapeAttribute(entry.name)} (opens in new tab)">Read the tasting review ↗</a>`;
}

// Existing catalog/compare entry points share the exact same detected stage
// and stable partition; no source rows are rewritten or hidden.
function selectedReviewStage(){
  return additionalTastingSelected()&&state.tastingStage!==ADDITIONAL_TASTING_SCOPE?state.tastingStage:'';
}
function prioritizeReviewStage(entry,reference,stage){
  if(!reference||!stage)return reference;
  const fields=tastingMatchLines(entry,'',stage);
  if(!fields.length)return reference;
  const isSelected=row=>fields.some(field=>field.field===row.stage&&field.line===row.line);
  return {...reference,rows:[...reference.rows.filter(isSelected),...reference.rows.filter(row=>!isSelected(row))]};
}
const REFERENCE_EXPLORE_STAGES=['Additional palate / texture','Additional aroma','Additional finish'];
const referenceExploreCache=new WeakMap();
function referenceExploreKey(entry){
  const ref=getIndependentTastingReference(entry);
  return ref?studyFingerprint(JSON.stringify([ref.sourceUrl,ref.dateLabel,ref.rows])):'';
}
function referenceExploreDish(entry){
  if(!entry||state.foodUnavailable||state.pendingDish||!state.dish||!entry.pairings?.restaurant?.some(pair=>pair.dishId===state.dish))return null;
  return state.food.find(dish=>dish.id===state.dish&&dish.status==='listed')||null;
}
function referenceExploreScopeParts(scope=''){
  if(typeof scope!=='string')return null;
  if(!scope)return [];
  const parts=scope.split('|');
  return parts.length<=2&&parts.every(Boolean)&&new Set(parts).size===parts.length?parts:null;
}
function referenceExploreScopes(entry){
  const dish=referenceExploreDish(entry);
  if(!dish)return [];
  const table=history.length>=2?tableProfileSecondary(entry):null;
  return [{id:dish.id,name:dish.name,label:'Keep dish'},
    ...(table?[{id:dish.id+'|'+table.dish.id,name:dish.name+' and '+table.dish.name,label:'Keep both dishes'}]:[])];
}
function referenceExploreChoices(entry,stage,scope=''){
  const parts=referenceExploreScopeParts(scope);
  if(!entry||!parts||!REFERENCE_EXPLORE_STAGES.includes(stage))return [];
  let cache=referenceExploreCache.get(entry);
  if(!cache){cache=new Map();referenceExploreCache.set(entry,cache);}
  const key=JSON.stringify([stage,scope]);
  if(!cache.has(key))cache.set(key,referenceExplorationOptions(state.entries,entry,stage,...parts));
  return cache.get(key);
}
function referenceExploreGroups(entry,selectedStage,scope=''){
  const stages=[...REFERENCE_EXPLORE_STAGES].sort((a,b)=>Number(b===selectedStage)-Number(a===selectedStage));
  return stages.map(stage=>({stage,choices:referenceExploreChoices(entry,stage,scope)})).filter(group=>group.choices.length);
}
function referenceExploreScopeMarkup(entry,available){
  if(!available.length)return '';
  return `<label class="reference-explore-scope"><span>Review search scope</span><select id="referenceExploreScope" aria-describedby="referenceExploreScopeNote"><option value="">All ${escapeHtml(entry.family)}</option>${available.map(option=>`<option value="${escapeAttribute(option.id)}"${referenceExploreGroups(entry,'',option.id).length?'':' disabled'}>${escapeHtml(option.label)}</option>`).join('')}</select></label>`;
}
function referenceExploreScopeText(entry,available,scope=''){
  const selected=available.find(option=>option.id===scope);
  const primary=available[0],both=available[1];
  const text=selected
    ? 'Search '+entry.family+' independent reviews with recorded pairing suggestions for '+selected.name+' at the same stage. Other filters are cleared.'+(selected===both?' Shared results are shown first; the main catalog still uses the first dish only.':'')
    : 'Search all '+entry.family+' independent reviews at the same recorded stage, not just current filters.'+
      (primary?(referenceExploreGroups(entry,'',primary.id).length?' Selected dish: '+primary.name+'.':' No other matching word shortcuts with a pairing for '+primary.name+'.'):'')+
      (both?(referenceExploreGroups(entry,'',both.id).length?' Or keep both selected dishes.':' No other exact word shortcuts for both dishes.'):'' );
  return text+' Counts include this profile. Matches are recorded words, not identical tastes or venue-bottle confirmation.';
}
function referenceExploreGroupsMarkup(entry,stage,scope=''){
  const groups=referenceExploreGroups(entry,stage,scope);
  const dishName=(referenceExploreScopeParts(scope)||[]).map(id=>state.food.find(d=>d.id===id)?.name||'').filter(Boolean).join(' and ');
  if(!groups.length)return '<p class="service-scope">No exact word shortcuts in this scope. Choose another scope if available.</p>';
  return groups.map(({stage,choices})=>`<h4>${escapeHtml(stage)}</h4><div class="palate-exploration__choices">${choices.map(({note,count})=>`<button type="button" data-action="browse-reference-note" data-note="${escapeAttribute(note)}" data-stage="${escapeAttribute(stage)}" data-reference-dish="${escapeAttribute(scope)}" aria-label="${escapeAttribute(note+', '+count+' profiles, '+stage.toLowerCase()+(dishName?', pairing suggestions for '+dishName:''))}"><span>${escapeHtml(note)}</span> <small>${count} profiles</small></button>`).join('')}</div>`).join('');
}
function referenceExploreMarkup(entry,selectedStage){
  if(studyRound)return '';
  const available=referenceExploreScopes(entry);
  if(!referenceExploreGroups(entry,selectedStage).length&&!available.some(option=>referenceExploreGroups(entry,selectedStage,option.id).length))return '';
  const key=referenceExploreKey(entry);
  return `<details id="profileAdditionalExplore" class="palate-exploration" data-reference-key="${escapeAttribute(key)}" data-reference-stage="${escapeAttribute(selectedStage||'')}" data-reference-dish="" data-reference-available-dish="${escapeAttribute(JSON.stringify(available.map(option=>option.id)))}">
    <summary>Find drinks with matching review notes</summary>
    <div class="reference-explore-scope-control">${referenceExploreScopeMarkup(entry,available)}</div>
    <p class="service-scope" id="referenceExploreScopeNote">${escapeHtml(referenceExploreScopeText(entry,available))}</p>
    <div class="reference-explore-groups">${referenceExploreGroupsMarkup(entry,selectedStage)}</div>
  </details>`;
}
function setReferenceExploreDish(details,entry,scope,available=referenceExploreScopes(entry)){
  if(!details||details.dataset.referenceKey!==referenceExploreKey(entry)||scope&&(!available.some(option=>option.id===scope)||!referenceExploreGroups(entry,'',scope).length))return false;
  const changed=details.dataset.referenceDish!==scope, select=details.querySelector('#referenceExploreScope');
  if(scope&&!select)return false;
  if(select)select.value=scope;
  details.dataset.referenceDish=scope;
  details.querySelector('#referenceExploreScopeNote').textContent=referenceExploreScopeText(entry,available,scope);
  if(changed)details.querySelector('.reference-explore-groups').innerHTML=referenceExploreGroupsMarkup(entry,details.dataset.referenceStage,scope);
  return true;
}
function clearReferenceExplorePending(details){
  if(!details)return;
  delete details.dataset.referencePendingDish;delete details.dataset.referencePendingNote;delete details.dataset.referencePendingStage;
}
function restoreReferenceExplorePosition(entry,position){
  const details=elements.profilePanel.querySelector('#profileAdditionalExplore');
  if(!details||details.dataset.referenceKey!==position?.referenceExploreKey)return;
  const scope=position.referenceExploreDish||'';
  const [dish='',second='']=referenceExploreScopeParts(scope)||[];
  if(dish&&state.pendingDish===dish&&state.foodUnavailable&&
     (!second||tablePairing?.primary===dish&&tablePairing.second===second&&tablePairing.open&&returnOrigin?.kind==='table-pairing'&&returnOrigin.dish===dish&&returnOrigin.second===second)){
    // Keep the scope private until all exact listed dishes have resolved.
    details.dataset.referencePendingDish=scope;
    details.dataset.referencePendingNote=position.referenceExploreNote||'';
    details.dataset.referencePendingStage=position.referenceExploreStage||'';
  }else if(scope)setReferenceExploreDish(details,entry,scope);
  details.open=Boolean(position.referenceExploreOpen||position.referenceExploreNote);
}
function refreshReferenceExploreFoodContext(entry){
  if(studyRound)return;
  const source=elements.profilePanel.querySelector('#profileIndependentTasting');
  if(!source)return;
  let details=source.querySelector('#profileAdditionalExplore');
  const available=referenceExploreScopes(entry);
  if(!details){
    const markup=referenceExploreMarkup(entry,selectedReviewStage());
    if(markup){source.insertAdjacentHTML('beforeend',markup);details=source.querySelector('#profileAdditionalExplore');}
    else return;
  }
  if(details.dataset.referenceKey!==referenceExploreKey(entry))return;
  const pending=details.dataset.referencePendingDish||'';
  const current=details.dataset.referenceDish||'';
  const availableIds=available.map(option=>option.id);
  const availableKey=JSON.stringify(availableIds);
  if(details.dataset.referenceAvailableDish!==availableKey){
    details.querySelector('.reference-explore-scope-control').innerHTML=referenceExploreScopeMarkup(entry,available);
    details.dataset.referenceAvailableDish=availableKey;
  }
  const target=availableIds.includes(pending)?pending:availableIds.includes(current)?current:'';
  const restored=setReferenceExploreDish(details,entry,target,available);
  if(!restored)setReferenceExploreDish(details,entry,'',available);
  clearReferenceExplorePending(details);
}
function independentTastingMarkup(entry) {
  const reference=getIndependentTastingReference(entry);
  if(!reference)return '';
  const namedStage=studyRound?.mode==='reference'&&studyRound.revealed&&studyRound.cards[studyRound.index]?.id===entry.id?namedIndependentStudyPair()?.stage:'';
  const stage=namedStage?(namedStage===ADDITIONAL_TASTING_SCOPE?'':namedStage):selectedReviewStage();
  const prioritized=prioritizeReviewStage(entry,reference,stage);
  const stageLabel=prioritized!==reference?stage.slice('Additional '.length):'';
  return `<aside class="tasting-reference-note" id="profileIndependentTasting" tabindex="-1" data-independent-tasting aria-label="Additional independent tasting reference">
    <h3>Additional independent tasting${stageLabel?' · '+escapeHtml(stageLabel)+' first':''}</h3>
    ${independentTastingBody(entry,prioritized)}
    <button type="button" class="text-button tasting-reference-return" data-profile-section="profileService" data-service-tasting-return aria-controls="profileService">Back to service brief ↑</button>
    ${referenceExploreMarkup(entry,stage)}
  </aside>`;
}

// Extra dated sample observations sit beside each other, never replacing
// the primary catalog tasting rows, strength, or selection filters.
function comparisonIndependentTastingMarkup(entries,directStage='') {
  const refs=entries.map(getIndependentTastingReference);
  if(!refs.some(Boolean)&&!directStage)return '';
  const stage=directStage?(directStage===ADDITIONAL_TASTING_SCOPE?'':directStage):selectedReviewStage();
  const prioritized=refs.map((ref,i)=>prioritizeReviewStage(entries[i],ref,stage));
  const requestedStage=stage?stage.slice('Additional '.length):'';
  const stageLabel=prioritized.some((ref,i)=>ref!==refs[i])?requestedStage:'';
  const allRecorded=refs.every((ref,i)=>!ref||prioritized[i]!==ref);
  const back='<button type="button" class="text-button compare-return-overview" data-action="compare-return-tasting" aria-controls="compareHeading">Back to comparison top ↑</button>';
  const first=stageLabel?stageLabel[0].toUpperCase()+stageLabel.slice(1):"";
  const title=directStage?(requestedStage?"Independent "+requestedStage:"Independent tastings"):"Additional independent tastings";
  return `<section id="compareIndependentTasting" class="compare-independent-tasting" aria-labelledby="compareIndependentTastingTitle">
    <h4 id="compareIndependentTastingTitle" tabindex="-1">${escapeHtml(title)}</h4>
    ${directStage?"":back}
    <p class="service-scope">Separate sample references, not confirmation of current venue bottles.${directStage&&first?" "+escapeHtml(first)+" shown first"+(allRecorded?"":" where recorded")+".":""}</p>
    ${!directStage&&first?`<p class="service-scope">${escapeHtml(first)} shown first${allRecorded?'':' where recorded'}; all recorded review notes follow.</p>`: ''}
    <div class="compare-columns">${entries.map((entry,i)=>`<article><h5>${escapeHtml(entry.name)}</h5>${refs[i]&&requestedStage&&prioritized[i]===refs[i]?`<p class="service-scope">${escapeHtml(requestedStage[0].toUpperCase()+requestedStage.slice(1))} not separately recorded in this review.</p>`:''}${prioritized[i]?independentTastingBody(entry,prioritized[i],false,"",Boolean(directStage)):'<p class="service-scope">No additional independent tasting reference in this library.</p>'}</article>`).join('')}</div>
    ${directStage?back:""}
  </section>`;
}

// Only compact affirmative documented reference labels are suitable for a
// new search. Counts use the same word-prefix query and family as the
// destination, never a claim that two products have identical flavors.
const palateExplorationCache=new WeakMap();
function palateExplorationDish(entry) {
  // The selected dish must actually have an editorial pairing to the
  // origin; otherwise counts could not honestly include this profile.
  return state.dish&&entry?.pairings?.restaurant?.some(pair=>pair.dishId===state.dish)
    ? state.food.find(dish=>dish.id===state.dish)||null:null;
}
function palateExplorationOptions(entry,dish='') {
  if(!entry||tastingEvidenceContext(entry)||dish&&!entry.pairings?.restaurant?.some(pair=>pair.dishId===dish))return [];
  // Catalog entries and their tasting indexes remain immutable after boot.
  const byDish=palateExplorationCache.get(entry)||new Map();
  if(byDish.has(dish))return byDish.get(dish);
  const notes=[...new Set(tastingMatchLines(entry,'','Palate').map(row=>row.line))]
    .filter(note=>note.length<=64&&/^[\p{L}][\p{L}\s'’–-]*$/u.test(note)&&tastingMatchLines(entry,note,'Palate').some(row=>row.line===note));
  const options=notes.map(note=>({note,count:filterCatalog(state.entries,{...FILTER_DEFAULTS,scope:'all',
    family:entry.family,dish,query:note,tastingOnly:true,tastingStage:'Palate'}).length}))
    .filter(option=>option.count>1);
  byDish.set(dish,options);palateExplorationCache.set(entry,byDish);
  return options;
}
function palateExplorationMarkup(entry) {
  if(studyRound)return '';
  const choices=palateExplorationOptions(entry);
  if(!choices.length)return '';
  const dish=palateExplorationDish(entry);
  const dishChoices=dish?palateExplorationOptions(entry,dish.id):[];
  const buttons=(options,scope)=>`<div class="palate-exploration__choices">${options.map(({note,count})=>`<button type="button" data-action="browse-palate-note" data-note="${escapeAttribute(note)}" data-palate-dish="${escapeAttribute(scope?.id||'')}"${scope?` aria-label="${escapeAttribute(note+' '+count+' profiles with pairing suggestions for '+scope.name)}"`:''}><span>${escapeHtml(note)}</span> <small>${count} profiles</small></button>`).join('')}</div>`;
  return `<details id="profilePalateSearch" class="palate-exploration">
    <summary>Find drinks by a palate note</summary>
    <p class="service-scope">Counts include this profile. Matches are recorded words, not identical tastes; some references are conditional.</p>
    ${dishChoices.length?`<h4>Keep pairing suggestions for ${escapeHtml(dish.name)} · all ${escapeHtml(entry.family)}</h4>${buttons(dishChoices,dish)}`:''}
    <p class="service-scope">Search all ${escapeHtml(entry.family)} primary palate notes, not just your current filters.</p>
    ${buttons(choices,null)}
    <button type="button" class="text-button service-palate-return" data-profile-section="profileService" data-service-palate-return aria-controls="profileService">Back to service brief ↑</button>
  </details>`;
}

function tastingMarkup(entry) {
  const aroma = entry.tasting?.aroma || [];
  const flavor = entry.tasting?.flavor || [];
  if (!aroma.length && !flavor.length && !entry.tasting?.body && !entry.tasting?.finish) return '';
  const context=tastingEvidenceContext(entry);
  const label=stage=>context?.kind==='context'?'Recorded '+stage.toLowerCase()+' context':stage;
  const namedStudyStage=returnOrigin?.kind==='study'&&studyRound?.mode==='tasting'&&studyRound.revealed&&
    studyRound.cards[studyRound.index]?.id===entry.id?namedPrimaryStudyPair()?.stage:'';
  const selectedStage=state.tastingOnly&&!additionalTastingSelected()?state.tastingStage:namedStudyStage;
  const stage=['Palate','Aroma','Body','Finish'].includes(selectedStage)&&tastingMatchLines(entry,'',selectedStage).length?selectedStage:'';
  const noteRows={Palate:flavor.length?noteGroup(label('Palate'),flavor,'Palate'):'',Aroma:aroma.length?noteGroup(label('Aroma'),aroma,'Aroma'):''};
  const proseRows={
    Body:entry.tasting?.body?`<div data-primary-tasting-stage="Body"><small>${label('Body')}</small><p>${escapeHtml(entry.tasting.body)}</p></div>`:'',
    Finish:entry.tasting?.finish?`<div data-primary-tasting-stage="Finish"><small>${label('Finish')}</small><p>${escapeHtml(entry.tasting.finish)}</p></div>`:'',
  };
  const noteOrder=stage==='Aroma'?['Aroma','Palate']:['Palate','Aroma'];
  const notes=noteOrder.map(key=>noteRows[key]).join('');
  const proseOrder=stage==='Finish'?['Finish','Body']:['Body','Finish'];
  const prose=`<div class="tasting-prose">${proseOrder.map(key=>proseRows[key]).join('')}</div>`;
  return `
    <section class="content-section tasting-section" id="profileTasting" tabindex="-1" aria-labelledby="profileTastingTitle">
      <div class="section-heading"><span>01</span><h2 id="profileTastingTitle">Tasting profile</h2></div>
      ${tastingEvidenceScopeMarkup(context)}
      ${stage?`<p class="service-scope tasting-stage-order">${escapeHtml(stage)} first; all recorded stages remain below.</p>`:''}
      ${['Body','Finish'].includes(stage)?prose+notes:notes+prose}
      ${palateExplorationMarkup(entry)}
      ${independentTastingMarkup(entry)}
    </section>`;
}

function buildSheetMarkup(entry) {
  if (entry.family !== 'Cocktail') return '';
  const sheet = getBuildSheet(entry);
  if (!sheet) return '<p class="build-sheet-missing">Build sheet not supplied for this cocktail.</p>';
  return `<div class="build-sheet">
    <a class="build-sheet-link" href="${escapeAttribute(sheet.href)}" target="_blank" rel="noopener noreferrer" aria-label="View ${escapeAttribute(entry.name)} build sheet (PDF, opens in a new tab)">View build sheet <span>PDF ↗</span></a>
    ${sheet.text?'<button type="button" class="text-button training-build-hero-jump" data-action="training-build-jump" aria-controls="profileTraining" aria-expanded="false">Read original build ↓</button>':''}
    <button type="button" class="text-button pdf-save" data-action="save-pdf" data-pdf-path="${escapeAttribute(sheet.href.replace(/^\.\//,''))}" aria-describedby="pdfSaveStatus">Save original offline</button>
    <p id="pdfSaveStatus" role="status" hidden></p>
    <p>Original training page ${sheet.page} · Full source page${entry.menu?.status === 'not-found' ? ' · Historical reference' : ''}</p>
    ${sheet.note ? `<p class="build-sheet-note">${escapeHtml(sheet.note)}</p>` : ''}
    <details><summary>Source details</summary><p>From “25 Update lates 9-18.pdf”. Original quantities, build, ice, glassware and garnish are preserved as supplied. House batch, syrup and infusion preparation may not be included; ingredient measures and batch pours are not interchangeable. Confirm current service instructions. In the installed library, opening the original online saves a checked full copy when device storage permits. Or use Save original offline to verify and save just this PDF without leaving the profile. The readable training build is part of the offline library. Original PDF availability depends on browser storage.</p></details>
  </div>`;
}

function syncTrainingBuildJump(){
  const jump=elements.profilePanel.querySelector('[data-action="training-build-jump"]');
  const build=elements.profilePanel.querySelector('#profileTraining');
  if(jump&&build)jump.setAttribute('aria-expanded',String(build.open));
}

// This is an optional reading aid for the exact source page, not a new recipe.
function trainingBuildMarkup(entry) {
  const sheet = getBuildSheet(entry);
  if (!sheet?.text) return '';
  const labels={ingredients:'Ingredients',build:'Build / batch',ice:'Ice / method',presentation:'Glass / garnish'};
  return `<details class="training-build" id="profileTraining" tabindex="-1"><summary>Training build · readable text</summary><nav id="trainingFieldNavigation" tabindex="-1" aria-label="Jump to original training field"><p id="trainingFieldScope">Original training page ${sheet.page}${entry.menu?.status==='not-found'?' · Historical reference':''} · not a confirmed current house recipe.</p><button type="button" class="text-button training-build-hero-return" data-action="training-build-return" aria-controls="profileOverview">Back to build sheet ↑</button><div class="training-field-jumps">${TRAINING_REFERENCE_FIELDS.map(([key])=>`<button type="button" class="text-button" id="training-jump-${key}" data-action="training-field-jump" data-field="${key}" aria-controls="training-field-${key}">${labels[key]} ↓</button>`).join('')}</div></nav>${trainingReferenceMarkup(entry,sheet,true)}</details>`;
}

function trainingTechniqueMarkup(entry){
  const terms=getTrainingTechniqueNotes(entry);
  if(!terms.length)return '';
  return `<details id="profileTrainingTerms" tabindex="-1" class="recipe-references training-technique-notes">
    <summary>Technique terms · ${terms.length}</summary>
    <p class="service-scope">General bartending meanings, not a substitute for the current house training instructions. Exact recorded wording stays unchanged.</p>
    <div>${terms.map(term=>`<article data-technique-term="${escapeAttribute(term.id)}">
      <h3>${escapeHtml(term.term)}</h3><p>${escapeHtml(term.definition)}</p>
      ${term.lines.map(ref=>`<button type="button" class="ingredient-note-evidence training-technique-source-link" data-profile-section="profileTraining" data-technique-source-field="${escapeAttribute(ref.field)}" data-technique-source-line="${escapeAttribute(ref.line)}" aria-label="Go to original ${escapeAttribute(ref.field)} line: ${escapeAttribute(ref.line)}">Original ${escapeHtml(ref.field)}: ${escapeHtml(ref.line)}</button>`).join('')}
      <p class="ingredient-note-evidence">Training page ${term.page} · source checked ${escapeHtml(term.checkedAt)}</p>
      <div class="ingredient-note-links"><a href="${escapeAttribute(term.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(term.sourceLabel)}: ${escapeAttribute(term.term)} (opens in new tab)">${escapeHtml(term.sourceLabel)} ↗</a></div>
    </article>`).join('')}</div>
  </details>`;
}

function trainingReferenceMarkup(entry,sheet,linkProducts=false,afterAnswer="") {
  const contrast = getRecipeContrast(entry);
  const sections = TRAINING_REFERENCE_FIELDS;
  const productNotes=linkProducts?getSupplementalIngredientNotes(entry).filter(row=>row.trainingLine):[];
  // Exact original line + page mappings already exist in the canonical
  // reference index. Render them where the reader encounters the source line,
  // rather than requiring a second scan of a repeated list below the build.
  const libraryRefs=new Map((linkProducts?(ingredientReferences.trainingForward.get(entry.id)||[]):[])
    .filter(ref=>ref.page===sheet.page)
    .flatMap(ref=>{
      const product=state.entries.find(item=>item.id===ref.productId);
      return product?[[ref.line,{ref,product}]]:[];
    }));

  const productNoteCount=productNotes.filter(row=>row.trainingField==='ingredients').length;
  const sourceLine=(key,line)=>{
    const library=key==='ingredients'&&libraryRefs.get(line);
    if(library){
      const {ref,product}=library;
      return `<button type="button" class="ingredient-reference-link training-inline-product-note training-inline-library-reference" data-drink-id="${escapeAttribute(product.id)}" data-reference-source="training" data-reference-kind="${ref.kind}" aria-label="${escapeAttribute(line)} · Open ${escapeAttribute(product.name)} original training ingredient reference">${escapeHtml(line)}</button>`;
    }
    const note=productNotes.find(row=>row.trainingField===key&&row.trainingLine===line);
    if(!note)return escapeHtml(line);
    return `<button type="button" class="training-product-note-jump training-inline-product-note" data-profile-section="profileIngredientNotes" data-profile-note="${escapeAttribute(note.product.id)}" aria-label="${escapeAttribute(line)} · Read ${escapeAttribute(note.product.name)} product note${note.product.referenceOnly?' · variant unconfirmed':''}">${escapeHtml(line)}</button>`;
  };
  const termNoteCount=linkProducts?getIngredientTermNotes(entry).length:0;
  const techniques=linkProducts?getTrainingTechniqueNotes(entry):[];
  const techniqueLines=new Set(techniques.flatMap(term=>term.lines.map(ref=>ref.field+'|'+ref.line)));
  const fieldTechniqueCounts=Object.fromEntries(TRAINING_REFERENCE_FIELDS.map(([field])=>[field,techniques.filter(term=>term.lines.some(ref=>ref.field===field)).length]));
  const noteJumpLabel=[productNoteCount?`${productNoteCount} ingredient product ${productNoteCount===1?'note':'notes'}`:"",termNoteCount?`${termNoteCount} ingredient ${termNoteCount===1?'term':'terms'}`:""].filter(Boolean).join(" · ");
  return `<p>Original training page ${sheet.page}${sheet.text.kind ? ' · ' + escapeHtml(sheet.text.kind) : ''}${entry.menu?.status === 'not-found' ? ' · Historical reference' : ''}. This transcription is not a confirmed current house recipe. Ingredient measures and batch pours are separate; batch preparation may not be included. Check the original PDF and current service instructions.</p>
    ${contrast ? recipeMenuContextMarkup(contrast) : sheet.note ? `<p class="training-build-note">${escapeHtml(sheet.note)}</p>` : ''}
    ${linkProducts?trainingTechniqueMarkup(entry):''}
    <div class="training-build-grid">${sections.map(([key,label]) => `<section data-training-field="${key}" tabindex="-1"${linkProducts?` id="training-field-${key}" aria-describedby="trainingFieldScope"`: ''}><h3>${label}</h3>${linkProducts?`<button type="button" class="text-button training-field-return" data-action="training-field-return" data-field="${key}" aria-controls="trainingFieldNavigation">Back to fields ↑</button>`:''}${key==='ingredients'&&(libraryRefs.size||productNoteCount)?`<p class="service-scope">Underlined ingredient lines open ${[libraryRefs.size?'separate library references':'',productNoteCount?'exact product notes':''].filter(Boolean).join(' or ')}, not confirmation of a current recipe or bottle.</p>`:''}${linkProducts&&key==='ingredients'&&entry.ingredients?.length&&sheet.text.ingredients?.length?'<button type="button" class="text-button training-field-return" data-ingredient-source-switch="recorded" aria-controls="profileIngredients">Recorded ingredient notes ↑</button>':''}${key==='ingredients'&&noteJumpLabel?`<button type="button" class="training-product-note-jump" data-profile-section="profileIngredientNotes">Read ${noteJumpLabel}</button>`:''}<ul>${sheet.text[key].map(line=>`<li${techniqueLines.has(key+'|'+line)?' tabindex="-1" data-training-technique-line':''}>${sourceLine(key,line)}</li>`).join('')}</ul> ${fieldTechniqueCounts[key]?`<button type="button" class="training-product-note-jump" data-profile-section="profileTrainingTerms">Read ${fieldTechniqueCounts[key]} technique ${fieldTechniqueCounts[key]===1?'term':'terms'}</button>`:''}</section>`).join('')}</div>
    ${afterAnswer}<a class="training-source-link" href="${escapeAttribute(sheet.href)}" target="_blank" rel="noopener noreferrer">Open original source PDF ↗</a>`;
}

function noteGroup(label, notes, stage='') {
  return `<div class="note-group"${stage?' data-primary-tasting-stage="'+escapeAttribute(stage)+'"':''}><small>${label}</small><div>${notes.map((note) => `<span>${escapeHtml(note)}</span>`).join('')}</div></div>`;
}

function editorialPairingEvidence(pair) {
  const review = pair.editorialReview;
  if (!review) return '';
  const links = new Map();
  for (const [role, rawUrl] of [
    ['Menu components',review.foodSourceUrl],
    ['Drink reference',review.drinkSourceUrl],
    ['General pairing guidance',review.principleSourceUrl],
  ]) {
    const url = safeUrl(rawUrl);
    if (!url) continue;
    const roles = links.get(url) || [];
    roles.push(role);
    links.set(url, roles);
  }
  return `<details class="pairing-editorial-evidence"><summary>Editorial suggestion · evidence checked ${escapeHtml(review.checkedAt)}</summary>
    <p>${escapeHtml(review.scope)}</p><p><strong>Drink reference:</strong> ${escapeHtml(review.drinkFacts)}</p><p><strong>Menu components:</strong> ${escapeHtml(review.dishFacts)}</p>
    <ul class="source-links">${[...links].map(([url,roles])=>{
      const label = roles.join(' · ');
      return `<li><a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(label+' for '+pair.name+' (opens in new tab)')}">${escapeHtml(label)} ↗</a></li>`;
    }).join('')}</ul></details>`;
}

// Pairing service is a dated exact menu record, never a current-hours
// inference from the drink or dish name. Ordinary lunch/dinner needs no tag.
function pairedDishService(dishId){
  if(state.foodUnavailable)return null;
  const dish=state.food.find(item=>item.id===dishId&&item.status==='listed');
  return dish?.service&&dish.service!=='Lunch / Dinner'?dish:null;
}
function pairingMenuServiceText(dishId){
  const dish=pairedDishService(dishId);
  return dish?`Recorded menu: ${dish.service}${dish.checkedAt?' · checked '+dish.checkedAt:''}. Confirm current service.`:'';
}
function pairingMenuServiceMarkup(dishId){
  const text=pairingMenuServiceText(dishId);
  return `<small class="pairing-service-context" data-pairing-service="${escapeAttribute(dishId)}"${text?'':' hidden'}>${escapeHtml(text)}</small>`;
}
function profilePairingOptionLabel(pair){
  const dish=pairedDishService(pair.dishId);
  return pair.name+(dish?' · '+dish.service:'');
}
// Optional food may arrive while the profile is being read. Preserve the
// exact select node, value, target group and every open source disclosure.
function refreshProfilePairingServiceLabels(entry){
  const pairs=new Map((entry.pairings?.restaurant||[]).map(pair=>[pair.dishId,pair]));
  for(const node of elements.profilePanel.querySelectorAll('[data-pairing-service]')){
    const text=pairs.has(node.dataset.pairingService)?pairingMenuServiceText(node.dataset.pairingService):'';
    if(node.textContent!==text)node.textContent=text;
    node.hidden=!text;
  }
  const select=elements.profilePanel.querySelector('#profilePairingJumpSelect');
  if(!select)return;
  const value=select.value;
  for(const option of select.options){
    const pair=pairs.get(option.value);
    if(pair){const text=profilePairingOptionLabel(pair);if(option.textContent!==text)option.textContent=text;}
  }
  if(select.value!==value&&[...select.options].some(option=>option.value===value))select.value=value;
}
const PROFILE_PAIRING_NAV_MIN = 8;
function profilePairingNavigationMarkup(entry,pairs){
  if(pairs.length<PROFILE_PAIRING_NAV_MIN)return '';
  const ordered=[...pairs].sort((a,b)=>a.name.localeCompare(b.name)||a.dishId.localeCompare(b.dishId));
  return `<div class="profile-pairing-navigation" id="profilePairingNavigation" data-profile-id="${escapeAttribute(entry.id)}">
    <label for="profilePairingJumpSelect">Find a paired dish</label>
    <select id="profilePairingJumpSelect" aria-describedby="profilePairingNavScope"><option value="">Choose from ${pairs.length} recorded dishes</option>${ordered.map(pair=>`<option value="${escapeAttribute(pair.dishId)}">${escapeHtml(profilePairingOptionLabel(pair))}</option>`).join('')}</select>
    <button type="button" class="text-button service-pairing-jump" data-action="profile-jump-pairing" aria-controls="profilePairings" disabled>Jump to pairing ↓</button>
    <small id="profilePairingNavScope">Recorded suggestions only; does not change the library filters.</small>
  </div>`;
}
function profilePairingNavControls(){
  const section=elements.profilePanel.querySelector('#profilePairings'),nav=section?.querySelector('#profilePairingNavigation');
  if(!nav||nav.dataset.profileId!==state.selectedId||!elements.profileLayer.classList.contains('is-open'))return null;
  const select=nav.querySelector('#profilePairingJumpSelect'),jump=nav.querySelector('[data-action="profile-jump-pairing"]');
  if(!select||!jump)return null;
  const groups=[...section.querySelectorAll('[data-pairing-dish]')];
  const target=id=>typeof id==='string'&&id&&[...select.options].some(option=>option.value===id)?groups.find(node=>node.dataset.pairingDish===id)||null:null;
  return {section,nav,select,jump,target,groups};
}
function setProfilePairingNavActive(controls,id){
  const group=controls.target(id);
  controls.nav.dataset.activeDish=group?.dataset.pairingDish||'';
  for(const node of controls.groups){
    const button=node.querySelector('[data-action="profile-return-pairing-picker"]');
    if(button)button.hidden=node!==group;
  }
  return group;
}
function profilePairingNavFocusToken(active,controls){
  if(!controls||!active?.isConnected)return '';
  const group=controls.target(controls.nav.dataset.activeDish);
  if(active===controls.select)return 'picker';
  if(active===controls.jump&&!active.disabled)return 'jump';
  if(active===group)return 'group';
  if(group&&active===group.querySelector('[data-action="profile-return-pairing-picker"]')&&!active.hidden)return 'return';
  if(active===elements.profilePanel.querySelector('[data-action="profile-pairing-picker"]'))return 'brief';
  return '';
}
function restoreProfilePairingNavigation(position){
  const controls=profilePairingNavControls();
  if(!controls)return null;
  const choice=controls.target(position?.pairingNavChoice)?.dataset.pairingDish||'';
  controls.select.value=choice;controls.jump.disabled=!choice;
  const group=setProfilePairingNavActive(controls,choice&&position?.pairingNavActive===choice?choice:'');
  const targets={picker:controls.select,jump:choice?controls.jump:null,group,return:group?.querySelector('[data-action="profile-return-pairing-picker"]'),brief:elements.profilePanel.querySelector('[data-action="profile-pairing-picker"]')};
  return typeof position?.pairingNavFocus==='string'&&Object.hasOwn(targets,position.pairingNavFocus)?targets[position.pairingNavFocus]||null:null;
}
function separatePairingReturnMarkup(dishId){
  return `<button type="button" class="text-button service-pairing-jump" data-profile-section="profileService" data-profile-separate-return="${escapeAttribute(dishId)}" aria-controls="profileService">Back to separate option ↑</button>`;
}
function refreshSeparatePairingReturn(entry){
  const pair=tableSeparateProfileContext(entry)?.pair;
  for(const group of elements.profilePanel.querySelectorAll('#profilePairings [data-pairing-dish]')){
    const old=group.querySelector('[data-profile-separate-return]');
    if(pair?.dishId!==group.dataset.pairingDish){old?.remove();continue;}
    if(!old){const template=document.createElement('template');template.innerHTML=separatePairingReturnMarkup(pair.dishId);group.querySelector('.pairing-explore')?.before(template.content);}
  }
}
function pairingCheckNoteMarkup(entry){
  const check=exactDrinkDishPairingCheck(state.query);
  if(check?.entry.id!==entry.id||check.pair)return '';
  return '<p id="profilePairingCheckNote" tabindex="-1" class="service-scope">No reviewed suggestion is recorded for '+escapeHtml(entry.name)+' with '+escapeHtml(check.dish.name)+'. This is an evidence gap, not an unsuitable pairing.</p>';
}
function refreshPairingCheckNote(entry){
  const section=elements.profilePanel.querySelector('#profilePairings'),old=section?.querySelector('#profilePairingCheckNote');
  if(!section)return;
  const markup=pairingCheckNoteMarkup(entry);
  if(!markup){if(old===document.activeElement)section.focus({preventScroll:true});old?.remove();return;}
  if(old)return;
  const template=document.createElement('template');template.innerHTML=markup;
  section.querySelector('.pairing-note')?.after(template.content);
}
function pairingsMarkup(entry) {
  const match = selectedPairing(entry);
  const allPairs = entry.pairings?.restaurant || [];
  const pairs = match ? [match, ...allPairs.filter(pair => pair !== match)] : allPairs;
  const primary=primaryServicePairing(entry);
  const separate=tableSeparateProfileContext(entry)?.pair;
  return `
    <section class="content-section" id="profilePairings" tabindex="-1" aria-labelledby="profilePairingsTitle">
      <div class="section-heading"><span>02</span><h2 id="profilePairingsTitle">From the kitchen</h2></div>
      <p class="pairing-note">${pairs.length ? 'Suggested Voodoo Bayou pairings' : escapeHtml(entry.pairingReview?.note || 'Pairing pending bottle confirmation.')}${pairs.length && entry.pairingReview?.conditional ? (['Cocktail','Mocktail'].includes(entry.family)?' · conditional on the documented recipe':' · conditional on the reference bottle') : ''}${pairs.length && entry.menu?.seasonal?' · Seasonal listing: confirm current service.':''}</p>
      ${pairingCheckNoteMarkup(entry)}
      ${profilePairingNavigationMarkup(entry,pairs)}
      <div class="pairing-grid">${pairs.map((pair) => `
        <div class="pairing-group${pair === match ? ' pairing-group--selected' : ''}" data-pairing-dish="${escapeAttribute(pair.dishId)}" tabindex="-1">
          ${pair === match ? '<span class="pairing-selected-label">Selected dish</span>' : ''}
          <h3>${escapeHtml(pair.name)}</h3>
          ${pairingMenuServiceMarkup(pair.dishId)}
          <p>${escapeHtml(pair.reason)}</p>
          ${editorialPairingEvidence(pair)}
          ${pairingGuidance(entry, pair).map((note) => `<p class="pairing-caution"><strong>Consider:</strong> ${escapeHtml(note)}</p>`).join('')}
          ${pair===separate?separatePairingReturnMarkup(pair.dishId):pair===primary?`<button type="button" class="text-button service-pairing-jump service-primary-pairing-return" data-profile-section="profileService" data-profile-primary-return="${escapeAttribute(pair.dishId)}" aria-controls="profileService" aria-label="Back to ${escapeAttribute(pair.name)} service summary">Back to service summary ↑</button>`: ''}
          ${pairs.length>=PROFILE_PAIRING_NAV_MIN?`<button type="button" class="text-button service-pairing-jump" data-action="profile-return-pairing-picker" data-dish="${escapeAttribute(pair.dishId)}" aria-controls="profilePairingNavigation" hidden>Back to dish picker ↑</button>`:''}
          <button class="pairing-explore" ${state.foodUnavailable ? 'disabled' : ''} data-action="pair-dish" data-dish="${escapeAttribute(pair.dishId)}">Other drinks for this dish</button>
        </div>`).join('')}</div>
      <a class="menu-link" href="https://voodoobayou.com/menu/" target="_blank" rel="noopener noreferrer">Food menu ↗</a>
    </section>`;
}


function relatedMarkup(origin,related) {
  if (!related.length) return '';
  return `
    <section class="content-section related-section">
      <div class="section-heading"><span>03</span><h2>Related references</h2></div>
      <p class="comparison-hint">Same beverage family and recorded profile connections, not interchangeable drinks.</p>
      <div class="related-rail">${related.map((entry) => `
        <button class="related-card" data-drink-id="${escapeAttribute(entry.id)}">
          <small>${escapeHtml(entry.category)}${entry.menu?.status==='not-found'?' · Historical reference':''}</small>
          <strong>${escapeHtml(entry.name)}</strong>
          <span>${flavorPreviewMarkup(entry)}</span>
          ${entry._previewScope?previewReferenceMarkup(entry):''}
          ${relatedReasonMarkup(origin,entry)}
        </button>`).join('')}</div>
    </section>`;
}

function profileLabelTermsMarkup(terms) {
  if (!terms.length) return '';
  return `<details id="profileLabelTerms" class="style-guide profile-label-terms" tabindex="-1">
    <summary>Label terms · ${terms.length} ${icon('chevron-down')}</summary>
    <p class="style-guide-scope">General U.S. label education triggered by the library name, not confirmation of the venue bottle, label or actual compliance.</p>
    <div class="style-guide-topic"><dl>${terms.map(term=>`<div><dt>${escapeHtml(term.label)}</dt><dd>${escapeHtml(term.answer)}</dd>
      <dd class="style-guide-sources">Sources checked ${STYLE_GUIDES_CHECKED_AT}:${term.sources.map(source=>` <a href="${escapeAttribute(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)} ↗</a>`).join('')}</dd></div>`).join('')}</dl></div>
  </details>`;
}

function recipeMenuContextMarkup(contrast) {
  return `<div class="recipe-menu-context" data-kind="${escapeAttribute(contrast.kind)}">
    <p><strong>Menu reference:</strong> ${escapeHtml(contrast.menu)} <a href="${escapeAttribute(contrast.menuUrl)}" target="_blank" rel="noopener noreferrer">Menu ↗</a> · checked ${escapeHtml(contrast.checkedAt)}</p>
    <p>${escapeHtml(contrast.confirm)}</p>
  </div>`;
}

function recipeContrastMarkup(contrast) {
  const heading = contrast.kind==='difference' ? 'Recipe references differ' : contrast.kind==='menu-warning' ? 'Menu warning · separate training reference' : 'Different recipe detail';
  return `<div class="recipe-contrast" data-kind="${escapeAttribute(contrast.kind)}">
    <p class="recipe-contrast-heading"><strong>${heading}</strong></p>
    <div class="recipe-contrast-columns">
      <div class="recipe-menu"><h4>Menu reference</h4><p>${escapeHtml(contrast.menu)}</p>
        <a href="${escapeAttribute(contrast.menuUrl)}" target="_blank" rel="noopener noreferrer">Menu ↗</a><small>Checked ${escapeHtml(contrast.checkedAt)}</small></div>
      <div class="recipe-training"><h4>Original training page ${contrast.page}</h4>
        <ul>${contrast.training.map(row=>`<li>${escapeHtml(row.line)}</li>`).join('')}</ul>
        <a href="${escapeAttribute(contrast.href)}" target="_blank" rel="noopener noreferrer">Source PDF ↗</a></div>
    </div>
    <p class="recipe-confirm">${escapeHtml(contrast.confirm)}</p>
  </div>`;
}

// Only the profile directly entered from a currently valid shared result
// gets the second dish. A public route and nested/ordinary opens do not.
function tableProfileSecondary(entry){
  if(!entry||state.foodUnavailable||returnId!==entry.id||returnOrigin?.kind!=='table-pairing'||
     returnOrigin.dish!==state.dish||returnOrigin.dish!==tablePairing?.primary||
     returnOrigin.second!==tablePairing?.second||!tablePairing.open||history.state?.voodoo?.depth!==1||
     !hasExactTablePairing(entry,state.dish,tablePairing.second))return null;
  if(returnOrigin.picker===true&&(tablePairing.drink!==entry.id||
     !getFiltered().some(candidate=>candidate.id===entry.id&&hasExactTablePairing(candidate,state.dish,tablePairing.second))))return null;
  const primary=state.food.find(d=>d.id===state.dish&&d.status==='listed');
  const dish=state.food.find(d=>d.id===tablePairing.second&&d.status==='listed');
  if(!primary||!dish)return null;
  const pair=entry.pairings.restaurant.find(p=>p.dishId===dish.id);
  const lunch=exactLunchTablePair(primary,dish);
  return {primary,dish,pair,lunch};
}
function secondaryServicePairingMarkup(entry,summary){
  const context=tableProfileSecondary(entry);
  if(!context)return '';
  const {primary,dish,pair,lunch}=context;
  const menuText=tableMenuContextText(primary,dish,tablePairing.query||'');
  const unresolved=/unresolved/i.test(entry.research?.flavorCheck?.status||'');
  const scoped=summary.label.startsWith('Conditional reference')&&Boolean(summary.scope)&&summary.notes.length>0;
  const qualified=Boolean(entry.pairingReview?.conditional||pair.conditional);
  const reason=unresolved&&!(scoped&&qualified)?'Recorded suggestion; confirm the reference first.':(pair.reason||'No specific pairing reason documented.');
  return `<div class="service-secondary-pairing"><h3>Second dish · ${escapeHtml(dish.name)}</h3><p>${escapeHtml(reason)}</p><small>Editorial suggestion${qualified?' · Confirm reference bottle or recipe':''}.</small>${menuText?`<small class="table-pairing-menu-context">${escapeHtml(menuText)}</small>`:''}${lunch?`<small>For the ordinary dish, notes may describe its regular preparation, not the special. Confirm current service and portion.</small><p class="program-price-scope table-combo-price">${comboPriceMarkup()}</p>`:''}${dishMenuContextMarkup(dish)}${dishServiceEvidenceMarkup(dish)}<button type="button" class="text-button service-pairing-jump" data-profile-section="profilePairings" data-profile-pairing="${escapeAttribute(dish.id)}" aria-controls="profilePairings">Read pairing details for ${escapeHtml(dish.name)} ↓</button></div>`;
}

// Primary navigation is available only for the exact current listed dish.
function primaryServicePairing(entry){
  if(!entry||state.foodUnavailable||state.pendingDish||state.dishLegacy||
     !state.food.some(d=>d.id===state.dish&&d.status==='listed'))return null;
  return selectedPairing(entry)||null;
}
function primaryServicePairingJump(entry){
  const pair=primaryServicePairing(entry);
  return pair?`<button type="button" class="text-button service-pairing-jump service-primary-pairing-jump" data-profile-section="profilePairings" data-profile-pairing="${escapeAttribute(pair.dishId)}" aria-controls="profilePairings" aria-label="Read pairing details for ${escapeAttribute(pair.name)}">Read pairing details ↓</button>`:'';
}
function tableSeparateProfileContext(entry){
  const origin=returnOrigin;
  if(!entry||returnId!==entry.id||origin?.kind!=='table-separate'||history.state?.voodoo?.depth!==1)return null;
  return validatedSeparateOriginChoice(origin,entry.id);
}
// The matching price lookup is already rendered for budget searches.
// Only the exact current table-origin cue gets a reciprocal control.
function refreshSeparateBudgetReturn(entry){
  const panel=elements.profilePanel,price=panel.querySelector('#profilePriceLookup'),cue=panel.querySelector('#separateTableBudgetMatch'),old=panel.querySelector('#separateTableBudgetReturn');
  const context=cue&&price?tableSeparateProfileContext(entry):null;
  if(!context?.selection.budget||!separateTableRegularLabels(entry,context.selection).length){
    if(old===document.activeElement)price?.focus({preventScroll:true});
    old?.remove();return;
  }
  if(old)return;
  const button=document.createElement('button');
  button.type='button';button.id='separateTableBudgetReturn';button.className='text-button profile-price-return';
  button.dataset.profileSection='profileService';button.dataset.profileSeparateBudgetReturn='';
  button.setAttribute('aria-controls','separateTableBudgetMatch');button.textContent='Back to table budget ↑';
  const firstSource=price.querySelector("div > small");
  if(firstSource)firstSource.before(button);else price.append(button);
}
function separateServicePairingMarkup(entry,summary){
  const context=tableSeparateProfileContext(entry);
  if(!context)return '';
  const {dish,pair,selection}=context;
  const matchingPrices=separateTableRegularLabels(entry,selection);
  const budgetLabel=state.query+' · '+matchingPrices.join(' · ')+' · confirm price and unit ↑';
  const budgetCue=matchingPrices.length?'<button type="button" id="separateTableBudgetMatch" class="text-button service-pairing-jump" data-profile-section="profilePriceLookup" aria-controls="profilePriceLookup" aria-label="'+escapeAttribute('Table budget '+budgetLabel)+'">'+escapeHtml(budgetLabel)+'</button>':'';
  const qualified=Boolean(entry.pairingReview?.conditional||pair.conditional);
  const unresolved=/unresolved/i.test(entry.research?.flavorCheck?.status||'');
  const scopedReference=summary.label.startsWith('Conditional reference')&&Boolean(summary.scope)&&summary.notes.length>0;
  const reason=unresolved&&!(scopedReference&&qualified)?'Recorded suggestion; confirm the reference first.':(pair.reason||'No specific pairing reason documented.');
  return `<div class="service-pairings"><h3>Separate option · ${escapeHtml(dish.name)}</h3>${pairingMenuServiceMarkup(dish.id)}<p>${escapeHtml(reason)}</p><small>Editorial suggestion for this dish, not a shared pairing. Confirm current recipe and service${qualified?' and reference bottle':''}.</small>${budgetCue}<button type="button" class="text-button service-pairing-jump service-separate-pairing-jump" data-profile-section="profilePairings" data-profile-pairing="${escapeAttribute(dish.id)}" aria-controls="profilePairings">Read pairing details for ${escapeHtml(dish.name)} ↓</button>${dishMenuContextMarkup(dish)}${dishServiceEvidenceMarkup(dish)}</div>`;
}
function servicePairingMarkup(entry,summary) {
  const separate=separateServicePairingMarkup(entry,summary);
  if(separate)return separate;
  const unresolved = /unresolved/i.test(entry.research?.flavorCheck?.status || '');
  const scopedReference=summary.label.startsWith('Conditional reference') && Boolean(summary.scope) && summary.notes.length>0;
  const pairs = entry.pairings?.restaurant || [];
  const dish = state.food.find(dish => dish.id === state.dish);
  const match = selectedPairing(entry);
  const qualified=pair=>Boolean(entry.pairingReview?.conditional || pair?.conditional);
  if(dish) {
    const jump=primaryServicePairingJump(entry);
    if(!match)return `<div class="service-pairings"><h3>Selected dish</h3>${legacyDishNotice(dish)}<p>No reviewed suggestion for ${escapeHtml(dish.name)}.</p>${dishMenuContextMarkup(dish)}${dishServiceEvidenceMarkup(dish)}</div>`;
    // A narrower explicitly scoped producer reference can retain its exact
    // conditional reason. Other unresolved identities must not be promoted,
    // but an existing recorded link is not the same as no suggestion.
    if(unresolved&&!(scopedReference&&qualified(match)))return `<div class="service-pairings"><h3>Selected dish · ${escapeHtml(match.name)}</h3>${legacyDishNotice(dish)}${pairingMenuServiceMarkup(match.dishId)}<p>Recorded suggestion; confirm the reference first.</p>${jump||'<small>See Food pairings for the recorded rationale and considerations.</small>'}${dishMenuContextMarkup(dish)}${dishServiceEvidenceMarkup(dish)}${secondaryServicePairingMarkup(entry,summary)}</div>`;
    return `<div class="service-pairings"><h3>Selected dish · ${escapeHtml(match.name)}</h3>${legacyDishNotice(dish)}${pairingMenuServiceMarkup(match.dishId)}<p>${escapeHtml(match.reason || 'No specific pairing reason documented.')}</p><small>Editorial suggestion${qualified(match) ? ' · Confirm reference bottle or recipe' : ''}.${jump?'':' See Food pairings for considerations.'}</small>${jump}${dishMenuContextMarkup(dish)}${dishServiceEvidenceMarkup(dish)}${secondaryServicePairingMarkup(entry,summary)}</div>`;
  }
  if(!pairs.length)return '';
  const label=unresolved?(scopedReference&&pairs.every(qualified)?'Conditional suggestions':'Recorded suggestions · confirmation needed'):'Suggested pairings';
  const guidance=unresolved?'Confirm reference bottle or recipe. See Food pairings for considerations.':'Editorial suggestions; confirm balance.';
  if(pairs.length>=PROFILE_PAIRING_NAV_MIN){
    return `<div class="service-pairings"><h3>${label} (${pairs.length})</h3><p>${escapeHtml(pairs.slice(0,3).map(pair=>pair.name).join(' · '))} · ${pairs.length-3} more</p><small>${guidance}</small><button type="button" class="text-button service-pairing-jump" data-action="profile-pairing-picker" aria-controls="profilePairingNavigation">Find a paired dish ↓</button></div>`;
  }
  return `<div class="service-pairings"><h3>${label}</h3><p>${escapeHtml(pairs.map(pair=>pair.name).join(' · '))}</p><small>${guidance}</small></div>`;
}

// Keep the original ingredient wording visible; links are optional
// navigation to a separate catalog reference, not a recipe verification.
function profileIngredientMarkup(entry,recipe) {
  if(!entry.ingredients?.length)return '';
  const references=ingredientReferences.forward.get(entry.id)||[];
  const linkByLine=new Map(references.map(row=>[row.line,row]));
  const notesByLine=new Map(getSupplementalIngredientNotes(entry).filter(row=>row.catalogLine).map(row=>[row.catalogLine,row.product]));
  const shown=new Set();
  const rows=entry.ingredients.map(line=>{
    const ref=linkByLine.get(line);
    const product=ref&&state.entries.find(item=>item.id===ref.productId);
    if(!product||shown.has(product.id)){
      const note=notesByLine.get(line);
      if(note&&!shown.has(note.id)){
        shown.add(note.id);
        return `<button type="button" class="ingredient-note-button" data-profile-section="profileIngredientNotes" data-profile-note="${escapeAttribute(note.id)}" aria-label="Read ${escapeAttribute(note.name)} product note${note.referenceOnly?' · variant unconfirmed':''}"><strong>${escapeHtml(line)}</strong><small>${note.referenceOnly?'Variant unconfirmed · note ↓':'Product note ↓'}</small></button>`;
      }
      return `<span>${escapeHtml(line)}</span>`;
    }
    shown.add(product.id);
    return `<button type="button" class="ingredient-reference-link" data-drink-id="${escapeAttribute(product.id)}" data-reference-source="catalog" data-reference-kind="${ref.kind}" aria-label="Open ${escapeAttribute(product.name)} library reference"><strong>${escapeHtml(line)}</strong><small>${ref.kind==='exact'?'Library reference ↗':'Name-level reference: '+escapeHtml(product.name)+' ↗'}</small></button>`;
  }).join('');
  const ingredients=references.length||notesByLine.size
    ? `<div class="note-group"><small>${recipe?'Ingredients · menu / training reference':'Documented ingredients'}</small><div>${rows}</div></div>`
    : noteGroup(recipe ? 'Ingredients · menu / training reference' : 'Documented ingredients', entry.ingredients);
  return `<div id="profileIngredients" tabindex="-1" role="group" aria-label="Recorded ingredients" aria-describedby="profileIngredientScope">
      ${ingredients}
      <p id="profileIngredientScope" class="service-scope">Recorded references may be incomplete or describe different versions. Not allergen verification.${references.length?' Linked names open separate library references, not a confirmation of the current recipe or bottle.':''}${notesByLine.size?' Product note buttons reveal the exact named ingredient reference in this profile.':''}</p>
      ${getBuildSheet(entry)?.text?.ingredients?.length?'<button type="button" class="text-button training-field-return" data-ingredient-source-switch="original" aria-controls="profileTraining">Open original ingredient lines ↓</button>':''}
    </div>`;
}
function recipeReferencesMarkup(entry) {
  const catalog=ingredientReferences.reverse.get(entry.id)||[];
  const training=ingredientReferences.trainingReverse.get(entry.id)||[];
  const byRecipe=new Map();
  for(const ref of catalog)byRecipe.set(ref.recipeId,{catalog:ref});
  for(const ref of training)byRecipe.set(ref.recipeId,{...byRecipe.get(ref.recipeId),training:ref});
  const ordered=[...byRecipe].map(([id,refs])=>({recipe:state.entries.find(item=>item.id===id),refs})).filter(x=>x.recipe).sort((a,b)=>orderSupplementalRecipes({menuStatus:a.recipe.menu?.status,seasonal:a.recipe.menu?.seasonal,recipeName:a.recipe.name},{menuStatus:b.recipe.menu?.status,seasonal:b.recipe.menu?.seasonal,recipeName:b.recipe.name}));
  const rows=ordered.flatMap(({recipe,refs})=>{
    const kind=refs.catalog?.kind==='name'||refs.training?.kind==='name'?'name':'exact';
    const kindLabel=ref=>ref.kind==='exact'?'Exact name':'Name-level reference';
    const status=supplementalRecipeStatus({menuStatus:recipe.menu?.status,seasonal:recipe.menu?.seasonal});
    const accessibleScope=[refs.catalog?'Recorded ingredient: '+kindLabel(refs.catalog):'Original training only',refs.training?'Original training: '+kindLabel(refs.training):''].filter(Boolean).join(' · ');
    return [`<button type="button" class="ingredient-reference-link" data-drink-id="${escapeAttribute(recipe.id)}" data-reference-source="reverse" data-reference-kind="${kind}" data-training-only="${!refs.catalog}" aria-label="Open ${escapeAttribute(recipe.name)} recorded recipe reference · ${status} · ${accessibleScope}"><strong>${escapeHtml(recipe.name)}</strong>
      ${refs.catalog?`<small>Recorded: ${escapeHtml(refs.catalog.line)} · ${kindLabel(refs.catalog)}</small>`:''}
      ${refs.training?`<small>Original training page ${refs.training.page}: ${escapeHtml(refs.training.line)} · ${kindLabel(refs.training)}</small>`:''}
      <small>${status}${!refs.catalog?' · Original training only':''} ↗</small></button>`];
  });
  return rows.length?`<section id="recipeReferences" class="recipe-references" aria-labelledby="recipeReferencesTitle"><h3 id="recipeReferencesTitle">Recorded in cocktail profiles</h3><p class="service-scope">Linked by recorded ingredient name, not a confirmed current recipe, bottle or stock. Original training and catalog references are shown separately.</p><div>${rows.join('')}</div></section>`:'';
}

function supplementalRelatedRecipeMarkup(entry,product) {
  const related=(supplementalRecipeReferences.get(product.id)||[]).filter(row=>row.recipeId!==entry.id).sort(orderSupplementalRecipes);
  if(!related.length)return '';
  return `<div class="ingredient-note-related">
    <h4>Also recorded in</h4>
    <p class="service-scope">Original ingredient references, not a confirmed current recipe, bottle or stock.</p>
    ${related.map(row=>`<button type="button" class="ingredient-reference-link" data-reference-source="supplemental:${escapeAttribute(product.id)}" data-drink-id="${escapeAttribute(row.recipeId)}" data-ingredient-note-jump="${escapeAttribute(product.id)}" aria-label="Open ${escapeAttribute(row.recipeName)}: ${escapeAttribute(product.name)} product note${product.referenceOnly?' · variant unconfirmed':''} · ${supplementalRecipeStatus(row)}"><strong>${escapeHtml(row.recipeName)}</strong><small>${supplementalRecipeStatus(row)} · ${escapeHtml(supplementalEvidenceLine(row))} ↗</small></button>`).join('')}
  </div>`;
}

// Notes about the named ingredient, not tasting claims for the cocktail.
// This native disclosure is offline-readable and adds no catalog IDs.
function ingredientTermMarkup(entry,terms){
  return terms.map(term=>`<article tabindex="-1" aria-label="${escapeAttribute(term.term)} general ingredient note" data-ingredient-term="${escapeAttribute(term.id)}">
    <h3>${escapeHtml(term.term)}</h3><small>General ingredient term</small>
    <p>${escapeHtml(term.definition)}</p>
    <p class="service-scope">${escapeHtml(term.scope)}</p>
    ${term.catalogLines.map(line=>`<p class="ingredient-note-evidence">Recorded ingredient: ${escapeHtml(line)}</p>`).join('')}
    ${term.trainingLines.map(line=>`<p class="ingredient-note-evidence">Original training page ${term.page}: ${escapeHtml(line)}</p>`).join('')}
    <p class="ingredient-note-evidence">Source checked ${escapeHtml(term.checkedAt)}</p>
    <div class="ingredient-note-links"><a href="${escapeAttribute(term.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(term.sourceLabel)}: ${escapeAttribute(term.term)} (opens in new tab)">${escapeHtml(term.sourceLabel)} ↗</a>
      ${term.trainingLines.length?`<a href="${escapeAttribute(term.href)}" target="_blank" rel="noopener noreferrer" aria-label="Original PDF: ${escapeAttribute(entry.name)} (opens in new tab)">Original PDF ↗</a>`:''}</div>
    </article>`).join('');
}

function supplementalIngredientMarkup(entry) {
  const refs=getSupplementalIngredientNotes(entry);
  const terms=getIngredientTermNotes(entry);
  const product=getConsolidatedProductNote(entry);
  if(product)return `<details id="profileIngredientNotes" tabindex="-1" class="recipe-references ingredient-product-notes"><summary>Producer product reference</summary>
    <div><article data-product-note="${escapeAttribute(product.id)}"><h3>${escapeHtml(product.name)} · producer reference</h3><p>${escapeHtml(product.notes)}</p>
      <p class="ingredient-note-evidence">${escapeHtml(product.menuContext)}</p><p class="ingredient-note-evidence">Source checked ${escapeHtml(product.checkedAt)}</p>
      <div class="ingredient-note-links"><a href="${escapeAttribute(product.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(product.sourceLabel)}: ${escapeAttribute(product.name)} (opens in new tab)">${escapeHtml(product.sourceLabel)} ↗</a>
      <a href="https://voodoobayou.com/menu/" target="_blank" rel="noopener noreferrer" aria-label="Menu reference for ${escapeAttribute(product.name)} (opens in new tab)">Menu ↗</a></div>
    </article></div></details>`;
  if(!refs.length&&!terms.length)return '';
  const summary=refs.length?`Ingredient product notes · ${refs.length}${terms.length?` · ${terms.length} ${terms.length===1?'term':'terms'}`:''}`:`Ingredient terms · ${terms.length}`;
  return `<details id="profileIngredientNotes" tabindex="-1" class="recipe-references ingredient-product-notes">
    <summary>${summary}</summary>
    ${refs.length?'<p class="service-scope">Separate product references, not separate menu listings or confirmation of current bottles. The menu and original training wording are not interchangeable.</p>':''}
    ${terms.length?'<p class="service-scope">General ingredient meanings, not additional house recipe or allergy information.</p>':''}
    <div>${refs.map(({product,catalogLine,page,trainingLine,trainingField,href})=>`<article tabindex="-1" aria-label="${escapeAttribute(product.name)} ingredient product note${product.referenceOnly?' · variant unconfirmed':''}" data-product-note="${escapeAttribute(product.id)}">
      <h3>${escapeHtml(product.name)}</h3><small>${escapeHtml(product.kind)}</small>
      <p>${escapeHtml(product.notes)}</p>
      ${catalogLine?`<p class="ingredient-note-evidence">Recorded ${trainingLine?'':'menu '}ingredient: ${escapeHtml(catalogLine)}</p>`:''}
      ${trainingLine?`<p class="ingredient-note-evidence">${escapeHtml(supplementalTrainingEvidenceLabel({page,trainingField}))}: ${escapeHtml(trainingLine)}</p>
        <button type="button" class="training-product-note-jump" data-profile-section="profileTraining" data-training-note="${escapeAttribute(product.id)}" data-training-field="${escapeAttribute(trainingField)}" aria-label="Go to ${escapeAttribute(trainingLine)} in the original training field">Go to original training line ↑</button>`:''}
      ${product.menuContext?`<p class="ingredient-note-evidence">${escapeHtml(product.menuContext)}</p>`:''}
      <p class="ingredient-note-evidence">Source checked ${escapeHtml(product.checkedAt)}</p>
      <div class="ingredient-note-links" role="group" aria-label="Sources for ${escapeAttribute(product.name)}">
        <a href="${escapeAttribute(product.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(product.sourceLabel)}: ${escapeAttribute(product.name)} (opens in new tab)">${escapeHtml(product.sourceLabel)} ↗</a>
        ${product.additionalSource?`<a href="${escapeAttribute(product.additionalSource)}" target="_blank" rel="noopener noreferrer" aria-label="Product details: ${escapeAttribute(product.name)} (opens in new tab)">Product details ↗</a>`:''}
        ${product.menuContext?`<a href="https://voodoobayou.com/menu/" target="_blank" rel="noopener noreferrer" aria-label="Menu reference for ${escapeAttribute(product.name)} (opens in new tab)">Menu ↗</a>`:''}
        ${href?`<a href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer" aria-label="Original PDF: ${escapeAttribute(entry.name)} (opens in new tab)">Original PDF ↗</a>`:''}
      </div>
      ${supplementalRelatedRecipeMarkup(entry,product)}
    </article>`).join('')}${ingredientTermMarkup(entry,terms)}</div>
  </details>`;
}

// Only explicitly documented versions with both exact original pages may
// enter this shortcut. Do not infer a version from similar cocktail names.
function recipeVersionTarget(entry) {
  const pairs={'blanche-devereaux-vol-2':'blanche-devereaux-vol-3','blanche-devereaux-vol-3':'blanche-devereaux-vol-2'};
  if(!entry||!Object.hasOwn(pairs,entry.id)||!getBuildSheet(entry)?.text)return null;
  return state.entries.find(item=>item.id===pairs[entry.id]&&getBuildSheet(item)?.text)||null;
}
function recipeVersionMarkup(entry) {
  const target=recipeVersionTarget(entry);
  if(!target)return '';
  const status=supplementalRecipeStatus({menuStatus:target.menu?.status,seasonal:target.menu?.seasonal});
  return `<button type="button" class="training-product-note-jump" data-action="compare-recipe-version" data-version-id="${escapeAttribute(target.id)}">Compare original with ${escapeHtml(target.name)} · ${status}</button>`;
}

function menuSectionNamesMarkup(sections,entry) {
  if(!sections.length)return '';
  if(studyRound)return sections.map(id=>escapeHtml(BEVERAGE_MENU_SECTIONS[id])).join(' · ');
  return `<div class="menu-section-browse" aria-label="Browse documented ${entry.family==='Wine'?'wine specials':'cocktail menu sections'}">${sections.map(id=>`<button type="button" class="text-button menu-section-link" data-action="browse-menu-section" data-section="${id}" aria-label="Browse ${escapeAttribute(BEVERAGE_MENU_SECTIONS[id])} menu section">${escapeHtml(BEVERAGE_MENU_SECTIONS[id])} ↗</button>`).join('')}</div>`;
}
function regularMenuPricesMarkup(entry,prices) {
  const groups=new Map();
  for(const price of prices){
    const key=JSON.stringify([price.rate,price.checkedAt,price.sourceUrl]);
    if(!groups.has(key))groups.set(key,{...price,sections:[]});
    groups.get(key).sections.push(price.section);
  }
  return [...groups.values()].map(price=>`<div class="service-scope profile-regular-price">Published menu price: <strong>${escapeHtml(price.rate)}</strong>${studyRound?' · ':''}${menuSectionNamesMarkup(price.sections,entry)}${studyRound?'.':''} Checked ${escapeHtml(price.checkedAt)}; confirm current price and availability.</div>`).join('');
}

function brunchMenuPricesMarkup(entry){
  const prices=getPublishedBrunchCocktailPrices(entry);
  if(!prices.length)return '';
  return prices.map(price=>`<p${price.heading==='Daily Specials · Brunch Special'?' id="profileBrunchDailyRate" tabindex="-1"':''} class="service-scope profile-brunch-price">Published brunch price: <strong>${escapeHtml(price.rate)}</strong> · ${escapeHtml(price.heading)} · ${escapeHtml(price.window)}. Checked ${escapeHtml(price.checkedAt)}; confirm current price and eligibility.</p>`).join('')+
    (prices.length>1?'<p class="service-scope brunch-price-discrepancy">Different published rates; confirm current price and charging unit.</p>':'');
}

function beverageMenuSectionMarkup(entry) {
  const sections=getBeverageMenuSections(entry),context=getBeverageProgramContext(entry);
  if(!sections.length&&!context.length)return '';
  const dates=[...new Set([...sections.map(beverageMenuSectionCheckedAt),...context.map(note=>note.checkedAt)])];
  const regularPrices=getPublishedRegularCocktailPrices(entry);
  const otherSections=sections.filter(id=>!regularPrices.some(price=>price.section===id));
  return `<div id="profileMenuSections" class="service-menu-sections" tabindex="-1">
    ${sections.length?`<p class="service-scope"><strong>${studyRound?'Menu sections':'Browse menu sections'}:</strong>${studyRound&&!regularPrices.length?' '+menuSectionNamesMarkup(sections,entry):''}</p>`:''}
    ${regularMenuPricesMarkup(entry,regularPrices)}
    ${brunchMenuPricesMarkup(entry)}
    ${entry.family==='Cocktail'?profilePriceReturnMarkup(entry):''}
    ${namedBrunchOtherRateAvailable(entry)?'<button type="button" id="namedBrunchRegularReturn" class="text-button profile-price-return" data-profile-section="profilePriceLookup" aria-controls="profilePriceLookup">Back to regular price ↑</button>':''}
    ${studyRound?(regularPrices.length&&otherSections.length?`<p class="service-scope">${menuSectionNamesMarkup(otherSections,entry)}</p>`: ''):menuSectionNamesMarkup(otherSections,entry)}
    ${sections.filter(id=>BEVERAGE_SERVICE_WINDOWS[id]).map(id=>{
      const rate=getPublishedCocktailProgramRate(entry,id);
      return `<p class="service-scope">${escapeHtml(BEVERAGE_SERVICE_WINDOWS[id])} Checked ${beverageMenuSectionServiceCheckedAt(id)}; confirm current service.${rate?` <span class="profile-program-rate">${escapeHtml(rate.rate)} · Published price listed under ${escapeHtml(rate.heading)} (checked ${escapeHtml(rate.checkedAt)}); confirm current price and eligibility.</span>`:''}</p>`;
    }).join('')}
    ${context.map(note=>`<p class="service-scope"><strong>${escapeHtml(note.label)}:</strong> ${escapeHtml(note.detail)} Checked ${escapeHtml(note.checkedAt)}.${note.groupRate?` <span class="profile-group-rate">Published group listing: <strong>${escapeHtml(note.groupRate.label)} · ${escapeHtml(note.groupRate.rate)}</strong>. ${escapeHtml(note.groupRate.scope)} Not a price for this exact expression (checked ${escapeHtml(note.groupRate.checkedAt)}); confirm current service and eligibility.</span>`:''}</p>`).join('')}
    ${studyRound?'':context.filter(note=>note.programQuery&&getDailyDrinkSpecialRows(note.programQuery).length).map(note=>`<button type="button" class="training-product-note-jump" data-action="browse-beverage-program" data-program-query="${escapeAttribute(note.programQuery)}">Open ${escapeHtml(note.label.split(' · ')[0])} program reference ↗</button>`).join('')}
    <div class="menu-section-evidence"><p class="service-scope">Checked ${dates.map(escapeHtml).join(' · ')}; not confirmation of stock or current service.</p>
      <a class="training-source-link" href="https://voodoobayou.com/menu/" target="_blank" rel="noopener noreferrer" aria-label="Venue menu section reference (opens in new tab)">Venue menu ↗</a>
    </div>
  </div>`;
}

// A private Saved group is a to-check list only. It cannot change the
// audited catalog, resolve an expression, or substantiate a venue bottle.
const LABEL_CHECK_GROUP='Label checks';
function hasLabelCheck(id){
  return state.favorites.has(id)&&state.groups.some(group=>groupKey(group.name)===groupKey(LABEL_CHECK_GROUP)&&group.ids.includes(id));
}
function labelCheckQueueCount(){
  return state.groups.find(group=>groupKey(group.name)===groupKey(LABEL_CHECK_GROUP))?.ids.filter(id=>state.favorites.has(id)).length||0;
}

// This return marker is local history, never a private group in a URL. It
// survives an empty queue but not a deliberate unrelated selection.
function validLabelCandidateReturn(marker,targetRoute){
  const key=groupKey(LABEL_CHECK_GROUP);
  if(!marker||marker.group!==key||marker.targetRoute!==targetRoute||history.length<1||state.selectedId||state.scope!=='favorites'||state.pendingDish||
    state.sort!==DEFAULT_SORT||Object.entries(FILTER_DEFAULTS).some(([k,v])=>state[k]!==v)||
    !(state.savedGroup===key||!state.savedGroup&&!state.groups.some(g=>groupKey(g.name)===key))||
    typeof marker.originRoute!=='string'||marker.originRoute.length>1200)return null;
  try{const url=new URL(marker.originRoute,location.origin);if(url.origin!==location.origin||url.pathname!==location.pathname||url.hash||
     url.searchParams.get('strength')!=='label-check-needed'||url.searchParams.has('drink')||url.pathname+url.search!==marker.originRoute)return null;}catch{return null;}
  return marker;
}
// Same exact private review can be launched from a service-brief profile.
function validProfileLabelQueueReview(marker){
  const key=groupKey(LABEL_CHECK_GROUP);
  return Boolean(marker?.group===key&&!state.selectedId&&state.scope==='favorites'&&
    (state.savedGroup===key||!state.savedGroup&&!state.groups.some(g=>groupKey(g.name)===key))&&
    state.entries.some(entry=>entry.id===marker.id&&needsLabelCheck(entry)));
}
// The group may stay deliberately selected after filter changes invalidate
// the narrower Return marker. Keep that separate, local history permission.
function labelQueueReviewAllowed(){
  const snapshot=history.state?.voodoo;
  return state.scope==='favorites'&&state.savedGroup===groupKey(LABEL_CHECK_GROUP)&&
    (snapshot?.labelQueueReview===true||Boolean(validLabelCandidateReturn(snapshot?.labelCandidateReturn,location.pathname+location.search))||validProfileLabelQueueReview(snapshot?.labelQueueReturn));
}
function usableLabelQueueAction(button){
  return button?.isConnected&&!button.disabled&&!button.closest('[hidden],[inert]')&&!state.selectedId&&!studyRound&&!searchTimer&&!profileBackPending&&!closingProfile;
}
function refreshLabelCandidateActions(){
  const jump=document.querySelector('[data-action="review-label-candidates-queue"]'),back=document.querySelector('[data-action="return-label-candidates"]');
  if(!jump||!back)return;
  const count=labelCheckQueueCount();
  const showJump=!studyRound&&!state.selectedId&&state.strengthScope==='label-check-needed'&&count>0;
  const showBack=!studyRound&&history.length>=2&&Boolean(validLabelCandidateReturn(history.state?.voodoo?.labelCandidateReturn,location.pathname+location.search));
  for(const [button,show] of [[jump,showJump],[back,showBack]]){
    if(!show&&document.activeElement===button&&!state.selectedId)elements.resultCount.focus({preventScroll:true});
    if(button.hidden===show)button.hidden=!show;
    if(button.disabled===show)button.disabled=!show;
  }
  const label='Review Label checks'+(count?' ('+count+')':'');
  if(jump.textContent!==label)jump.textContent=label;
}
function labelCheckMarkup(entry){
  if(!needsLabelCheck(entry))return '';
  const active=hasLabelCheck(entry.id);
  const count=labelCheckQueueCount();
  return `<button type="button" class="text-button service-label-check" data-action="label-check-queue" aria-pressed="${active}">${active?'Remove from Label checks':'Save to Label checks'}</button><button type="button" class="text-button service-label-check" data-action="browse-label-checks"${count&&!studyRound?'':' hidden'}>Review Label checks (${count}) ↗</button><small class="service-scope">Private Saved group, not a verified bottle${recordedStrengthConflict(entry)?' or keg':''}.</small>`;
}
function cardLabelCheckMarkup(entry){
  if(state.strengthScope!=='label-check-needed'||!needsLabelCheck(entry))return '';
  const active=hasLabelCheck(entry.id);
  const label=active?'Remove from Label checks':'Save to Label checks';
  return `<button type="button" class="text-button service-label-check card-label-check" data-action="label-check-card" data-label-check-id="${escapeAttribute(entry.id)}" aria-pressed="${active}" aria-label="${escapeAttribute(label+' · '+entry.name)}">${label}</button>`;
}
function updateLabelCheckUI(){
  refreshLabelCandidateActions();
  const queued=new Set(state.groups.find(group=>groupKey(group.name)===groupKey(LABEL_CHECK_GROUP))?.ids||[]);
  const queuedAndSaved=id=>state.favorites.has(id)&&queued.has(id);
  for(const button of elements.catalogDeck?.querySelectorAll('[data-label-check-id]')||[]){
    const entry=state.entries.find(item=>item.id===button.dataset.labelCheckId);
    if(!entry)continue;
    const active=queuedAndSaved(entry.id),label=active?'Remove from Label checks':'Save to Label checks',pressed=String(active),accessible=label+' · '+entry.name;
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
    if(button.getAttribute('aria-label')!==accessible)button.setAttribute('aria-label',accessible);
    if(button.textContent!==label)button.textContent=label;
  }
  const button=elements.profilePanel?.querySelector('[data-action="label-check-queue"]');
  if(!button)return;
  const active=queuedAndSaved(state.selectedId),pressed=String(active);
  if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  const label=active?'Remove from Label checks':'Save to Label checks';
  if(button.textContent!==label)button.textContent=label;
  const review=elements.profilePanel.querySelector('[data-action="browse-label-checks"]');
  if(review){const count=labelCheckQueueCount();const hide=!count||Boolean(studyRound);if(hide&&document.activeElement===review)button.focus({preventScroll:true});if(review.hidden!==hide)review.hidden=hide;const text='Review Label checks ('+count+') ↗';if(review.textContent!==text)review.textContent=text;}
}
function toggleLabelCheck(id=state.selectedId){
  const entry=state.entries.find(item=>item.id===id);
  if(!needsLabelCheck(entry))return;
  refreshFavoritesFromStorage();
  refreshGroupsFromStorage();
  const active=hasLabelCheck(id);
  const edit=active?{type:'remove',key:groupKey(LABEL_CHECK_GROUP),id}:{type:'merge',groups:[{name:LABEL_CHECK_GROUP,ids:[id]}]};
  // Preflight against the complete (including unavailable) snapshot before
  // changing a bookmark. Never erase other memberships or replace bad data.
  let next;
  try{next=replayGroupEdit(groupRaw,edit);}catch(error){showToast(error.message);updateLabelCheckUI();return;}
  let favoriteOk=true;
  if(!active&&!state.favorites.has(id))favoriteOk=persistFavoriteEdits([[id,true]]);
  let groupsOk;
  if(favoriteOk){
    groupsOk=persistGroupEdit(projectSavedGroups(next,state.entries),active?'Removed from Label checks.':'Added to Label checks.',edit);
  }else{
    // The unsaved bookmark remains available in session memory and backup.
    // Queue its membership too rather than persisting only the new group.
    groupRaw=next;state.groups=projectSavedGroups(next,state.entries);pendingGroupEdits.push(edit);
    renderLibrary();updateStorageStatus();groupsOk=false;
  }
  showToast((active?'Removed from Label checks · still in Saved':'Added to Label checks')+(favoriteOk&&groupsOk?'':' · kept in this session; back up before leaving'));
}
// Keep the price answer near the title only when an explicit current
// library price query matches this exact named regular menu placement.
// A normal profile can answer a simple price question without making the
// user scroll through the service brief. Multiple placements remain separate;
// the explicit budget/named-price lookup is already the better direct answer.
function ordinaryProfilePriceRates(entry){
  return studyRound||activeRegularDrinkPriceQuery()||profilePriceLookupMarkup(entry)?[]:getPublishedRegularDrinkPriceRates(entry,state.menuSection);
}
function profilePriceReturnMarkup(entry){
  return ordinaryProfilePriceRates(entry).length?'<button type="button" class="text-button profile-price-return" data-profile-section="profilePriceShortcut" aria-controls="profilePriceShortcut">Back to price shortcut ↑</button>':'';
}
function profileRegularPriceShortcutMarkup(entry){
  const rates=ordinaryProfilePriceRates(entry);
  if(!rates.length)return '';
  const target=entry.family==='Cocktail'?'profileMenuSections':'profileRegularMenuPrice';
  // The Brunch comparison must retain a distinct published special, without
  // turning it into a regular rate or extending an explicit budget lookup.
  const brunch=state.menuSection==='brunch'?getPublishedBrunchCocktailPrices(entry):[];
  if(brunch.length>1){
    const label='<span class="direct-answer-copy"><span class="direct-answer-block">Recorded Brunch prices: </span>'+
      brunch.map((price,index)=>'<span class="direct-answer-block">'+(index?'; ':'')+'<strong class="direct-answer-value">'+escapeHtml(price.rate)+'</strong> · '+escapeHtml(price.heading)+'</span>').join('')+
      '<span class="direct-answer-block"> · confirm current price, unit and service ↓</span></span>';
    return `<button type="button" id="profilePriceShortcut" class="text-button direct-answer profile-price-lookup" data-profile-section="${target}" aria-controls="${target}">${label}</button>`;
  }
  const rate=rates.length===1?rates[0]:null,scope=rate?comparableRegularRate(rate):null;
  const markup=scope?escapeHtml(rate.heading==='Whiskey flights'?'Recorded flight total':'Recorded regular menu price')+' · <strong>'+escapeHtml(rate.rate)+'</strong>'+escapeHtml((scope.unit?'':' (unit not stated)')+' · '+(rate.section==='brunch'?'Brunch · ':'')+rate.heading+(rate.window?' · '+rate.window:'')+(state.menuSection?' · selected menu section':'')+' · confirm current price/unit/service ↓'):escapeHtml(rates.length+' recorded regular menu placement'+(rates.length===1?'':'s')+(state.menuSection?' in selected menu section':'')+' · read separate price reference'+(rates.length===1?'':'s')+' ↓');
  return `<button type="button" id="profilePriceShortcut" class="text-button direct-answer profile-price-lookup" data-profile-section="${target}" aria-controls="${target}">${markup}</button>`;
}
function profilePriceLookupMarkup(entry){
  const query=activeRegularDrinkPriceQuery();
  const named=!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly&&state.scope==='all'&&exactListedDrinkName(namedPriceQuestionSubject(state.query))?.id===entry.id;
  const namedStudy=returnOrigin?.kind==='study'&&studyRound?.mode==='price'&&studyRound.revealed&&studyRound.cards[studyRound.index]?.id===entry.id&&namedPriceStudyPair();
  if(!namedStudy&&((!query&&!named)||studyRound))return '';
  const namedRate=namedStudy?scopedPriceStudyRate(entry,namedStudy.scope):null;
  const rates=namedStudy?(namedRate?[namedRate]:[]):named?getPublishedRegularDrinkPriceRates(entry,state.menuSection):matchingRegularDrinkPriceRates(entry,query,state.menuSection);
  if(!rates.length)return named?'<aside id="profilePriceLookup" tabindex="-1" class="profile-price-lookup" aria-label="Recorded regular price"><h2>No recorded regular price'+(state.menuSection?' in this menu section':'')+'</h2><p>Confirm the current price, unit and service. A separate promotion does not establish a regular rate.</p></aside>':'';
  const groups=new Map();
  for(const rate of rates){
    const key=JSON.stringify([rate.sourceUrl,rate.checkedAt]);
    if(!groups.has(key))groups.set(key,{...rate,rates:[]});
    groups.get(key).rates.push(rate);
  }
  const label=namedStudy?'Recorded shared regular placement':named?'Recorded regular price':'Matching published regular price';
  return `<aside id="profilePriceLookup" tabindex="-1" class="profile-price-lookup" aria-label="${label}">
    <h2>${label}</h2>${namedStudy?'<p>Shared placement only; not an overall ranking. Other listed prices remain separate. '+escapeHtml(namedPriceUnitScope(namedRate))+'</p>':''}
    ${[...groups.values()].map(group=>`<div>${group.rates.map(rate=>`<p><strong>${escapeHtml(rate.rate)}</strong> · ${escapeHtml(rate.section==='brunch'?'Brunch · '+rate.heading:rate.heading)}${rate.window?' · '+escapeHtml(rate.window):''}</p>`).join('')}
    <small>Checked ${escapeHtml(group.checkedAt)} · Confirm current price, unit and service.</small>
    ${safeUrl(group.sourceUrl)?` <a class="text-button" href="${escapeAttribute(safeUrl(group.sourceUrl))}" target="_blank" rel="noopener noreferrer" aria-label="Read dated regular menu price source (opens in a new tab)">Menu source ↗</a>`:''}</div>`).join('')}
    ${named&&!namedStudy&&namedBrunchOtherRateAvailable(entry)?'<button type="button" id="namedBrunchOtherRate" class="text-button profile-price-return" data-profile-section="profileBrunchDailyRate" aria-controls="profileBrunchDailyRate">Separate Brunch special also listed · read its terms ↓</button>':''}
  </aside>`;
}
function otherMenuPriceMarkup(entry) {
  const price=getPublishedOtherMenuPrice(entry);
  if(!price)return '';
  const flight=price.heading==='Whiskey flights';
  return `<p id="profileRegularMenuPrice" class="service-scope profile-other-price" tabindex="-1">Published ${flight?'flight total':'regular beverage price'}: <strong>${escapeHtml(price.rate)}</strong> · ${escapeHtml(price.heading)}. Checked ${escapeHtml(price.checkedAt)}; confirm current price and ${flight?'eligibility; not confirmation of flight contents or portion':'portion'}. <a class="training-source-link" href="${escapeAttribute(price.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Published regular menu price source (opens in new tab)">Menu source ↗</a></p>${profilePriceReturnMarkup(entry)}`;
}
// Prioritize direct source access when the guest-facing brief needs a material
// qualification; ordinary verified profiles keep their existing source section.
function hasMaterialServiceEvidence(entry){
  const review=entry.research?.flavorCheck;
  return Boolean(review&&(getRecipeContrast(entry)||needsLabelCheck(entry)||recordedStrengthConflict(entry)||
    /conditional|unresolved|partial/i.test(review.status||'')));
}
function syncServiceEvidenceJump(){
  const jump=elements.profilePanel.querySelector('[data-action="service-evidence-jump"]');
  const sources=elements.profilePanel.querySelector('#profileSources');
  if(jump&&sources)jump.setAttribute('aria-expanded',String(sources.open));
  const strengthJump=elements.profilePanel.querySelector('[data-action="profile-strength-source-jump"]'),serviceJump=elements.profilePanel.querySelector('[data-action="service-strength-source-jump"]');
  if(sources){
    if(!sources.open||!serviceJump)sources.dataset.strengthOrigin='overview';
    for(const button of [strengthJump,serviceJump])if(button)button.setAttribute('aria-expanded',String(sources.open));
    const back=sources.querySelector('[data-action="profile-strength-source-return"]');
    if(back){const service=sources.dataset.strengthOrigin==='service';back.setAttribute('aria-controls',service?'profileServiceStrength':'profileOverview');back.textContent=service?'Back to service strength ↑':'Back to strength ↑';}
  }
}
function comparisonMenuAvailability(entry){
  const qualifier=getWhiskeyMenuAvailabilityQualifier(entry);
  if(qualifier)return 'Menu lists '+(qualifier.kind==='limited'?'limited availability':'the Pappy’s Stash item while supplies last')+' · checked '+qualifier.checkedAt+'; actual venue availability not confirmed.';
  return entry.menu?.status==='listed'?(entry.menu.seasonal?'Seasonal listing checked '+(entry.menu.checkedAt||'unknown date')+'; current availability not confirmed.':'Menu listed; actual venue availability not confirmed.'):'Historical reference; not found on retrieved menu.';
}
function exactAvailabilityQuestionLabel(entry){
  if(entry.menu?.status==='not-found')return ['Not found on retrieved menu',entry.name,entry.menu.checkedAt?'checked '+entry.menu.checkedAt:'check date not recorded','not confirmed discontinuation; actual stock or service not confirmed'].join(' · ');
  const qualifier=getWhiskeyMenuAvailabilityQualifier(entry);
  const label=qualifier?(qualifier.kind==='limited'?'Menu lists limited availability':'Menu lists Pappy’s Stash while supplies last'):entry.menu?.seasonal?'Seasonal menu listing':'Menu listed';
  const checked=qualifier?.checkedAt||entry.menu?.checkedAt;
  if(!qualifier&&explicitLimitedAvailabilityQuestion(state.query))return ['No exact limited-availability marker recorded',entry.name,(entry.menu?.seasonal?'Seasonal menu listing':'Menu listing')+(checked?' checked '+checked:' · check date not recorded'),'actual stock or service not confirmed'].join(' · ');
  return [label,entry.name,checked?'checked '+checked:'check date not recorded','actual stock or service not confirmed'].join(' · ');
}
function exactMenuQualifierLabel(qualifier){
  return qualifier?'Menu listed · '+(qualifier.kind==='limited'?'limited':'while supplies last'):'';
}
function availabilitySourceLink(source,date,kind){
  const href=safeUrl(source);if(!href)return '';
  const label='Read '+kind+(date?' checked '+date:' · check date not recorded')+' (opens in a new tab)';
  return ` <a class="training-source-link" href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeAttribute(label)}">Menu source ↗</a>`;
}
function whiskeyAvailabilityMarkup(entry){
  const qualifier=getWhiskeyMenuAvailabilityQualifier(entry);
  if(!qualifier)return '';
  const phrase=qualifier.kind==='limited'?'The menu lists this as limited availability; check stock before offering.':'Listed in Pappy’s Stash while supplies last; check stock before offering.';
  return `<small id="profileMenuAvailability" tabindex="-1" data-menu-availability-qualifier="${escapeAttribute(qualifier.kind)}">${escapeHtml(phrase)} Menu checked ${escapeHtml(qualifier.checkedAt)}.${availabilitySourceLink(qualifier.sourceUrl,qualifier.checkedAt,'menu availability source')}</small>`;
}
function profileMenuAvailabilityMarkup(entry,seasonal){
  const marked=whiskeyAvailabilityMarkup(entry);if(marked)return marked;
  if(resolveExactAvailabilityDrink(state.entries,namedAvailabilityQuestionSubject(state.query))?.id===entry.id){
    const source=safeUrl(entry.menu?.sourceUrl),date=entry.menu?.checkedAt;
    if(entry.menu?.status==='not-found')return `<small id="profileMenuAvailability" tabindex="-1">Not found on retrieved menu${date?' · checked '+escapeHtml(date):' · check date not recorded'}. Historical reference; not confirmed discontinuation. Confirm current stock or service.${availabilitySourceLink(source,date,'menu reference')}</small>`;
    const gap=explicitLimitedAvailabilityQuestion(state.query);
    return `<small id="profileMenuAvailability" tabindex="-1">${gap?'No exact limited-availability marker recorded for this profile. ':''}${seasonal?'Seasonal menu listing':gap?'Menu listing':'Menu listed'}${date?' · checked '+escapeHtml(date):' · check date not recorded'}. Confirm current stock and service; not a stock guarantee.${availabilitySourceLink(source,date,'menu listing')}</small>`;
  }
  return `<small>${seasonal?'Seasonal listing checked '+escapeHtml(entry.menu.checkedAt||'unknown date')+'. Confirm current availability.':entry.menu?.status==='listed'?'Menu listing is not a stock guarantee.':'Not found on retrieved menu; not a confirmed discontinuation.'}</small>`;
}
function serviceStrengthMarkup(entry){
  if(!entry.strength?.note)return '';
  const scope=strengthScope(entry.strength),proof=scope==='reference'&&Number.isFinite(entry.strength?.proof)?entry.strength.proof+' proof':'';
  const info=productStrengthEvidenceInfo(entry),hasSource=sourceMatchedStrength(entry)||conditionalStrengthSources(entry).length||getAlternateStrengthReference(entry);
  const named=returnOrigin?.kind==='study'&&studyRound?.mode==='strength-source'&&studyRound.revealed&&studyRound.cards[studyRound.index]?.id===entry.id?namedStrengthStudyPair():null;
  const namedMarkup=named?`<section data-named-strength-study><p>Explicitly sourced ${escapeHtml(namedStrengthUnitLabel(named.unit))}: <strong>${escapeHtml(namedStrengthNumber(entry,named.unit))}</strong></p><small>Product reference, not verified venue strength.</small> ${explicitStrengthUnitEvidence(entry,named.unit).slice(0,2).map(source=>`<a class="training-source-link" href="${escapeAttribute(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)} · checked ${escapeHtml(source.accessed)} ↗</a>`).join(' ')}</section>`:'';
  return `<div class="service-strength" id="profileServiceStrength" tabindex="-1"><h3>Strength reference</h3>${namedMarkup}<p>${escapeHtml([formatStrength(entry.strength)||'Not published',proof].filter(Boolean).join(' · '))}</p><small>${escapeHtml(entry.strength.note)}</small>${info&&info.label!=='Matching numeric source'?`<small class="service-scope">${escapeHtml(info.label)}</small>`:''}${hasSource?'<button type="button" class="text-button strength-source-jump service-strength-source-jump" data-action="service-strength-source-jump" aria-controls="profileSources" aria-expanded="false">Read strength source ↓</button>':''}</div>`;
}
function quickReadMarkup(entry) {
  const contrast = getRecipeContrast(entry);
  const recipe = ['Cocktail', 'Mocktail'].includes(entry.family);
  const scope = entry.research?.profileLevel || 'Reference profile';
  const summary=tastingSummary(entry,4);
  const pairingBrief=servicePairingMarkup(entry,summary);
  const additionalTasting=getIndependentTastingReference(entry);
  const palateLookup=!studyRound&&palateExplorationOptions(entry).length>0;
  const seasonal = entry.menu?.status === 'listed' && entry.menu?.seasonal;
  const menuLabel = exactMenuQualifierLabel(getWhiskeyMenuAvailabilityQualifier(entry))||(seasonal ? 'Seasonal menu listing' : entry.menu?.status === 'listed' ? 'Menu listed' : 'Historical reference');
  return `
    <section class="quick-read service-brief" id="profileService" tabindex="-1" aria-labelledby="serviceBriefTitle">
      <div class="service-brief-heading">
        <h2 id="serviceBriefTitle">Service brief</h2>
        <span class="service-menu-status">${escapeHtml(menuLabel)}</span>
      </div>
      <p class="service-scope">${recipe ? 'Ingredient-based expectation · ' : ''}${escapeHtml(scope)}</p>
      <div class="service-brief-grid">
        ${summary.notes.length ? `<div class="service-taste"><h3>${escapeHtml(summary.label)}</h3><p>${escapeHtml(summary.text)}</p>${palateLookup?`<button type="button" class="text-button service-palate-search" data-profile-section="profilePalateSearch" aria-controls="profilePalateSearch">Find drinks by a palate note ↓</button>`:''}${additionalTasting?`<button type="button" class="text-button service-tasting-reference" data-profile-section="profileIndependentTasting" aria-controls="profileIndependentTasting">Additional tasting reference ↓</button>`:''}</div>` : ''}
        ${pairingBrief}
        <div class="service-confirm${contrast ? ' service-confirm--contrast' : ''}"><h3>Confirm before describing</h3>${contrast ? recipeContrastMarkup(contrast) : `<p>${escapeHtml(entry.research?.ambiguityStatus || 'Reference only; venue pour not inspected.')}</p>`}
        ${profileMenuAvailabilityMarkup(entry,seasonal)}${recipeVersionMarkup(entry)}${recordedStrengthConflict(entry)?'<small>Check the served package or keg before stating ABV.</small>':''}${labelCheckMarkup(entry)}${hasMaterialServiceEvidence(entry)?'<button type="button" class="text-button service-evidence-jump" data-action="service-evidence-jump" aria-controls="profileSources" aria-expanded="false">See verification details ↓</button>':''}</div>
        ${serviceStrengthMarkup(entry)}
      </div>
      ${beverageMenuSectionMarkup(entry)}
      ${otherMenuPriceMarkup(entry)}
      ${beverageMenuPriceNeedsRecheck(entry)?'<p class="service-scope profile-price-recheck">Price needs recheck; confirm the current menu amount and eligibility.</p>':''}
      ${profileIngredientMarkup(entry,recipe)}
      ${supplementalIngredientMarkup(entry)}
      ${recipeReferencesMarkup(entry)}
    </section>`;
}

function researchBadgeMarkup(entry) {
  const confidence = entry.research?.confidence || 'Unrated';
  return `
    <span class="research-badge research-badge--${escapeAttribute(confidence.toLowerCase())}">${escapeHtml(confidence)} confidence</span>`;
}

function sourceListMarkup(sources) {
  if (!sources.length) return '';
  return `<ul class="source-links">${sources.map(source => {
    const url = safeUrl(source.url);
    const title = escapeHtml(source.title || 'Source record');
    return `<li>${url ? `<a href="${escapeAttribute(url)}" target="_blank" rel="noopener noreferrer">${title} ↗</a>` : `<strong>${title} · Link unavailable</strong>`}<p>${escapeHtml(source.supports || '')}</p><small class="source-meta">${escapeHtml(source.type || 'Unspecified source type')} · ${escapeHtml(source.accessed || 'Date not recorded')} · ${escapeHtml(accessStatusLabel(source.accessStatus))}${source.sourceDate ? ' · Publication: ' + escapeHtml(source.sourceDate) : ''}</small></li>`;
  }).join('')}</ul>`;
}
function sourceEvidenceMarkup(entry) {
  const review = entry.research?.flavorCheck;
  const { current, unmatched } = partitionSources(entry.research);
  return `<section id="latestEvidence" class="latest-evidence" aria-labelledby="latestEvidenceTitle">
    <h3 id="latestEvidenceTitle" tabindex="-1">Latest review sources</h3>
    ${hasMaterialServiceEvidence(entry)?'<button type="button" class="text-button service-evidence-return" data-action="service-evidence-return" aria-controls="profileService">Back to confirmation ↑</button>':''}
    <p class="source-review-status">${escapeHtml(reviewStatusLabel(review?.status))} · ${escapeHtml(review?.checkedAt || 'Date not recorded')}</p>
    ${review?.summary ? `<p class="source-review-summary">${escapeHtml(review.summary)}</p>` : ''}
    ${current.length ? sourceListMarkup(current) : '<p>No matching dated source records for this review.</p>'}
    ${unmatched.length ? '<p class="source-limit">Some listed evidence URLs do not have a dated source record for this review. Earlier records remain below.</p>' : ''}
  </section>`;
}
function productStrengthEvidenceMarkup(entry){
  const alternate=getAlternateStrengthReference(entry);
  if(alternate)return `<section id="profileProductStrengthEvidence" class="latest-evidence" aria-labelledby="profileProductStrengthEvidenceTitle"><h3 id="profileProductStrengthEvidenceTitle" tabindex="-1">${alternate.kind==='sample'?'Alternate reviewed-sample strength reference':alternate.kind==='label'?'Producer label strength reference':'Alternate-market strength reference'}</h3><button type="button" class="text-button strength-source-return" data-action="profile-strength-source-return" aria-controls="profileOverview">Back to strength ↑</button><p>Recorded reference: ${alternate.recordedAbv}% ABV · ${alternate.recordedProof} proof. ${alternate.kind==='sample'?'Reviewed sample':alternate.kind==='label'?'Producer label':'Another market listing'}: ${escapeHtml(alternateStrengthNumbers(alternate))}. Check the actual served bottle; not verified venue strength or serving size.</p>${sourceListMarkup([alternate])}</section>`;
  const ref=getProductStrengthReference(entry),matched=sourceMatchedStrength(entry),conditional=conditionalStrengthSources(entry);
  if(!ref&&!matched&&!conditional.length)return '';
  const evidence=matched?referenceStrengthEvidence(entry).matching:conditional;
  const sources=ref?[ref,...evidence.filter(source=>source.url!==ref.url)]:evidence;
  const numeric=ref||entry.strength;
  return `<section id="profileProductStrengthEvidence" class="latest-evidence" aria-labelledby="profileProductStrengthEvidenceTitle"><h3 id="profileProductStrengthEvidenceTitle" tabindex="-1">${conditional.length?'Conditional strength reference':ref?'Separate product-strength reference':'Matching product-strength evidence'}</h3>${matched||conditional.length?'<button type="button" class="text-button strength-source-return" data-action="profile-strength-source-return" aria-controls="profileOverview">Back to strength ↑</button>':''}<p>${ref?'Checked '+escapeHtml(ref.accessed)+' · ':'Recorded reference · '}${escapeHtml(numeric.abv+'% ABV'+(Number.isFinite(numeric.proof)?' · '+numeric.proof+' proof':''))}. Product reference only, not venue bottle or serving confirmation.</p>${conditional.length?'<p class="service-scope">Check the exact venue expression, release and label. The source supports only the recorded reference described below.</p>':''}${sourceListMarkup(sources)}</section>`;
}
function sourceHistoryMarkup(entry) {
  const { historical } = partitionSources(entry.research);
  return historical.length ? `<details id="sourceHistory" class="source-history"><summary>Earlier / other evidence (${historical.length})</summary><p>These records are retained for context, not presented as newly checked evidence.</p>${sourceListMarkup(historical)}</details>` : '';
}

function researchFields(entry) {
  return [
    ['Profile level', entry.research?.profileLevel],
    ['Reviewed', entry.research?.reviewedAt],
    ['Tasting basis', entry.research?.tastingBasis],
    ['Source types', cleanSources(entry.research?.sourceTypesConsulted)],
    ['Conflicts', entry.research?.conflictsFound],
    ['Resolution', entry.research?.resolution === entry.research?.flavorCheck?.summary ? '' : entry.research?.resolution],
    ['Source record', entry.sourceRecord?.displayName],
    ['Normalized from', entry.sourceRecord?.normalizedFrom],
    ['Caveats', entry.research?.caveats?.join(' ')],
  ].filter(([, value]) => value);
}

function factMarkup(label, value, id='') {
  if (!value) return '';
  return `<div class="profile-fact"${id?' id="'+escapeAttribute(id)+'" tabindex="-1"':''}><small>${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong></div>`;
}

function profileBadges(entry) {
  const badges = [];
  if (entry.subtype) badges.push(entry.subtype);
  if (entry.varietal) badges.push(entry.varietal);
  badges.push(entry.research?.profileLevel || 'Reference profile');
  return [...new Set(badges)].slice(0, 5);
}

function cardTags(entry) {
  const tags = [];
  if (entry.menu?.status === 'not-found') tags.push('Not on retrieved menu');
  else {
    const qualifier=getWhiskeyMenuAvailabilityQualifier(entry);
    tags.push(exactMenuQualifierLabel(qualifier)||(entry.menu?.seasonal?'Seasonal listing':'Menu listed'));
  }
  if (entry.research?.confidence === 'Low') tags.push('Confirm expression');
  else if (['Cocktail', 'Mocktail'].includes(entry.family)) tags.push('Recipe reference');
  return tags;
}

// Direct reference detours land on the named answer, without bringing up the
// touch keyboard. The native disclosure toggle must not steal that focus.
function focusOrderingReference(kind){
  const heading=document.querySelector(kind==='kids'?'#dishKidsMenuTitle':kind==='allergen'?'#dishAllergenGuidesTitle':kind==='dessert'?'#dishDessertScoopTitle':'#dishBrunchStandaloneTitle');
  const target=heading&&!heading.closest('[hidden]')?heading:document.querySelector('#dishLookupInput');
  target.focus({preventScroll:true});target.scrollIntoView?.({block:'nearest',behavior:'instant'});
}
function orderingReferenceLabel(kind){return kind==='kids'?'Kids Menu':kind==='allergen'?'official allergen guides':kind==='dessert'?'dessert ice cream':'Brunch sides';}
function orderingReferenceKind(query){
  if(isAllergenReferenceQuery(query))return 'allergen';
  if(isKidsMenuQuery(query))return 'kids';
  if(isDessertScoopQuery(query))return 'dessert';
  return !parseRegularDishPriceQuery(query)&&searchBrunchStandaloneOrdering(query,'').length?'brunch':'';
}
function tableOrderingReference(query,matchedCount){
  const kind=orderingReferenceKind(query);
  const count=!kind&&matchedCount===0&&parseRegularDishPriceQuery(query)?searchBrunchStandaloneOrdering(query,'').length:0;
  return {kind:kind||(count?'brunch':''),count};
}
// Explicit pairing questions recognize only an entire, uniquely listed dish
// title or alias, never a component, special preparation or inferred family.
function dishDetailQuestionSubject(query){
  return /^(?:what is in|whats in|what comes with|(?:show )?menu details? for) (.+)$/.exec(normalizeText(query))?.[1]||'';
}
// An exact named item question can ask whether a recorded description
// mentions a word/phrase. Never interpret a mention as recipe inclusion
// (it may be an option or a limitation), or an absence as allergen clearance.
function namedComponentQuestionIntent(query){
  const text=normalizeText(query),does=/^does (.+?) (?:contain|list) (.+)$/.exec(text),listed=/^(?:is|are) (.+?) (?:listed|mentioned) in (.+)$/.exec(text);
  if(!does&&!listed)return null;
  const dishWords=does?does[1]:listed[2],words=does?does[2]:listed[1];
  return dishWords.length<=120&&positiveReferenceTerms(words)?{dishWords,words}:null;
}
const PAIRING_QUESTION_FAMILIES=Object.freeze({wine:'Wine',wines:'Wine',cocktail:'Cocktail',cocktails:'Cocktail',beer:'Beer',beers:'Beer',whiskey:'Whiskey',whiskeys:'Whiskey',whisky:'Whiskey',whiskies:'Whiskey',spirit:'Spirit',spirits:'Spirit',mocktail:'Mocktail',mocktails:'Mocktail','soft drink':'Soft Drink','soft drinks':'Soft Drink',water:'Water',rtd:'RTD',rtds:'RTD'});
// Only an exact, unambiguous catalog category can qualify a dish question.
// The existing immutable roster defines the category, not a guessed style.
const pairingQuestionCategoryIndexes=new WeakMap();
function exactPairingQuestionCategory(word){
  let index=pairingQuestionCategoryIndexes.get(state.entries);
  if(!index){
    index=new Map();
    for(const entry of state.entries){
      const label=normalizeText(entry.category);if(!label)continue;
      const next={family:entry.family,category:entry.category};
      const prior=index.get(label);
      if(!index.has(label))index.set(label,next);
      else if(prior&&(prior.family!==next.family||prior.category!==next.category))index.set(label,null);
    }
    pairingQuestionCategoryIndexes.set(state.entries,index);
  }
  return index.get(word)||null;
}
function pairingQuestionIntent(query){
  // Parse the raw currency before normalizing words so decimal amounts,
  // currency markers and strict/inclusive operators remain exact. A
  // budget question names one drink scope and one or two entire listed dishes.
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  const priced=/^(?:what|which)\s+(.+?)\s+((?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$[0-9].*?)\s+(?:pairs?|go|goes)\s+with\s+(.+)$/i.exec(raw);
  // A spoken dish-first question can put the price after the dish names.
  // Keep the same strict currency and exact dish checks; bare “what pairs”
  // means drinks rather than a food-price question.
  const trailing=priced?null:/^(?:what|which)(?:\s+(.+?))?\s+(?:pairs?|go|goes)\s+with\s+(.+?)\s+((?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$[0-9].*?)$/i.exec(raw);
  if(priced||trailing){
    const scope=normalizeText(priced?priced[1]:trailing[1]||'drinks'),budget=(priced?priced[2]:trailing[3]).trim(),price=parseRegularDrinkPriceQuery(budget),words=normalizeText(priced?priced[3]:trailing[2]);
    if(!words||budget.length>80||!price||price.valid===false)return null;
    if(scope==='drinks'||scope==='beverages')return {words,family:'',category:'',budget};
    if(Object.hasOwn(PAIRING_QUESTION_FAMILIES,scope))return {words,family:PAIRING_QUESTION_FAMILIES[scope],category:'',budget};
    const category=exactPairingQuestionCategory(scope);
    return category?{words,...category,budget}:null;
  }
  const text=normalizeText(query);
  const scoped=/^(?:what|which) (.+?) (?:pairs?|go|goes) with (.+)$/.exec(text);
  if(scoped){
    // Generic spoken drink/beverage questions preserve the existing scope.
    if(['drink','drinks','beverage','beverages'].includes(scoped[1]))return {words:scoped[2],family:'',category:''};
    if(Object.hasOwn(PAIRING_QUESTION_FAMILIES,scoped[1]))return {words:scoped[2],family:PAIRING_QUESTION_FAMILIES[scoped[1]],category:''};
    const category=exactPairingQuestionCategory(scoped[1]);
    if(category)return {words:scoped[2],...category};
  }
  const words=/^(?:what pairs with|what goes with|(?:drink )?pairings for|what drinks pair with) (.+)$/.exec(text)?.[1]||'';
  return words?{words,family:'',category:''}:null;
}
function pairingQuestionSubject(query){return pairingQuestionIntent(query)?.words||'';}
function explicitLimitedAvailabilityQuestion(query){
  return /^is (.+?) (?:still )?limited(?: availability)?$/.test(normalizeText(query));
}
function namedAvailabilityQuestionSubject(query){
  const text=normalizeText(query);
  return /^is (.+?) (?:still )?(?:in stock|available|limited|limited availability|listed|on (?:the )?menu)$/.exec(text)?.[1]||/^do we (?:still )?(?:have|carry) (.+)$/.exec(text)?.[1]||'';
}
function namedPriceQuestionSubject(query){
  return /^(?:how much is|(?:(?:what is|whats) the )?price of) (.+)$/.exec(normalizeText(query))?.[1]||/^(?:what does|how much does) (.+) cost$/.exec(normalizeText(query))?.[1]||'';
}
function namedStrengthQuestionIntent(query){
  const text=normalizeText(query),proof=/^(?:what proof is|(?:(?:what is|whats) the )?proof of) (.+)$/.exec(text)?.[1]||'';
  const words=proof||/^(?:how strong is|(?:(?:what is|whats) the )?abv of) (.+)$/.exec(text)?.[1]||'';
  return words?{words,unit:proof?'proof':''}:null;
}
function namedOriginalBuildQuestionSubject(query){return /^original (?:training )?build for (.+)$/.exec(normalizeText(query))?.[1]||'';}
function namedTastingQuestionSubject(query){
  const match=/^(?:what does (.+) taste like|tasting notes for (.+))$/.exec(normalizeText(query));return match?.[1]||match?.[2]||'';
}
function namedOriginQuestionSubject(query){return /^where is (.+) from$/.exec(normalizeText(query))?.[1]||'';}
function namedProducerQuestionSubject(query){return /^who makes (.+)$/.exec(normalizeText(query))?.[1]||'';}
function namedIdentityQuestionIntent(query){
  const text=normalizeText(query),explicit=/^what kind of drink is (.+)$/.exec(text),generic=/^what is (.+)$/.exec(text);
  const words=explicit?.[1]||generic?.[1]||'';
  return words?{words,drinkOnly:Boolean(explicit)}:null;
}
function namedNumericComparisonIntent(query){
  const text=normalizeText(query),numeric=/^which has (?:the )?(higher|lower) (abv|proof) (.+)$/.exec(text),cost=/^which (is cheaper|is more expensive|has (?:the )?(?:higher|lower) regular price) (.+)$/.exec(text);
  if(numeric)return {words:numeric[3],unit:numeric[2]+'-compare',direction:numeric[1],kind:numeric[2],prefix:'Which has '+numeric[1]+' '+numeric[2]+' '};
  const strengthDifference=/^what is (?:the )?(abv|proof) difference between (.+)$/.exec(text);
  if(strengthDifference){
    const names=strengthDifference[2].split(' and ');
    if(names.length===2&&names.every(name=>name.length>=3&&name.length<=120))return {words:names.join(' or '),unit:strengthDifference[1]+'-compare',direction:'higher',kind:strengthDifference[1],prefix:'Which has higher '+strengthDifference[1]+' '};
  }
  if(cost){const higher=/higher|more expensive/.test(cost[1]);return {words:cost[2],unit:'price-compare',direction:higher?'higher':'lower',kind:'price',prefix:higher?'Which is more expensive ':'Which is cheaper '};}
  const difference=/^how much (more(?: expensive)?|less(?: expensive)?) is (.+)$/.exec(text);
  if(difference){
    const names=difference[2].split(' than ');
    if(names.length===2&&names.every(name=>name.length>=3&&name.length<=120)){
      const higher=difference[1].startsWith('more');
      return {words:names.join(' or '),unit:'price-compare',direction:higher?'higher':'lower',kind:'price',prefix:higher?'Which is more expensive ':'Which is cheaper '};
    }
  }
  return null;
}
function namedSourceComparisonIntent(query){
  const text=normalizeText(query),tasting=/^compare (?:the )?tasting notes (?:for|of) (.+)$/.exec(text),
    build=/^compare original (?:training )?builds (?:for|of) (.+)$/.exec(text),
    field=/^compare original (?:training )?(ingredients|ingredient lines|build method|batch pour|ice and method|ice|glass and garnish|presentation) (?:for|of) (.+)$/.exec(text),
    ingredients=/^compare (?:recorded )?ingredients (?:for|of) (.+)$/.exec(text),
    stage=/^compare (?:the )?(palate|aroma|body|finish) (?:for|of) (.+)$/.exec(text),
    independent=/^compare independent (tasting notes|palate|aroma|finish) (?:for|of) (.+)$/.exec(text);
  const fields={'ingredients':'ingredients','ingredient lines':'ingredients','build method':'build','batch pour':'build','ice and method':'ice','ice':'ice','glass and garnish':'presentation','presentation':'presentation'};
  if(tasting)return {words:tasting[1],unit:'tasting-compare',kind:'tasting notes',prefix:'Compare tasting notes for '};
  if(build)return {words:build[1],unit:'build-compare',kind:'original training builds',prefix:'Compare original builds for '};
  if(field)return {words:field[2],unit:'build-compare-'+fields[field[1]],kind:'original '+field[1],prefix:'Compare original '+field[1]+' for '};
  if(ingredients)return {words:ingredients[1],unit:'ingredient-compare',kind:'recorded ingredients',prefix:'Compare recorded ingredients for '};
  if(stage)return {words:stage[2],unit:'tasting-compare-'+stage[1],kind:stage[1],prefix:'Compare '+stage[1]+' of '};
  if(independent)return {words:independent[2],unit:'independent-compare'+(independent[1]==='tasting notes'?'':'-'+independent[1]),kind:'independent '+independent[1],prefix:'Compare independent '+independent[1]+' of '};
  return null;
}
function oneSidedComparisonChoice(query,intent,delimiters,join){
  if(!intent||exactNamedDrinkComparison(query))return null;
  const matches=[];
  for(const split of intent.words.matchAll(delimiters)){
    const leftWords=intent.words.slice(0,split.index),rightWords=intent.words.slice(split.index+split[0].length),left=exactListedDrinkName(leftWords),right=exactListedDrinkName(rightWords);
    if(Boolean(left)===Boolean(right))continue;
    matches.push({anchor:left||right,words:left?rightWords:leftWords,anchorFirst:Boolean(left)});
  }
  if(matches.length!==1)return null;
  const {anchor,words,anchorFirst}=matches[0];
  if(filterCatalog([anchor],{...state,query:''}).length!==1)return null;
  return {words,historical:false,eligible:entry=>entry.id!==anchor.id,label:intent.compactScope?intent.compactScope+' · '+anchor.name+' fixed.':'recorded '+intent.kind+' comparison · '+anchor.name+' is fixed.',
    question:name=>intent.prefix+(anchorFirst?anchor.name+join+name:name+join+anchor.name)+(intent.suffix||'')+'?'};
}
function numericComparisonChoiceIntent(query){
  return oneSidedComparisonChoice(query,namedNumericComparisonIntent(query),/ (?:or|vs|versus) /g,' or ');
}
function sourceComparisonChoiceIntent(query){
  return oneSidedComparisonChoice(query,namedSourceComparisonIntent(query),/ (?:and|with|to|vs|versus) /g,' and ');
}
// General spoken Compare has no field or numeric rank. Offer short
// identities only for an explicit unambiguous drink-only request; wait for
// an exact food roster before excluding overlapping menu names.
function namedGeneralComparisonIntent(query,{allowPending=false}={}){
  if(state.foodUnavailable&&!allowPending||namedNumericComparisonIntent(query)||namedSourceComparisonIntent(query)||namedDishComparisonIntent(query)||namedComponentComparisonIntent(query))return null;
  const text=normalizeText(query),explicit=/^compare (.+)$/.exec(text),spoken=/^(?:(?:what is|whats) the difference between (.+)|how do (.+) compare)$/.exec(text);
  const words=explicit?.[1]||spoken?.[1]||spoken?.[2];
  if(!words)return null;
  const pieces=words.split(/ (?:and|with|to|vs|versus) /);
  if(pieces.length!==2||pieces.some(part=>part.length<3||part.length>80||!state.foodUnavailable&&possibleListedDishName(part)))return null;
  return {words,kind:'general drink',prefix:'Compare '};
}
function generalComparisonChoiceIntent(query){
  return oneSidedComparisonChoice(query,namedGeneralComparisonIntent(query),/ (?:and|with|to|vs|versus) /g,' and ');
}
function componentComparisonChoiceIntent(query){
  if(state.foodUnavailable)return null;
  const intent=namedComponentComparisonIntent(query),choice=oneSidedComparisonChoice(query,intent,/ and /g,' and ');
  return choice&&!possibleListedDishName(choice.words)?choice:null;
}
// Preserve the existing precise question grammar and unit. Choices never
// substitute another question type or imply an answer.
function possibleListedDishName(words){
  return state.foodUnavailable||dishProgramNames.has(words)||state.food.some(dish=>dish.status==='listed'&&[dish.name,...(dish.aliases||[])].some(name=>(' '+normalizeText(name)+' ').includes(' '+words+' ')));
}
function namedDrinkChoiceIntent(query){
  const comparison=numericComparisonChoiceIntent(query)||sourceComparisonChoiceIntent(query)||componentComparisonChoiceIntent(query)||dishComparisonChoiceIntent(query)||generalComparisonChoiceIntent(query);if(comparison)return comparison;
  const pairing=singlePairingChoiceIntent(query);if(pairing)return pairing;
  const availability=namedAvailabilityQuestionSubject(query);
  if(availability)return {words:availability,historical:true,label:'no stock answer is established.',question:name=>'Is '+name+(explicitLimitedAvailabilityQuestion(query)?' limited?':' available?')};
  const strength=namedStrengthQuestionIntent(query);
  if(strength)return {words:strength.words,historical:false,eligible:entry=>Boolean(formatStrength(entry.strength)||entry.strength?.note),label:'recorded reference strength only.',question:name=>(strength.unit?'What proof is ':'How strong is ')+name+'?'};
  const price=namedPriceQuestionSubject(query);
  if(price&&!possibleListedDishName(price))return {words:price,historical:false,label:'recorded price only; confirm current price.',question:name=>'How much is '+name+'?'};
  const build=namedOriginalBuildQuestionSubject(query);
  if(build)return {words:build,historical:false,eligible:entry=>Boolean(getBuildSheet(entry)?.text?.ingredients?.length),label:'original training only; confirm current recipe.',question:name=>'Original build for '+name};
  const component=namedComponentQuestionIntent(query);
  // A food/drink wording question must not guess its domain. Wait for the
  // optional dish roster and reject any complete or partial listed dish name.
  if(component&&!possibleListedDishName(component.dishWords))return {
    words:component.dishWords,historical:false,eligible:entry=>Boolean(entry.ingredients?.length||getBuildSheet(entry)?.text?.ingredients?.length),
    label:'recorded wording only; not allergen verification.',question:name=>'Does '+name+' list '+component.words+'?'
  };
  const detail=dishDetailQuestionSubject(query);
  if(detail&&!possibleListedDishName(detail))return {words:detail,historical:false,eligible:entry=>Boolean(entry.ingredients?.length),label:'recorded ingredients only; not allergen verification.',question:name=>'What is in '+name+'?'};
  const tasting=namedTastingQuestionSubject(query);
  if(tasting)return {words:tasting,historical:false,eligible:entry=>tastingSummary(entry).notes.length>0,label:'scoped tasting reference or recipe expectation.',question:name=>'Tasting notes for '+name};
  const origin=namedOriginQuestionSubject(query);
  if(origin)return {words:origin,historical:false,eligible:entry=>Boolean(entry.origin?.display),label:'recorded origin reference.',question:name=>'Where is '+name+' from?'};
  const producer=namedProducerQuestionSubject(query);
  if(producer)return {words:producer,historical:false,eligible:entry=>Boolean(entry.producer),label:'recorded producer reference.',question:name=>'Who makes '+name+'?'};
  const identity=namedIdentityQuestionIntent(query);
  if(identity&&(identity.drinkOnly||!possibleListedDishName(identity.words)))return {words:identity.words,historical:false,label:'recorded identity reference.',question:name=>'What kind of drink is '+name+'?'};
  return null;
}
function exactListedDrinkName(name){
  return resolveExactListedDrink(state.entries,name);
}
function namedDishPairingParts(query,menuPending=false){
  const text=normalizeText(query).replace(/^study pairings for /,'compare pairings for '),explicit=/^compare pairings for (.+)$/.exec(text),spoken=/^(?:how do |do (?:both )?)(.+)$/.exec(text);
  const words=explicit?.[1]||spoken?.[1];if(!words)return [];
  const parts=[];
  for(const boundary of words.matchAll(explicit?/ with /g:/ (?:pair|go) with /g)){
    const dishWords=words.slice(boundary.index+boundary[0].length),dish=exactListedDishName(dishWords);
    if(!dish&&!(menuPending&&dishWords.length>0&&dishWords.length<=120))continue;
    parts.push({pair:words.slice(0,boundary.index),dish,dishWords});
  }
  return parts;
}
function exactNamedDishPairingComparison(query,menuPending=false){
  const matches=new Map();
  // Parse every possible delimiter, accepting only a single full named
  // dish and unique distinct drink pair. No inferred ranking or fuzzy names.
  for(const {pair,dish,dishWords} of namedDishPairingParts(query,menuPending)){
    for(const split of pair.matchAll(/ (?:and|vs|versus) /g)){
      const entry=exactListedDrinkName(pair.slice(0,split.index)),second=exactListedDrinkName(pair.slice(split.index+split[0].length));
      if(entry&&second&&entry.id!==second.id)matches.set(entry.id+'|'+second.id+'|'+(dish?.id||dishWords),{entry,second,dish,mode:'compare',unit:'pairing-compare',...(menuPending?{dishWords}:{})});
    }
  }
  return matches.size===1?[...matches.values()][0]:null;
}
function namedDishComparisonIntent(query){
  if(state.foodUnavailable||normalizeText(query).startsWith('study '))return null;
  const parts=namedDishPairingParts(query);if(parts.length!==1)return null;
  const {pair,dish}=parts[0];
  return {words:pair,kind:'pairing with '+dish.name,compactScope:'editorial pairing: '+dish.name,prefix:'Compare pairings for ',suffix:' with '+dish.name};
}
function dishComparisonChoiceIntent(query){
  const choice=oneSidedComparisonChoice(query,namedDishComparisonIntent(query),/ (?:and|vs|versus) /g,' and ');
  return choice&&!possibleListedDishName(choice.words)?choice:null;
}
function singlePairingChoiceIntent(query){
  if(state.foodUnavailable)return null;
  const intent=namedDrinkDishQuestionIntent(query),dish=intent&&exactListedDishName(intent.dishWords);
  if(!dish||exactListedDrinkName(intent.drinkWords)||possibleListedDishName(intent.drinkWords))return null;
  return {words:intent.drinkWords,historical:false,label:'recorded pairing with '+dish.name+'; missing suggestion is an evidence gap.',question:name=>'Does '+name+' pair with '+dish.name+'?'};
}
function primaryCompareStage(unit){
  const stages={'tasting-compare':'Palate','tasting-compare-palate':'Palate','tasting-compare-aroma':'Aroma','tasting-compare-body':'Body','tasting-compare-finish':'Finish'};return Object.hasOwn(stages,unit)?stages[unit]:'';
}
function independentCompareStage(unit){
  const stages={'independent-compare':ADDITIONAL_TASTING_SCOPE,'independent-compare-palate':'Additional palate / texture','independent-compare-aroma':'Additional aroma','independent-compare-finish':'Additional finish'};
  return Object.hasOwn(stages,unit)?stages[unit]:'';
}
function originalCompareField(unit){
  const fields={'build-compare-ingredients':'ingredients','build-compare-build':'build','build-compare-ice':'ice','build-compare-presentation':'presentation'};return Object.hasOwn(fields,unit)?fields[unit]:'';
}
function isOriginalComparison(unit){return unit==='build-compare'||Boolean(originalCompareField(unit));}
function namedComponentComparisonIntent(query){
  const text=normalizeText(query),match=/^do (?:both )?(.+) list (.+)$/.exec(text);
  if(!match||!positiveReferenceTerms(match[2]))return null;
  return {words:match[1],componentWords:match[2],kind:'wording “'+match[2]+'”; not allergen verification',compactScope:'recorded wording “'+match[2]+'”; not allergen verification',prefix:'Do ',suffix:' list '+match[2]};
}
function exactNamedComponentComparison(query){
  const intent=namedComponentComparisonIntent(query);
  if(!intent)return null;
  const {words,componentWords}=intent,pairs=new Map();
  for(const split of words.matchAll(/ and /g)){
    const entry=exactListedDrinkName(words.slice(0,split.index)),second=exactListedDrinkName(words.slice(split.index+split[0].length));
    if(entry&&second&&entry.id!==second.id)pairs.set(entry.id+'|'+second.id,{entry,second,mode:'compare',unit:'component-compare',componentWords});
  }
  return pairs.size===1?[...pairs.values()][0]:null;
}
const readExactNamedPair=createExactPairProspectCache();
function exactNamedDrinkComparison(query){
  return readExactNamedPair(state.entries,state.food,state.foodUnavailable,query,()=>computeExactNamedDrinkComparison(query));
}
function namedPracticeMode(pair){
  if(!pair?.practice)return '';
  if(primaryCompareStage(pair.unit))return 'tasting';
  if(independentCompareStage(pair.unit))return 'reference';
  if(originalCompareField(pair.unit))return 'build-field';
  if(pair.unit==='pairing-compare')return 'pairing';
  if(pair.unit==='price-compare')return 'price';
  if(['abv-compare','proof-compare'].includes(pair.unit))return 'strength-source';
  return '';
}
function computeExactNamedDrinkComparison(query){
  const studyText=normalizeText(query);
  if(studyText.startsWith('study ')){
    // Explicit study wording reuses the exact comparison identity grammar.
    // Only supported two-card corpora are admitted; do not widen fuzzy
    // input or reinterpret a general query as an automatic practice round.
    const prices=/^study (?:the )?(?:regular )?prices (?:of|for) (.+)$/.exec(studyText),strength=/^study (?:the )?(abv|proof) (?:of|for) (.+)$/.exec(studyText);
    if(prices||strength){
      const pairs=new Map(),words=prices?prices[1]:strength[2];
      for(const split of words.matchAll(/ (?:and|or|vs|versus) /g)){
        const entry=exactListedDrinkName(words.slice(0,split.index)),second=exactListedDrinkName(words.slice(split.index+split[0].length));
        if(entry&&second&&entry.id!==second.id)pairs.set(entry.id+'|'+second.id,{entry,second,mode:'compare',unit:prices?'price-compare':strength[1]+'-compare',direction:prices?'lower':'higher',practice:true});
      }
      return pairs.size===1?[...pairs.values()][0]:null;
    }
    const pair=computeExactNamedDrinkComparison('compare '+studyText.slice(6));
    const marked=pair&&{...pair,practice:true};
    return namedPracticeMode(marked)?marked:null;
  }
  const namedDish=exactNamedDishPairingComparison(query);if(namedDish)return namedDish;
  if(/^do /.test(normalizeText(query)))return exactNamedComponentComparison(query);
  const text=normalizeText(query),numeric=namedNumericComparisonIntent(query),source=namedSourceComparisonIntent(query);
  const spoken=/^(?:(?:what is|whats) the difference between (.+)|how do (.+) compare)$/.exec(text);
  const explicit=text.startsWith('compare ')||Boolean(spoken),words=numeric?numeric.words:source?source.words:spoken?(spoken[1]||spoken[2]):explicit?text.slice(8):text;
  const delimiters=numeric?/ (?:or|vs|versus) /g:explicit?/ (?:and|with|to|vs|versus) /g:/ (?:vs|versus) /g;
  const pairs=new Map();
  for(const match of words.matchAll(delimiters)){
    const left=exactListedDrinkName(words.slice(0,match.index)),right=exactListedDrinkName(words.slice(match.index+match[0].length));
    if(left&&right&&left.id!==right.id)pairs.set(left.id+'|'+right.id,{entry:left,second:right,mode:'compare',...(numeric?{unit:numeric.unit,direction:numeric.direction}:source?{unit:source.unit}:{})});
  }
  return pairs.size===1?[...pairs.values()][0]:null;
}
function namedDrinkDishQuestionIntent(query){
  const text=normalizeText(query),match=/^does (.+) (?:pair|go) with (.+)$/.exec(text);
  return match?{drinkWords:match[1],dishWords:match[2]}:null;
}
function drinkDishQuestionSubject(query){
  const intent=namedDrinkDishQuestionIntent(query),entry=intent&&exactListedDrinkName(intent.drinkWords);
  return entry?{entry,words:intent.dishWords}:null;
}
function exactDrinkDishPairingCheck(query){
  const named=drinkDishQuestionSubject(query),dish=named&&exactListedDishName(named.words);
  if(!dish)return null;
  return {entry:named.entry,dish,mode:'pairing-check',pair:named.entry.pairings?.restaurant?.find(row=>row.dishId===dish.id)||null};
}
function exactComponentMention(line,words){
  const normalized=normalizeText(line);
  return Boolean(normalized&&(' '+normalized+' ').includes(' '+words+' '));
}
function drinkComponentReferences(entry,words){
  const recorded=Array.isArray(entry.ingredients)?entry.ingredients:[],training=getBuildSheet(entry)?.text?.ingredients||[];
  return {recorded,training,recordedMatches:recorded.filter(line=>exactComponentMention(line,words)),trainingMatches:training.filter(line=>exactComponentMention(line,words))};
}
function exactDrinkQuestion(){
  if(!programReferenceChooserAllowed())return null;
  const check=exactDrinkDishPairingCheck(state.query);
  if(check)return check;
  const component=namedComponentQuestionIntent(state.query),componentEntry=component&&exactListedDrinkName(component.dishWords);
  if(componentEntry){
    const sources=drinkComponentReferences(componentEntry,component.words);
    if(sources.recorded.length||sources.training.length){
      const trainingOnly=sources.trainingMatches.length&&!sources.recordedMatches.length||!sources.recorded.length;
      return {entry:componentEntry,mode:trainingOnly?'training':'recorded',componentWords:component.words};
    }
  }
  const pair=exactNamedDrinkComparison(state.query);
  if(pair)return pair;
  const build=namedOriginalBuildQuestionSubject(state.query);
  const taste=namedTastingQuestionSubject(state.query);
  const strengthIntent=namedStrengthQuestionIntent(state.query),proof=strengthIntent?.unit==='proof',strength=strengthIntent?.words||'';
  const price=namedPriceQuestionSubject(state.query),availability=namedAvailabilityQuestionSubject(state.query);
  const detail=dishDetailQuestionSubject(state.query),text=normalizeText(state.query);
  const origin=namedOriginQuestionSubject(state.query),producer=namedProducerQuestionSubject(state.query);
  const identity=namedIdentityQuestionIntent(state.query)?.words||'';
  const name=build||taste||strength||price||availability||detail||origin||producer||identity;
  const entry=availability?resolveExactAvailabilityDrink(state.entries,name):exactListedDrinkName(name);
  if(!entry)return null;
  const mode=build?'training':taste?'tasting':strength?'strength':price?'price':availability?'availability':detail?'recorded':origin?'origin':producer?'producer':'identity';
  if(mode==='origin'&&!entry.origin?.display||mode==='producer'&&!entry.producer)return null;
  if(mode==='training'?!getBuildSheet(entry)?.text?.ingredients?.length:mode==='tasting'?!tastingSummary(entry).notes.length:mode==='strength'?!formatStrength(entry.strength)&&!entry.strength?.note:mode==='recorded'?!entry.ingredients?.length:false)return null;
  return {entry,mode,...(proof?{unit:'proof'}:{})};
}
// Exact questions have at most two candidate identities. Membership rules
// are the same as the main filter, but no unrelated roster scan is needed.
function exactDrinkFilterLabels(scope){
  return {family:'family: '+scope.family,category:'category: '+scope.category,confidence:'confidence: '+scope.confidence,
    pairingsOnly:'pairings required',caveatsOnly:'caveats required',dish:'dish: '+(state.food.find(row=>row.id===scope.dish)?.name||''),
    flavor:'flavor: '+scope.flavor,menu:'menu: '+(scope.menu==='listed'?'Listed':'Not found'),
    menuSection:'menu section: '+BEVERAGE_MENU_SECTIONS[scope.menuSection],strengthScope:'strength: '+STRENGTH_SCOPES[scope.strengthScope]};
}
function clearedDrinkScope(scope,keys){
  const next={...scope};
  for(const key of keys){next[key]=FILTER_DEFAULTS[key];if(key==='dish')next.dishLegacy='';}
  return next;
}
function exactDrinkRecoveries(entries,scope){
  const labels=exactDrinkFilterLabels(scope),active=Object.keys(labels).filter(key=>scope[key]!==FILTER_DEFAULTS[key]);
  const admits=keys=>!(keys.includes('family')&&scope.category!=='All'&&!keys.includes('category'))&&filterCatalog(entries,clearedDrinkScope(scope,keys)).length===entries.length;
  const singles=active.filter(key=>admits([key]));
  if(singles.length)return {recovery:singles.length===1?{key:singles[0],label:labels[singles[0]]}:null,multiRecovery:null};
  // Named two-filter recovery is offered only for a unique, minimal public
  // pair. More filters or ambiguous choices require explicit Refine.
  const pairs=[];
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
    const keys=[active[i],active[j]];if(admits(keys))pairs.push(keys);
  }
  const keys=pairs.length===1?pairs[0]:null;
  return {recovery:null,multiRecovery:keys?{keys,label:keys.map(key=>labels[key]).join(' and ')}:null};
}
function classifyDrinkQuestion(){
  const answer=exactDrinkQuestion();if(!answer)return {target:null,excluded:[],recovery:null,multiRecovery:null};
  const entries=[answer.entry,answer.second].filter(Boolean),scope={...state,query:''};
  const ids=new Set(filterCatalog(entries,scope).map(row=>row.id));
  const excluded=entries.filter(entry=>!ids.has(entry.id));
  if(!excluded.length)return {target:answer,excluded,recovery:null,multiRecovery:null};
  return {target:null,excluded,practice:answer.practice===true,...exactDrinkRecoveries(entries,scope)};
}
function validDrinkMultiRecoveryReturn(marker,targetRoute,{allowPending=false}={}){
  if(!marker||marker.targetRoute!==targetRoute||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||
     !Array.isArray(marker.keys)||![1,2].includes(marker.keys.length)||new Set(marker.keys).size!==marker.keys.length||!marker.keys.every(key=>typeof key==='string')||state.selectedId||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly)return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute)return null;
    const original=readRoute(origin.search,state.entries,state.food,DEFAULT_SORT);
    const rawDish=origin.searchParams.get('dish')||'',dormant=Boolean(state.foodUnavailable&&rawDish&&!original.dish);
    const pendingPairing=state.foodUnavailable&&drinkDishQuestionSubject(state.query);
    if(pendingPairing&&!allowPending)return null;
    if(dormant){
      // Keep only a syntactically exact dormant marker while the separate
      // menu roster is absent, including a dish cleared on the origin route.
      // Never offer the button until canonical membership is revalidated.
      if(!allowPending||!/^[a-z0-9-]{1,120}$/.test(rawDish))return null;
      original.dish=rawDish;original.dishLegacy='';
    }
    if(original.scope!=='all'||original.selectedId||original.trainingOnly||original.ingredientsOnly||original.tastingOnly||original.query!==state.query||routeUrl(location.pathname,original)!==marker.originRoute)return null;
    if(dormant){
      const labels=exactDrinkFilterLabels(original);
      if(!marker.keys.every(key=>Object.hasOwn(labels,key)&&original[key]!==FILTER_DEFAULTS[key])||marker.keys.includes('family')&&original.category!=='All'&&!marker.keys.includes('category'))return null;
      return routeUrl(location.pathname,clearedDrinkScope(original,marker.keys))===targetRoute?marker:null;
    }
    // A named pairing question needs the optional dish roster even without
    // an active dish filter. Validate its known drink and exact filter scope
    // now, but keep the marker inactive until the dish itself resolves.
    const answer=pendingPairing||exactDrinkQuestion();if(!answer)return null;
    const entries=[answer.entry,answer.second].filter(Boolean);
    const {recovery,multiRecovery}=exactDrinkRecoveries(entries,{...state,...original,query:''});
    const keys=recovery?[recovery.key]:multiRecovery?.keys;
    if(!keys||keys.length!==marker.keys.length||!keys.every((key,index)=>key===marker.keys[index])||routeUrl(location.pathname,clearedDrinkScope(original,marker.keys))!==targetRoute)return null;
    return marker;
  }catch{return null;}
}
function availableDrinkMultiRecoveryReturn(){
  if(!programReferenceChooserAllowed()||history.length<2)return null;
  const route=location.pathname+location.search;
  return routeUrl(location.pathname,state)===route?validDrinkMultiRecoveryReturn(history.state?.voodoo?.drinkMultiRecoveryReturn,route):null;
}
function drinkQuestionProspect(){return classifyDrinkQuestion().target;}
function renderSearchQuestionHelp(){
  const help=document.querySelector('#searchQuestionHelp'),show=programReferenceChooserAllowed();
  if(!show&&help.contains(document.activeElement))elements.resultCount.focus({preventScroll:true});
  help.hidden=!show;if(!show)help.open=false;
}
// Give a complete, dated single-rate answer at a glance rather than
// requiring the source panel for every routine lookup. Multiple placements
// deliberately remain separate; never collapse unlike units or windows.
function recipeQuestionScope(entry){
  const contrast=getRecipeContrast(entry);
  if(!contrast)return '';
  if(contrast.kind==='menu-warning')return contrast.menu+' · read recorded warning and training distinction';
  return 'menu and training distinctions recorded · read separate references';
}
function exactDrinkComponentQuestionAnswer(entry,words){
  const {recorded,training,recordedMatches,trainingMatches}=drinkComponentReferences(entry,words);
  const summarize=(rows,matches,name,noSource)=>{
    if(!rows.length)return {outcome:noSource,label:noSource};
    if(!matches.length){const outcome=name+': no exact mention of “'+words+'”';return {outcome,label:outcome};}
    const lines=matches.join(' / '),outcome=name+' mention “'+words+'”';
    return {outcome,label:outcome+' · '+(lines.length<=120?lines:matches.length+' exact lines · read full source')};
  };
  const notes=summarize(recorded,recordedMatches,'Recorded ingredient notes','No recorded ingredient list available'),original=summarize(training,trainingMatches,'Original training ingredient lines','No original training ingredient list available');
  return {outcomes:[notes.outcome,original.outcome],label:['Recorded wording only · not allergen verification',entry.name,notes.label,original.label,
    recipeQuestionScope(entry),'Separate references; missing mentions are not evidence of absence','not a complete recipe or allergen statement; confirm current recipe'].filter(Boolean).join(' · ')};
}
function exactIngredientQuestionLabel(entry){
  const prefix='Recorded ingredients · '+entry.name,scope=recipeQuestionScope(entry);
  if(scope)return prefix+' · '+scope+' · confirm current recipe';
  const words=entry.ingredients.join(' · ');
  return [prefix,words.length<=120?words:'read complete recorded list','not a complete recipe or allergen statement; confirm current recipe'].join(' · ');
}
function exactTastingQuestionLabel(entry,{comparison=false}={}){
  const summary=tastingSummary(entry,comparison?2:3),prefix=summary.label+' · '+entry.name,scope=recipeQuestionScope(entry);
  if(scope)return prefix+' · '+scope+' · confirm current recipe';
  const recipe=summary.label.startsWith('Expected '),style=summary.label==='Style expectation',conditional=summary.label.startsWith('Conditional reference');
  const qualifier=recipe?'recipe expectation, not a documented tasting':style?'not a confirmed tasting':comparison?'':'reference only; confirm bottle';
  // Excerpt, not a replacement for all stages; do not drop a conditional
  // expression/vintage scope solely to fit an at-a-glance line.
  if(!summary.text||summary.text.length+summary.scope.length>160||(conditional||style)&&!summary.scope)return prefix+' · read scoped reference';
  return [prefix,summary.text,summary.scope,qualifier].filter(Boolean).join(' · ');
}
function exactDishPairingComparisonAnswer(left,right,dish){
  const blocks=['Separate editorial pairing suggestions · not a tested ranking',...[left,right].map(entry=>exactPairingCheckLabel({entry,dish,pair:entry.pairings?.restaurant?.find(row=>row.dishId===dish.id)})),'open selected dish comparison'];
  return {label:blocks.join(' · '),blocks,values:[left.name,right.name]};
}
function exactComponentComparisonAnswer(left,right,words){
  const rows=[left,right].map(entry=>[entry.name,...componentComparisonRows(entry,words).map(({label,matches})=>label+(matches.length?' '+matches[0]+(matches.length>1?' · '+matches.length+' exact lines':''):'') )].join(' · '));
  return {label:['Recorded wording only · not allergen verification',...rows,'Separate references; missing mentions are not evidence of absence · compare exact sources'].join(' · ')};
}
function exactRecordedIngredientComparisonAnswer(left,right){
  return {label:['Recorded ingredient wording only · not allergen verification',...[left,right].map(entry=>entry.ingredients?.length?exactIngredientQuestionLabel(entry):entry.name+' · no recorded ingredient list; not evidence of absence'),'open separate recorded lists'].join(' · ')};
}
function exactBuildComparisonAnswer(left,right,field=''){
  const rows=[left,right].map(entry=>{
    const sheet=getBuildSheet(entry);
    return {available:Boolean(sheet?.text),label:entry.name+' · '+(sheet?.text?'original training page '+sheet.page+(entry.menu?.status==='not-found'?' · historical reference':'')+(recipeQuestionScope(entry)?' · '+recipeQuestionScope(entry):''):'no exact original training page')+(field&&sheet?.text?' · '+(sheet.text[field]?.[0]||'No wording recorded in this field')+(sheet.text[field]?.length>1?' · '+sheet.text[field].length+' source lines':''):'')};
  });
  const header=['Original training only · not confirmed current house recipes',...(field?[TRAINING_REFERENCE_FIELDS.find(([key])=>key===field)?.[1]]:[])].join(' · ');
  const blocks=[header,...rows.map(row=>row.label),rows.every(row=>row.available)?'open original comparison':'No two-source original comparison · open separate recorded references'];
  return {label:blocks.join(' · '),blocks,values:[left.name,right.name]};
}
function exactIndependentComparisonAnswer(left,right,stage){
  const label=stage===ADDITIONAL_TASTING_SCOPE?'Independent tasting': 'Independent '+stage.slice('Additional '.length);
  const rows=[left,right].map(entry=>{
    const reference=getIndependentTastingReference(entry);
    if(!reference)return entry.name+' · no additional independent tasting reference';
    const sourceRows=stage===ADDITIONAL_TASTING_SCOPE?reference.rows:tastingMatchLines(entry,'',stage).map(row=>({stage:row.field,line:row.line}));
    const notes=sourceRows.slice(0,stage===ADDITIONAL_TASTING_SCOPE?2:1).map(row=>row.stage+': '+row.line).join(' · ');
    // The exact sample qualifier and selected sensory line stay in the brief;
    // the immediately linked full comparison retains the publisher and URL.
    return [entry.name,reference.dateLabel,notes||'Requested stage not separately recorded'].join(' · ');
  });
  const blocks=[label+' comparison · separate samples, not confirmed venue bottles',...rows,'read full independent review references'];
  return {label:blocks.join(' · '),blocks,values:[left.name,right.name]};
}
function exactTastingStageComparisonAnswer(left,right,stage){
  const rows=[left,right].map(entry=>{
    const context=tastingEvidenceContext(entry);
    const notes=context?.kind==='context'?[]:tastingMatchLines(entry,'',stage).map(row=>row.line).slice(0,2);
    const content=notes.join(' · '),scope=context?.scope||'';
    return [entry.name,context?.label||'Recorded reference',scope,
      content&&content.length<=140?content:content?'read exact '+stage.toLowerCase()+' reference':'No affirmative '+stage.toLowerCase()+' wording separately recorded'].filter(Boolean).join(' · ');
  });
  const blocks=[stage+' comparison · separate references, not verified venue taste',...rows,'check bottle/recipe · compare full notes'];
  return {label:blocks.join(' · '),blocks,values:[left.name,right.name]};
}
function exactTastingComparisonAnswer(left,right){
  const blocks=['Separate tasting references · not verified venue taste',exactTastingQuestionLabel(left,{comparison:true}),exactTastingQuestionLabel(right,{comparison:true}),'check bottle/recipe · compare full notes'];
  return {label:blocks.join(' · '),blocks,values:[left.name,right.name]};
}
// A named regular lookup is not a complete Brunch price list. Flag only
// a separate, exact published Daily Special, never attach its amount to
// the regular answer or to a numeric budget match.
function hasSeparateNamedBrunchRate(entry,rates){
  return rates.some(rate=>rate.section==='brunch'&&rate.heading==='Bottomless')&&
    getPublishedBrunchCocktailPrices(entry).some(rate=>rate.heading==='Daily Specials · Brunch Special');
}
function namedBrunchOtherRateAvailable(entry){
  return !studyRound&&!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly&&state.scope==='all'&&
    exactListedDrinkName(namedPriceQuestionSubject(state.query))?.id===entry.id&&
    hasSeparateNamedBrunchRate(entry,getPublishedRegularDrinkPriceRates(entry,state.menuSection));
}
function exactPriceQuestionAnswer(entry,rates){
  const prefix=(rates.length?'Recorded regular price':'No recorded regular price')+' · '+entry.name;
  if(!rates.length)return {label:prefix+' · confirm current price'};
  if(rates.length!==1)return {label:prefix+' · '+rates.length+' recorded placements · read separate rates · confirm current price'};
  const row=rates[0],heading=row.section==='brunch'?'Brunch · '+row.heading:row.heading;
  const blocks=[prefix,[row.rate,heading].join(' · '),[row.window,row.checkedAt?'checked '+row.checkedAt:'','confirm current price'].filter(Boolean).join(' · ')];
  if(hasSeparateNamedBrunchRate(entry,rates))blocks.push('Separate Brunch special also listed');
  return {label:blocks.join(' · '),blocks:blocks.length===4?blocks:[]};
}
// A concise complete reason can answer a table question without opening
// the profile. Keep material cautions attached to the full source; do not
// truncate an editorial reason or promote unresolved/seasonal references.
function exactPairingCheckLabel({entry,dish,pair}){
  const prefix=(pair?'Reviewed pairing':'No reviewed pairing recorded')+' · '+entry.name+' and '+dish.name;
  if(!pair)return prefix+' · evidence gap, not unsuitable';
  const reason=pair.reason?.trim(),qualified=Boolean(entry.pairingReview?.conditional||pair.conditional);
  const review=entry.research?.flavorCheck?.status||'',unresolved=!review||/unresolved|partial|inherited/i.test(review);
  const cautions=pairingGuidance(entry,pair,{includeReferenceNote:false});
  const qualifier=qualified?'confirm reference bottle or recipe':'';
  if(!reason||reason.length>140||unresolved||entry.menu?.seasonal||cautions.length)
    return [prefix,'editorial suggestion',qualifier,unresolved?'confirmation needed':'',entry.menu?.seasonal?'confirm current seasonal service':'','read rationale and considerations'].filter(Boolean).join(' · ');
  return [prefix,reason,'editorial suggestion',qualifier,'confirm current preparation'].filter(Boolean).join(' · ');
}
// A matched source may explicitly state only one of the two stored
// numbers. Keep that distinction in the glanceable answers as well as
// the full profile, without weakening alternate/conflict qualifications.
function numericQuestionQualification(entry,includesProof=false){
  const info=productStrengthEvidenceInfo(entry);
  if(recordedStrengthConflict(entry))return 'menu differs';
  if(info?.status==='conflict')return 'strength sources differ';
  if(getAlternateStrengthReference(entry))return 'alternate reference in profile';
  if(info?.status==='label-check')return info.label;
  if(info?.status==='recorded-only')return 'numeric source not confirmed';
  if(info?.status==='matched'&&(info.source?.numericScope==='proof-only'||
    includesProof&&Number.isFinite(entry.strength?.proof)&&info.source?.numericScope==='abv-only'))return info.label;
  return '';
}
// Compare printed regular amounts only when both exact drinks have one
// dated placement sharing the same source, menu heading/window and
// explicitly printed unit (or neither unit is stated). A package size,
// promotion, total bill or actual price must never be inferred.
function comparableRegularRate(rate){
  const amount=String(rate?.rate||'').match(/^\$([0-9]{1,4})(?:\.([0-9]{1,2}))?(?:\s+(each|per person|per glass|per bottle))?$/i);
  if(!amount||!rate.heading||!rate.checkedAt||!safeUrl(rate.sourceUrl))return null;
  const unit=(amount[3]||'').toLowerCase();
  return {cents:Number(amount[1])*100+Number((amount[2]||'').padEnd(2,'0')),unit,
    key:JSON.stringify([rate.sourceUrl,rate.checkedAt,rate.family||'',rate.section||'',rate.heading,rate.window||'',unit])};
}
// Use integer cents and never subtract unlike placements/units.
function regularPriceDifferenceLabel(left,right){
  return left&&right&&left.key===right.key?'recorded difference $'+(Math.abs(left.cents-right.cents)/100).toFixed(2):'';
}
function exactPriceComparisonContext(entry,second,direction='lower',menuSection=state.menuSection){
  const rows=[entry,second].map(item=>{
    const rates=getPublishedRegularDrinkPriceRates(item,menuSection);
    const rate=rates.length===1?rates[0]:null;
    const displayed=rate?[rate.rate,rate.section==='brunch'?'Brunch · '+rate.heading:rate.heading,rate.window].filter(Boolean).join(' · '):
      rates.length?rates.length+' recorded regular placements; read separate prices':'No recorded regular price'+(menuSection?' in this menu section':'');
    return {item,rates,rate,displayed,comparable:rate?comparableRegularRate(rate):null};
  });
  const [left,right]=rows,known=left.comparable&&right.comparable&&left.comparable.key===right.comparable.key;
  const rank=known?left.comparable.cents===right.comparable.cents?'equal recorded amount':((direction==='higher'?left.comparable.cents>right.comparable.cents:left.comparable.cents<right.comparable.cents)?left.item.name:right.item.name)+' '+direction+' recorded amount':'no comparable regular price ranking (different or missing placements/units)';
  const scope=known?'same published placement · '+(left.comparable.unit||'unit not separately stated')+' · checked '+left.rate.checkedAt:'';
  // A multi-placement question has no overall rank. Surface only exact
  // uniquely matched source/heading/window/date/unit pairs, never select
  // a single price implicitly or compare across placements.
  const perPlacement=rows.map(({rates})=>{
    const groups=new Map();
    for(const rate of rates){const comparable=comparableRegularRate(rate);if(!comparable)continue;const list=groups.get(comparable.key)||[];list.push({rate,comparable});groups.set(comparable.key,list);}
    return groups;
  });
  const shared=known?[]:[...perPlacement[0]].flatMap(([key,options])=>{
    const other=perPlacement[1].get(key);
    return options.length===1&&other?.length===1?[{left:options[0],right:other[0]}]:[];
  });
  return {rows,rank,scope,shared,difference:known?regularPriceDifferenceLabel(left.comparable,right.comparable):''};
}
function sharedRegularPriceLabel(pair,entries){
  const {left,right}=pair,{rate,comparable}=left;
  return ['Shared placement only: '+(rate.section==='brunch'?'Brunch · ':'')+rate.heading,rate.window,entries[0].name+' '+rate.rate,entries[1].name+' '+right.rate.rate,comparable.unit||'unit not separately stated','checked '+rate.checkedAt,regularPriceDifferenceLabel(comparable,right.comparable)].filter(Boolean).join(' · ');
}
function exactPriceComparisonAnswer(entry,second,direction){
  const {rows,rank,scope,shared,difference}=exactPriceComparisonContext(entry,second,direction);
  return {label:['Recorded regular price comparison',...rows.map(row=>row.item.name+' · '+row.displayed),rank,scope,difference,...shared.slice(0,1).map(pair=>sharedRegularPriceLabel(pair,[entry,second])),shared.length>1?'Read '+shared.length+' separate shared placements':'','confirm current price, unit and service · open comparison'].filter(Boolean).join(' · '),outcome:rank};
}
function referenceStrengthDifferenceLabel(left,right,proof){
  if(!Number.isFinite(left)||!Number.isFinite(right))return '';
  // Preserve the stored numerical precision; do not convert ABV to proof,
  // infer serving volume, or calculate an intoxication ratio.
  const digits=Math.max(...[left,right].map(value=>String(value).split('.')[1]?.length||0));
  if(digits>4)return '';
  const scale=10**digits,amount=Math.abs(Math.round(left*scale)-Math.round(right*scale))/scale;
  return 'Recorded reference difference '+amount+(proof?' proof points':' ABV percentage points');
}
function exactNumericComparisonAnswer(entry,second,unit,direction='higher'){
  const proof=unit==='proof-compare',number=proof?'proof':'abv',label=proof?'proof':'ABV';
  const rows=[entry,second].map(item=>{
    const scope=strengthScopeLabel(item.strength),reference=scope==='Reference ABV',known=reference&&Number.isFinite(item.strength?.[number]);
    const qualification=known?numericQuestionQualification(item,proof):'';
    const displayed=known?(proof?item.strength.proof+' proof':formatStrength(item.strength)):proof&&reference?'No recorded proof':scope;
    return {item,known,displayed,qualification};
  });
  const both=rows.every(row=>row.known),left=entry.strength?.[number],right=second.strength?.[number];
  const rank=!both?'no numeric ranking':left===right?'equal recorded '+label:((direction==='lower'?left<right:left>right)?entry.name:second.name)+' '+direction+' recorded '+label;
  const difference=both?referenceStrengthDifferenceLabel(left,right,proof):'';
  return {label:['Recorded '+label+' comparison',...rows.map(row=>row.item.name+' · '+row.displayed),rank,difference,...rows.filter(row=>row.qualification).map(row=>row.item.name+': '+row.qualification),'not confirmed venue bottles or serving size · open comparison'].filter(Boolean).join(' · '),outcome:rank,difference};
}
function exactStrengthQuestionLabel(entry,unit=''){
  const label=strengthScopeLabel(entry.strength),reference=label==='Reference ABV'&&Number.isFinite(entry.strength?.abv),knownProof=reference&&Number.isFinite(entry.strength?.proof),prefix=(unit==='proof'?(knownProof?'Recorded reference proof':reference?'No recorded proof':'No exact proof assigned'):label)+' · '+entry.name;
  // Numeric previews are limited to recorded reference bottlings. An
  // alternate market/sample is a separate source, not a replacement value.
  if(label==='Reference ABV'&&Number.isFinite(entry.strength?.abv)){
    const qualification=numericQuestionQualification(entry,unit==='proof');
    const check=entry.family==='Beer'?'check served bottle or keg':'check bottle';
    return [prefix,unit==='proof'&&knownProof?entry.strength.proof+' proof':'',formatStrength(entry.strength),qualification,check+' · read scoped reference'].filter(Boolean).join(' · ');
  }
  return prefix+(unit==='proof'?' · '+label:'')+' · read scoped reference';
}
// Keep the entire answer in a single native action, including every
// qualifier. Emphasize only values already displayed by the exact answer.
function renderDirectAnswer(button,label,compact,values=[],outcome='',blocks=[]){
  const outcomes=Array.isArray(outcome)?outcome:[outcome];
  const selected=[...new Set([...values,...outcomes].filter(value=>typeof value==='string'&&value&&label.includes(value)))].sort((a,b)=>b.length-a.length);
  const structured=blocks.length===4&&blocks.join(' · ')===label&&label.length>180?blocks:[];
  const signature=JSON.stringify([label,selected,outcomes,structured]);
  if(!compact){
    button.classList.remove('direct-answer');
    delete button.dataset.answerLayout;
    if(button.textContent!==label||button.firstElementChild)button.textContent=label;
    return;
  }
  button.classList.add('direct-answer');
  if(button.dataset.answerLayout===signature&&button.firstElementChild?.classList.contains('direct-answer-copy'))return;
  button.dataset.answerLayout=signature;
  const copy=document.createElement('span');copy.className='direct-answer-copy';
  const appendCopy=(container,text)=>{
    let offset=0;
    while(offset<text.length){
      let next=-1,match='';
      for(const value of selected){const i=text.indexOf(value,offset);if(i>=0&&(next<0||i<next)){next=i;match=value;}}
      if(next<0){container.append(document.createTextNode(text.slice(offset)));break;}
      if(next>offset)container.append(document.createTextNode(text.slice(offset,next)));
      const emphasis=document.createElement('strong');emphasis.className=outcomes.includes(match)?'direct-answer-outcome':'direct-answer-value';emphasis.textContent=match;container.append(emphasis);offset=next+match.length;
    }
  };
  if(structured.length)structured.forEach((block,index)=>{
    const row=document.createElement('span');row.className='direct-answer-block';appendCopy(row,(index?' · ':'')+block);copy.append(row);
  });else appendCopy(copy,label);
  button.replaceChildren(copy);
}
// Explicit positive ingredient-word questions route to the existing recorded
// reference search. No inference of current recipes, negation, or allergy
// safety; only candidate words present in the immutable recorded corpus.
function positiveReferenceTerms(words){
  const terms=words.split(' ');
  return words.length<=64&&terms.length<=5&&terms.every(term=>/^[a-z0-9]+$/.test(term))&&!terms.some(term=>/^(?:no|not|without|free|exclude|excluding|avoid|and|or|allerg.*|safe|unsafe|dietary|intoleran.*)$/.test(term))?terms:null;
}
// Keep the same positive-word and length rules in both source queries.
function positiveReferenceGroups(request){
  const groups=request.split(' and ');
  if(groups.length>2||groups.some(group=>!group))return null;
  const sets=groups.map(positiveReferenceTerms),terms=sets.every(Boolean)?sets.flat():null;
  if(!terms||terms.length>5||request.length>64||groups.length===2&&groups[0]===groups[1])return null;
  return {sets,words:terms.join(' '),request:groups.length===2?request:''};
}
function tastingQuestionIntent(query){
  const text=normalizeText(query),independent=/^(?:what|which) (.+?) have (.+) in (?:the )?(?:additional|independent) (palate|nose|aroma|finish) (?:notes|references)$/.exec(text);
  const match=independent||/^(?:what|which) (.+?) have (.+) (?:on|in) the (palate|nose|aroma|finish)$/.exec(text);
  if(!match)return null;
  const terms=positiveReferenceGroups(match[2]);
  if(!terms)return null;
  const stage=independent?(match[3]==='palate'?'Additional palate / texture':match[3]==='finish'?'Additional finish':'Additional aroma'):(match[3]==='palate'?'Palate':match[3]==='finish'?'Finish':'Aroma');
  let family='',category='';
  if(match[1]!=='drinks'){
    if(Object.hasOwn(PAIRING_QUESTION_FAMILIES,match[1]))family=PAIRING_QUESTION_FAMILIES[match[1]];
    else {const exact=exactPairingQuestionCategory(match[1])||(match[1].endsWith('s')?exactPairingQuestionCategory(match[1].slice(0,-1)):null);if(!exact)return null;({family,category}=exact);}
  }
  // Recognize a word only from the specified source corpus; a known word
  // may have zero exact matches in the requested stage/category. That is
  // an evidence gap, not a claim that the drink lacks the characteristic.
  if(!terms.sets.every(set=>state.entries.some(entry=>set.every(term=>(independent?entry._tastingLiteralReviewTokens?.[ADDITIONAL_TASTING_SCOPE]:entry._tastingTokens)?.includes(term)))))return null;
  return {words:terms.words,request:terms.request,family,category,stage};
}
const readWordReferenceProspect=createScopedReferenceProspectCache();
function tastingQuestionProspect(){
  if(!programReferenceChooserAllowed())return null;
  return readWordReferenceProspect(state.entries,routeUrl(location.pathname,state),'tasting',computeTastingQuestionProspect);
}
// Names for a tiny, reasonably short result set save a tap without
// converting a reference search into a recipe or sensory guarantee.
function smallReferenceShortlist(matches){
  return matches.length>0&&matches.length<=2&&matches.map(entry=>entry.name).join(' · ').length<=90?matches:[];
}
// When both positive groups have no result, independently count the exact
// same source and filters. Offer only positive counts, never an inferred OR,
// absent ingredient, or alternative from a different source.
function countedWordAlternatives(target,matches,blocked,selection){
  if(blocked||matches.length||!target.request)return [];
  return target.request.split(' and ').map(words=>({words,count:filterCatalog(state.entries,{...selection,query:'"'+words+'"'}).length})).filter(row=>row.count>0);
}
function validWordQuestionTarget(intent,marker){
  if(!intent)return false;
  if(marker.alternative===true){
    if(!intent.request||!intent.request.split(' and ').includes(marker.words))return false;
    // Validate the same source/filters even if the food roster is temporarily
    // loading: drink pairing IDs are already in the catalog.
    const selection={...state,dish:state.pendingDish||state.dish};
    return !filterCatalog(state.entries,{...selection,query:'"'+intent.words+'"'}).length&&filterCatalog(state.entries,{...selection,query:'"'+marker.words+'"'}).length>0;
  }
  return (marker.alternative===undefined||marker.alternative===false)&&intent.words===marker.words;
}
function renderWordAlternatives(kind,target){
  const group=document.querySelector('#'+kind+'WordAlternatives'),rows=target?.alternatives||[];
  const buttons=[...group.querySelectorAll('button')];
  if(buttons.some((button,index)=>button===document.activeElement&&!rows[index]))elements.resultCount.focus({preventScroll:true});
  group.hidden=!rows.length;
  buttons.forEach((button,index)=>{
    const row=rows[index];button.hidden=!row;button.disabled=!row;button.dataset.words=row?.words||'';button.dataset.count=row?String(row.count):'';
    const label=row?'Search '+row.words+' only ('+row.count+')':'';
    if(button.textContent!==label)button.textContent=label;
  });
}
function computeTastingQuestionProspect(){
  const target=tastingQuestionIntent(state.query);if(!target)return null;
  const {words,family,category,stage}=target;
  const blocked=Boolean(family&&state.family!=='All'&&state.family!==family||category&&state.category!=='All'&&state.category!==category||family&&!category&&state.family==='All'&&state.category!=='All');
  const selection={...state,family:family||state.family,category:category||state.category,tastingOnly:true,tastingStage:stage};
  const matches=blocked?[]:filterCatalog(state.entries,{...selection,query:'"'+words+'"'});
  return {...target,count:matches.length,blocked,shortlist:smallReferenceShortlist(matches),alternatives:countedWordAlternatives(target,matches,blocked,selection)};
}
function validTastingQuestionReturn(marker,targetRoute){
  if(!marker||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||marker.targetRoute!==targetRoute||state.selectedId||state.scope!=='all'||!state.tastingOnly||state.trainingOnly||state.ingredientsOnly||state.tastingStage!==marker.stage||'"'+marker.words+'"'!==state.query)return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute)return null;
    const query=origin.searchParams.get('q')||'',intent=tastingQuestionIntent(query);
    if(!validWordQuestionTarget(intent,marker)||intent.family!==marker.family||intent.category!==marker.category||intent.stage!==marker.stage)return null;
    const previousFamily=origin.searchParams.get('family')||'All',previousCategory=origin.searchParams.get('category')||'All';
    if(intent.family&&(state.family!==intent.family||previousFamily!=='All'&&previousFamily!==intent.family||!intent.category&&previousFamily==='All'&&state.category!=='All'))return null;
    if(intent.category&&(state.category!==intent.category||previousCategory!=='All'&&previousCategory!==intent.category))return null;
    const original=routeUrl(location.pathname,{...state,dish:state.pendingDish||state.dish,query,tastingOnly:false,tastingStage:'',family:intent.family?previousFamily:state.family,category:intent.category?previousCategory:state.category});
    return original===marker.originRoute?marker:null;
  }catch{return null;}
}
function availableTastingQuestionReturn(){
  if(studyRound||searchTimer||searchComposing||state.pendingDish||state.selectedId||history.length<2)return null;
  const route=location.pathname+location.search;
  return routeUrl(location.pathname,state)===route?validTastingQuestionReturn(history.state?.voodoo?.tastingQuestionReturn,route):null;
}
// Only advertise preserved "other filters" when one actually exists.
// The named family/category is already visible in the explicit question;
// an unmentioned narrower category is a separate active restriction.
function wordQuestionFilterNote(target){
  const replaced=new Set(['query','dishLegacy',...(target.family?['family']:[]),...(target.category?['category']:[])]);
  return Object.entries(FILTER_DEFAULTS).some(([key,value])=>!replaced.has(key)&&state[key]!==value)?' · keep other filters':'';
}
function renderTastingQuestion(){
  const button=document.querySelector('#tastingQuestionJump'),back=document.querySelector('#tastingQuestionReturn'),target=tastingQuestionProspect(),marker=availableTastingQuestionReturn();
  if((!target||target.blocked)&&button===document.activeElement||!marker&&back===document.activeElement)elements.resultCount.focus({preventScroll:true});
  back.hidden=!marker;back.disabled=!marker;back.textContent=marker?.alternative?'Restore both tasting word groups ↑':'Restore previous tasting question ↑';
  renderWordAlternatives('tasting',target);
  button.hidden=!target;button.disabled=!target||target.blocked;button.dataset.words=target?.words||'';button.dataset.family=target?.family||'';button.dataset.tastingCategory=target?.category||'';button.dataset.stage=target?.stage||'';button.dataset.count=target?String(target.count):'';
  if(target){
    const count=target.count+(isAdditionalTastingScope(target.stage)?' exact independent '+target.stage.slice('Additional '.length):' exact recorded '+target.stage)+' word match'+(target.count===1?'':'es'),scope=target.category||target.family,changes=[target.family&&state.family==='All'?target.family+' family':'',target.category&&state.category==='All'?target.category+' category':''].filter(Boolean);
    const label=target.blocked?'Requested '+scope+' is outside current family/category filters · change filters first':count+' for '+(target.request?'both '+target.request:target.words)+(changes.length?' · select '+changes.join(' and '):'')+wordQuestionFilterNote(target)+(target.shortlist.length?' · '+target.shortlist.map(entry=>entry.name+(!isAdditionalTastingScope(target.stage)&&tastingSummary(entry).label.startsWith('Expected ')?' (recipe expectation)':'')).join('; '):'')+(!target.count?' · no recorded match in this selection; not evidence of absence':'')+' · not verified venue taste or ingredients';
    renderDirectAnswer(button,label,!target.blocked,[count]);
  }
}
function ingredientQuestionIntent(query){
  const match=/^(?:what|which) (drinks|cocktails|original cocktail builds) (?:contain|use|are made with) (.+)$/.exec(normalizeText(query));
  if(!match)return null;
  const terms=positiveReferenceGroups(match[2]);
  if(!terms)return null;
  const corpus=match[1]==='original cocktail builds'?'training':'recorded',family=match[1]==='drinks'?'':'Cocktail';
  // A conjunction explicitly asks for both known word sets in one source
  // record, not inferred ingredient identities, alternatives or allergens.
  // If each group is known separately but never together, preserve zero.
  const known=terms.sets.every(set=>state.entries.some(entry=>set.every(term=>(corpus==='training'?entry._trainingFieldTokens?.ingredients:entry._ingredientTokens)?.includes(term))));
  return known?{words:terms.words,family,corpus,request:terms.request}:null;
}
function ingredientQuestionProspect(){
  if(!programReferenceChooserAllowed())return null;
  return readWordReferenceProspect(state.entries,routeUrl(location.pathname,state),'ingredient',computeIngredientQuestionProspect);
}
function computeIngredientQuestionProspect(){
  const intent=ingredientQuestionIntent(state.query);if(!intent)return null;
  const {words,family,corpus}=intent;
  const blocked=Boolean(family&&(state.family!=='All'&&state.family!==family||state.family==='All'&&state.category!=='All'));
  const selection={...state,ingredientsOnly:corpus==='recorded',trainingOnly:corpus==='training',trainingField:corpus==='training'?'ingredients':'',family:family||state.family};
  const matches=blocked?[]:filterCatalog(state.entries,{...selection,query:'"'+words+'"'});
  return {...intent,count:matches.length,blocked,shortlist:smallReferenceShortlist(matches),alternatives:countedWordAlternatives(intent,matches,blocked,selection)};
}
function validIngredientQuestionReturn(marker,targetRoute){
  if(!marker||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||marker.targetRoute!==targetRoute||state.selectedId||state.scope!=='all'||state.tastingOnly||'"'+marker.words+'"'!==state.query)return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute)return null;
    const query=origin.searchParams.get('q')||'',intent=ingredientQuestionIntent(query);
    if(!validWordQuestionTarget(intent,marker)||intent.family!==marker.family||intent.corpus!==(marker.corpus||'recorded'))return null;
    if(intent.corpus==='training'?(!state.trainingOnly||state.trainingField!=='ingredients'||state.ingredientsOnly):(!state.ingredientsOnly||state.trainingOnly||state.trainingField))return null;
    const previousFamily=origin.searchParams.get('family')||'All';
    if(intent.family&&(state.family!==intent.family||previousFamily!=='All'&&previousFamily!==intent.family||previousFamily==='All'&&state.category!=='All'))return null;
    const original=routeUrl(location.pathname,{...state,dish:state.pendingDish||state.dish,query,ingredientsOnly:false,trainingOnly:false,trainingField:'',family:intent.family?previousFamily:state.family});
    return original===marker.originRoute?marker:null;
  }catch{return null;}
}
function availableIngredientQuestionReturn(){
  if(studyRound||searchTimer||searchComposing||state.pendingDish||state.selectedId||history.length<2)return null;
  const route=location.pathname+location.search;
  return routeUrl(location.pathname,state)===route?validIngredientQuestionReturn(history.state?.voodoo?.ingredientQuestionReturn,route):null;
}
function renderIngredientQuestion(){
  const button=document.querySelector('#ingredientQuestionJump'),back=document.querySelector('#ingredientQuestionReturn'),target=ingredientQuestionProspect(),marker=availableIngredientQuestionReturn();
  if((!target||target.blocked)&&button===document.activeElement||!marker&&back===document.activeElement)elements.resultCount.focus({preventScroll:true});
  back.hidden=!marker;back.disabled=!marker;back.textContent=marker?.alternative?'Restore both ingredient word groups ↑':'Restore previous ingredient question ↑';
  renderWordAlternatives('ingredient',target);
  button.hidden=!target;button.disabled=!target||target.blocked;button.dataset.words=target?.words||'';button.dataset.family=target?.family||'';button.dataset.corpus=target?.corpus||'';button.dataset.count=target?String(target.count):'';
  if(target){
    const count=target.count+(target.corpus==='training'?' exact original training ingredient word match':' exact recorded ingredient word match')+(target.count===1?'':'es');
    const label=target.blocked?'Cocktail ingredient reference search is outside current family/category filters · change filters first':count+' for '+(target.request?'both '+target.request:target.words)+(target.family&&state.family==='All'?' · select Cocktail family':'')+' · keep other filters'+(target.shortlist.length?' · '+target.shortlist.map(entry=>entry.name).join('; '):'')+(!target.count?' · no recorded match in this selection; not evidence of absence':'')+' · not allergen verification';
    renderDirectAnswer(button,label,!target.blocked,[count]);
  }
}
// Partial named questions offer explicit public catalog identities only.
// Availability alone permits a historical name. Never substitute a fuzzy
// match, a broad category, or a record with no answer in the requested scope.
function availabilityNameChoices(query=state.query){
  if(!programReferenceChooserAllowed())return [];
  const intent=namedDrinkChoiceIntent(query),words=intent?.words;
  if(!words||words.length<3||words.length>80)return [];
  const resolve=intent.historical?resolveExactAvailabilityDrink:resolveExactListedDrink;
  if(resolve(state.entries,words)||state.entries.some(entry=>[entry.family,entry.category].some(value=>normalizeText(value)===words)))return [];
  const matches=state.entries.filter(entry=>!entry.duplicateOf&&(entry.menu?.status==='listed'||intent.historical&&entry.menu?.status==='not-found')&&
    [entry.name,...(entry.aliases||[])].some(name=>(' '+normalizeText(name)+' ').includes(' '+words+' '))&&resolve(state.entries,normalizeText(entry.name))?.id===entry.id&&
    (!intent.eligible||intent.eligible(entry)));
  if(!matches.length||matches.length>8)return [];
  return filterCatalog(matches,{...state,query:''}).sort((a,b)=>a.name.localeCompare(b.name));
}
// Two unresolved names are never automatically compared. Only a single
// explicit comparison grammar and two bounded, whole-word listed names
// qualify. Select an exact first identity, then the existing one-sided
// chooser must still offer a distinct exact second identity.
function twoPartialComparisonOptions(query){
  if(!programReferenceChooserAllowed())return null;
  const numeric=namedNumericComparisonIntent(query),component=namedComponentComparisonIntent(query),pairing=namedDishComparisonIntent(query),intent=numeric||namedSourceComparisonIntent(query)||component||pairing||namedGeneralComparisonIntent(query);
  if(!intent||exactNamedDrinkComparison(query)||component&&state.foodUnavailable)return null;
  const splits=[...intent.words.matchAll(numeric?/ (?:or|vs|versus) /g:component?/ and /g:pairing?/ (?:and|vs|versus) /g:/ (?:and|with|to|vs|versus) /g)];
  if(splits.length!==1)return null;
  const split=splits[0],left=intent.words.slice(0,split.index),right=intent.words.slice(split.index+split[0].length);
  const valid=words=>words.length>=3&&words.length<=80&&!exactListedDrinkName(words)&&!state.entries.some(entry=>[entry.family,entry.category].some(value=>normalizeText(value)===words));
  if(left===right||!valid(left)||!valid(right)||(component||pairing)&&(possibleListedDishName(left)||possibleListedDishName(right)))return null;
  const matches=state.entries.filter(entry=>!entry.duplicateOf&&entry.menu?.status==='listed'&&
    [entry.name,...(entry.aliases||[])].some(name=>(' '+normalizeText(name)+' ').includes(' '+left+' '))&&exactListedDrinkName(normalizeText(entry.name))?.id===entry.id);
  if(!matches.length||matches.length>8)return null;
  const question=name=>intent.prefix+name+(numeric?' or ':' and ')+right+(intent.suffix||'')+'?';
  const entries=filterCatalog(matches,{...state,query:''}).filter(entry=>availabilityNameChoices(question(entry.name)).length>0).sort((a,b)=>a.name.localeCompare(b.name));
  return entries.length?{entries,question,label:'Choose the first exact name · '+(intent.compactScope||intent.kind+' comparison')+' · then choose the second; no comparison yet.'}:null;
}
function renderComparisonFirstNameChoices(){
  const group=document.querySelector('#comparisonFirstNameChoices'),list=document.querySelector('#comparisonFirstNameButtons'),options=twoPartialComparisonOptions(state.query),active=group.contains(document.activeElement);
  if(options)document.querySelector('#comparisonFirstNameTitle').textContent=options.label;
  const route=routeUrl(location.pathname,state);
  const markup=(options?.entries||[]).map(entry=>'<button type="button" class="text-button dish-kids-jump" aria-describedby="comparisonFirstNameTitle" data-action="choose-comparison-first-name" data-drink="'+escapeAttribute(entry.id)+'" data-route="'+escapeAttribute(route)+'">'+escapeHtml(entry.name)+'</button>').join('');
  if(list.dataset.markup!==markup||list.querySelector('button[disabled]')){if(active)elements.resultCount.focus({preventScroll:true});list.dataset.markup=markup;list.innerHTML=markup;}
  group.hidden=!options;
}
function renderAvailabilityNameChoices(){
  const group=document.querySelector('#availabilityNameChoices'),list=document.querySelector('#availabilityNameChoiceButtons'),entries=availabilityNameChoices();
  const active=group.contains(document.activeElement);
  if(entries.length)document.querySelector('#availabilityNameChoiceTitle').textContent='Choose an exact catalog name · '+namedDrinkChoiceIntent(state.query).label;
  const route=routeUrl(location.pathname,state);
  const markup=entries.map(entry=>'<button type="button" class="text-button dish-kids-jump" aria-describedby="availabilityNameChoiceTitle" data-action="choose-availability-name" data-drink="'+escapeAttribute(entry.id)+'" data-route="'+escapeAttribute(route)+'">'+escapeHtml(entry.name)+'</button>').join('');
  if(list.dataset.markup!==markup||list.querySelector('button[disabled]')){if(active)elements.resultCount.focus({preventScroll:true});list.dataset.markup=markup;list.innerHTML=markup;}
  group.hidden=!entries.length;
}
// The same explicitly typed menu choice handles price, component wording
// and recorded menu details. Each selected name preserves the requested
// source; component mentions never establish allergens or preparation.
// A table recommendation may name two dishes imprecisely. Only one
// unambiguous conjunction split is allowed. Every offered dish must have a
// distinct exact counterpart; if both are partial their candidate sets
// must not overlap. A whole-name fragment keeps the single-dish workflow.
function twoDishPairingNameIntent(words,question){
  const lookup=part=>{
    if(part.length<3||part.length>80||dishProgramNames.has(part)||exactListedDrinkName(part))return null;
    const exact=exactListedDishName(part);
    if(exact)return {exact,rows:[exact]};
    const rows=state.food.filter(dish=>dish.status==='listed'&&[dish.name,...(dish.aliases||[])].some(name=>(' '+normalizeText(name)+' ').includes(' '+part+' '))&&
      exactListedDishName(normalizeText(dish.name))?.id===dish.id&&!exactListedDrinkName(normalizeText(dish.name)));
    return rows.length&&rows.length<=8?{exact:null,rows}:null;
  };
  if(lookup(words))return null;
  const choices=[];
  for(const split of words.matchAll(/ and /g)){
    const left=words.slice(0,split.index),right=words.slice(split.index+split[0].length),l=lookup(left),r=lookup(right);
    if(!l||!r||l.exact&&r.exact||!l.exact&&!r.exact&&l.rows.some(a=>r.rows.some(b=>a.id===b.id)))continue;
    const chooseLeft=!l.exact,known=chooseLeft?r:l,subject=chooseLeft?l:r;
    const eligible=dish=>subject.rows.some(a=>a.id===dish.id)&&known.rows.some(b=>b.id!==dish.id);
    if(!subject.rows.some(eligible))continue;
    const fixed=known.exact?.name,other=fixed||(chooseLeft?right:left);
    choices.push({words:chooseLeft?left:right,foodOnly:true,eligibleFood:eligible,
      label:fixed?'Choose an exact dish · '+fixed+' is fixed; shared pairing suggestions after both choices.':'Choose the first exact dish · then choose the second; no shared pairing yet.',
      question:name=>question(chooseLeft?name+' and '+other:other+' and '+name)});
  }
  return choices.length===1?choices[0]:null;
}
function menuItemNameIntent(query){
  // In an explicit named pairing, the unknown subject can be a dish. Keep
  // exact drink identities and current drink filters fixed; choose a listed
  // food identity before showing any evidence or editorial suggestion.
  const named=drinkDishQuestionSubject(query),pair=normalizeText(query).startsWith('study ')?null:exactNamedDishPairingComparison(query,true),partial=namedDrinkDishQuestionIntent(query);
  // If neither name is exact, the dish must be chosen first. Offer only
  // listed dishes which would still allow an exact drink choice in the
  // current public selection. No pairing answer appears at either step.
  if(!named&&partial&&!exactListedDishName(partial.dishWords)&&!possibleListedDishName(partial.drinkWords)){
    const question=name=>'Does '+partial.drinkWords+' pair with '+name+'?';
    return {words:partial.dishWords,foodOnly:true,label:'Choose the exact dish first · then choose the exact drink for “'+partial.drinkWords+'”; no pairing yet.',
      eligibleFood:dish=>availabilityNameChoices(question(dish.name)).length>0,question};
  }
  if(named&&!exactListedDishName(named.words)&&filterCatalog([named.entry],{...state,query:''}).length===1)return {
    words:named.words,foodOnly:true,label:'Choose an exact dish · '+named.entry.name+' · editorial pairing; missing suggestion is an evidence gap.',
    question:name=>'Does '+named.entry.name+' pair with '+name+'?'
  };
  if(pair&&!pair.dish&&filterCatalog([pair.entry,pair.second],{...state,query:''}).length===2)return {
    words:pair.dishWords,foodOnly:true,label:'Choose an exact dish · '+pair.entry.name+' and '+pair.second.name+' · separate editorial pairings, not a ranking.',
    question:name=>'Compare pairings for '+pair.entry.name+' and '+pair.second.name+' with '+name+'?'
  };
  // An explicit recommendation request can retain a family/category or an
  // exact raw price condition while the diner names only part of one dish.
  const pairing=pairingQuestionIntent(query);
  if(pairing&&!resolveNamedPairingQuestion(query)){
    const {words,family,category,budget=''}=pairing,blocked=Boolean(family&&state.family!=='All'&&state.family!==family||
      category&&state.category!=='All'&&state.category!==category||family&&!category&&state.family==='All'&&state.category!=='All');
    if(!blocked){
      const scope=category||family||'drinks',question=name=>(budget?'Which '+scope+' '+budget+' pair with ':family||category?'Which '+scope+' pair with ':'What drinks pair with ')+name+'?';
      const two=twoDishPairingNameIntent(words,question);if(two)return two;
      return {words,foodOnly:true,label:'Choose an exact dish · '+scope+(budget?' '+budget:'')+' · reviewed editorial pairings only.',question};
    }
  }
  const price=namedPriceQuestionSubject(query);
  if(price)return {words:price,label:'Choose an exact menu item · food and drink prices stay separate; confirm current price.',question:name=>'How much is '+name+'?'};
  const mention=namedComponentQuestionIntent(query);
  if(mention)return {words:mention.dishWords,label:'Choose an exact menu item · recorded wording only; not allergen verification.',eligible:entry=>Boolean(entry.ingredients?.length||getBuildSheet(entry)?.text?.ingredients?.length),question:name=>'Does '+name+' list '+mention.words+'?'};
  const detail=dishDetailQuestionSubject(query);
  if(detail){const prefix=/^what comes with /i.test(normalizeText(query))?'What comes with ':'What is in ';return {words:detail,label:'Choose an exact menu item · recorded details only; not allergen verification.',eligible:entry=>Boolean(entry.ingredients?.length),question:name=>prefix+name+'?'};}
  const identity=namedIdentityQuestionIntent(query);
  if(identity&&!identity.drinkOnly)return {words:identity.words,label:'Choose an exact menu item · food description or drink identity; no guessing.',question:(name,kind)=>kind==='food'?'What is in '+name+'?':'What kind of drink is '+name+'?'};
  return null;
}
function menuPriceNameChoices(query=state.query){
  if(!programReferenceChooserAllowed()||state.foodUnavailable)return [];
  const intent=menuItemNameIntent(query),words=intent?.words;
  if(!words||words.length<3||words.length>80||dishProgramNames.has(words)||exactListedDishName(words)||exactListedDrinkName(words)||
     state.entries.some(entry=>[entry.family,entry.category].some(value=>normalizeText(value)===words)))return [];
  const hasName=entry=>[entry.name,...(entry.aliases||[])].some(name=>(' '+normalizeText(name)+' ').includes(' '+words+' '));
  const namedFood=state.food.filter(dish=>dish.status==='listed'&&hasName(dish)&&exactListedDishName(normalizeText(dish.name))?.id===dish.id&&!exactListedDrinkName(normalizeText(dish.name)));
  if(!namedFood.length||namedFood.length>8)return [];
  const food=intent.eligibleFood?namedFood.filter(intent.eligibleFood):namedFood;
  if(!food.length)return [];
  const drink=intent.foodOnly?[]:state.entries.filter(entry=>!entry.duplicateOf&&entry.menu?.status==='listed'&&hasName(entry)&&exactListedDrinkName(normalizeText(entry.name))?.id===entry.id&&!exactListedDishName(normalizeText(entry.name))&&(!intent.eligible||intent.eligible(entry)));
  if(food.length+drink.length>8)return [];
  const sorted=rows=>rows.sort((a,b)=>a.name.localeCompare(b.name));
  return [...sorted(food).map(row=>({kind:'food',id:row.id,name:row.name})),...sorted(filterCatalog(drink,{...state,query:''})).map(row=>({kind:'drink',id:row.id,name:row.name}))];
}
function menuPriceChoiceLabel(entry){return (entry.kind==='food'?'Food':'Drink')+' · '+entry.name;}
function renderMenuPriceNameChoices(){
  const group=document.querySelector('#menuPriceNameChoices'),list=document.querySelector('#menuPriceNameChoiceButtons'),entries=menuPriceNameChoices(),active=group.contains(document.activeElement);
  if(entries.length)document.querySelector('#menuPriceNameChoiceTitle').textContent=menuItemNameIntent(state.query).label;
  const route=routeUrl(location.pathname,state);
  const markup=entries.map(entry=>'<button type="button" class="text-button dish-kids-jump" aria-describedby="menuPriceNameChoiceTitle" data-action="choose-menu-price-name" data-kind="'+entry.kind+'" data-choice-id="'+escapeAttribute(entry.id)+'" data-route="'+escapeAttribute(route)+'">'+escapeHtml(menuPriceChoiceLabel(entry))+'</button>').join('');
  if(list.dataset.markup!==markup||list.querySelector('button[disabled]')){if(active)elements.resultCount.focus({preventScroll:true});list.dataset.markup=markup;list.innerHTML=markup;}
  group.hidden=!entries.length;
}
// The return is local history, never a query parameter or shared link. Recheck
// both exact routes, selected identity, domain and unchanged filters. A
// temporarily unavailable food roster may retain the marker but not expose it.
function validChoiceFocusCheckpoint(marker,route,kind){
  if(!marker||marker.route!==route||location.pathname+location.search!==route||state.selectedId||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly)return null;
  const id=kind==='catalog'?marker.drink:marker.id;
  if(typeof id!=='string'||!id||id.length>120||kind==='menu'&&!['food','drink'].includes(marker.kind))return null;
  // Popstate still revalidates the exact visible identity before focusing it.
  return kind==='catalog'?{route,drink:id}:kind==='menu'?{route,id,kind:marker.kind}:{route,id};
}
function validNameChoiceReturn(marker,targetRoute,{allowPending=false}={}){
  if(!marker||marker.targetRoute!==targetRoute||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||
     !['comparison-first','catalog','food','drink'].includes(marker.kind)||typeof marker.id!=='string'||marker.id.length>120||
     state.selectedId||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly)return null;
  try{
    const origin=new URL(marker.originRoute,location.origin),query=origin.searchParams.get('q')||'';
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute||!query||query===state.query||
       routeUrl(location.pathname,{...state,dish:state.pendingDish||state.dish,query})!==marker.originRoute)return null;
    if(state.foodUnavailable&&allowPending)return marker;
    if(marker.kind==='comparison-first'){
      const options=twoPartialComparisonOptions(query),entry=options?.entries.find(row=>row.id===marker.id);
      return entry&&options.question(entry.name)===state.query?marker:null;
    }
    const catalog=marker.kind==='catalog',intent=catalog?namedDrinkChoiceIntent(query):menuItemNameIntent(query);
    const entry=(catalog?availabilityNameChoices(query):menuPriceNameChoices(query)).find(row=>row.id===marker.id&&(catalog||row.kind===marker.kind));
    return intent&&entry&&intent.question(entry.name,entry.kind)===state.query?marker:null;
  }catch{return null;}
}
function availableNameChoiceReturn(){
  if(!programReferenceChooserAllowed()||history.length<2)return null;
  const route=location.pathname+location.search;
  return routeUrl(location.pathname,state)===route?validNameChoiceReturn(history.state?.voodoo?.nameChoiceReturn,route):null;
}
function renderNameChoiceReturn(){
  const button=document.querySelector('#nameChoiceReturn'),marker=availableNameChoiceReturn();
  if(!marker&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!marker;button.disabled=!marker;
  const firstDish=marker?.kind==='food'&&!document.querySelector('#menuPriceNameChoices').hidden;
  const dishThenDrink=marker?.kind==='food'&&!document.querySelector('#availabilityNameChoices').hidden;
  button.textContent=marker?.kind==='comparison-first'?'Change first name ↑':firstDish?'Change first dish ↑':dishThenDrink?'Change dish ↑':'Choose another name ↑';
}
function renderDrinkQuestion(){
  renderComparisonFirstNameChoices();renderAvailabilityNameChoices();renderMenuPriceNameChoices();renderNameChoiceReturn();
  const button=document.querySelector('#drinkQuestionJump'),notice=document.querySelector('#drinkQuestionFilterNotice'),clear=document.querySelector('#drinkQuestionFilterRecovery'),multi=document.querySelector('#drinkQuestionMultiRecovery'),back=document.querySelector('#drinkQuestionMultiReturn'),{target,excluded,recovery,multiRecovery,practice}=classifyDrinkQuestion(),marker=availableDrinkMultiRecoveryReturn();
  if(!multiRecovery&&multi===document.activeElement||!marker&&back===document.activeElement)elements.resultCount.focus({preventScroll:true});
  multi.hidden=!multiRecovery;multi.disabled=!multiRecovery;multi.dataset.filters=multiRecovery?.keys.join('|')||'';multi.dataset.route=multiRecovery?routeUrl(location.pathname,state):'';
  const recoveryAction=practice?'show study options':'show exact answer';
  const multiLabel=multiRecovery?'Clear '+multiRecovery.label+' only · '+recoveryAction:'';
  if(multi.textContent!==multiLabel)multi.textContent=multiLabel;
  back.hidden=!marker;back.disabled=!marker;
  if(!recovery&&clear===document.activeElement)elements.resultCount.focus({preventScroll:true});
  clear.hidden=!recovery;clear.disabled=!recovery;clear.dataset.filter=recovery?.key||'';clear.dataset.route=recovery?routeUrl(location.pathname,state):'';
  const recoveryLabel=recovery?'Clear '+recovery.label+' only · '+recoveryAction:'';
  if(clear.textContent!==recoveryLabel)clear.textContent=recoveryLabel;
  const message=excluded.length?excluded.map(entry=>entry.name).join(' and ')+' '+(excluded.length===1?'is':'are')+' outside your current drink filters. '+(multiRecovery?'Use the two-filter shortcut below or Refine.':'Remove a filter or use Refine to open the exact answer.')+' Your selection has not changed.':'';
  if(notice.textContent!==message)notice.textContent=message;notice.hidden=!message;
  if(!target&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target;button.dataset.drink=target?.entry.id||'';button.dataset.mode=target?.mode||'';button.dataset.unit=target?.unit||'';button.dataset.second=target?.second?.id||'';button.dataset.dish=target?.dish?.id||'';button.dataset.componentWords=target?.componentWords||'';
  if(target?.practice){
    const mode=namedPracticeMode(target),ready=mode&&namedStudyInspectionPool(mode).length===2;
    const label=(ready?'Answers hidden until you choose to study and reveal.':'No eligible two-card round in this scope.')+' · '+target.entry.name+' and '+target.second.name+' · Open references instead';
    renderDirectAnswer(button,label,true);return;
  }
  if(target){
    const facts={identity:'Recorded identity',origin:'Recorded origin',producer:'Recorded producer'};
    const comparison=target.mode==='compare'?(target.unit==='pairing-compare'?exactDishPairingComparisonAnswer(target.entry,target.second,target.dish):target.unit==='ingredient-compare'?exactRecordedIngredientComparisonAnswer(target.entry,target.second):target.unit==='component-compare'?exactComponentComparisonAnswer(target.entry,target.second,target.componentWords):isOriginalComparison(target.unit)?exactBuildComparisonAnswer(target.entry,target.second,originalCompareField(target.unit)):target.unit==='tasting-compare'?exactTastingComparisonAnswer(target.entry,target.second):primaryCompareStage(target.unit)?exactTastingStageComparisonAnswer(target.entry,target.second,primaryCompareStage(target.unit)):independentCompareStage(target.unit)?exactIndependentComparisonAnswer(target.entry,target.second,independentCompareStage(target.unit)):target.unit==='price-compare'?exactPriceComparisonAnswer(target.entry,target.second,target.direction):['abv-compare','proof-compare'].includes(target.unit)?exactNumericComparisonAnswer(target.entry,target.second,target.unit,target.direction):null):null;
    const component=target.componentWords&&target.mode!=='compare'?exactDrinkComponentQuestionAnswer(target.entry,target.componentWords):null;
    const rates=target.mode==='price'?getPublishedRegularDrinkPriceRates(target.entry,state.menuSection):[];
    const priceAnswer=target.mode==='price'?exactPriceQuestionAnswer(target.entry,rates):null;
    const label=component?component.label:priceAnswer?priceAnswer.label:target.mode==='availability'?exactAvailabilityQuestionLabel(target.entry):target.mode==='strength'?exactStrengthQuestionLabel(target.entry,target.unit):target.mode==='tasting'?exactTastingQuestionLabel(target.entry):target.mode==='recorded'?exactIngredientQuestionLabel(target.entry):Object.hasOwn(facts,target.mode)?facts[target.mode]+' · '+target.entry.name+' · read profile reference':target.mode==='pairing-check'?exactPairingCheckLabel(target):target.mode==='compare'?(comparison?.label||'Compare '+target.entry.name+' and '+target.second.name+' · keep drink filters'):'Original training build · '+target.entry.name+' · confirm current recipe';
    const compact=Boolean(target.componentWords)||Boolean(primaryCompareStage(target.unit)||independentCompareStage(target.unit)||originalCompareField(target.unit))||['abv-compare','proof-compare','price-compare','tasting-compare','build-compare','ingredient-compare','pairing-compare'].includes(target.unit)||['price','strength','tasting','recorded','pairing-check','availability'].includes(target.mode);
    const values=target.unit==='price-compare'?[target.entry,target.second].flatMap(item=>{const rates=getPublishedRegularDrinkPriceRates(item,state.menuSection);return rates.length===1?[rates[0].rate]:[]}):target.unit==='proof-compare'?[target.entry,target.second].filter(item=>strengthScopeLabel(item.strength)==='Reference ABV'&&Number.isFinite(item.strength?.proof)).map(item=>item.strength.proof+' proof'):target.unit==='abv-compare'?[target.entry,target.second].filter(item=>strengthScopeLabel(item.strength)==='Reference ABV'&&Number.isFinite(item.strength?.abv)).map(item=>formatStrength(item.strength)):rates.length===1?[rates[0].rate]:target.mode==='strength'&&strengthScopeLabel(target.entry.strength)==='Reference ABV'&&Number.isFinite(target.entry.strength?.abv)?[formatStrength(target.entry.strength),...(target.unit==='proof'&&Number.isFinite(target.entry.strength.proof)?[target.entry.strength.proof+' proof']:[])]:[];
    renderDirectAnswer(button,label,compact,comparison?.values||values,component?.outcomes||comparison?.outcome||'',comparison?.blocks||priceAnswer?.blocks||[]);
  }else renderDirectAnswer(button,'',false);
}
function resolveNamedPairingQuestion(query){
  const intent=pairingQuestionIntent(query);if(!intent)return null;
  const {words,family,category,budget=''}=intent,one=exactListedDishName(words);
  if(one)return {dish:one,second:null,family,category,budget};
  const pairs=new Map();
  for(const match of words.matchAll(/ and /g)){
    const dish=exactListedDishName(words.slice(0,match.index)),second=exactListedDishName(words.slice(match.index+match[0].length));
    if(dish&&second&&dish.id!==second.id)pairs.set(dish.id+'|'+second.id,{dish,second,family,category,budget});
  }
  return pairs.size===1?[...pairs.values()][0]:null;
}
function pairingQuestionProspect(){
  if(!programReferenceChooserAllowed()||state.foodUnavailable)return null;
  const pair=resolveNamedPairingQuestion(state.query);
  if(!pair)return null;
  const {dish,second,family,category,budget=''}=pair;
  // Named scopes only narrow All or match an existing selection; no
  // selected category/family is cleared behind an exact answer.
  const scopeBlocked=Boolean(family&&state.family!=='All'&&state.family!==family||
    category&&state.category!=='All'&&state.category!==category||
    family&&!category&&state.family==='All'&&state.category!=='All');
  const available=scopeBlocked?[]:filterCatalog(state.entries,{...state,family:family||state.family,category:category||state.category,query:budget,dish:dish.id,dishLegacy:''});
  const matches=second?available.filter(entry=>hasExactTablePairing(entry,dish.id,second.id)):available;
  const count=matches.length;
  const blocked=scopeBlocked||Boolean(second&&!facets.dishCounts.get(dish.id));
  // A small fully scoped shortlist saves a detour during service. Do not
  // choose between multiple regular placements or infer an unstated unit.
  const price=parseRegularDrinkPriceQuery(budget);
  const quotes=!blocked&&price&&count>0&&count<=2?matches.map(entry=>{
    const all=getPublishedRegularDrinkPriceRates(entry,state.menuSection),rates=matchingRegularDrinkPriceRates(entry,price,state.menuSection);
    const scope=all.length===1&&rates.length===1?comparableRegularRate(rates[0]):null;
    return scope?{name:entry.name,rate:rates[0],unit:scope.unit}:null;
  }):[];
  const shortlist=quotes.every(Boolean)?quotes:[];
  return {dish,second,family,category,budget,count,blocked,scopeBlocked,shortlist};
}
function validPairingQuestionReturn(marker,targetRoute){
  if(!marker||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||marker.targetRoute!==targetRoute||state.selectedId||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||marker.budget!==undefined&&typeof marker.budget!=='string'||state.query!==(marker.budget||'')||(state.dish||state.pendingDish)!==marker.dish)return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute)return null;
    const query=origin.searchParams.get('q')||'',intent=pairingQuestionIntent(query),family=intent?.family||'',category=intent?.category||'';
    if(!intent||(marker.budget||'')!==(intent.budget||'')||marker.family!==undefined&&typeof marker.family!=='string'||(marker.family||'')!==family||marker.category!==undefined&&typeof marker.category!=='string'||(marker.category||'')!==category)return null;
    const previousFamily=origin.searchParams.get('family')||'All',previousCategory=origin.searchParams.get('category')||'All';
    if(family&&(state.family!==family||previousFamily!=='All'&&previousFamily!==family||!category&&previousFamily==='All'&&state.category!=='All'))return null;
    if(category&&(state.category!==category||previousCategory!=='All'&&previousCategory!==category))return null;
    const originFamily=family?previousFamily:state.family,originCategory=category?previousCategory:state.category;
    // Keep an inactive candidate during optional food loading. Exact identity
    // and membership must be validated before the return becomes available.
    if(state.foodUnavailable){
      if(state.pendingDish!==marker.dish||!pairingQuestionSubject(query)||routeUrl(location.pathname,{...state,family:originFamily,category:originCategory,dish:origin.searchParams.get('dish')||'',dishLegacy:'',query})!==marker.originRoute)return null;
    }else{
      const oldDish=resolveDishRoute(origin.searchParams.get('dish'),state.food);
      const pair=resolveNamedPairingQuestion(query);
      if(pair?.dish.id!==marker.dish||(pair?.second?.id||'')!==(marker.second||'')||(pair?.budget||'')!==(marker.budget||'')||routeUrl(location.pathname,{...state,family:originFamily,category:originCategory,...oldDish,query})!==marker.originRoute)return null;
    }
  }catch{return null;}
  return marker;
}
function availablePairingQuestionReturn(){
  if(!programReferenceChooserAllowed()||state.foodUnavailable||history.length<2)return null;
  const route=location.pathname+location.search;
  return routeUrl(location.pathname,state)===route?validPairingQuestionReturn(history.state?.voodoo?.pairingQuestionReturn,route):null;
}
function renderPairingQuestion(){
  const button=document.querySelector('#pairingQuestionJump'),back=document.querySelector('#pairingQuestionReturn'),target=pairingQuestionProspect(),marker=availablePairingQuestionReturn();
  if((!target&&button===document.activeElement)||(!marker&&back===document.activeElement))elements.resultCount.focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target||target.blocked;button.dataset.dish=target?.dish.id||'';button.dataset.second=target?.second?.id||'';button.dataset.family=target?.family||'';button.dataset.pairingCategory=target?.category||'';button.dataset.budget=target?.budget||'';button.dataset.count=target?String(target.count):'';
  back.hidden=!marker;back.disabled=!marker;
  if(target){
    const prior=state.dish&&state.dish!==target.dish.id?state.food.find(row=>row.id===state.dish):null;
    const scope=target.category||target.family,changes=[target.family&&state.family==='All'?target.family+' family':'',target.category&&state.category==='All'?target.category+' category':''].filter(Boolean);
    const count=target.count+(target.second?' shared':'')+' reviewed '+(scope?scope+' ':'')+'pairing'+(target.count===1?'':'s');
    const quotes=target.shortlist.map(({name,rate,unit})=>name+' · '+rate.rate+(unit?'':' (unit not stated)')+' · '+(rate.section==='brunch'?'Brunch · ':'')+rate.heading+(rate.window?' · '+rate.window:''));
    const priced=target.budget?' '+target.budget+' · '+(quotes.length?'recorded regular prices':'recorded regular price placements')+'; confirm unit/current price'+(!target.count?' · no recorded budget match; not evidence of no available pairing':quotes.length?' · '+quotes.join('; '):''):'';
    // A short price preview may already fill the screen at large text.
    // Retain explicit filter preservation whenever it carries information;
    // named selections and prior-dish replacement remain visible.
    const replaced=new Set(['query','dish','dishLegacy',...(target.family?['family']:[]),...(target.category?['category']:[])]);
    const otherFilters=Object.entries(FILTER_DEFAULTS).some(([key,value])=>!replaced.has(key)&&state[key]!==value);
    const keep=!quotes.length||otherFilters?(changes.length?' · keep other drink filters':' · keep drink filters'):'';
    const label=target.scopeBlocked?'Requested '+scope+' is outside current family/category filters · change filters first':target.blocked?'No shared reviewed pairings · '+target.dish.name+' has no reviewed suggestions':('Show '+count+' for '+target.dish.name+(target.second?' and '+target.second.name:'')+priced+(prior?' · replace '+prior.name:'')+(changes.length?' · select '+changes.join(' and '):'')+keep);
    renderDirectAnswer(button,label,!target.blocked,[count,...target.shortlist.map(({rate})=>rate.rate)]);
  }
}
function menuSectionQueryProspect(){
  if(searchTimer||searchComposing||studyRound||state.selectedId||state.pendingDish||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly)return null;
  const normal=exactMenuSectionQuery(state.query)||relatedDrinkProgramSection(state.query);
  const day=!normal&&(isVenueDayBeverageQuery(state.query)||isVenueDayChoiceQuery(state.query))&&getVenueDishDayShortcut(new window.Date())?.day==='Monday'?'Monday':'';
  // The named Monday bottle roster is independent of Bourbon Bash group
  // rates; never imply a bottle discount from the group chart.
  const section=normal||(day?'monday-wines':'');
  if(!section)return null;
  const count=filterCatalog(state.entries,{...state,query:'',menuSection:section}).length;
  return count?{section,count,day}:null;
}
// Section browsing changes only query and menu section. Restore the exact
// prior entry if the roster still has all of its original drink filters.
function validSectionQueryReturn(marker,targetRoute){
  if(!marker||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||marker.targetRoute!==targetRoute||
     state.selectedId||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||state.query!==''||
     marker.section!==state.menuSection||!Object.hasOwn(BEVERAGE_MENU_SECTIONS,marker.section))return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute)return null;
    const query=origin.searchParams.get('q')||'',menuSection=origin.searchParams.get('menuSection')||'';
    const dayWine=marker.day==='Monday'&&marker.section==='monday-wines'&&(isVenueDayBeverageQuery(query)||isVenueDayChoiceQuery(query));
    if((!dayWine&&(exactMenuSectionQuery(query)||relatedDrinkProgramSection(query))!==marker.section)||
       (menuSection&&!Object.hasOwn(BEVERAGE_MENU_SECTIONS,menuSection))||
       routeUrl(location.pathname,{...state,dish:state.pendingDish||state.dish,query,menuSection})!==marker.originRoute)return null;
    return {...marker,program:!!getDailyDrinkSpecialRows(query).length};
  }catch{return null;}
}
function availableSectionQueryReturn(){
  if(!programReferenceChooserAllowed()||history.length<2)return null;
  const route=location.pathname+location.search;
  if(routeUrl(location.pathname,state)!==route)return null;
  return validSectionQueryReturn(history.state?.voodoo?.sectionQueryReturn,route);
}
function renderSectionQueryReturn(){
  const button=document.querySelector('#menuSectionQueryReturn'),marker=availableSectionQueryReturn();
  if(!marker&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!marker;button.disabled=!marker;
  if(marker)button.textContent=marker.program?'Return to published program ↑':'Restore previous menu search ↑';
}
// These are the only two exact named drink sections with linked source
// rosters. Opening the separate group chart does not infer product eligibility.
function sectionProgramQuery(section){
  return section==='happy-hour'?'happy hour menu':section==='bourbon-bash-monday'?'bourbon bash drinks':'';
}
function sectionProgramReferenceProspect(){
  if(!programReferenceChooserAllowed()||drinkProgramStudyScope(state.query)||availableSectionQueryReturn()?.program)return null;
  const query=sectionProgramQuery(state.menuSection);
  if(!query)return null;
  const count=getDailyDrinkSpecialRows(query).length;
  return count?{query,count}:null;
}
function renderSectionProgramReference(){
  const button=document.querySelector('#sectionProgramReferenceOpen'),target=sectionProgramReferenceProspect();
  if(!target&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target;button.dataset.query=target?.query||'';button.dataset.count=target?String(target.count):'';
  if(target)button.textContent='View published '+PROGRAM_REFERENCE_CHOICES[target.query]+' group rates ('+target.count+' source rows)';
}
function renderMenuSectionQueryJump(){
  const button=document.querySelector('#menuSectionQueryJump'),target=menuSectionQueryProspect();
  if(!target&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target;
  button.dataset.section=target?.section||'';button.dataset.count=target?String(target.count):'';button.dataset.day=target?.day||'';
  if(target)button.textContent=target.day?'Recorded '+BEVERAGE_MENU_SECTIONS[target.section]+' ('+target.count+' profile'+(target.count===1?'':'s')+' in this selection) · confirm current service':'Browse '+BEVERAGE_MENU_SECTIONS[target.section]+' ('+target.count+')';
  renderSectionQueryReturn();renderSectionProgramReference();renderPairingQuestion();renderDrinkQuestion();renderIngredientQuestion();renderTastingQuestion();renderSearchQuestionHelp();
}
function programReferenceChooserAllowed(){
  return !studyRound&&!searchTimer&&!searchComposing&&!state.selectedId&&!state.pendingDish&&state.scope==='all'&&!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly;
}
// A suspended phone tab can outlive venue midnight. Refresh only dated
// controls with stale labels; never initiate a search, open a menu, or
// touch a live study/profile or an unsubmitted search on resume.
function refreshVenueDayOnResume(){
  if(searchTimer||studyRound||state.selectedId||state.pendingDish)return;
  const current=getVenueDishDayShortcut(new window.Date());
  if(!current)return;
  const stale=id=>{const day=document.querySelector('#'+id)?.dataset.day;return Boolean(day&&day!==current.day);};
  const foodStale=stale('foodProgramQueryJump')||stale('foodProgramPairingRecovery');
  if(foodStale&&(isVenueDayFoodQuery(state.query)||isVenueDayChoiceQuery(state.query)&&selectedGenericDayFoodContext)){
    // The zero-result pairing count and source date share the same render.
    renderLibrary();return;
  }
  if(stale('venueDayQueryJump')||stale('programReferenceDay')||stale('menuSectionQueryJump')){renderProgramReferenceChooser();renderMenuSectionQueryJump();}
  if(foodStale)renderProgramFoodNavigation();
  if(stale('dishDayShortcut')&&document.querySelector('#dishLookup').open&&!state.foodUnavailable)renderDishLookup({syncStudy:false});
}
function venueDayQueryProspect(){
  return programReferenceChooserAllowed()&&(isVenueDayBeverageQuery(state.query)||isVenueDayChoiceQuery(state.query))?getVenueBeverageDayShortcut(new window.Date()):null;
}
function renderVenueDayQuery(){
  const button=document.querySelector('#venueDayQueryJump'),target=venueDayQueryProspect();
  if(!target&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target;button.dataset.day=target?.day||'';button.dataset.query=target?.query||'';button.dataset.count=target?String(target.count):'';
  if(target){const text='Recorded '+target.day+' · '+(isVenueDayChoiceQuery(state.query)?'Beverage · ':'')+PROGRAM_REFERENCE_CHOICES[target.query]+' ('+target.count+' source row'+(target.count===1?'':'s')+') · confirm current service';if(button.textContent!==text)button.textContent=text;}
}
function renderProgramReferenceChooser(){
  renderVenueDayQuery();
  const chooser=document.querySelector('#programReferenceChooser'),field=document.querySelector('#programReferenceSelect'),button=document.querySelector('#programReferenceOpen');
  const allowed=programReferenceChooserAllowed();
  if(!allowed&&chooser.contains(document.activeElement))elements.filterToggle.focus({preventScroll:true});
  chooser.hidden=!allowed;field.disabled=!allowed;
  button.disabled=!allowed||!Object.hasOwn(PROGRAM_REFERENCE_CHOICES,field.value)||!getDailyDrinkSpecialRows(field.value).length;
  const day=allowed?getVenueBeverageDayShortcut(new window.Date()):null,dayButton=document.querySelector('#programReferenceDay'),dayWrap=document.querySelector('#programReferenceDayWrap');
  const showDay=Boolean(day&&drinkProgramStudyScope(day.query)!==drinkProgramStudyScope(state.query));
  dayWrap.hidden=!showDay;dayButton.hidden=!showDay;dayButton.disabled=!showDay;
  dayButton.dataset.day=day?.day||'';dayButton.dataset.query=day?.query||'';dayButton.dataset.count=day?String(day.count):'';
  if(showDay)dayButton.textContent=day.day+' · '+PROGRAM_REFERENCE_CHOICES[day.query]+' ('+day.count+' source row'+(day.count===1?'':'s')+')';
}
// The two exact beverage/food program links are separate menu rosters.
// No other group, Brunch package, price or named product implies food scope.
function programFoodProspect(){
  if(searchTimer||studyRound||state.selectedId||state.pendingDish||state.foodUnavailable||!dailyDrinkReferenceRows().length)return null;
  const group=drinkProgramStudyScope(state.query);
  const service=group==='happy-hour'?'program:happy-hour':group==='tuesday'?'program:fat-tuesdays':'';
  if(!service)return null;
  const count=searchDishes(state.food,'',service).length;
  return count?{service,count,label:DISH_PROGRAMS[service].label}:null;
}
// Starting in the food lookup uses the same source-only chart. The three
// Happy Hour food subgroups share the recorded parent beverage program;
// their actual dish counts, choices, and local search stay distinct.
function foodProgramBeverageProspect(){
  const lookup=document.querySelector('#dishLookup'),service=document.querySelector('#dishServiceSelect').value,words=document.querySelector('#dishLookupInput').value;
  if(!programReferenceChooserAllowed()||state.foodUnavailable||lookup.hidden||!lookup.open||
     document.querySelector('#dishRegularOptionsOnly').checked||orderingReferenceKind(words)||parseRegularDishPriceQuery(words))return null;
  const query=['program:happy-hour','program:happy-hour-bar-bites','program:happy-hour-oysters','program:happy-hour-wings'].includes(service)?'happy hour menu':
    service==='program:fat-tuesdays'?'fat tuesday drinks':'';
  if(!query||!searchDishes(state.food,'',service).length)return null;
  const count=getDailyDrinkSpecialRows(query).length;
  return count?{query,count,service,sameProgram:drinkProgramStudyScope(state.query)===drinkProgramStudyScope(query)}:null;
}
// Map only the exact recorded venue special note; choose the most specific
// named subgroup rather than assuming all Happy Hour dishes share the same scope.
function selectedDishProgramTarget(dish,note){
  if(dish?.status!=='listed'||!note||typeof note.sourceUrl!=='string'||!note.sourceUrl.startsWith('https://voodoobayou.com/'))return null;
  const service=Object.entries(DISH_PROGRAMS).filter(([id,p])=>p.notes.includes(note.label)&&dishServiceMatches(dish,id))
    .sort((a,b)=>a[1].notes.length-b[1].notes.length)[0]?.[0];
  if(!service)return null;
  const count=searchDishes(state.food,'',service).length;
  return count?{service,count}:null;
}
function refreshSelectedDishProgramActions(forceHidden=false){
  const allowed=!forceHidden&&programReferenceChooserAllowed()&&!state.foodUnavailable;
  for(const button of document.querySelectorAll('#selectedDish [data-action="dish-note-food-program"]')){
    if(!allowed&&button===document.activeElement)document.querySelector('#selectedDishTitle')?.focus({preventScroll:true});
    button.hidden=!allowed;button.disabled=!allowed;
    if(allowed){
      const label=DISH_PROGRAMS[button.dataset.service]?.label;
      if(label){
        const returning=compatibleLocalFoodProgram(button.dataset.service),count=Number(button.dataset.count),dish=state.food.find(row=>row.id===state.dish);
        const text=returning?'Return to '+label+' lookup ↑':'Browse '+label+' ('+count+' menu dish'+(count===1?'':'es')+')';
        const accessible=text+'; keeps '+dish?.name+' selected and drink filters unchanged';
        if(button.textContent!==text)button.textContent=text;
        if(button.getAttribute('aria-label')!==accessible)button.setAttribute('aria-label',accessible);
      }
    }
  }
}
function compatibleLocalFoodProgram(service){
  const lookup=document.querySelector('#dishLookup'),words=document.querySelector('#dishLookupInput').value;
  return lookup.open&&document.querySelector('#dishServiceSelect').value===service&&
    !document.querySelector('#dishRegularOptionsOnly').checked&&!orderingReferenceKind(words)&&!parseRegularDishPriceQuery(words);
}
function openExactLocalFoodProgram(service,reuse,words='',exactId=''){
  const lookup=document.querySelector('#dishLookup'),field=document.querySelector('#dishServiceSelect');
  if(!reuse){
    document.querySelector('#dishLookupInput').value=words;field.value=service;
    document.querySelector('#dishMatchesOnly').checked=false;document.querySelector('#dishRegularOptionsOnly').checked=false;
    dishLookupExactId=exactId&&searchDishLookup(state.food,words,service).some(dish=>dish.id!==exactId)?exactId:'';dishLookupVisible=DISH_LOOKUP_STEP;
    if(!lookup.open)openingOrderingDetour=true;lookup.open=true;renderDishLookup();updateDishLookupJump();
  }
  field.focus({preventScroll:true});field.scrollIntoView?.({block:'nearest',behavior:'instant'});checkpointCollectionPosition();
}
function foodProgramQueryProspect(){
  if(!programReferenceChooserAllowed()||state.foodUnavailable)return null;
  const service=exactFoodProgramQuery(state.query),lookup=document.querySelector('#dishLookup');
  if(lookup.hidden)return null;
  if(service){
    const count=searchDishes(state.food,'',service).length;
    return count?{kind:'program',service,words:'',count,standalone:0,reuse:compatibleLocalFoodProgram(service)}:null;
  }
  if(isVenueDayFoodQuery(state.query)||isVenueDayChoiceQuery(state.query)){
    const day=getVenueDishDayShortcut(new window.Date());if(!day)return null;
    const count=searchDishes(state.food,'',day.service).length,standalone=day.service==='Brunch'?searchBrunchStandaloneOrdering('','Brunch').length:0;
    return count||standalone?{kind:'day-food',day:day.day,service:day.service,words:'',count,standalone,reuse:compatibleLocalFoodProgram(day.service)}:null;
  }
  const pricedDish=exactListedDishName(namedPriceQuestionSubject(state.query));
  const mention=namedComponentQuestionIntent(state.query),identity=namedIdentityQuestionIntent(state.query);
  const genericDish=identity&&!identity.drinkOnly&&!exactListedDrinkName(identity.words)?exactListedDishName(identity.words):null;
  const detail=pricedDish||exactListedDishName(mention?.dishWords||dishDetailQuestionSubject(state.query))||genericDish;
  if(detail){
    const field=document.querySelector('#dishLookupInput'),serviceField=document.querySelector('#dishServiceSelect');
    const exactLocal=dishLookupExactId===detail.id||(!dishLookupExactId&&searchDishLookup(state.food,field.value,'').length===1);
    const reuse=lookup.open&&!serviceField.value&&exactLocal&&exactListedDishName(normalizeText(field.value))?.id===detail.id&&!document.querySelector('#dishRegularOptionsOnly').checked&&!document.querySelector('#dishMatchesOnly').checked;
    return {kind:pricedDish?'dish-price':'dish-detail',service:'',words:detail.name,count:1,standalone:0,reuse,exactId:detail.id,...(!pricedDish&&mention?{componentWords:mention.words}:{})};
  }
  const budget=exactFoodBudgetQuery(state.query);
  if(!budget)return null;
  const count=searchDishLookup(state.food,budget.words,'').length;
  const standalone=searchBrunchStandaloneOrdering(budget.words,'').length;
  const localPrice=parseRegularDishPriceQuery(document.querySelector('#dishLookupInput').value);
  const reuse=lookup.open&&document.querySelector('#dishServiceSelect').value===''&&!document.querySelector('#dishRegularOptionsOnly').checked&&JSON.stringify(localPrice)===JSON.stringify(budget.price);
  return {kind:'budget',service:'',words:budget.words,count,standalone,reuse};
}
// A selected food source remains explicit; only clear its search words,
// never the dish or any other drink filter. Only count already-reviewed
// pairings under the exact remaining selection.
function foodProgramPairingRecovery(){
  if(!programReferenceChooserAllowed()||state.foodUnavailable||!state.dish)return null;
  const day=isVenueDayFoodQuery(state.query)||restoredGenericDayFoodContext(selectedGenericDayFoodContext)?getVenueDishDayShortcut(new window.Date()):null;
  const service=exactFoodProgramQuery(state.query)||day?.service,budget=exactFoodBudgetQuery(state.query),dish=state.food.find(row=>row.id===state.dish);
  if(!dish||!(service?dishServiceMatches(dish,service):budget&&matchingRegularDishPriceRates(dish,budget.price,'').length))return null;
  const count=filterCatalog(state.entries,{...state,query:''}).length;
  return count?{count,dish,kind:day?'day-food':service?'program':'budget',day:day?.day,serviceLabel:day?.label}:null;
}
// A genuine drink match can coexist with an exact food-source query. Offer
// a clear-only alternative only if that exact selection has more reviewed
// pairings, never automatically broaden or discard the current matches.
function partialFoodProgramPairingRecovery(current=null){
  const target=foodProgramPairingRecovery();if(!target)return null;
  const matched=current===null?filterCatalog(state.entries,state).length:current;
  return matched>0&&target.count>matched?{...target,current:matched}:null;
}
function renderPartialFoodProgramRecovery(current=null){
  const button=document.querySelector('#foodProgramPairingRecovery'),target=partialFoodProgramPairingRecovery(current);
  if(!target&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target;button.dataset.count=target?String(target.count):'';button.dataset.current=target?String(target.current):'';button.dataset.dish=target?.dish.id||'';button.dataset.day=target?.day||'';
  if(target){
    const text='Show '+target.count+' reviewed pairings · clear '+(target.kind==='budget'?'food budget':'food search')+' only',label=text+'; keeps '+target.dish.name+' selected and drink filters unchanged'+(target.kind==='budget'?'; drink prices are not limited by the food budget':target.day?'; recorded '+target.day+' '+target.serviceLabel+' menu; confirm current service and preparation':'');
    if(button.textContent!==text)button.textContent=text;
    if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
  }else button.removeAttribute('aria-label');
}
function foodProgramQueryUnavailable(){
  return programReferenceChooserAllowed()&&state.foodUnavailable&&Boolean(exactFoodProgramQuery(state.query)||exactFoodBudgetQuery(state.query)||isVenueDayFoodQuery(state.query)||isVenueDayChoiceQuery(state.query)||pairingQuestionSubject(state.query)||namedDrinkDishQuestionIntent(state.query)||namedDishPairingParts(state.query,true).length||(dishDetailQuestionSubject(state.query)||namedPriceQuestionSubject(state.query)||namedComponentQuestionIntent(state.query)||namedComponentComparisonIntent(state.query)||namedGeneralComparisonIntent(state.query,{allowPending:true})||namedIdentityQuestionIntent(state.query)&&!namedIdentityQuestionIntent(state.query).drinkOnly)&&!exactDrinkQuestion());
}
function renderFoodProgramQueryStatus(){
  const notice=document.querySelector('#foodProgramQueryStatus'),button=document.querySelector('#foodProgramQueryRetry'),show=foodProgramQueryUnavailable();
  const canRetry=show&&!state.foodLoading;
  if(!canRetry&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  notice.hidden=!show;button.hidden=!canRetry;button.disabled=!canRetry;
  if(show){
    const text=state.foodLoading?'Food menu loading. Drink results are separate.':'Food menu unavailable. Drink results are separate.';
    const message=notice.querySelector('span');if(message.textContent!==text)message.textContent=text;
  }
}
function exactDishPriceQuestionLabel(dish){
  const rates=getPublishedRegularDishRates(dish),prefix=(rates.length?'Recorded regular prices':'No recorded regular price')+' · '+dish.name;
  if(!rates.length)return prefix+' · confirm current service';
  if(rates.length>2)return prefix+' · '+rates.length+' separate recorded rates · confirm current service';
  const dates=[...new Set(rates.map(row=>row.checkedAt))],portions=[...new Set(rates.map(row=>row.portion))];
  const rows=rates.map(row=>[row.service+' '+row.rate,portions.length>1?row.portion:'',dates.length>1&&row.checkedAt?'checked '+row.checkedAt:''].filter(Boolean).join(' · '));
  return [prefix,...rows,portions.length===1?portions[0]:'',dates.length===1&&dates[0]?'checked '+dates[0]:'','confirm current service'].filter(Boolean).join(' · ');
}
function exactDishDetailQuestionLabel(dish){
  const prefix='Recorded '+dish.name+' menu detail (1 dish)';
  // Never truncate a description into a misleading component list. Longer
  // descriptions stay behind the explicit exact-detail action.
  const components=dish.components?.trim();
  if(!components||components.length>100)return prefix+' · read full description · confirm preparation';
  return [prefix,components,dish.service,dish.checkedAt?'checked '+dish.checkedAt:'','confirm preparation; not a complete recipe or allergen statement'].filter(Boolean).join(' · ');
}
function exactDishComponentQuestionAnswer(dish,words){
  const description=dish.components?.trim()||'',mentioned=exactComponentMention(description,words);
  const finding=mentioned?'mentions “'+words+'” (wording only, may be an option)':'no exact mention of “'+words+'”; not evidence of absence';
  return {outcome:finding,label:['Menu wording only · not allergen verification',dish.name,finding,description&&description.length<=160?description:'read full description',dish.service,dish.checkedAt?'checked '+dish.checkedAt:'','confirm preparation; not a complete recipe or allergen statement'].filter(Boolean).join(' · ')};
}
function renderFoodProgramQueryJump(){
  renderFoodProgramQueryStatus();
  const button=document.querySelector('#foodProgramQueryJump'),back=document.querySelector('#foodProgramQueryReturn'),target=foodProgramQueryProspect();
  if(!target&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  if(!target?.reuse&&back===document.activeElement)document.querySelector('#dishServiceSelect').focus({preventScroll:true});
  back.hidden=!target?.reuse;back.disabled=!target?.reuse;back.dataset.service=target?.reuse?target.service:'';back.dataset.kind=target?.reuse?target.kind:'';back.dataset.words=target?.reuse?target.words:'';back.dataset.day=target?.reuse?target.day||'':'';
  button.hidden=!target;button.disabled=!target;button.dataset.service=target?.service||'';button.dataset.kind=target?.kind||'';button.dataset.words=target?.words||'';button.dataset.day=target?.day||'';button.dataset.count=target?String(target.count):'';button.dataset.standalone=target?String(target.standalone):'';button.dataset.reuse=target?String(target.reuse):'false';button.dataset.exactId=target?.exactId||'';
  if(target){
    const count=target.count+' dish'+(target.count===1?'':'es'),standalone=target.standalone?' · '+target.standalone+' standalone brunch reference'+(target.standalone===1?'':'s'):'';
    const label=dishLookupServiceLabel(target.service);
    const exactDish=target.exactId?state.food.find(d=>d.id===target.exactId):null;
    const component=target.componentWords?exactDishComponentQuestionAnswer(exactDish,target.componentWords):null;
    const text=target.kind==='dish-price'?(target.reuse?'Return to recorded '+target.words+' price ↑':exactDishPriceQuestionLabel(exactDish)):
      target.kind==='dish-detail'?(component?component.label+(target.reuse?' · return to recorded detail ↑':' · open recorded detail'):target.reuse?'Return to recorded '+target.words+' detail ↑':exactDishDetailQuestionLabel(exactDish)):
      target.kind==='budget'?(target.reuse?'Return to regular food price lookup ↑':'Open regular food price search ('+count+standalone+')'):
      target.kind==='day-food'?(target.reuse?'Return to recorded '+target.day+' · '+label+' lookup ↑':'Recorded '+target.day+' · '+label+' menu ('+count+standalone+') · confirm current service'):
      (target.reuse?'Return to '+label+' food lookup ↑':'Browse '+label+' food menu ('+count+')');
    const compact=Boolean(target.componentWords)||!target.reuse&&['dish-price','dish-detail'].includes(target.kind);
    const rates=compact&&target.kind==='dish-price'?getPublishedRegularDishRates(exactDish):[];
    renderDirectAnswer(button,text,compact,rates.length<=2?rates.map(row=>row.rate):[],component?.outcome||'');
  }else renderDirectAnswer(button,'',false);
}
// Only an explicit same-page visit from one exact source note establishes
// a return. No new URL, history state, or persistence is created.
function selectedDishNoteReturnProspect(){
  const origin=selectedDishNoteOrigin;
  if(!origin)return null;
  if(origin.route!==location.pathname+location.search||origin.dish!==state.dish||!compatibleLocalFoodProgram(origin.service)){
    selectedDishNoteOrigin=null;return null;
  }
  if(!programReferenceChooserAllowed()||state.foodUnavailable)return null;
  const dish=state.food.find(row=>row.id===origin.dish),note=dish?.serviceEvidence?.[origin.index],target=selectedDishProgramTarget(dish,note);
  if(!target||target.service!==origin.service||target.count!==origin.count||note.label!==origin.label){selectedDishNoteOrigin=null;return null;}
  // The existing global search return has priority for an exact typed scope.
  if(foodProgramQueryProspect()?.reuse)return null;
  const control=[...document.querySelectorAll('#selectedDish [data-action="dish-note-food-program"]')].find(b=>b.dataset.dish===origin.dish&&b.dataset.noteIndex===String(origin.index)&&b.dataset.noteLabel===origin.label&&b.dataset.service===origin.service&&b.dataset.count===String(origin.count));
  return control&&!control.hidden&&!control.disabled?{...origin,control,name:dish.name}:null;
}
function renderSelectedDishNoteReturn(){
  const button=document.querySelector('#foodProgramNoteReturn'),target=selectedDishNoteReturnProspect();
  if(!target&&button===document.activeElement)document.querySelector('#dishServiceSelect').focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target;button.dataset.noteIndex=target?String(target.index):'';button.dataset.service=target?.service||'';
  if(target){const text='Back to '+target.name+' · '+target.label+' ↑';if(button.textContent!==text)button.textContent=text;}
}
// An exact named price question exposes all source-qualified ordinary prices
// without selecting the dish, forcing a price range or inventing a combo unit.
function renderNamedDishPriceReference(){
  const panel=document.querySelector('#dishNamedPriceReference'),target=foodProgramQueryProspect();
  const dish=target?.kind==='dish-price'&&target.reuse?state.food.find(row=>row.id===target.exactId):null;
  if(!dish&&panel.contains(document.activeElement))document.querySelector('#dishLookupInput').focus({preventScroll:true});
  panel.hidden=!dish;
  const markup=dish?regularDishPricesMarkup(dish,{table:true})||'<p>No recorded regular price for '+escapeHtml(dish.name)+'. Confirm current price and portion; specials and combination charges are separate.</p>':'';
  if(panel.innerHTML!==markup){if(panel.contains(document.activeElement))document.querySelector('#dishLookupInput').focus({preventScroll:true});panel.innerHTML=markup;}
}
function renderProgramFoodNavigation(){
  refreshSelectedDishProgramActions();renderFoodProgramQueryJump();renderSelectedDishNoteReturn();renderNamedDishPriceReference();
  const target=programFoodProspect(),reverse=foodProgramBeverageProspect(),open=document.querySelector('#programFoodReferenceOpen'),back=document.querySelector('#programFoodReferenceBack');
  if(!target&&open===document.activeElement)elements.resultCount.focus({preventScroll:true});
  if(!reverse&&back===document.activeElement)document.querySelector('#dishServiceSelect').focus({preventScroll:true});
  open.hidden=!target;open.disabled=!target;open.dataset.service=target?.service||'';open.dataset.count=target?String(target.count):'';
  const reuse=Boolean(target&&reverse?.sameProgram);
  open.dataset.action=reuse?'return-program-food-lookup':'open-program-food-reference';
  open.dataset.localService=reuse?reverse.service:'';
  if(target)open.textContent=reuse?'Return to '+DISH_PROGRAMS[reverse.service].label+' food lookup ↑':'Browse all '+target.label+' food dishes ('+target.count+')';
  back.hidden=!reverse;back.disabled=!reverse;back.dataset.query=reverse?.query||'';back.dataset.count=reverse?String(reverse.count):'';
  if(reverse){
    back.dataset.action=reverse.sameProgram?'return-beverage-program-reference':'open-beverage-program-from-food';
    back.textContent=reverse.sameProgram?'Back to beverage program reference ↑':
      'Open '+PROGRAM_REFERENCE_CHOICES[reverse.query]+' beverage reference ('+reverse.count+' source row'+(reverse.count===1?'':'s')+')';
  }
}
// A previous-search link exists only for our explicit same-tab query-only
// detours. Never derive it from a public URL or from a changed filter route.
function validProgramSearchReturn(marker,targetRoute){
  if(!marker||!['chooser','food','section','day-query','related-beverage'].includes(marker.kind)||typeof marker.originRoute!=='string'||marker.originRoute.length>4000||
     marker.targetRoute!==targetRoute||state.selectedId||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly||
     !Object.hasOwn(PROGRAM_REFERENCE_CHOICES,state.query)||
     (marker.kind==='section'&&sectionProgramQuery(state.menuSection)!==state.query)||
     (marker.kind==='food'&&!['happy hour menu','fat tuesday drinks'].includes(state.query)))return null;
  try{
    const origin=new URL(marker.originRoute,location.origin);
    if(origin.origin!==location.origin||origin.pathname!==location.pathname||origin.hash||origin.pathname+origin.search!==marker.originRoute)return null;
    const query=origin.searchParams.get('q')||'';
    if(query===state.query||(marker.kind==='related-beverage'&&relatedBeverageQuery(query)!==state.query)||(marker.kind==='day-query'&&!isVenueDayBeverageQuery(query)&&!isVenueDayChoiceQuery(query))||routeUrl(location.pathname,{...state,dish:state.pendingDish||state.dish,query})!==marker.originRoute)return null;
  }catch{return null;}
  return marker;
}
function availableProgramSearchReturn(){
  if(!programReferenceChooserAllowed()||history.length<2)return null;
  const route=location.pathname+location.search;
  if(routeUrl(location.pathname,state)!==route)return null;
  return validProgramSearchReturn(history.state?.voodoo?.programSearchReturn,route);
}
// Related published source records retain distinct units and service terms.
// Link the references rather than merging prices or implying overlapping
// eligibility, current availability or specific named products.
function relatedBeverageQuery(query){
  const group=drinkProgramStudyScope(query);
  return group==='brunch'?'high noon buckets':group==='bucket'?'brunch drink special':group==='monday'||group==='tuesday'?'happy hour menu':'';
}
function relatedBeverageProspect(){
  if(!programReferenceChooserAllowed()||availableProgramSearchReturn()?.kind==='related-beverage')return null;
  const query=relatedBeverageQuery(state.query),count=query?getDailyDrinkSpecialRows(query).length:0;
  return count?{query,count}:null;
}
function renderRelatedBeverageProgram(){
  const button=document.querySelector('#relatedBeverageProgram'),target=relatedBeverageProspect();
  if(!target&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!target;button.disabled=!target;button.dataset.query=target?.query||'';button.dataset.count=target?String(target.count):'';
  if(target){const label='Separate '+PROGRAM_REFERENCE_CHOICES[target.query]+' reference ('+target.count+' source row'+(target.count===1?'':'s')+')';if(button.textContent!==label)button.textContent=label;}
}
function renderProgramSearchReturn(){
  const button=document.querySelector('#programSearchReturn'),marker=availableProgramSearchReturn();
  if(!marker&&button===document.activeElement)elements.resultCount.focus({preventScroll:true});
  button.hidden=!marker;button.disabled=!marker;
  const label=marker?.kind==='related-beverage'?'Return to previous beverage reference ↑':'Restore previous drink search ↑';if(button.textContent!==label)button.textContent=label;
  renderRelatedBeverageProgram();
}
function dailyDrinkReferenceRows(){
  return !studyRound&&!searchTimer&&state.scope==='all'&&!state.trainingOnly&&!state.ingredientsOnly&&!state.tastingOnly?getDailyDrinkSpecialRows(state.query):[];
}
function renderDailyDrinkReference(){
  const rows=dailyDrinkReferenceRows(),panel=document.querySelector('#dailyDrinkReference'),list=document.querySelector('#dailyDrinkReferenceRows'),source=panel.querySelector('a');
  if(!rows.length&&panel.contains(document.activeElement))elements.resultCount.focus({preventScroll:true});
  panel.hidden=!rows.length;
  // Name the canonical published program rather than echoing arbitrary search
  // words. The source-row count is separate from the filtered product count.
  const group=rows.length?drinkProgramStudyScope(state.query):'';
  const label=group&&Object.entries(PROGRAM_REFERENCE_CHOICES).find(([query])=>drinkProgramStudyScope(query)===group)?.[1];
  const title=document.querySelector('#dailyDrinkReferenceTitle');
  const heading=label?`${label} · published reference (${rows.length} source row${rows.length===1?'':'s'})`:'Published beverage program reference';
  if(title.textContent!==heading)title.textContent=heading;
  const windowNote=document.querySelector('#dailyDrinkReferenceWindow'),sharedWindow=rows[0]?.window&&rows.every(row=>row.window===rows[0].window)?rows[0].window:'';
  windowNote.hidden=!sharedWindow;if(windowNote.textContent!==sharedWindow)windowNote.textContent=sharedWindow;
  if(rows.length){source.href=rows[0].sourceUrl;source.textContent='Official menu ↗ · checked '+[...new Set(rows.map(row=>row.checkedAt))].join(' · ');}
  const markup=rows.map(row=>`<li><strong>${escapeHtml(row.label)} · ${escapeHtml(row.rate)}</strong><small>${escapeHtml(row.scope)}</small></li>`).join('');
  if(list.innerHTML!==markup)list.innerHTML=markup;
  renderProgramFoodNavigation();renderProgramSearchReturn();
}
function orderingReferenceForGlobalQuery(){
  if(state.foodUnavailable||state.pendingDish||state.scope!=='all'||state.trainingOnly||state.ingredientsOnly||state.tastingOnly)return '';
  return orderingReferenceKind(state.query);
}
function emptyState(counts,strengthCounts=new Map(),tastingCounts=new Map(),dishCounts=new Map(),sectionCounts=new Map()) {
  const ordering=orderingReferenceForGlobalQuery();
  const orderingShortcut=ordering?`<button class="button" data-action="open-menu-ordering-reference" data-reference="${ordering}">Open ${orderingReferenceLabel(ordering)} reference</button>`:'';
  if(!labelCheckQueueCount()&&labelQueueReviewAllowed()){
    const exactReturn=history.length>=2&&validLabelCandidateReturn(history.state?.voodoo?.labelCandidateReturn,location.pathname+location.search);
    const profileReturn=history.length>=2&&validProfileLabelQueueReview(history.state?.voodoo?.labelQueueReturn);
    const hint=exactReturn?'Return to label candidates to add another bottle or keg reference. ':profileReturn?'Return to the drink profile, or browse label candidates to add another bottle or keg reference. ':'Browse label candidates to add another bottle or keg reference. ';
    const recovery=normalizeText(state.query)?'Search all saved':Object.entries(FILTER_DEFAULTS).some(([key,value])=>state[key]!==value)?'Show matching saved':'Show all saved';
    return `<div class="empty-state"><span>${icon('bookmark')}</span><h2>No available label checks</h2><p>${hint}Other Saved and unavailable references remain unchanged.</p><button class="button" data-action="remove-filter" data-filter="savedGroup">${recovery}</button></div>`;
  }
  if(sourceOnlyReferenceLabel())return '';
  const questionPair=pairingQuestionProspect();
  if(questionPair)return questionPair.scopeBlocked?'<div class="empty-state service-query-empty"><p>The requested drink family or category is outside your selected family or category. Change the filter explicitly to see the scoped pairing question; no selection was changed.</p></div>':questionPair.blocked?'<div class="empty-state service-query-empty"><p>No reviewed suggestions are documented for the first named dish; shared pairing cannot be established. This is an evidence gap, not an unsuitable pairing.</p></div>':'<div class="empty-state service-query-empty"><p>The question names exact listed '+(questionPair.second?'dishes':'dish')+'. Use the reviewed-pairing action above; your selection stays unchanged until you choose it.</p></div>';
  const selectedDish=state.food.find(dish=>dish.id===state.dish);
  if(selectedDish && !(facets.dishCounts.get(selectedDish.id)||0)){
    const withoutDishCount=!state.pendingDish&&!state.foodUnavailable?dishCounts.get('')||0:0;
    return `<div class="empty-state">
    <span>${icon('search')}</span><h2>No reviewed pairings for ${escapeHtml(selectedDish.name)}</h2>
    <p>This dish is listed in the menu, but the library has no reviewed drink suggestions for it yet.</p>
    ${orderingShortcut}
    ${withoutDishCount?`<button class="button" data-action="clear-dish-only">Clear dish only (${withoutDishCount})</button>`:'<button class="button" data-action="remove-filter" data-filter="dish">Clear dish filter</button>'}
  </div>`;
  }
  if(!state.pendingDish&&(dailyDrinkReferenceRows().length||menuSectionQueryProspect()||foodProgramQueryProspect()||foodProgramQueryUnavailable()||venueDayQueryProspect())){
    const recovery=foodProgramPairingRecovery();
    if(recovery)return `<div class="empty-state service-query-empty"><p>${recovery.kind==='budget'?'No drink profiles match the food budget words. Clear only the food budget search to see reviewed pairings for '+escapeHtml(recovery.dish.name)+'; drink prices are not limited by the food budget. All other filters stay unchanged.':recovery.day?'The recorded '+escapeHtml(recovery.day)+' · '+escapeHtml(recovery.serviceLabel)+' menu includes '+escapeHtml(recovery.dish.name)+'. Clear only the food search to see reviewed pairings for this dish; confirm current service and preparation. All other filters stay unchanged.':'No drink profiles match both the food search and your selection. Clear only the food search to see reviewed pairings for '+escapeHtml(recovery.dish.name)+'; all other filters stay unchanged.'}</p><button type="button" class="text-button" data-action="clear-service-query-only" data-count="${recovery.count}"${recovery.day?' data-day="'+escapeAttribute(recovery.day)+'"':''}>Show ${recovery.count} matching drink${recovery.count===1?'':'s'}</button></div>`;
    return `<div class="empty-state service-query-empty"><p>No individual drink profiles match these words. Your other filters are unchanged.</p><button type="button" class="text-button" data-action="clear-service-query-only">Clear service search only</button></div>`;
  }
  const isEmptyCollection = state.scope === 'favorites' ? state.favorites.size === 0 : state.scope === 'recent' ? state.recent.length === 0 : false;
  const group = state.scope==='favorites' ? activeSavedGroup() : null;
  const training=state.trainingOnly;
  const ingredients=state.ingredientsOnly;
  const tasting=state.tastingOnly;
  const tastingLabel=state.tastingStage===ADDITIONAL_TASTING_SCOPE?'additional tasting references':state.tastingStage?state.tastingStage.toLowerCase()+' notes':'tasting notes';
  const scopedSuffix=ingredients?' with ingredient references':tasting?' with '+tastingLabel:'';
  const keepMode=training?' and training mode':ingredients?' and ingredient references':tasting?' and '+tastingLabel:'';
  const corpus=training?'training sheet':'profile';
  let copy = isEmptyCollection
    ? state.scope === 'favorites'
      ? favoriteRaw.length ? ['No saved profiles in this release','Unavailable saved references are retained in your backups.'] : ['Nothing saved yet', 'Bookmark a profile to keep it here.']
      : ['No recent profiles', 'Profiles you open will appear here.']
    : ['No matching profiles', `Try clearing filters${state.scope === 'all' ? '' : ' to see the rest of this collection'}.`];
  if(dailyDrinkReferenceRows().length)copy=['No matching drink profiles','The separate menu program reference above answers the published group wording; the current drink filters are unchanged.'];
  let action=isEmptyCollection?'reset':'clear-filters';
  let label=isEmptyCollection?'Browse all profiles':'Clear filters';
  let recovery='';
  const noun=(count,base)=>`${count} ${base}${count===1?'':'s'}`;
  if (counts && (training || ingredients || tasting || group)) {
    if (group && counts.currentProfiles===0 && !isEmptyCollection) {
      copy=['No saved profiles in this group','Other Saved profiles are still available.'];
    } else if (training && counts.current===0 && !isEmptyCollection) {
      copy=['No matching training sheets',group?'This group has no original training sheet.':'This collection has no original training sheet.'];
    } else if (ingredients && counts.current===0 && !isEmptyCollection) {
      copy=['No recorded ingredient references',group?'This group has no recorded ingredient list.':'This collection has no recorded ingredient list.'];
    } else if(tasting&&counts.current===0&&!isEmptyCollection){
      copy=['No recorded tasting notes',group?'This group has no eligible tasting reference.':'This collection has no eligible tasting reference.'];
    }
    if (counts.current>0) {
      recovery='current';
      const subject=corpus;
      const context=group?' in this group':state.scope==='favorites'?' in Saved':state.scope==='recent'?' in Recent':'';
      label=`Show ${noun(counts.current,subject)}${scopedSuffix}${context}`;
      copy=['No matching profiles',group
        ? `Clear search and other filters; keep this Saved group${keepMode}.`
        : ingredients?'Clear search and other filters; keep ingredient reference search.':tasting?'Clear search and other filters; keep '+tastingLabel+' search.':'Clear search and other filters; keep training mode and your source field.'];
    } else if (group && counts.scope>0) {
      recovery='scope';
      label=`Show ${noun(counts.scope,training?'saved training sheet':'saved profile')}${scopedSuffix}`;
    } else if ((training||ingredients||tasting) && counts.all>0) {
      recovery='all';
      label=`Browse all ${noun(counts.all,corpus)}${scopedSuffix}`;
    }
    if (recovery) action='recover-selection';
  }
  // Try the same corpus first, widening only the selected stage. If there
  // are no matches in that corpus, offer the exact other corpus instead.
  // The prospective stage counts already keep all other filters intact.
  const independent=additionalTastingSelected();
  const allCurrent=independent?ADDITIONAL_TASTING_SCOPE:'';
  const allOther=independent?'':ADDITIONAL_TASTING_SCOPE;
  const broader=state.tastingStage!==allCurrent?allCurrent:null;
  const alternateEnabled=state.tastingOnly&&normalizeText(state.query)&&!state.pendingDish&&!isEmptyCollection;
  const alternative=alternateEnabled?(broader!==null&&(tastingCounts.get(broader)||0)>0?broader:allOther):null;
  const alternateCount=alternative===null?0:tastingCounts.get(alternative)||0;
  const alternateLabel=alternative===broader
    ? (independent?'Search all review stages':'Search all primary tasting stages')+' ('+alternateCount+' match'+(alternateCount===1?'':'es')+')'
    : 'See '+alternateCount+' matching '+(alternative?'additional reference'+(alternateCount===1?'':'s'):'primary tasting profile'+(alternateCount===1?'':'s'));
  const withoutDishCount=state.dish&&!state.pendingDish&&!state.foodUnavailable?dishCounts.get('')||0:0;
  const withoutSectionCount=state.menuSection&&!state.pendingDish?sectionCounts.get('')||0:0;
  const overallPairingCount=state.dish?facets.dishCounts.get(state.dish)||0:0;
  const priceQuery=activeRegularDrinkPriceQuery();
  const withoutPriceCount=priceQuery&&!isEmptyCollection&&!state.pendingDish
    ? filterCatalog(state.entries,{...state,query:''},{members:group?new Set(group.ids):null}).length:0;
  if(priceQuery&&!isEmptyCollection){
    copy=priceQuery.kind==='range'&&!priceQuery.valid?['Invalid price range',regularPriceRangeNote(priceQuery).trim()]:['No matching published regular prices','No exact regular menu price fits this search and selection. Unknown prices and specials are separate; this does not mean the drink is unavailable.'];
  }

  return `<div class="empty-state">
    <span>${icon(state.scope === 'favorites' ? 'bookmark' : 'search')}</span>
    <h2>${copy[0]}</h2><p>${copy[1]}</p>
    ${orderingShortcut}
    ${alternateCount?`<button class="button" data-action="switch-tasting-corpus" data-tasting-scope="${escapeAttribute(alternative)}">${alternateLabel}</button>`:''}
    ${withoutPriceCount?`<button class="button" data-action="clear-price-query-only">Clear price search only (${withoutPriceCount})</button>`:''}
    ${withoutSectionCount?`<button class="${alternateCount||withoutPriceCount?'text-button':'button'}" data-action="clear-menu-section-only">Clear menu section only (${withoutSectionCount})</button>`:''}
    ${withoutDishCount?`<button class="${alternateCount||withoutSectionCount||withoutPriceCount?'text-button':'button'}" data-action="clear-dish-only">Clear dish only (${withoutDishCount})</button>`:''}
    <button class="${alternateCount||withoutDishCount||withoutSectionCount||withoutPriceCount?'text-button':'button'}" data-action="${action}"${recovery?` data-recovery="${recovery}"`:''}>${label}</button>
    ${overallPairingCount ? `<button class="text-button" data-action="browse-dish-all">Browse all reviewed drinks for this dish (${overallPairingCount})</button>` : ''}
    ${Object.hasOwn(REFERENCE_ABV_RANGES,state.strengthScope)&&(strengthCounts.get('unconfirmed')||0)>0?`<button class="text-button" data-action="show-unconfirmed-strength">Show ${strengthCounts.get('unconfirmed')} matching profiles with unconfirmed strength</button>`:''}
    ${!isEmptyCollection && state.query && !training && !priceQuery ? '<button class="text-button" data-action="training-search">Search original training sheets instead</button>' : ''}
  </div>`;
}

function formatStrength(strength) {
  if (!strength) return '';
  return strength.abvDisplay || strength.display || (strength.abv != null ? `${strength.abv}% ABV` : '');
}

function numberValue(value) {
  return value == null ? '' : String(value);
}

function cleanSources(values) {
  if (!values?.length) return '';
  return values.map((value) => String(value).replace(/^\s*:\s*/, '')).join(', ');
}


function showToast(message, undo = null) {
  elements.toast.querySelector('#toastMessage').textContent = message;
  undoAction = undo;
  const button = elements.toast.querySelector('[data-action="undo"]');
  button.hidden = !undo;
  elements.toast.classList.add('is-visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    if (document.activeElement === button) return;
    elements.toast.classList.remove('is-visible');
    button.hidden = true;
    undoAction = null;
  }, undo ? 10000 : 4000);
}

function setGroupMarkup(node, markup) {
  if (node.dataset.renderedGroupMarkup === markup) return;
  node.dataset.renderedGroupMarkup = markup;
  node.innerHTML = markup;
}
// Read only the explicitly chosen private group. Query/other filters
// intentionally do not affect this checklist; no saved edits or network.
function labelChecklistMembers(){
  if(state.scope!=='favorites'||state.savedGroup!==groupKey(LABEL_CHECK_GROUP))return [];
  const group=activeSavedGroup();
  if(!group)return [];
  const wanted=new Set(group.ids);
  return state.entries.filter(e=>!e.duplicateOf&&wanted.has(e.id)&&state.favorites.has(e.id))
    .sort((a,b)=>FAMILY_ORDER.indexOf(a.family)-FAMILY_ORDER.indexOf(b.family)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
}
let labelChecklistKey='',labelChecklistAttempt=0,labelChecklistOrigin='copy-label-checklist';
function clearLabelChecklistFallback(){
  labelChecklistAttempt++;
  const fallback=document.querySelector('#labelChecklistFallback'),field=document.querySelector('#labelChecklistText');
  if(!fallback||!field)return;
  const focused=fallback.contains(document.activeElement);
  fallback.hidden=true;field.value='';
  const show=document.querySelector('[data-action="show-label-checklist"]');
  show?.setAttribute('aria-expanded','false');
  if(focused){
    const button=document.querySelector('[data-action="'+labelChecklistOrigin+'"]');
    (button&&!button.disabled&&!button.closest('[hidden]')?button:elements.resultCount)?.focus({preventScroll:true});
  }
  labelChecklistOrigin='copy-label-checklist';
}
function renderLabelChecklistExport(){
  const wrap=document.querySelector('#labelChecklistExport'),button=wrap.querySelector('[data-action="copy-label-checklist"]');
  const members=studyRound||state.selectedId?[]:labelChecklistMembers(),key=members.map(e=>e.id).join('|');
  wrap.hidden=!members.length;button.disabled=!members.length;wrap.querySelector('[data-action="show-label-checklist"]').disabled=!members.length;
  const label='Copy label checklist'+(members.length?' ('+members.length+')':'');
  if(button.textContent!==label)button.textContent=label;
  if(key!==labelChecklistKey){labelChecklistKey=key;clearLabelChecklistFallback();}
  return members;
}
function formatLabelChecklist(members){
  const clean=value=>String(value||'').replace(/\s+/g,' ').trim();
  const intro='Voodoo · Label checks ('+members.length+' available profile'+(members.length===1?'':'s')+')\nRecorded references only, not confirmation of the served bottle, keg or stock. Fill in the actual observed labels.';
  return [intro,...members.map((e,i)=>{
    const conflict=recordedStrengthConflict(e);
    const reason=conflict?'Menu reference '+conflict.menuAbv+'% ABV; product reference '+conflict.referenceAbv+'% ABV. Verify served package or keg.':
      needsLabelCheck(e)?clean(e.research?.ambiguityStatus)||clean(e.strength?.note)||'Confirm exact expression, release or vintage and label strength.':
      'Manually saved for checking; verify current label or listing if needed.';
    const strength=e.strength,alternate=getAlternateStrengthReference(e);
    // Only the existing numeric product reference qualifies. Never turn a
    // menu designation, unresolved identity or ingredient into a measured pour.
    const reference=!conflict&&strengthScope(strength)==='reference'
      ? '\nRecorded product reference: '+strength.abv+'% ABV'+(Number.isFinite(strength.proof)&&strength.proof>=0&&strength.proof<=200?'; '+strength.proof+' proof':'')+'.' : '';
    const alternateNote=alternate?'\n'+(alternate.kind==='sample'?'Reviewed sample':alternate.kind==='label'?'Producer label':'Alternate market listing')+': '+alternateStrengthNumbers(alternate,'; ')+'. Verify the served label.\nAlternate source: '+alternate.url:'';
    return (i+1)+'. '+clean(e.name)+'\nCheck: '+reason+reference+alternateNote+'\nProfile reference: '+profileUrl(location.href,e.id)+'\nObserved label / vintage / batch: \nObserved ABV / proof: \nPackage / date: ';
  })].join('\n\n');
}
function prepareLabelChecklist(actionTarget,action){
  const button=document.querySelector('[data-action="'+action+'"]');
  if(actionTarget!==button||!button.isConnected||button.disabled||button.closest('[hidden],[inert]')||state.selectedId||studyRound||state.scope!=='favorites'||state.savedGroup!==groupKey(LABEL_CHECK_GROUP))return;
  refreshFavoritesFromStorage();refreshGroupsFromStorage();
  const members=renderLabelChecklistExport(),key=labelChecklistKey;
  if(!members.length)return;
  clearLabelChecklistFallback();
  return {attempt:labelChecklistAttempt,key,text:formatLabelChecklist(members)};
}
function showLabelChecklistText(text,origin){
  const fallback=document.querySelector('#labelChecklistFallback'),field=document.querySelector('#labelChecklistText');
  labelChecklistOrigin=origin;
  field.value=text;fallback.hidden=false;
  document.querySelector('[data-action="show-label-checklist"]').setAttribute('aria-expanded','true');
  field.focus();field.select();
}
async function copyLabelChecklist(actionTarget){
  const request=prepareLabelChecklist(actionTarget,'copy-label-checklist');
  if(!request)return;
  const {attempt,key,text}=request;
  try{
    await navigator.clipboard.writeText(text);
    if(attempt===labelChecklistAttempt&&key===labelChecklistKey&&state.scope==='favorites'&&state.savedGroup===groupKey(LABEL_CHECK_GROUP))showToast('Label checklist copied');
  }catch{
    if(attempt!==labelChecklistAttempt||key!==labelChecklistKey||state.scope!=='favorites'||state.savedGroup!==groupKey(LABEL_CHECK_GROUP)||state.selectedId||studyRound)return;
    showLabelChecklistText(text,'copy-label-checklist');showToast('Select and copy the label checklist');
  }
}
function renderSavedGroupSelect() {
  const control = document.querySelector('#savedGroupControl');
  const select = document.querySelector('#savedGroupSelect');
  const available = state.groups.map(group=>({...group,count:group.ids.filter(id=>state.favorites.has(id)).length}))
    .filter(group=>group.count || groupKey(group.name)===state.savedGroup)
    .sort((a,b)=>a.name.localeCompare(b.name));
  const group=activeSavedGroup();
  if(group?.virtual){available.push({...group,count:0});available.sort((a,b)=>a.name.localeCompare(b.name));}
  control.hidden = state.scope !== 'favorites' || !available.length;
  setGroupMarkup(select, '<option value="">All saved</option>' + available.map(group=>`<option value="${escapeAttribute(groupKey(group.name))}">${escapeHtml(group.name)} (${group.count})</option>`).join(''));
  select.value = state.savedGroup;
}
function renderProfileGroups() {
  updateLabelCheckUI();
  const panel = elements.profilePanel?.querySelector('#profileGroups');
  if (!panel) return;
  const saved = state.favorites.has(state.selectedId);
  const wasFocused = panel.contains(document.activeElement);
  panel.hidden = !saved;
  if (!saved) {
    if (wasFocused) elements.profilePanel.querySelector('[data-favorite-id]')?.focus({preventScroll:true});
    return;
  }
  const memberships = panel.querySelector('#groupMemberships');
  const focusedGroup = document.activeElement?.dataset?.group;
  const groups = state.groups.filter(group=>group.ids.includes(state.selectedId)).sort((a,b)=>a.name.localeCompare(b.name));
  setGroupMarkup(memberships, groups.length ? groups.map(group=>`<button type="button" class="text-button" data-action="remove-group" data-group="${escapeAttribute(groupKey(group.name))}" aria-label="Remove from ${escapeAttribute(group.name)}">${escapeHtml(group.name)} ×</button>`).join('') : '<p>Not assigned to a group.</p>');
  setGroupMarkup(panel.querySelector('#groupSuggestions'), state.groups.map(group=>`<option value="${escapeAttribute(group.name)}"></option>`).join(''));
  if (focusedGroup && !memberships.contains(document.activeElement)) {
    ([...memberships.querySelectorAll('[data-group]')].find(button=>button.dataset.group===focusedGroup) || panel.querySelector('#groupName')).focus({preventScroll:true});
  }
}
function replayGroupEdit(groups, edit) {
  return applySavedGroupEdits(groups,[edit]);
}
function refreshGroupsFromStorage() {
  const incoming = readSavedGroupSnapshot(state.entries);
  groupStorageUnreadable = incoming === null;
  if (incoming === null) {
    // Keep the last readable full snapshot, including unavailable IDs,
    // plus pending explicit edits for session-only backup recovery.
    try {groupRaw=applySavedGroupEdits(groupRaw,pendingGroupEdits);}catch{}
    return null;
  }
  try {
    const merged = applySavedGroupEdits(incoming,pendingGroupEdits);
    groupRaw=merged;
    state.groups = projectSavedGroups(merged,state.entries);
    groupMergeConflict = false;
    return merged;
  } catch {
    // Keep the local work if a cross-tab merge would exceed a group limit.
    // Do not overwrite the other tab with that incomplete merge.
    groupMergeConflict = true;
    try {groupRaw=applySavedGroupEdits(groupRaw,pendingGroupEdits);}catch{}
    return null;
  }
}
function persistPendingGroupEdits() {
  const merged = refreshGroupsFromStorage();
  if (merged === null) return false;
  if (!pendingGroupEdits.length) return true;
  const persisted = saveSavedGroups(merged);
  if (persisted) pendingGroupEdits = [];
  return persisted;
}
function persistGroupEdit(next, message, edit) {
  state.groups = next;
  pendingGroupEdits.push(edit);
  const persisted = persistPendingGroupEdits();
  renderLibrary();
  const feedback = elements.profilePanel.querySelector('#groupFeedback');
  if (feedback) feedback.textContent = message + (persisted ? '' : groupMergeConflict ? ' · this session only; collection limit conflict' : ' · this session only; storage unavailable');
  updateStorageStatus();
  return persisted;
}

function addCurrentGroup() {
  if (!state.favorites.has(state.selectedId)) return;
  const field = elements.profilePanel.querySelector('#groupName');
  if (!field) return;
  try {
    const edit = {type:'merge',groups:[{name:field.value,ids:[state.selectedId]}]};
    const next = replayGroupEdit(state.groups,edit);
    const name = next.find(group=>groupKey(group.name)===groupKey(field.value))?.name;
    field.value = '';
    persistGroupEdit(next, `Added to ${name}.`, edit);
    field.focus({preventScroll:true});
  } catch(error) { elements.profilePanel.querySelector('#groupFeedback').textContent=error.message; field.focus(); }
}
function removeCurrentGroup(key) {
  if (!state.favorites.has(state.selectedId)) return;
  const group = state.groups.find(row=>groupKey(row.name)===key);
  if (!group) return;
  const edit = {type:'remove',key,id:state.selectedId};
  const next = replayGroupEdit(state.groups,edit);
  persistGroupEdit(next, `Removed from ${group.name}.`, edit);
  elements.profilePanel.querySelector('#groupName')?.focus({preventScroll:true});
}

function setRecentHistory(raw) {
  recentRaw=normalizeRecentIds(raw,state.entries);
  state.recent=canonicalIds(recentRaw,state.entries);
}

// Read the latest authoritative history before each edit. A failed view is
// session-only; it can be retained if storage has not changed, but a newer
// snapshot (especially a clear in another tab) takes precedence.
function refreshRecentHistory({external=false}={}) {
  const raw=readRecentSnapshot();
  if (raw===null) {
    recentProblem='Recent history could not be read. Stored history is untouched; new views are session-only.';
    return false;
  }
  const normalized=normalizeRecentIds(raw,state.entries);
  const same=recentStoredRaw!==null && JSON.stringify(normalized)===JSON.stringify(recentStoredRaw);
  if (external || !recentSessionOnly || !same) {
    setRecentHistory(normalized);
    recentSessionOnly=false;
    recentProblem='';
  }
  recentStoredRaw=normalized;
  return true;
}

function persistRecentHistory(raw,{sessionFallback=false}={}) {
  const next=normalizeRecentIds(raw,state.entries);
  if (saveRecent(next)) {
    recentStoredRaw=next;
    recentSessionOnly=false;
    recentProblem='';
    setRecentHistory(next);
    return true;
  }
  if (sessionFallback) {
    setRecentHistory(next);
    recentSessionOnly=true;
    recentProblem='Recent views could not be saved. Changes are only in this session.';
  }
  return false;
}

function recordRecentHistory(id) {
  if (!refreshRecentHistory()) {
    setRecentHistory([id,...recentRaw]);
    recentSessionOnly=true;
    return;
  }
  persistRecentHistory([id,...recentRaw],{sessionFallback:true});
}

function clearRecentHistory() {
  const readable=refreshRecentHistory();
  const previous=[...recentRaw];
  if (!readable || !persistRecentHistory([])) {
    recentProblem='Recent history could not be cleared from device storage. Stored history is untouched. Retry Clear history.';
    renderLibrary(); updateStorageStatus();
    showToast('Could not clear recent history on this device.');
    return;
  }
  renderLibrary(); updateStorageStatus();
  elements.resultCount.focus({preventScroll:true});
  showToast('Recent history cleared',()=>{
    const readable=refreshRecentHistory();
    const restored=normalizeRecentIds([...recentRaw,...previous],state.entries);
    let saved=false;
    if (readable) saved=persistRecentHistory(restored,{sessionFallback:true});
    else {setRecentHistory(restored);recentSessionOnly=true;}
    renderLibrary(); updateStorageStatus();
    return {message:saved?'Recent history restored':'Recent history restored in this session only; device storage unavailable.'};
  });
}

function renderCollectionTools() {
  const panel = document.querySelector('#collectionTools');
  panel.hidden = state.scope === 'all';
  renderSavedGroupSelect();
  renderLabelChecklistExport();
  panel.querySelector('[data-action="backup-saved"]').hidden = state.scope !== 'favorites';
  panel.querySelector('[data-action="backup-saved"]').disabled = favoriteRaw.length === 0;
  const savedStatus=panel.querySelector('#savedAvailability');
  const unavailable=favoriteRaw.length-state.favorites.size;
  savedStatus.hidden=state.scope!=='favorites'||!unavailable;
  const savedText=unavailable?`${unavailable} saved reference${unavailable===1?'':'s'} unavailable in this release. Retained in backups.`:'';
  if(savedStatus.textContent!==savedText)savedStatus.textContent=savedText;
  panel.querySelector('[data-action="restore-saved"]').hidden = state.scope !== 'favorites';
  panel.querySelector('[data-action="clear-recent"]').hidden = state.scope !== 'recent';
  panel.querySelector('[data-action="clear-recent"]').disabled = recentRaw.length === 0;
  const status=panel.querySelector('#recentStatus');
  status.hidden=state.scope!=='recent' || !recentProblem;
  if (status.textContent!==recentProblem) status.textContent=recentProblem;
}

function updateStorageStatus() {
  const status = document.querySelector('#storageStatus');
  if (status) {
    const preferencesPending=Object.keys(pendingPreferenceEdits).length>0;
    const savedPending=pendingGroupEdits.length>0 || pendingFavoriteEdits.size>0 || favoriteStorageUnreadable || groupStorageUnreadable || groupMergeConflict;
    status.hidden = storageWritable && !savedPending && !preferencesPending;
    const message = document.querySelector('#storageMessage');
    const text = favoriteStorageUnreadable || groupStorageUnreadable ? 'Saved data could not be read. Original storage is untouched. Changes are kept for this session; back up before leaving.'
      : groupMergeConflict ? 'Group changes exceed collection limits after merging with another tab. Original storage is untouched. Remove a pending membership or retry. Back up before leaving.'
      : preferencesPending && !savedPending ? 'Preference changes are kept for this session. Change a preference again to retry saving.'
      : 'Changes are kept for this session. Device storage is unavailable. Back up your saved profiles before leaving.';
    const fullText=text+(preferencesPending && savedPending?' Preference changes are also session-only until saved.':'');
    if (message.textContent !== fullText) message.textContent = fullText;
    status.querySelector('[data-action="retry-saved"]').hidden = !pendingFavoriteEdits.size && !favoriteStorageUnreadable && !pendingGroupEdits.length && !groupStorageUnreadable && !groupMergeConflict;
  }
}

function syncDeviceStorage(event) {
  if (event.storageArea && event.storageArea !== localStorage) return;
  if (event.key && !Object.values(STORAGE_KEYS).includes(event.key)) return;
  // Refresh only the changed domain; avoid resetting a route-selected sort on a save.
  if (!event.key || event.key === STORAGE_KEYS.favorites) refreshFavoritesFromStorage();
  if (!event.key || event.key === STORAGE_KEYS.groups) refreshGroupsFromStorage();
  if (!event.key || event.key === STORAGE_KEYS.recent) refreshRecentHistory({external:true});
  if (!event.key || event.key === STORAGE_KEYS.preferences) {
    const current=readPreferenceSnapshot();
    if(current)applyDisplayPreferences(current);
  }
  renderLibrary(); updateStorageStatus();
}

function exportSaved() {
  const favoriteReadable=refreshFavoritesFromStorage()!==null;
  const groupsReadable=refreshGroupsFromStorage()!==null;
  renderLibrary();updateStorageStatus();
  if (!favoriteRaw.length) {showToast('No saved references available to back up.');return;}
  let url;
  try {
    url = URL.createObjectURL(new Blob([createSavedBackup(favoriteRaw,new Date(),groupRaw)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url; link.download = `voodoo-saved-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link); link.click(); link.remove();
    showToast(favoriteReadable&&groupsReadable?'Saved-profile backup prepared':'Backup prepared from available session data; device storage is not fully readable or merged.');
  } catch(error) { showToast(error?.message?.startsWith('Saved')?error.message:'Backup could not be downloaded. Try another browser.'); }
  finally { if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

async function restoreSaved(input) {
  if (restoringBackup) return;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  restoringBackup = true;
  try {
    if (file.size > 262144) throw new Error('Choose a saved-profile backup smaller than 256 KB.');
    const { ids, unavailable, groups } = readSavedBackup(await file.text(), state.entries);
    if (groups) refreshGroupsFromStorage();
    const nextGroups = groups ? mergeSavedGroups(groupRaw,groups) : groupRaw;
    refreshFavoritesFromStorage();
    const added = canonicalIds(ids,state.entries).filter(id=>!state.favorites.has(id)).length;
    // Restore always merges. Existing saved profiles cannot be erased by a backup.
    const savedOk = persistFavoriteEdits(ids.map(id=>[id,true]));
    if (groups) {
      groupRaw=nextGroups;
      state.groups=projectSavedGroups(groupRaw,state.entries);
      pendingGroupEdits.push({type:'merge',groups});
    }
    const groupsOk = groups ? persistPendingGroupEdits() : true;
    renderLibrary(); updateStorageStatus();
    if (!savedOk || !groupsOk) document.querySelector('#storageStatus').hidden = false;
    showToast(`${added} saved ${added === 1 ? 'profile' : 'profiles'} added${unavailable ? ` · ${unavailable} unavailable retained` : ''}${groups?.length ? ' · groups merged' : ''}${savedOk && groupsOk ? '' : ' · some changes this session only'}`);
  } catch (error) { showToast(error.message || 'This backup could not be restored.'); }
  finally { restoringBackup = false; }
}

function isTypingTarget(target) {
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || target?.isContentEditable;
}

function updateConnectionStatus() {
  document.querySelector('#connectionStatus').hidden = navigator.onLine !== false;
}

// Food can recover after the user has opened a profile or started a new search.
// Only refresh the dish-dependent content, keeping the reading/personal state intact.
function refreshProfileFoodContext(dishChanged) {
  const entry=state.entries.find(item=>item.id===state.selectedId);
  const panel=elements.profilePanel;
  const scroll=panel.querySelector('.profile-scroll');
  if (!entry || !scroll) return;
  const active=document.activeElement;
  const oldTop=scroll.scrollTop;
  const oldRect=panel.contains(active) ? active.getBoundingClientRect() : null;
  const viewport=scroll.getBoundingClientRect();
  const activeInReadingView=oldRect && scroll.contains(active) && oldRect.height>0 &&
    oldRect.bottom>viewport.top && oldRect.top<viewport.bottom;
  panel.querySelectorAll('.pairing-explore').forEach(button=>{button.disabled=false;});
  if (dishChanged) {
    const service=panel.querySelector('#profileService');
    const template=document.createElement('template');
    template.innerHTML=quickReadMarkup(entry);
    const replacement=template.content.querySelector('.service-pairings');
    const prior=service?.querySelector('.service-pairings');
    if (replacement && prior) prior.replaceWith(replacement);
    else if (replacement) service?.querySelector('.service-confirm')?.before(replacement);
    else prior?.remove();

    // Move, rather than recreate, the exact pairing card and any open evidence.
    const match=selectedPairing(entry);
    const grid=panel.querySelector('.pairing-grid');
    if (match && grid) {
      const button=[...grid.querySelectorAll('.pairing-explore')].find(node=>node.dataset.dish===match.dishId);
      const group=button?.closest('.pairing-group');
      if (group) {
        group.classList.add('pairing-group--selected');
        if (!group.querySelector('.pairing-selected-label')) {
          const label=document.createElement('span');
          label.className='pairing-selected-label'; label.textContent='Selected dish';
          group.prepend(label);
        }
        if (grid.firstElementChild!==group) grid.prepend(group);
      }
    }
  }
  refreshPairingCheckNote(entry);
  refreshProfilePairingServiceLabels(entry);
  refreshSeparatePairingReturn(entry);
  refreshSeparateBudgetReturn(entry);
  refreshReferenceExploreFoodContext(entry);
  const comparison=panel.querySelector('#compareOutput');
  if (comparison && !comparison.hidden) refreshComparisonDish(comparison);
  refreshCompareCandidateScope();
  if (panel.contains(active) && document.activeElement!==active) active.focus({preventScroll:true});
  // Keep a visible focused control anchored even if its pairing moved.
  scroll.scrollTop=activeInReadingView && active.isConnected
    ? scroll.scrollTop+active.getBoundingClientRect().top-oldRect.top : oldTop;
  rememberProfilePosition();
}

async function retryFood(options={}) {
  if (state.foodLoading) return;
  return completeFoodLoad(loadFood(),options);
}

async function completeFoodLoad(task,{initial=false,queryRetryRoute='',initialChoiceLanding=null}={}) {
  state.foodLoading = true;
  const button = document.querySelector('[data-action="retry-food"]');
  const status=document.querySelector('#foodStatus');
  const startedFocused=document.activeElement===button;
  const stillWaitingForQuery=()=>queryRetryRoute&&queryRetryRoute===location.pathname+location.search&&!state.selectedId&&!studyRound&&!searchTimer&&document.activeElement===elements.resultCount;
  const stillWaiting=()=>!state.selectedId && (document.activeElement===button ||
    (startedFocused && document.activeElement===document.body));
  button.disabled = true; button.textContent = 'Loading…';renderFoodProgramQueryStatus();
  try {
    state.food = await task;
    state.foodUnavailable = false;
    const restoreFocus=stillWaiting();
    const previousDish=state.dish;
    elements.dishSelect.innerHTML = dishOptionsMarkup();
    elements.dishSelect.disabled = false;
    status.hidden = true;
    if (state.pendingDish) {
      Object.assign(state,resolveDishRoute(state.pendingDish,state.food));
      state.pendingDish = ''; selectedDishPriceContext=restoredSelectedDishPriceContext(selectedDishPriceContext); syncUrl();
    }else if(history.state?.voodoo?.drinkMultiRecoveryReturn&&!state.selectedId&&!searchTimer&&!searchComposing&&routeUrl(location.pathname,state)===location.pathname+location.search){
      // The recovered route may have cleared a dish, so no current pending
      // dish exists. Revalidate its dormant origin against the loaded menu.
      syncUrl();
    }
    elements.dishSelect.value=state.dish;
    renderLibrary();
    if (state.selectedId) refreshProfileFoodContext(previousDish!==state.dish);
    else if (restoreFocus) elements.dishSelect.focus({preventScroll:true});
    else if(stillWaitingForQuery()){
      const jump=document.querySelector('#foodProgramQueryJump'),pair=document.querySelector('#pairingQuestionJump'),drink=document.querySelector('#drinkQuestionJump');
      if(!jump.hidden&&!jump.disabled)jump.focus({preventScroll:true});else if(!pair.hidden&&!pair.disabled)pair.focus({preventScroll:true});else if(!drink.hidden&&!drink.disabled)drink.focus({preventScroll:true});
      else {
        const choice=document.querySelector('#comparisonFirstNameChoices:not([hidden]) button:not([disabled]),#availabilityNameChoices:not([hidden]) button:not([disabled]),#menuPriceNameChoices:not([hidden]) button:not([disabled])');
        if(choice)focusAvailabilityNameChoice(choice);
      }
    }else if(initialChoiceLanding?.route===location.pathname+location.search&&!state.selectedId&&!studyRound&&!searchTimer&&!searchComposing&&
      document.activeElement===elements.resultCount&&Math.abs(window.scrollY-initialChoiceLanding.scrollY)<=2){
      // A slow optional roster must not leave a fresh unresolved question at
      // “0 profiles” once its exact chooser arrives. Never move a user who
      // has focused, scrolled, edited, or restored a different history entry.
      const choice=document.querySelector('#comparisonFirstNameChoices:not([hidden]) button:not([disabled]),#menuPriceNameChoices:not([hidden]) button:not([disabled]),#availabilityNameChoices:not([hidden]) button:not([disabled])');
      if(choice)focusAvailabilityNameChoice(choice);
    }
    if (!initial && !undoAction) showToast('Food menu restored');
  } catch {
    status.querySelector('span').textContent='Dish details are still unavailable. Drink profiles are still available.';
    if (!initial && !undoAction) showToast('Food menu is still unavailable. Try again when connected.');
  } finally {
    state.foodLoading = false;
    button.disabled = false; button.textContent = 'Retry food menu';renderFoodProgramQueryStatus();
    if (!status.hidden && stillWaiting()) button.focus({preventScroll:true});
    else if(!status.hidden&&stillWaitingForQuery()){
      const retry=document.querySelector('#foodProgramQueryRetry');if(!retry.hidden&&!retry.disabled)retry.focus({preventScroll:true});
    }
  }
}

let cancelPdfSave=null;
function saveOriginalPdf(button) {
  if(!button.isConnected||button.disabled)return;
  const status=button.parentElement.querySelector('#pdfSaveStatus');
  if(!status)return;
  // Closing a profile need not interrupt the requested download; never put
  // a late reply into a different profile or leave a stale success message.
  if(cancelPdfSave)cancelPdfSave();
  status.hidden=false;
  const controller=navigator.serviceWorker?.controller;
  if(!controller?.postMessage||typeof window.MessageChannel!=='function'){
    status.textContent='Original not verified offline. Reopen the installed library and try again.';
    return;
  }
  let channel;
  try {channel=new window.MessageChannel();}
  catch {status.textContent='Original not verified offline on this browser.';return;}
  const path=button.dataset.pdfPath;
  button.disabled=true;
  status.textContent='Checking and saving this original…';
  let done=false;
  const finish=text=>{
    if(done)return;
    done=true;clearTimeout(timer);channel.port1.onmessage=null;channel.port1.close();
    if(cancelPdfSave===changed)cancelPdfSave=null;
    if(button.isConnected){status.textContent=text;button.disabled=false;}
  };
  const changed=()=>finish('Library changed or profile closed. Check again to verify this original.');
  cancelPdfSave=changed;
  const timer=setTimeout(()=>finish('Original not verified offline. The check timed out; try again.'),15000);
  channel.port1.onmessage=({data})=>{
    if(navigator.serviceWorker?.controller!==controller){changed();return;}
    if(data?.type==='voodoo:pdf-status'&&data.path===path&&data.ok===true)
      finish('Original verified and saved offline. Browser storage may be cleared.');
    else finish('Original not verified offline. Check your connection or device storage, then try again.');
  };
  try {controller.postMessage({type:'voodoo:save-pdf',path},[channel.port2]);}
  catch {finish('Original not verified offline. Reopen the library and try again.');}
}
function invalidatePdfSave(){
  if(cancelPdfSave)cancelPdfSave();
  const status=document.querySelector('#pdfSaveStatus');
  if(status&&!status.hidden)status.textContent='Library changed. Check again to verify this original.';
}

// Optional, explicit batch download. The existing worker validates every
// exact source and readback; no prefetch during installation or cache check.
const OFFLINE_ORIGINAL_PATHS=[...new Set(Object.values(COCKTAIL_BUILD_SHEETS).map(sheet=>sheet.href.replace(/^\.\//,'')).filter(path=>/^assets\/build-sheets\/[a-z0-9-]+\.pdf$/.test(path)))];
let offlineOriginalGate=null,offlineOriginalPack=null;
function setOfflineOriginalGate(gate){
  offlineOriginalGate=gate;
  const button=document.querySelector('[data-action="offline-pdf-pack"]');
  if(button&&!offlineOriginalPack){button.hidden=!gate;if(button.hidden&&button===document.activeElement)document.querySelector('[data-action="offline-check"]')?.focus({preventScroll:true});}
}
function stopOfflineOriginalPack(reason){
  const operation=offlineOriginalPack;if(!operation||operation.stopped)return;
  operation.stopped=reason;operation.cancelCurrent?.();
}
function invalidateOfflineOriginalPack(){
  setOfflineOriginalGate(null);
  stopOfflineOriginalPack('Library changed.');
  const status=document.querySelector('#offlinePdfPackStatus');
  if(!offlineOriginalPack&&status&&!status.hidden)status.textContent='Library changed. Check again to verify the current release.';
}
function requestOfflinePackMessage(controller,message,operation){
  return new Promise(resolve=>{
    if(operation.stopped||navigator.serviceWorker?.controller!==controller){resolve(null);return;}
    let channel;try{channel=new window.MessageChannel();}catch{resolve(null);return;}
    let done=false;
    const finish=ok=>{if(done)return;done=true;clearTimeout(timer);channel.port1.onmessage=null;channel.port1.close();if(operation.cancelCurrent===cancel)operation.cancelCurrent=null;resolve(ok);};
    const cancel=()=>finish(null);operation.cancelCurrent=cancel;
    const timer=setTimeout(cancel,15000);
    channel.port1.onmessage=({data})=>finish(navigator.serviceWorker?.controller===controller&&!operation.stopped?data:null);
    try{controller.postMessage(message,[channel.port2]);}catch{finish(null);}
  });
}
async function saveOfflineOriginalPack(button){
  const pack=document.querySelector('[data-action="offline-pdf-pack"]'),stop=document.querySelector('[data-action="offline-pdf-cancel"]'),status=document.querySelector('#offlinePdfPackStatus');
  const check=document.querySelector('[data-action="offline-check"]'),repair=document.querySelector('[data-action="offline-repair"]'),controller=navigator.serviceWorker?.controller;
  if(button!==pack||!status||!stop||!check||pack.hidden||pack.disabled||offlineOriginalPack||cancelOfflineCheck||!offlineOriginalGate||offlineOriginalGate.controller!==controller||typeof window.MessageChannel!=='function'||!OFFLINE_ORIGINAL_PATHS.length)return;
  const operation={controller,releaseId:offlineOriginalGate.releaseId,stopped:'',cancelCurrent:null,verified:0};offlineOriginalPack=operation;
  const wasFocused=document.activeElement===pack;pack.disabled=true;stop.hidden=false;check.disabled=true;if(repair)repair.disabled=true;status.hidden=false;
  if(wasFocused)stop.focus({preventScroll:true});
  const priorStatus=document.querySelector('#offlineCheckStatus');if(priorStatus)priorStatus.hidden=true;
  for(const path of OFFLINE_ORIGINAL_PATHS){
    if(operation.stopped||navigator.serviceWorker?.controller!==controller)break;
    status.textContent='Checking and saving originals · '+operation.verified+'/'+OFFLINE_ORIGINAL_PATHS.length+' verified in this pass…';
    const response=await requestOfflinePackMessage(controller,{type:'voodoo:save-pdf',path},operation);
    if(response?.type!=='voodoo:pdf-status'||response.path!==path||response.ok!==true)break;
    if(operation.stopped||navigator.serviceWorker?.controller!==controller)break;
    operation.verified++;
  }
  const total=OFFLINE_ORIGINAL_PATHS.length,count=operation.verified+'/'+total;
  let aggregate=null,aggregateValid=false,coreComplete=false;
  if(!operation.stopped&&navigator.serviceWorker?.controller===controller&&operation.verified===total){
    status.textContent='Rechecking all saved originals in the controlling cache…';
    aggregate=await requestOfflinePackMessage(controller,{type:'voodoo:offline-check'},operation);
    aggregateValid=Boolean(aggregate?.type==='voodoo:offline-status'&&aggregate.ok===true&&aggregate.revision===APP_REVISION&&aggregate.releaseId===operation.releaseId&&aggregate.pdfTotal===total&&Number.isInteger(aggregate.pdfVerified)&&aggregate.pdfVerified>=0&&aggregate.pdfVerified<=total&&Number.isInteger(aggregate.coreTotal)&&aggregate.coreTotal>0&&Number.isInteger(aggregate.coreVerified)&&aggregate.coreVerified>=0&&aggregate.coreVerified<=aggregate.coreTotal&&typeof aggregate.foodVerified==='boolean');
    coreComplete=aggregateValid&&aggregate.coreVerified===aggregate.coreTotal&&aggregate.foodVerified;
  }
  if(navigator.serviceWorker?.controller!==controller)operation.stopped='Library changed.';
  if(operation.stopped)status.textContent=operation.stopped+' '+count+' originals verified individually in this pass. A pending original may finish; check again to verify.';
  else if(aggregateValid){
    const verified=aggregate.pdfVerified+'/'+total;
    status.textContent=verified+' original PDFs verified in the controlling cache. '+(coreComplete?(aggregate.pdfVerified===total?'Browser storage may be cleared.':'Some originals are not verified after saving; check storage or retry.'):'Core or menu is not fully verified; check and repair offline files.');
    if(priorStatus){priorStatus.hidden=false;priorStatus.textContent=`Offline cache revision ${APP_REVISION} (build ${aggregate.releaseId.slice(0,8)}) · ${coreComplete?'Library core and menu verified':'Offline library not fully verified'} · ${aggregate.coreVerified}/${aggregate.coreTotal} core cache entries · food menu ${aggregate.foodVerified?'verified':'not verified'} · ${verified} original PDFs verified. Controlling cache at time of check; browser storage may be cleared.`;}
    if(!coreComplete||aggregate.pdfVerified===total)offlineOriginalGate=null;
    if(repair)repair.hidden=coreComplete;
  }else if(operation.verified===total){
    status.textContent=count+' originals verified individually; final controlling cache check not verified. Check offline files again before relying on the pack.';
    offlineOriginalGate=null;
  }else status.textContent='Saving stopped. '+count+' originals verified in this pass. The next original was not verified; check your connection or storage and try again.';
  if(operation.stopped==='Library changed.')offlineOriginalGate=null;
  offlineOriginalPack=null;
  pack.disabled=false;pack.hidden=!offlineOriginalGate;check.disabled=false;if(repair)repair.disabled=false;
  const focusWasStop=document.activeElement===stop;stop.hidden=true;
  if(focusWasStop||pack.hidden&&document.activeElement===pack)(pack.hidden?check:pack).focus({preventScroll:true});
}

let cancelOfflineCheck=null;
function checkOfflineFiles({repair=false}={}) {
  const status=document.querySelector('#offlineCheckStatus');
  const checkButton=document.querySelector('[data-action="offline-check"]');
  const repairButton=document.querySelector('[data-action="offline-repair"]');
  const button=repair?repairButton:checkButton;
  if (!status || !button || button.disabled || (repair&&button.hidden) || cancelOfflineCheck||offlineOriginalPack) return;
  setOfflineOriginalGate(null);const packStatus=document.querySelector('#offlinePdfPackStatus');if(packStatus)packStatus.hidden=true;
  status.hidden=false;
  const controller=navigator.serviceWorker?.controller;
  if (!controller?.postMessage || typeof window.MessageChannel!=='function') {
    status.textContent='Offline files not verified. Reopen the library after installation, then check again.';
    return;
  }
  let channel;
  try {channel=new window.MessageChannel();}
  catch {status.textContent='Offline files not verified on this browser.';return;}
  if(checkButton)checkButton.disabled=true;
  if(repairButton){repairButton.disabled=true;if(!repair)repairButton.hidden=true;}
  status.textContent=repair?'Repairing only unverified library core files and menu…':'Checking saved files on this device…';
  let done=false;
  const finish=(text,{retryRepair=false,cacheMismatch=false}={})=>{
    if(done)return;
    done=true; clearTimeout(timer);
    channel.port1.onmessage=null;
    channel.port1.close();
    cancelOfflineCheck=null;
    status.textContent=text;
    if(checkButton)checkButton.disabled=false;
    if(repairButton){
      repairButton.disabled=false;
      const wasFocused=document.activeElement===repairButton || (repair&&document.activeElement===document.body);
      repairButton.hidden=cacheMismatch || (checkButton ? !retryRepair : false);
      if(repairButton.hidden&&wasFocused)(checkButton||document.querySelector('.fatal-state .button--primary'))?.focus({preventScroll:true});
    }
  };
  const changed=()=>finish('Library changed. Check again to verify the current release.');
  cancelOfflineCheck=changed;
  const timer=setTimeout(()=>finish('Offline files not verified. The '+(repair?'repair':'check')+' timed out; try again.',{retryRepair:repair}),repair?35000:15000);
  channel.port1.onmessage=({data})=>{
    if(navigator.serviceWorker?.controller!==controller){changed();return;}
    const countValid=(part,total)=>Number.isInteger(part)&&Number.isInteger(total)&&total>0&&part>=0&&part<=total;
    if (data?.type!==(repair?'voodoo:offline-repair-status':'voodoo:offline-status') || data.ok!==true ||
        !countValid(data.coreVerified,data.coreTotal)||!countValid(data.pdfVerified,data.pdfTotal)||typeof data.foodVerified!=='boolean') {
      finish('Offline files not verified. Device cache could not be '+(repair?'repaired':'checked')+'; try again.',{retryRepair:repair});
      return;
    }
    const complete=data.coreVerified===data.coreTotal && data.foodVerified;
    const usableRevision=Number.isSafeInteger(data.revision)&&data.revision>0&&typeof data.releaseId==='string'&&/^[a-f0-9]{24}$/.test(data.releaseId);
    const cacheMismatch=usableRevision&&data.revision!==APP_REVISION;
    const edition=usableRevision?`Offline cache revision ${data.revision} (build ${data.releaseId.slice(0,8)})`:'Offline cache revision not reported';
    const summary=cacheMismatch ? (complete?'verified for that edition':'not fully verified for that edition') : (complete?'Library core and menu verified':'Offline library not fully verified');
    const result=`${edition} · ${summary} · ${data.coreVerified}/${data.coreTotal} core cache entries · food menu ${data.foodVerified?'verified':'not verified'} · ${data.pdfVerified}/${data.pdfTotal} original PDFs verified. Controlling cache at time of check; browser storage may be cleared.`;
    const guidance=cacheMismatch ? ` This is not page revision ${APP_REVISION}. Close all library tabs and reopen, then check again.` : complete ? (repair?' Reload when ready to use repaired files.':'') : ' Repair checks only core and menu; a connection or free device storage may be needed.';
    finish(result+guidance,{retryRepair:!complete&&!cacheMismatch,cacheMismatch});
    if(complete&&usableRevision&&!cacheMismatch&&data.pdfTotal===OFFLINE_ORIGINAL_PATHS.length&&data.pdfVerified<data.pdfTotal)setOfflineOriginalGate({controller,releaseId:data.releaseId});
  };
  try {controller.postMessage({type:repair?'voodoo:offline-repair':'voodoo:offline-check'},[channel.port2]);}
  catch {finish('Offline files not verified. Reopen the library and check again.',{retryRepair:repair});}
}
function invalidateOfflineCheck() {
  if(cancelOfflineCheck) {cancelOfflineCheck();return;}
  const status=document.querySelector('#offlineCheckStatus');
  const repair=document.querySelector('[data-action="offline-repair"]');
  const check=document.querySelector('[data-action="offline-check"]');
  if(repair && check){
    const focused=document.activeElement===repair;
    repair.hidden=true;
    if(focused)check.focus({preventScroll:true});
  }
  if(status && !status.hidden) status.textContent='Library changed. Check again to verify the current release.';
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  const serviceWorker = navigator.serviceWorker;
  serviceWorker.register('./sw.js', {updateViaCache:'none'}).then(registration => {
    const notice = document.querySelector('#updateStatus');
    const showReady = () => {
      notice.hidden = !(serviceWorker.controller && registration.waiting);
    };
    const watchInstall = () => {
      const worker = registration.installing;
      if (worker) worker.addEventListener('statechange', () => {
        // 'installed' can be sent just before registration.waiting updates.
        if (worker.state === 'installed' && serviceWorker.controller) notice.hidden = false;
        else showReady();
      });
      showReady();
    };
    registration.addEventListener('updatefound', watchInstall);
    serviceWorker.addEventListener('controllerchange', ()=>{showReady();invalidateOfflineCheck();invalidatePdfSave();invalidateOfflineOriginalPack();});
    watchInstall();
  }).catch(() => {});
}

function safeUrl(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; }
  catch { return ''; }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function icon(name) {
  const icons = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h11v15L12 16l-5.5 3.5z"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3c4 0 6 10 10 10h3"/><path d="m17 14 3 3-3 3"/><path d="M4 17h3c1.8 0 3.2-2 4.5-4.1C13 10.3 14.5 7 17 7h3"/><path d="m17 4 3 3-3 3"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 1.2 4.2L17 9l-3.8 1.8L12 15l-1.2-4.2L7 9l3.8-1.8z"/><path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7z"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/></svg>',
    'arrow-left': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>',
    'arrow-right': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    'chevron-down': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>',
  };
  return icons[name] || '';
}
