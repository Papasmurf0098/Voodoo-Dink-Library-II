// Compare an exact Git reference with the current catalog module. Synthetic
// in-process computation, not physical-device latency; assert full outputs.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';
import {filterCatalog,normalizeCatalog} from '../js/catalog.js';
const root=new URL('../',import.meta.url);
const ref=process.argv[2];
if(!ref)throw new Error('Usage: node scripts/bench-catalog-facets.mjs BASELINE_GIT_REF');
const source=execFileSync('git',['show',ref+':js/catalog.js'],{cwd:fileURLToPath(root),encoding:'utf8'}).replace(/'\.\/([^']+\.js)'/g,(_,path)=>JSON.stringify(new URL('js/'+path,root).href));
const previous=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const base={query:'',family:'All',category:'All',confidence:'All',scope:'all',favorites:new Set(),recent:[],dish:'',flavor:'',menu:'',strengthScope:'',menuSection:''};
const queries=['','p','pear','old fashioned','Buffalo Trace','vanilla','90 proof','honey','no-such-profile','bubbles','red bull','price of bourbon'];
const scopes=['','label-check-needed','label-identity-needed','reference-source-matched','menu-strength-conflict','reference'];
const states=queries.flatMap(query=>scopes.flatMap(strengthScope=>['All','Wine','Whiskey','Beer'].map(family=>({...base,query,strengthScope,family}))));
states.push(...['Palate','Aroma','Additional tasting references'].flatMap(tastingStage=>['pear','spice',''].map(query=>({...base,query,tastingOnly:true,tastingStage}))));
function run(fn,state){
 const navigationCounts=Object.fromEntries(['families','categories','dishes','tastingStages','strengths','menuSections','menuStatuses','menuExactTitles','flavors'].map(k=>[k,new Map()]));
 const start=performance.now(),rows=fn(entries,state,{navigationCounts}),elapsed=performance.now()-start;
 const snapshot=JSON.stringify([rows.map(x=>x.id),Object.entries(navigationCounts).map(([k,v])=>[k,v instanceof Map?[...v]:v])]);
 return {elapsed,snapshot};
}
const times=[[],[]];let compared=0;
for(let i=0;i<6;i++)for(const s of states){
 let a,b;for(const order of i%2?[1,0]:[0,1]){const result=run(order?filterCatalog:previous.filterCatalog,s);if(i>1)times[order].push(result.elapsed);if(order)b=result;else a=result;}
 if(a.snapshot!==b.snapshot)throw new Error('Facet mismatch: '+JSON.stringify(s));compared++;
}
function stats(values){const a=[...values].sort((x,y)=>x-y);return {n:a.length,p50:+a[Math.floor(a.length*.5)].toFixed(3),p90:+a[Math.floor(a.length*.9)].toFixed(3),sum:+a.reduce((n,v)=>n+v,0).toFixed(2)};}
console.log(JSON.stringify({ref,compared,states:states.length,original:stats(times[0]),candidate:stats(times[1])}));
