// Synthetic DOM profiling of the exact shortlist-to-profile detour.
// Counts validated query resolution calls during profile entry, not device speed.
// Run each git ref in a separate process; --working-tree is local only.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';
import {JSDOM} from 'jsdom';
const root=new URL('../',import.meta.url),ref=process.argv.includes('--working-tree')?'working tree':process.argv.includes('--ref')?process.argv[process.argv.indexOf('--ref')+1]:'HEAD';
let source=(ref==='working tree'?readFileSync(new URL('js/app.js',root),'utf8'):execFileSync('git',['show',ref+':js/app.js'],{cwd:fileURLToPath(root),encoding:'utf8',maxBuffer:8*1024*1024})).replace(/from '\.\/([^']+)'/g,(_,p)=>`from '${new URL('js/'+p,root).href}'`);
const token='function resolveNamedPairingQuestion(query){';if(!source.includes(token))throw Error('Resolver boundary changed');
source=source.replace(token,token+'globalThis.detourProfileCount++;');
const dom=new JSDOM(readFileSync(new URL('index.html',root),'utf8'),{url:'https://example.com/library/?menu=listed&dish=burger',pretendToBeVisual:true}),win=dom.window;
try{
  win.scrollTo=()=>{};for(const name of ['window','document','location','history','localStorage','navigator'])Object.defineProperty(globalThis,name,{value:name==='window'?win:win[name],configurable:true});
  globalThis.requestAnimationFrame=win.requestAnimationFrame.bind(win);globalThis.fetch=async path=>new Response(readFileSync(new URL(path,root),'utf8'));globalThis.detourProfileCount=0;
  await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const $=q=>win.document.querySelector(q),pause=ms=>new Promise(r=>setTimeout(r,ms));
  async function until(fn){for(let i=0;i<100;i++){if(fn())return;await pause(10);}throw Error('Expected application state not reached');}
  await until(()=>$('#dishSelect')&&[...$('#dishSelect').options].some(o=>o.value==='filet'));
  const qs=[
    ['unpriced-ingredient','Recommend brunch cocktails listing champagne and peach for Crabcake Benedict and Chicken and Waffles','crab-benedict','#pairingShortlistNames','#profileIngredientPhraseAnswer'],
    ['priced-ingredient','Which brunch cocktails under $20 list the exact phrase Champagne Brut and pair with Crabcake Benedict and Chicken and Waffles?','crab-benedict','#pairingShortlistPricedNames','#profileShortlistPriceLookup'],
    ['proof-and-tasting','Which bourbons under 100 proof have vanilla on the palate and pair with Filet?','filet','#pairingShortlistNames','#profileShortlistStrengthLookup'],
    ['menu-notice','Which cocktails list orgeat and pair with Voodoo Krewe Snapper and Roasted Peach Salad?','voodoo-krewe-snapper','#pairingShortlistNames','#profileShortlistMenuNotice']
  ];
  async function enter([kind,q,dish,preview,answer]){
    $('#searchInput').value=q;$('#librarySearch').dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));await until(()=>!$(preview).hidden&&$(preview+' button'));
    const route=win.location.href;globalThis.detourProfileCount=0;const time=performance.now();
    $(preview+' button').click();const syncMs=performance.now()-time;
    await until(()=>win.document.activeElement.dataset.pairingDish===dish);
    const count=globalThis.detourProfileCount;
    if(!$(answer)||!win.document.activeElement.contains($(answer)))throw Error('Missing exact evidence: '+kind);
    const id=$('#profileTitle').textContent,sourceRows=[...$(answer).querySelectorAll('li,strong,a')].map(x=>x.textContent.trim());
    $('#profilePanel .profile-back').click();await until(()=>win.location.href===route&&$('#dishSelect').value==='burger');
    return {kind,id,count,syncMs:Math.round(syncMs*100)/100,sourceRows};
  }
  for(const q of qs)await enter(q);
  const size=process.argv.includes('--samples')?Number(process.argv[process.argv.indexOf('--samples')+1]):5;if(!Number.isInteger(size)||size<1||size>9)throw Error('Sample count must be 1–9');const samples=[];for(let i=0;i<size;i++)for(const q of qs)samples.push(await enter(q));
  const counts=Object.fromEntries(qs.map(([kind])=>[kind,samples.filter(r=>r.kind===kind).map(r=>r.count)]));
  const summary=Object.fromEntries(qs.map(([kind])=>{const rows=samples.filter(r=>r.kind===kind);const sorted=rows.map(r=>r.syncMs).sort((a,b)=>a-b);return [kind,{id:rows[0].id,resolutions:counts[kind],medianSyncMs:sorted[Math.floor(sorted.length/2)],sourceRows:rows[0].sourceRows}];}));
  console.log(JSON.stringify({ref,samplesPerScenario:size,summary},null,2));
}finally{dom.window.close();}
