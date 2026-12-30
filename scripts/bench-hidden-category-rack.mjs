// Synthetic node/jsdom comparison, no network, private data or device timing.
// Run with --phases [--ref EXACT_BASELINE_COMMIT]; imported benchmark uses
// that app.js ref with the current identical catalog/modules.
import {createBench} from './benchmark-library.mjs';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
if(!process.argv.includes('--phases'))throw Error('Use --phases to instrument the category render boundary.');
const {win,$,bench,close}=await createBench(),queries=['Maker','Scotch','pear','vanilla','bourbon',''];
const observer=new win.MutationObserver(()=>{});observer.observe($('#categoryTabs'),{subtree:true,childList:true,attributes:true,characterData:true});
const runs=[];
function run(){
  const t=performance.now(),result=[];bench.phases={};observer.takeRecords();
  for(const q of queries){
    $('#searchInput').value=q;$('#librarySearch').dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));
    result.push([$('#resultCount').textContent,[...win.document.querySelectorAll('#catalogDeck [data-card-id]')].map(e=>e.dataset.cardId)]);
  }
  return {totalMs:performance.now()-t,categoryMs:bench.phases.renderCategories?.ms||0,categoryCalls:bench.phases.renderCategories?.n||0,categoryMutations:observer.takeRecords().length,digest:createHash('sha256').update(JSON.stringify(result)).digest('hex')};
}
try{run();for(let i=0;i<5;i++)runs.push(run());const med=k=>runs.map(r=>r[k]).sort((a,b)=>a-b)[2];console.log(JSON.stringify({samples:runs.length,queries:queries.length,median:{totalMs:med('totalMs'),categoryMs:med('categoryMs'),categoryCalls:med('categoryCalls'),categoryMutations:med('categoryMutations')},digests:[...new Set(runs.map(r=>r.digest))]}));}finally{observer.disconnect();close();}
