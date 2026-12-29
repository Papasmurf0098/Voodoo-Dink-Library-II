// Local synthetic DOM benchmark; no user data, network, or physical-phone timing.
// Instruments an in-memory copy of app.js, never the shipped module.
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {JSDOM} from 'jsdom';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const html=readFileSync(new URL('index.html',root),'utf8');
const ref = process.argv.includes('--ref') ? process.argv[process.argv.indexOf('--ref')+1] : null;
let source=(ref ? execFileSync('git',['show',ref+':js/app.js'],{cwd:fileURLToPath(root),encoding:'utf8',maxBuffer:8*1024*1024}) : readFileSync(new URL('js/app.js',root),'utf8'))
  .replace(/from '\.\/([^']+)'/g,(_,path)=>`from '${new URL('js/'+path,root).href}'`)
  .replace(/function getFiltered\(([^)]*)\) \{/, 'function getFiltered($1) { globalThis.bench.filterCalls++; const _t=globalThis.bench.now(); try {')
  .replace(/(return sortCatalog\(filtered, state\.sort, (?:state\.query|activeRegularDrinkPriceQuery\(\)(?:\|\|activeRecordedIngredientPhraseQuery\(\))?(?:\|\|activeRecordedIngredientWordQuery\(\))?(?:\|\|activeMenuAvailabilityQuery\(\))?\?'':state\.query)(?:, \{trainingOnly:state\.trainingOnly(?:,tastingOnly:state\.tastingOnly(?:,tastingStage:state\.tastingStage)?)?\})?\);)\n}/, '$1\n} finally { globalThis.bench.filterMs += globalThis.bench.now()-_t; }}')
  .replace('const button=document.querySelector(`[data-action="${action}"]`);','globalThis.bench.labelLookups++; const button=document.querySelector(`[data-action="${action}"]`);')
  .replace('function restoreStudyCheckpoint(mode,value,pool,key){','function restoreStudyCheckpoint(mode,value,pool,key){ if(mode===\'recorded-ingredients\'&&value)globalThis.bench.ingredientPauseValidations++;')
  .replace('function studyEvidence(entry) {','function studyEvidence(entry) { globalThis.bench.studyCalls++;')
  .replace('const { current, unmatched } = partitionSources(entry.research);','globalThis.bench.studyPartitions++; const { current, unmatched } = partitionSources(entry.research);');
