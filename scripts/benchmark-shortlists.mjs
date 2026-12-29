// Synthetic app-source comparison. No public browser rendering, user data or network.
// Run each ref in a separate process, then reverse the order for a second series.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';
import {JSDOM} from 'jsdom';
const root=new URL('../',import.meta.url),ref=process.argv.includes('--ref')?process.argv[process.argv.indexOf('--ref')+1]:'HEAD';
const source=execFileSync('git',['show',ref+':js/app.js'],{cwd:fileURLToPath(root),encoding:'utf8',maxBuffer:8*1024*1024}).replace(/from '\.\/([^']+)'/g,(_,path)=>`from '${new URL('js/'+path,root).href}'`);
const dom=new JSDOM(readFileSync(new URL('index.html',root),'utf8'),{url:'https://example.com/library/?menu=listed&dish=burger',pretendToBeVisual:true}),win=dom.window;
try{
  win.scrollTo=()=>{};for(const name of ['window','document','location','history','localStorage','navigator'])Object.defineProperty(globalThis,name,{value:name==='window'?win:win[name],configurable:true});
  globalThis.requestAnimationFrame=win.requestAnimationFrame.bind(win);
  globalThis.fetch=async path=>new Response(readFileSync(new URL(path,root),'utf8'));
  await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const $=q=>win.document.querySelector(q),pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  for(let i=0;i<100&&(!$('#dishSelect')||!Array.from($('#dishSelect').options).some(o=>o.value==='filet'));i++)await pause(20);
  if(!$('#dishSelect')||!Array.from($('#dishSelect').options).some(o=>o.value==='filet'))throw Error('Food catalog not loaded');
  const queries=['Recommend a wine for Filet','Which brunch cocktails list the exact phrase Champagne Brut and pair with Crabcake Benedict and Chicken and Waffles?','Suggest beers under 8 dollars with citrus on the palate for Chicken and Biscuit and Famous Cornbread','Recommend wine for Watermelon Salad'];
  const expected=['5','1','1','0'];
  const submit=q=>{$('#searchInput').value=q;$('#librarySearch').dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));};
  function batch(){const t=performance.now();for(let i=0;i<queries.length;i++){submit(queries[i]);if($('#pairingQuestionJump').dataset.count!==expected[i])throw Error('Unexpected result '+i);}return performance.now()-t;}
  batch();const samples=[];for(let i=0;i<7;i++)samples.push(Math.round(batch()*100)/100);
  submit(queries[0]);const preview=$('#pairingShortlistNames'),names=[...preview.querySelectorAll('li')].map(e=>e.textContent.trim());
  const directButtons=preview.querySelectorAll('[data-action="open-pairing-shortlist-profile"]').length;
  if(names.length!==5||$('#pairingShortlistCopy').hidden)throw Error('Expected complete Filet preview');
  // Only an explicitly exercised click is counted as the one-step workflow.
  let directVerified=false;if(directButtons){preview.querySelector('[data-action="open-pairing-shortlist-profile"]').click();for(let i=0;i<100&&win.document.activeElement.dataset.pairingDish!=='filet';i++)await pause(10);directVerified=win.document.activeElement.dataset.pairingDish==='filet';}
  console.log(JSON.stringify({ref,interactionsPerSample:queries.length,samples,medianMs:samples.slice().sort((a,b)=>a-b)[3],names,directButtons,directVerified},null,2));
}finally{dom.window.close();}
