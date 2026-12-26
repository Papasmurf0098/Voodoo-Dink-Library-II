import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

test('service worker refreshes online, resolves offline deep links and leaves other apps alone', async () => {
  const scope = 'https://example.com/Voodoo-Dink-Library-II/';
  const listeners = {};
  const stored = new Map();
  const deleted = [];
  const prefix = `voodoo-library:${scope}:`;
  let activeCache;
  const cache = {
    put: async (key, response) => stored.set(key, response),
    match: async (key) => stored.get(key)?.clone(),
    addAll: async () => {},
  };
  let offline = false;
  let status = 200;
  let brokenShell = false;
  const shell = readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const sheetBody = readFileSync(new URL('../assets/build-sheets/verdita.pdf',import.meta.url));
  const context = vm.createContext({
    self: { registration: { scope }, location: { origin: 'https://example.com' }, clients: { claim: async () => {} }, skipWaiting: async () => {}, addEventListener: (name, handler) => { listeners[name] = handler; } },
    caches: { open: async () => cache, keys: async () => [`${prefix}old`, activeCache, 'another-app'], delete: async (key) => deleted.push(key) },
    fetch: async (request) => { if (offline) throw new Error('offline'); const pdf = (typeof request==='string' ? request : request.url).endsWith('.pdf'); return new Response(pdf ? sheetBody : brokenShell ? '<html>Outage</html>' : shell, {status, headers:{'Content-Type':pdf ? 'application/pdf' : 'text/html'}}); },
    crypto:globalThis.crypto, Request, URL, Response, Set, AbortController, setTimeout, clearTimeout,
  });
  context.importScripts = (...paths) => paths.forEach(path => vm.runInContext(readFileSync(new URL('../' + path.replace(/^\.\//, ''), import.meta.url), 'utf8'), context));
  vm.runInContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), context);
  activeCache = vm.runInContext('CACHE', context);
  let activation;
  listeners.activate({ waitUntil: (promise) => { activation = promise; } });
  await activation;
  assert.deepEqual(deleted, [`${prefix}old`]);
  async function request(url, method = 'GET') {
    let result;
    listeners.fetch({ request: { url, method }, respondWith: (promise) => { result = promise; } });
    return result;
  }
  const online = await request(`${scope}?drink=voodoo-child`);
  assert.equal(await online.text(), shell);
  assert.ok(stored.has(scope));
  const sheetUrl = `${scope}assets/build-sheets/verdita.pdf`;
  assert.deepEqual(Buffer.from(await (await request(sheetUrl)).arrayBuffer()), sheetBody);
  assert.ok(stored.has(sheetUrl));
  status = 503;
  const fallback = await request(`${scope}?drink=anything`);
  assert.equal(fallback.status, 200);
  assert.equal(await fallback.text(), shell);
  status = 200;
  brokenShell = true;
  assert.equal(await (await request(scope)).text(), shell);
  offline = true;
  assert.deepEqual(Buffer.from(await (await request(sheetUrl)).arrayBuffer()), sheetBody);
  assert.equal(await request(`${scope}assets/build-sheets/other/nested.pdf`), undefined);
  assert.equal(await (await request(`${scope}?dish=gumbo`)).text(), shell);
  assert.equal((await request(`${scope}data/food.json`)).status, 503);
  assert.equal(await request('https://example.com/another-app/data.json'), undefined);
  assert.equal(await request('https://external.example/data.json'), undefined);
  assert.equal(await request(scope, 'POST'), undefined);
});

test('offline installation covers runtime modules and tolerates optional asset failures', async () => {
  const scope = 'https://example.com/library/';
  const listeners = {};
  let required;
  let skipped = false;
  const contentType = path => path.endsWith('.js') ? 'application/javascript' : path.endsWith('.css') ? 'text/css' : /\.(png|svg)$/.test(path) ? 'image/png' : 'application/json';
  const context = vm.createContext({
    self: { registration: { scope }, location: { origin: 'https://example.com' }, addEventListener: (name, handler) => { listeners[name] = handler; }, skipWaiting: async () => { skipped = true; } },
    caches: { open: async () => ({
      addAll: async paths => { required = paths.map(req=>'./'+new URL(req.url).pathname.slice(new URL(scope).pathname.length)); assert.ok(paths.every(req=>req.cache==='reload')); },
      match: async url => {
        const path = url.slice(scope.length) || 'index.html';
        return new Response(readFileSync(new URL('../'+path,import.meta.url)),{headers:{'Content-Type':contentType(path)}});
      },
      put: async () => { throw new Error('optional resource failed'); },
    }) },
    fetch: async () => { throw new Error('optional resource unavailable'); },
    crypto:globalThis.crypto, Request, URL, Response, Set, AbortController, setTimeout, clearTimeout,
  });
  context.importScripts = (...paths) => paths.forEach(path => vm.runInContext(readFileSync(new URL('../' + path.replace(/^\.\//, ''), import.meta.url), 'utf8'), context));
  vm.runInContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), context);
  let install;
  listeners.install({ waitUntil: (promise) => { install = promise; } });
  await install;
  const imports = [...readFileSync(new URL('../js/app.js', import.meta.url), 'utf8').matchAll(/from '\.\/([^']+)'/g)].map((match) => `./js/${match[1]}`);
  for (const path of ['./js/app.js', ...imports, './data/drinks.json', './js/data-schema.js']) assert.ok(required.includes(path), path);
  assert.equal(skipped, true);
});

test('network failures and malformed successes cannot overwrite an offline catalog', async () => {
  const scope = 'https://example.com/library/';
  const listeners = {};
  const stored = new Map();
  const context = vm.createContext({
    self: { registration: { scope }, location: { origin: 'https://example.com' }, addEventListener: (name, handler) => { listeners[name] = handler; } },
    caches: { open: async () => ({
      put: async (key, response) => stored.set(key, response),
      match: async (key) => stored.get(key)?.clone(),
    }) },
    crypto:globalThis.crypto, Request, URL, Response, Set, AbortController, setTimeout, clearTimeout,
  });
  context.importScripts = (...paths) => paths.forEach(path => vm.runInContext(readFileSync(new URL('../' + path.replace(/^\.\//, ''), import.meta.url), 'utf8'), context));
  const original = readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8');
  const url = scope + 'data/drinks.json';
  let body = original, status = 200, type = 'application/json';
  context.fetch = async () => new Response(body, {status,headers:{'Content-Type':type}});
  vm.runInContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), context);
  async function request() {
    let result;
    listeners.fetch({ request: {url, method:'GET'}, respondWith: promise => {result=promise;} });
    return result;
  }
  assert.equal(await (await request()).text(), original);
  for (const [badBody,badStatus,badType] of [
    ['<html>GitHub outage</html>',200,'text/html'],
    ['{"entries":',200,'application/json'],
    ['{"entries":[]}',200,'application/json'],
    ['{"entries":[{"id":"bad","name":"Broken","family":"Whiskey","category":"Bourbon","tasting":{"flavor":"wrong"}}]}',200,'application/json'],
    ['Not found',404,'text/plain'],
    [original,206,'application/json'],
  ]) {
    body=badBody; status=badStatus; type=badType;
    assert.equal(await (await request()).text(), original, `fallback for ${badStatus}: ${badBody}`);
    assert.equal(await stored.get(url).clone().text(),original);
    stored.delete(url);
    assert.equal((await request()).status,503, 'invalid response must not repopulate an empty cache');
    assert.equal(stored.has(url),false);
    const bad=body, badCode=status, badMime=type;
    body=original; status=200; type='application/json';
    assert.equal(await (await request()).text(),original);
    body=bad; status=badCode; type=badMime;
  }
  body = JSON.stringify({entries:[{id:'updated', name:'Updated', family:'Spirit', category:'Gin'}]});
  status = 200; type='application/json';
  assert.equal(await (await request()).text(),original);
  assert.equal(await stored.get(url).clone().text(),original);
  stored.delete(url);
  assert.equal((await request()).status,503, 'valid but different catalog cannot populate this release');
  assert.equal(stored.has(url),false);
});

test('invalid required catalog during install never activates a broken cache', async () => {
  const scope = 'https://example.com/library/';
  const listeners = {};
  let skipped = false;
  const context = vm.createContext({
    self: { registration: { scope }, location: { origin: 'https://example.com' }, addEventListener: (n,h)=>{listeners[n]=h;}, skipWaiting: async()=>{skipped=true;} },
    caches: {open:async()=>({
      addAll:async()=>{},
      match:async key => {
        if (key.endsWith('drinks.json')) return new Response('{"entries":[]}',{headers:{'Content-Type':'application/json'}});
        const path = key.slice(scope.length) || 'index.html';
        const contentType = path.endsWith('.js') ? 'application/javascript' : path.endsWith('.css') ? 'text/css' : /\.(png|svg)$/.test(path) ? 'image/png' : 'application/json';
        return new Response(readFileSync(new URL('../'+path,import.meta.url)), {headers:{'Content-Type':contentType}});
      },
      add:async()=>{},
    })},
    crypto:globalThis.crypto, Request, URL, Response, Set, AbortController, setTimeout, clearTimeout,
  });
  context.importScripts = (...paths) => paths.forEach(path => vm.runInContext(readFileSync(new URL('../' + path.replace(/^\.\//, ''), import.meta.url), 'utf8'), context));
  vm.runInContext(readFileSync(new URL('../sw.js', import.meta.url),'utf8'),context);
  let install;
  listeners.install({waitUntil:p=>{install=p;}});
  await assert.rejects(install, /drink catalog is empty or invalid/i);
  assert.equal(skipped,false);
});

test('PDF range requests may return partial content without replacing a full offline copy', async () => {
  const scope = 'https://example.com/library/';
  const url = scope+'assets/build-sheets/verdita.pdf';
  const listeners = {}, stored = new Map();
  let partial = false, offline = false;
  const data=readFileSync(new URL('../assets/build-sheets/verdita.pdf',import.meta.url));
  const context = vm.createContext({
    self: {registration:{scope}, location:{origin:'https://example.com'}, addEventListener:(n,h)=>{listeners[n]=h;}},
    caches:{open:async()=>({put:async(k,r)=>stored.set(k,r), match:async(k)=>stored.get(k)?.clone()})},
    fetch:async()=>{if(offline)throw new Error('offline'); return new Response(partial?data.subarray(0,9):data, {status:partial?206:200, headers:{'Content-Type':'application/pdf',...(partial?{'Content-Range':'bytes 0-8/100'}:{})}});},
    crypto:globalThis.crypto, Request, URL, Response, Set, AbortController, setTimeout, clearTimeout,
  });
  context.importScripts = (...paths) => paths.forEach(path => vm.runInContext(readFileSync(new URL('../' + path.replace(/^\.\//, ''), import.meta.url), 'utf8'), context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  async function request(range) {
    let result;
    listeners.fetch({request:{url,method:'GET',headers:new Headers(range?{'Range':range}:{})},respondWith:p=>{result=p;}});
    return result;
  }
  assert.deepEqual(Buffer.from(await (await request()).arrayBuffer()),data);
  partial=true;
  assert.equal((await request('bytes=0-8')).status,206);
  assert.deepEqual(Buffer.from(await stored.get(url).clone().arrayBuffer()),data);
  offline=true;
  assert.deepEqual(Buffer.from(await (await request()).arrayBuffer()),data);
  stored.delete(url);offline=false;
  assert.equal((await request('bytes=0-8')).status,503);
  assert.equal(stored.has(url),false,'server partial response cannot replace a complete asset');
});

test('a stalled optional download cannot block activation of a validated required set', async () => {
  const scope = 'https://example.com/library/';
  const listeners = {};
  let skipped = false;
  const context = vm.createContext({
    self: { registration:{scope},location:{origin:'https://example.com'},addEventListener:(n,h)=>{listeners[n]=h;},skipWaiting:async()=>{skipped=true;}},
    caches:{open:async()=>({
      addAll:async()=>{},
      match:async key=>{
        const path=key.slice(scope.length)||'index.html';
        const contentType=path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':/\.(png|svg)$/.test(path)?'image/png':'application/json';
        return new Response(readFileSync(new URL('../'+path,import.meta.url)),{headers:{'Content-Type':contentType}});
      },
      put:async()=>{},
    })},
    fetch:async()=>new Promise(()=>{}),
    crypto:globalThis.crypto, Request, URL, Response, Set, AbortController, setTimeout:(fn)=>setTimeout(fn,10), clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  let install, watchdog;
  listeners.install({waitUntil:p=>{install=p;}});
  try{
    await Promise.race([install,new Promise((_,reject)=>{watchdog=setTimeout(()=>reject(new Error('Optional download blocked activation')),1000);})]);
    assert.equal(skipped,true);
  }finally{clearTimeout(watchdog);}
});

test('an install containing a valid JavaScript file from a different release cannot activate', async () => {
  const scope='https://example.com/library/', listeners={};
  let skipped=false;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(n,h)=>{listeners[n]=h;},skipWaiting:async()=>{skipped=true;}},
    caches:{open:async()=>({addAll:async()=>{},match:async key=>{
      const path=key.slice(scope.length)||'index.html';
      const type=path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':/\.(png|svg)$/.test(path)?'image/png':'application/json';
      return new Response(path==='js/catalog.js'?'export const oldRelease = true;':readFileSync(new URL('../'+path,import.meta.url)),{headers:{'Content-Type':type}});
    },put:async()=>{}})},
    fetch:async()=>{throw new Error('optional unavailable');},crypto:globalThis.crypto,Request,URL,Response,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  let install;
  listeners.install({waitUntil:p=>{install=p;}});
  await assert.rejects(install,/release.*mismatch/i);
  assert.equal(skipped,false);
});

test('validated installed assets remain one release, even if the server starts serving another valid release', async () => {
  const scope='https://example.com/library/', listeners={}, stored=new Map();
  const original=readFileSync(new URL('../js/catalog.js',import.meta.url),'utf8');
  const url=scope+'js/catalog.js';
  let onlineBody=original, fetches=0;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(n,h)=>{listeners[n]=h;}},
    caches:{open:async()=>({match:async k=>stored.get(k)?.clone(),put:async(k,r)=>stored.set(k,r)})},
    fetch:async()=>{fetches++;return new Response(onlineBody,{headers:{'Content-Type':'application/javascript'}});},
    crypto:globalThis.crypto, Request,URL,Response,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  const request=()=>{let result;listeners.fetch({request:{url,method:'GET'},respondWith:p=>{result=p;}});return result;};
  assert.equal(await (await request()).text(),original);
  onlineBody='export const futureRelease = true;';
  assert.equal(await (await request()).text(),original);
  assert.equal(fetches,1);
  stored.delete(url);
  assert.equal((await request()).status,503);
  assert.equal(stored.has(url),false);
  onlineBody=original;
  assert.equal(await (await request()).text(),original);
});

test('a validated update waits for active clients rather than forcing an incompatible controller', async () => {
  const scope='https://example.com/library/', listeners={};
  let skipped=false;
  const context=vm.createContext({
    self:{registration:{scope,active:{}},location:{origin:'https://example.com'},addEventListener:(n,h)=>{listeners[n]=h;},skipWaiting:async()=>{skipped=true;}},
    caches:{open:async()=>({addAll:async()=>{},match:async key=>{
      const path=key.slice(scope.length)||'index.html';
      const type=path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':/\.(png|svg)$/.test(path)?'image/png':'application/json';
      return new Response(readFileSync(new URL('../'+path,import.meta.url)),{headers:{'Content-Type':type}});
    },put:async()=>{}})},
    fetch:async()=>{throw new Error('optional unavailable');},crypto:globalThis.crypto,Request,URL,Response,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  let install;
  listeners.install({waitUntil:p=>{install=p;}});
  await install;
  assert.equal(skipped,false);
});

test('unchanged full training PDFs survive a release upgrade but changed, partial and unrelated cached files do not migrate', async () => {
  const scope='https://example.com/library/', prefix='voodoo-library:'+scope+':', listeners={}, deleted=[];
  const names=new Map();
  const pdf=id=>readFileSync(new URL('../assets/build-sheets/'+id+'.pdf',import.meta.url));
  const key=id=>scope+'assets/build-sheets/'+id+'.pdf';
  const response=(body,status=200)=>new Response(body,{status,headers:{'Content-Type':'application/pdf'}});
  names.set(prefix+'old',new Map([
    [key('verdita'),response(pdf('verdita'))],
    [key('the-big-lebowski'),response(pdf('verdita'))],
    [key('saint-vallencourt'),response(pdf('saint-vallencourt').subarray(0,100),206)],
    [scope+'unrelated.pdf',response(pdf('verdita'))],
  ]));
  names.set('another-app',new Map([[key('grasshopper'),response(pdf('grasshopper'))]]));
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},clients:{claim:async()=>{}},addEventListener:(n,h)=>{listeners[n]=h;}},
    caches:{keys:async()=>[...names.keys()],delete:async name=>{deleted.push(name);names.delete(name);},open:async name=>{
      if(!names.has(name))names.set(name,new Map());
      const map=names.get(name);return {match:async k=>map.get(k)?.clone(),put:async(k,r)=>map.set(k,r)};
    }},
    fetch:async()=>{throw new Error('offline');},crypto:globalThis.crypto,Request,Response,Headers,URL,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  const current=vm.runInContext('CACHE',context);let activation;
  listeners.activate({waitUntil:p=>{activation=p;}});
  await activation;
  assert.deepEqual(deleted,[prefix+'old']);
  assert.ok(names.has('another-app'));
  const currentMap=names.get(current);
  assert.deepEqual([...currentMap.keys()],[key('verdita')]);
  async function request(id,range){
    let result;
    listeners.fetch({request:{url:key(id),method:'GET',headers:new Headers(range?{Range:range}:{})},respondWith:p=>{result=p;}});
    return result;
  }
  assert.deepEqual(Buffer.from(await (await request('verdita')).arrayBuffer()),pdf('verdita'));
  assert.equal((await request('the-big-lebowski')).status,503);
  assert.equal((await request('saint-vallencourt')).status,503);
  assert.equal((await request('grasshopper')).status,503);
});

test('first PDF range request fetches and verifies one complete original; later ranges work offline', async () => {
  const scope='https://example.com/library/', url=scope+'assets/build-sheets/verdita.pdf', listeners={}, stored=new Map();
  const data=readFileSync(new URL('../assets/build-sheets/verdita.pdf',import.meta.url));
  let online=true,body=data,calls=0;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(n,h)=>{listeners[n]=h;}},
    caches:{open:async()=>({match:async k=>stored.get(k)?.clone(),put:async(k,r)=>stored.set(k,r)})},
    fetch:async(request,options)=>{
      calls++;if(!online)throw Error('offline');
      assert.ok(!request?.headers?.has('range'),'request complete PDF, not partial network bytes');
      return new Response(body,{headers:{'Content-Type':'application/pdf'}});
    },crypto:globalThis.crypto,Request,Response,Headers,URL,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  function request(range,ifRange){
    let result; const headers=new Headers(range?{Range:range}:{});
    if(ifRange)headers.set('If-Range',ifRange);
    listeners.fetch({request:{url,method:'GET',headers},respondWith:p=>{result=p;}});return result;
  }
  const first=await request('bytes=0-8');
  assert.equal(first.status,206);
  assert.equal(first.headers.get('content-range'),'bytes 0-8/'+data.length);
  assert.deepEqual(Buffer.from(await first.arrayBuffer()),data.subarray(0,9));
  assert.deepEqual(Buffer.from(await stored.get(url).clone().arrayBuffer()),data);
  online=false;
  for(const [range,start,end] of [['bytes=12-20',12,20],['bytes=-8',data.length-8,data.length-1],['bytes='+ (data.length-3)+'-',data.length-3,data.length-1]]) {
    const result=await request(range);assert.equal(result.status,206);
    assert.deepEqual(Buffer.from(await result.arrayBuffer()),data.subarray(start,end+1));
  }
  const invalid=await request('bytes='+data.length+'-');
  assert.equal(invalid.status,416);
  assert.equal(invalid.headers.get('content-range'),'bytes */'+data.length);
  for(const [range,ifRange] of [['bytes=0-2,8-9'],['bytes=2-1'],['bytes=0-8','"different-etag"']]) {
    const result=await request(range,ifRange);assert.equal(result.status,200);
    assert.deepEqual(Buffer.from(await result.arrayBuffer()),data);
  }
  assert.equal(calls,1);
  stored.delete(url);online=true;body=Buffer.from('%PDF-1.7 wrong release');
  assert.equal((await request()).status,503);
  assert.equal(stored.has(url),false);
});

test('optional-cache migration quota error preserves the exact old PDF for offline recovery', async () => {
  const scope='https://example.com/library/', prior='voodoo-library:'+scope+':prior', url=scope+'assets/build-sheets/grasshopper.pdf';
  const data=readFileSync(new URL('../assets/build-sheets/grasshopper.pdf',import.meta.url));
  const old=new Map([[url,new Response(data,{headers:{'Content-Type':'application/pdf'}})]]);
  const fresh=new Map(), listeners={}, deleted=[];
  let fail=true;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},clients:{claim:async()=>{}},addEventListener:(n,h)=>{listeners[n]=h;}},
    caches:{keys:async()=>[prior],delete:async k=>deleted.push(k),open:async k=>{
      const map=k===prior?old:fresh;
      return {match:async key=>map.get(key)?.clone(),put:async(key,r)=>{if(fail)throw Error('quota');map.set(key,r);}};
    }},
    fetch:async()=>{throw Error('offline');},crypto:globalThis.crypto,Request,Response,Headers,URL,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  let activate;
  listeners.activate({waitUntil:p=>{activate=p;}});
  await activate;
  assert.deepEqual(deleted,[]);
  const request=()=>{let result;listeners.fetch({request:{url,method:'GET'},respondWith:p=>{result=p;}});return result;};
  assert.deepEqual(Buffer.from(await (await request()).arrayBuffer()),data);
  assert.equal(fresh.has(url),false);
  fail=false;
  assert.deepEqual(Buffer.from(await (await request()).arrayBuffer()),data);
  assert.deepEqual(Buffer.from(await fresh.get(url).clone().arrayBuffer()),data);
});

test('offline status verifies exact cached core, menu and PDFs without fetching or writing',async()=>{
  const scope='https://example.com/library/', listeners={},stored=new Map();
  let cacheAvailable=true,readFails=false,opens=0,network=0,writes=0;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(name,handler)=>{listeners[name]=handler;}},
    caches:{keys:async()=>{if(readFails)throw Error('blocked');return cacheAvailable?[cacheName]:[];},open:async()=>{opens++;return {
      match:async key=>stored.get(key)?.clone(),
      put:async()=>{writes++;throw Error('unexpected write');},
    };}},
    fetch:async()=>{network++;throw Error('unexpected network');},
    crypto:globalThis.crypto,Request,URL,Response,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(path=>vm.runInContext(readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  const cacheName=vm.runInContext('CACHE',context);
  const required=vm.runInContext('REQUIRED',context);
  const mime=path=>path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':/\.(png|svg)$/.test(path)?'image/png':path.endsWith('.pdf')?'application/pdf':path==='index.html'?'text/html':'application/json';
  function put(path,key=path){
    const file=path.replace(/^\.\//,'')||'index.html';
    stored.set(new URL(key,scope).href,new Response(readFileSync(new URL('../'+file,import.meta.url)),{headers:{'Content-Type':mime(file)}}));
  }
  for(const path of required) put(path);
  put('data/food.json');put('assets/build-sheets/verdita.pdf');
  async function check(){
    let work,reply;
    listeners.message({data:{type:'voodoo:offline-check'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>{work=p;}});
    await work;return JSON.parse(JSON.stringify(reply));
  }
  const good=await check();
  assert.equal(good.revision,vm.runInContext('RELEASE_REVISION',context));
  assert.equal(good.releaseId,vm.runInContext('RELEASE_ID',context));
  assert.equal(good.ok,true);assert.equal(good.coreVerified,required.length);assert.equal(good.coreTotal,required.length);
  assert.equal(good.foodVerified,true);assert.equal(good.pdfVerified,1);assert.equal(good.pdfTotal,25);
  stored.delete(scope+'styles.css');
  stored.set(scope+'js/app.js',new Response('// stale but valid JS',{headers:{'Content-Type':'application/javascript'}}));
  stored.set(scope+'data/food.json',new Response('{}',{headers:{'Content-Type':'application/json'}}));
  stored.set(scope+'assets/build-sheets/verdita.pdf',new Response('partial',{status:206,headers:{'Content-Type':'application/pdf'}}));
  const bad=await check();
  assert.equal(bad.coreVerified,required.length-2);
  assert.equal(bad.foodVerified,false);assert.equal(bad.pdfVerified,0);
  cacheAvailable=false;
  const priorOpens=opens;
  const absent=await check();
  assert.equal(absent.coreVerified,0);
  assert.equal(opens,priorOpens,'checking absent cache must not create it');
  readFails=true;
  assert.equal((await check()).ok,false);
  assert.equal(network,0);assert.equal(writes,0);
});

test('explicit offline PDF save validates and confirms the exact persisted whole file',async()=>{
  const scope='https://example.com/library/',path='assets/build-sheets/verdita.pdf',url=scope+path,listeners={},stored=new Map(),requests=[];
  const bytes=readFileSync(new URL('../'+path,import.meta.url));
  const pdf=(body=bytes,status=200)=>new Response(body,{status,headers:{'Content-Type':'application/pdf'}});
  let body=bytes,quota=false,discard=false,networkFails=false;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(name,handler)=>{listeners[name]=handler;}},
    caches:{keys:async()=>[cacheName],open:async()=>({match:async key=>stored.get(key)?.clone(),put:async(key,r)=>{if(quota)throw Error('quota');if(!discard)stored.set(key,r);}})},
    fetch:async key=>{requests.push(key);if(networkFails)throw Error('offline');return pdf(body);},
    crypto:globalThis.crypto,Request,URL,Response,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(p=>vm.runInContext(readFileSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  const cacheName=vm.runInContext('CACHE',context);
  async function save(path){
    let work,reply;
    listeners.message({data:{type:'voodoo:save-pdf',path},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>{work=p;}});
    await work;return reply;
  }
  assert.equal((await save('https://example.com/other.pdf')).ok,false);assert.equal(requests.length,0);
  assert.equal((await save(path)).ok,true);assert.deepEqual(requests,[url]);
  assert.deepEqual(Buffer.from(await stored.get(url).clone().arrayBuffer()),bytes);
  networkFails=true;assert.equal((await save(path)).ok,true);assert.equal(requests.length,1);
  stored.set(url,pdf('partial',206));assert.equal((await save(path)).ok,false);
  networkFails=false;body='wrong PDF';assert.equal((await save(path)).ok,false);
  assert.equal(stored.get(url).status,206);
  body=bytes;quota=true;assert.equal((await save(path)).ok,false);assert.equal(stored.get(url).status,206);
  quota=false;discard=true;assert.equal((await save(path)).ok,false);assert.equal(stored.get(url).status,206);
  discard=false;assert.equal((await save(path)).ok,true);assert.equal(stored.get(url).status,200);
});

test('explicit offline repair restores only missing or invalid core and menu bytes and verifies persistence',async()=>{
  const scope='https://example.com/library/',listeners={},fresh=new Map(),old=new Map(),requests=[],writes=[];
  let quota=false,discard=false,wrong=false,offline=false;
  const response=path=>{
    const file=path.replace(/^\.\//,'')||'index.html';
    const mime=file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':/\.(png|svg)$/.test(file)?'image/png':file.endsWith('.pdf')?'application/pdf':file==='index.html'?'text/html':'application/json';
    return new Response(readFileSync(new URL('../'+file,import.meta.url)),{headers:{'Content-Type':mime}});
  };
  const oldName='voodoo-library:'+scope+':old';
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(name,handler)=>{listeners[name]=handler;}},
    caches:{keys:async()=>[cacheName,oldName,'another-app'],open:async key=>{
      assert.ok(key===cacheName||key===oldName);
      const store=key===cacheName?fresh:old;
      return {match:async key=>store.get(key)?.clone(),put:async(key,r)=>{
        assert.equal(store,fresh);
        writes.push(key);if(quota)throw Error('quota');if(!discard)store.set(key,r);
      }};
    },delete:async()=>assert.fail('repair must not delete caches')},
    fetch:async (key,options)=>{
      assert.equal(options.cache,'reload');requests.push(key);
      if(offline)throw Error('offline');
      return wrong?new Response('// different version',{headers:{'Content-Type':'application/javascript'}}):response(key.slice(scope.length));
    },
    crypto:globalThis.crypto,Request,URL,Response,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(p=>vm.runInContext(readFileSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  const cacheName=vm.runInContext('CACHE',context),required=vm.runInContext('REQUIRED',context);
  for(const path of required)fresh.set(new URL(path,scope).href,response(path));
  const css=scope+'styles.css',js=scope+'js/app.js',food=scope+'data/food.json',pdf=scope+'assets/build-sheets/verdita.pdf';
  fresh.delete(css);
  fresh.set(js,new Response('// stale',{headers:{'Content-Type':'application/javascript'}}));
  fresh.set(pdf,response('assets/build-sheets/verdita.pdf'));
  old.set(css,response('styles.css'));
  async function run(type){
    let work,reply;
    listeners.message({data:{type},ports:[{postMessage:value=>{reply=value;}}],waitUntil:p=>{work=p;}});
    await work;return reply;
  }
  const checked=await run('voodoo:offline-check');
  assert.equal(checked.coreVerified,required.length-2);
  assert.equal(checked.foodVerified,false);
  assert.equal(requests.length,0);assert.equal(writes.length,0);
  const [first,second]=await Promise.all([run('voodoo:offline-repair'),run('voodoo:offline-repair')]);
  assert.equal(first.type,'voodoo:offline-repair-status');assert.equal(first.ok,true);
  assert.equal(first.revision,vm.runInContext('RELEASE_REVISION',context));
  assert.equal(first.releaseId,vm.runInContext('RELEASE_ID',context));
  assert.equal(first.coreVerified,required.length);assert.equal(first.foodVerified,true);assert.equal(first.pdfVerified,1);
  assert.deepEqual(first,second);
  assert.deepEqual(requests,[js,food]);
  assert.deepEqual(new Set(writes),new Set([css,js,food]));
  assert.equal(writes.length,3);
  assert.equal(await fresh.get(js).clone().text(),await response('js/app.js').text());
  assert.equal(await fresh.get(food).clone().text(),await response('data/food.json').text());
  requests.length=0;writes.length=0;
  await run('voodoo:offline-repair');
  assert.equal(requests.length,0);assert.equal(writes.length,0);
  fresh.delete(js);
  wrong=true;assert.equal((await run('voodoo:offline-repair')).coreVerified,required.length-1);
  assert.equal(fresh.has(js),false);
  wrong=false;quota=true;assert.equal((await run('voodoo:offline-repair')).coreVerified,required.length-1);
  quota=false;discard=true;assert.equal((await run('voodoo:offline-repair')).coreVerified,required.length-1);
  discard=false;offline=true;assert.equal((await run('voodoo:offline-repair')).coreVerified,required.length-1);
  offline=false;assert.equal((await run('voodoo:offline-repair')).coreVerified,required.length);
  assert.ok(requests.every(x=>x===js),'repair does not bulk-download originals or photos');
});

test('offline repair stops network work at its budget and never stores late timed-out responses',async()=>{
  const scope='https://example.com/library/',listeners={},stored=new Map(),pending=[];
  let time=0,writes=0;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(name,handler)=>{listeners[name]=handler;}},
    caches:{keys:async()=>[cacheName],open:async()=>({match:async key=>stored.get(key)?.clone(),put:async(key,r)=>{writes++;stored.set(key,r);}})},
    fetch:(key,{signal})=>new Promise(resolve=>pending.push({key,signal,resolve})),
    crypto:globalThis.crypto,Request,URL,Response,Set,AbortController,Date:{now:()=>time},
    setTimeout:(fn,ms)=>setTimeout(()=>{time+=ms;fn();},0),clearTimeout,
  });
  context.importScripts=(...paths)=>paths.forEach(p=>vm.runInContext(readFileSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
  const cacheName=vm.runInContext('CACHE',context);
  let work,report;
  listeners.message({data:{type:'voodoo:offline-repair'},ports:[{postMessage:value=>{report=value;}}],waitUntil:p=>{work=p;}});
  await work;
  assert.equal(report.ok,true);assert.equal(report.coreVerified,0);
  assert.equal(time,24000);assert.equal(pending.length,3);
  assert.ok(pending.every(item=>item.signal.aborted));
  for(const item of pending){
    const path=item.key.slice(scope.length)||'index.html';
    item.resolve(new Response(readFileSync(new URL('../'+path,import.meta.url)),{headers:{'Content-Type':path.endsWith('.css')?'text/css':'text/html'}}));
  }
  await new Promise(resolve=>setTimeout(resolve,30));
  assert.equal(writes,0);
});

test('optional migration verifies destination bytes before deleting the only exact older copies',async()=>{
  const scope='https://example.com/library/', prefix='voodoo-library:'+scope+':', prior=prefix+'previous';
  const paths=['data/food.json','assets/build-sheets/verdita.pdf','assets/build-sheets/grasshopper.pdf','assets/build-sheets/the-big-lebowski.pdf'];
  const bytes=Object.fromEntries(paths.map(path=>[path,readFileSync(new URL('../'+path,import.meta.url))]));
  const response=(path,body=bytes[path])=>new Response(body,{headers:{'Content-Type':path.endsWith('.pdf')?'application/pdf':'application/json'}});
  for(const discard of [false,true]){
    const listeners={},deleted=[],writes=[],names=new Map();
    const old=new Map(paths.map(path=>[scope+path,response(path)]));
    names.set(prior,old);
    names.set('other-app',new Map());
    const context=vm.createContext({
      self:{registration:{scope},location:{origin:'https://example.com'},clients:{claim:async()=>{}},addEventListener:(n,h)=>{listeners[n]=h;}},
      caches:{keys:async()=>[...names.keys()],delete:async k=>{deleted.push(k);names.delete(k);},open:async name=>{
        if(!names.has(name))names.set(name,new Map());
        const map=names.get(name);return {match:async k=>map.get(k)?.clone(),put:async(k,r)=>{writes.push(k);if(!discard)map.set(k,r);}};
      }},
      fetch:async()=>{throw Error('offline');},crypto:globalThis.crypto,Request,Response,Headers,URL,Set,AbortController,setTimeout,clearTimeout,
    });
    context.importScripts=(...files)=>files.forEach(p=>vm.runInContext(readFileSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url),'utf8'),context));
    vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);
    const currentName=vm.runInContext('CACHE',context);
    const fresh=new Map([[scope+paths[0],response(paths[0],'{}')],[scope+paths[1],response(paths[1],bytes[paths[2]])],[scope+paths[3],response(paths[3])]]);
    names.set(currentName,fresh);
    let activation;
    listeners.activate({waitUntil:p=>{activation=p;}});await activation;
    assert.deepEqual(writes.sort(),paths.slice(0,3).map(path=>scope+path).sort());
    assert.deepEqual(deleted,discard?[]:[prior]);
    assert.equal(names.has('other-app'),true);
    for(const path of paths){
      let result;
      listeners.fetch({request:{url:scope+path,method:'GET',headers:new Headers()},respondWith:p=>{result=p;}});
      assert.deepEqual(Buffer.from(await (await result).arrayBuffer()),bytes[path]);
    }
    if(discard)assert.equal(names.has(prior),true,'failed readback must preserve sole exact copy');
    else for(const path of paths)assert.deepEqual(Buffer.from(await fresh.get(scope+path).clone().arrayBuffer()),bytes[path]);
  }
});

test('unverified cached optional bodies are not served as valid offline menu or PDF',async()=>{
  const scope='https://example.com/library/',listeners={},stored=new Map();
  const food=scope+'data/food.json',pdf=scope+'assets/build-sheets/verdita.pdf';
  stored.set(food,new Response('{}',{headers:{'Content-Type':'application/json'}}));
  stored.set(pdf,new Response('not the checked PDF',{headers:{'Content-Type':'application/pdf'}}));
  let cacheName;
  const context=vm.createContext({
    self:{registration:{scope},location:{origin:'https://example.com'},addEventListener:(n,h)=>{listeners[n]=h;}},
    caches:{keys:async()=>[cacheName],open:async()=>({match:async k=>stored.get(k)?.clone(),put:async(k,r)=>stored.set(k,r)})},
    fetch:async()=>{throw Error('offline');},crypto:globalThis.crypto,Request,Response,Headers,URL,Set,AbortController,setTimeout,clearTimeout,
  });
  context.importScripts=(...files)=>files.forEach(p=>vm.runInContext(readFileSync(new URL('../'+p.replace(/^\.\//,''),import.meta.url),'utf8'),context));
  vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),context);cacheName=vm.runInContext('CACHE',context);
  for(const url of [food,pdf]){
    let result;
    listeners.fetch({request:{url,method:'GET',headers:new Headers()},respondWith:p=>{result=p;}});
    assert.equal((await result).status,503);
  }
  assert.equal(stored.size,2,'do not erase unverified bytes automatically');
});