if(!source.includes('globalThis.bench.labelLookups++')||!source.includes('globalThis.bench.filterCalls++')||!source.includes('globalThis.bench.filterMs += globalThis.bench.now()-_t'))throw new Error('Benchmark could not instrument both filter boundaries; update the exact getFiltered matcher.');
// Measure the four pure active-scope parsers in old direct-call and new
// one-entry reader implementations. Fail closed if either matcher drifts.
for(const name of ['parseMenuAvailabilityQuery','parseCrossStageTastingQuery','parseLibraryStrengthQuery','parseRecordedIngredientPhraseQuery']){
  const reader='createExactQueryReader('+name+')',direct=name+'(state.query)';
  if(source.includes(reader))source=source.replace(reader,'createExactQueryReader(q=>{globalThis.bench.exactScopeParses++; return '+name+'(q);})');
  else if(source.includes(direct)){
    source=source.replace(direct,'(globalThis.bench.exactScopeParses++, '+direct+')');
    if(name==='parseRecordedIngredientPhraseQuery'){
      const card='const rows=ingredientMatchLines(entry,query),phrase=parseRecordedIngredientPhraseQuery(query);';
      if(!source.includes(card))throw new Error('Benchmark could not instrument the prior exact ingredient card parse.');
      source=source.replace(card,'const rows=ingredientMatchLines(entry,query),phrase=(globalThis.bench.exactScopeParses++, parseRecordedIngredientPhraseQuery(query));');
    }
  }else throw new Error('Benchmark could not instrument '+name+' active scope.');
}
// Optional inclusive timings: nested phases overlap and must not be summed.
const profilePhases=process.argv.includes('--phases');
if(profilePhases){
 const names=['renderLibrary','getFiltered','renderResults','cardMarkup','replaceCatalogCards','renderSupplementalResults','renderRecordedQueryNotes','renderRegularPriceScan','syncStudySelection','renderTablePairing','renderDishExamples','renderCollectionTools','renderFamilyTabs','renderCategories','renderStyleGuide','refreshCompareLibrarySelection','renderDishLookup','updateDishOptionCounts','renderActiveFilters','renderStageHeader','renderRolodex','studyPool','referenceStudyPool','buildStudyPool','buildFieldStudyPool','recordedIngredientStudyPool','pairingStudyPool','tablePairingStudyPool','productPracticePool','publishedPriceStudyPool','referenceStrengthStudyPool','dishPriceStudyPool','dishDetailStudyPool','updateStudyCheckpointSelections','refreshStudyLabels','reconcileActiveStudySelection','showChangedStudySources','updateSourcedStrengthStudyButton','updateLocalDishStudyButton','placeNamedStudyAction','placeNamedMealPracticeActions','updateShortcutUI','renderDensityControl','renderScopeTabs','updateFavoriteUI','renderProfileGroups','refreshExplorationReturn','renderDailyDrinkReference','renderMenuSectionQueryJump','renderProgramReferenceChooser','renderPartialFoodProgramRecovery','renderMenuScopeRecovery','renderCollectionPriceRecoveryReturn','renderStrengthTastingRecoveryReturn','refreshLabelScopeShortcut'];
 for(const name of names){
  const token='function '+name+'(';
  if(!source.includes(token))throw new Error('Phase instrumentation missing '+name);
  source=source.replace(token,'function __bench_'+name+'(');
  source+='\nfunction '+name+'(...args){const t=performance.now();try{return __bench_'+name+'(...args);}finally{const p=globalThis.bench.phases??={};const r=p["'+name+'"]??={n:0,ms:0};r.n++;r.ms+=performance.now()-t;}}';
 }
}
const url='data:text/javascript;base64,'+Buffer.from(source).toString('base64');
export async function createBench() {
const dom=new JSDOM(html,{url:'https://example.com/library/',pretendToBeVisual:true});
const win=dom.window;
win.scrollTo=()=>{};
for(const name of ['window','document','location','history','localStorage','navigator'])Object.defineProperty(globalThis,name,{value:name==='window'?win:win[name],configurable:true});
globalThis.requestAnimationFrame=win.requestAnimationFrame.bind(win);
globalThis.fetch=async path=>new Response(readFileSync(new URL(path,root),'utf8'));
globalThis.bench={filterCalls:0,filterMs:0,studyCalls:0,studyPartitions:0,labelLookups:0,exactScopeParses:0,ingredientPauseValidations:0,now:()=>performance.now()};
await import(url);
for(let i=0;i<100&&!win.document.querySelector('#catalogDeck');i++)await new Promise(r=>setTimeout(r,20));
const $=q=>win.document.querySelector(q);
const scenarios=['All','Whiskey','Wine','Spirit','Cocktail','Beer','All'];
const run=()=>{
  for(const family of scenarios)$(`.family-tab[data-family="${family}"]`).click();
  for(const sort of ['abv-asc','abv-desc','relevance']){const el=$('#sortSelect');el.value=sort;el.dispatchEvent(new win.Event('change',{bubbles:true}));}
  for(const dish of ['garden-district-ceviche','chocolate','']){const el=$('#dishSelect');el.value=dish;el.dispatchEvent(new win.Event('change',{bubbles:true}));}
};
const stableUpdates=()=>{
  const id=$('.catalog-card').dataset.cardId;
  for(let i=0;i<5;i++){
    $(`.segmented-control [data-density="${i%2===0?'compact':'comfortable'}"]`).click();
    win.localStorage.setItem('nightcap:v2:favorites',JSON.stringify(i%2===0?[id]:[]));
    win.dispatchEvent(new win.StorageEvent('storage',{key:'nightcap:v2:favorites',storageArea:win.localStorage}));
  }
};
return {run,stableUpdates,win,$,bench:globalThis.bench,close:()=>dom.window.close()};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
const {run,stableUpdates,bench,win,$,close}=await createBench();
run(); // warm-up
stableUpdates();
const observer=new win.MutationObserver(()=>{});
observer.observe($('#catalogDeck'),{childList:true});
function measure(action,count){
  const runs=[];
  for(let i=0;i<7;i++){
    observer.takeRecords();
    Object.assign(bench,{filterCalls:0,filterMs:0,studyCalls:0,studyPartitions:0,labelLookups:0,exactScopeParses:0});
    if(profilePhases)bench.phases={};const t=performance.now();action();
    runs.push({totalMs:performance.now()-t,filterCalls:bench.filterCalls,filterMs:bench.filterMs,studyCalls:bench.studyCalls,studyPartitions:bench.studyPartitions,labelLookups:bench.labelLookups,exactScopeParses:bench.exactScopeParses,deckMutations:observer.takeRecords().length,...(profilePhases?{phases:bench.phases}:{})});
  }
  const median=key=>runs.map(r=>r[key]).sort((a,b)=>a-b)[3];
  return {interactions:count,samples:runs.length,median:Object.fromEntries(Object.keys(runs[0]).filter(key=>key!=='phases').map(key=>[key,Math.round(median(key)*100)/100])),samplesRaw:runs};
}
console.log(JSON.stringify({revision:ref||'working tree',changedSelection:measure(run,13),stableSelection:measure(stableUpdates,10)},null,2));
observer.disconnect();close();
}
