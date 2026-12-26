import {performance} from 'node:perf_hooks';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
// Synthetic synchronous JSDOM input dispatch, not browser/device latency.
// Run in an idle environment; optionally supply another checkout path.
const repo=process.argv[2]?resolve(process.argv[2]):fileURLToPath(new URL('../',import.meta.url));const {mount,until}=await import(pathToFileURL(repo+'/tests/app-fixture.mjs').href);
const ui=await mount('?family=Wine');
const seq=['r','ra','raw','raw o','raw oy','raw oyster','oyster','c','co','cor','corn','Corn Ribs','g','gu','gum','gumbo','caesar','pear','chicken','no-such-item',''];
function event(selector,val,kind='input'){const n=ui.$(selector);if(typeof val==='boolean')n.checked=val;else n.value=val;n.dispatchEvent(new ui.win.Event(kind,{bubbles:true}));}
function stats(a){const x=[...a].sort((a,b)=>a-b);return {n:x.length,p50:+x[Math.floor(x.length*.5)].toFixed(2),p90:+x[Math.floor(x.length*.9)].toFixed(2),mean:+(x.reduce((a,b)=>a+b,0)/x.length).toFixed(2)}}
try{
 ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupCount').textContent.includes('dish'));
 event('#dishServiceSelect','Lunch','change');
 let all=[];
 for(const only of [false,true]){
  event('#dishMatchesOnly',only,'change');
  for(const q of seq)event('#dishLookupInput',q);
  const samples=[],checks=[];
  for(let i=0;i<4;i++)for(const q of seq){
   const start=performance.now();event('#dishLookupInput',q);samples.push(performance.now()-start);
   checks.push([q,ui.$('#dishLookupCount').textContent,ui.$('[data-action="study-start-dish-price"]')?.textContent||null]);
  }
  all.push({matchingOnly:only,...stats(samples),checks:checks.slice(0,seq.length)});
 }
 console.log(JSON.stringify({repo,results:all}));
}finally{ui.close()}
