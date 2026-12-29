importScripts('./js/data-schema.js');

const PREFIX = `voodoo-library:${self.registration.scope}:`;
// BEGIN GENERATED RELEASE
const RELEASE_ID = '17b3b66089f7bd274de75889';
const RELEASE_REVISION = 1620;
const RELEASE_HASHES = {
  "assets/build-sheets/black-magic-lemonade.pdf": "a12509a862580fdad3eafb60f408e633f3b8a9e4156e039ab08b35fd0166272a",
  "assets/build-sheets/blanche-devereaux-vol-2.pdf": "79bf6c728dda042a159ca7ae01f3f8cb0ae5bfd506c972cea177f96c759cf694",
  "assets/build-sheets/blanche-devereaux-vol-3.pdf": "ace00f9f977a9114f8f8bbe1a75cd85e59b29a5813cf90a11ddbc21b192ebe35",
  "assets/build-sheets/bourbon-peach-tea.pdf": "143909185eb488ff24022a7c32dbf0d77dc31d081dde43369bd2bdddc52407e9",
  "assets/build-sheets/breakfast-old-fashioned.pdf": "3373ca3482962703b7434aab6c9448e0e28a1652842a5f91a24b9c6d5d472756",
  "assets/build-sheets/depeache-mode.pdf": "3c6c00757a32d70ae87046ed57c42ef20362f205f4194768518b287c4f836cac",
  "assets/build-sheets/espresso-old-fashioned.pdf": "fa32f82e9e94997361c49d964a3772aa8ea46eb4f508c710cdd5cd9872214a0a",
  "assets/build-sheets/fortunate-son.pdf": "b64cafae5eb57b37987d0dfbac506d4aa5523e3b89914158313799df21ea7e38",
  "assets/build-sheets/frozen-bourbon-milk-punch.pdf": "536536919d58e29962605609e45e419decbfd227c266d58ff3c351e827fe309e",
  "assets/build-sheets/frozen-hurricane.pdf": "6825b32ccb61d9f4de7e83bde44066686d078a7328e4fd4fe6f18e7eaea1770b",
  "assets/build-sheets/grasshopper.pdf": "47e6ea8b95642f400d4962283d3b82cf0ca65f55dcf5929f04de7a5944fe12f9",
  "assets/build-sheets/gris-gris-rita.pdf": "2ba7b71dd365482b6615583dde98047fbd641cc2d9b0abdf4dd9d1ba2f8102c6",
  "assets/build-sheets/hooo-lawd.pdf": "0e4c1900b149f88791e930b4584fa158c02d8ab07319089be106359f27ce46e3",
  "assets/build-sheets/jameoretto-sour.pdf": "f03eecf45a2635035a0d652eca37566ede4ddbe6251e1e760388d39a48e6851f",
  "assets/build-sheets/lavender-love.pdf": "a167d2527b076f634196abe6b9ebca94a52219cb6b12a524639bce58b0554e15",
  "assets/build-sheets/pimp-chalice.pdf": "6cb728a345f089ad559a591f84469e0b906f51e157569afc9db658b8e291c5ba",
  "assets/build-sheets/saint-vallencourt.pdf": "4d235fecaed356c9d1984e953e64a652f49bfed508163099c42194ce8441d803",
  "assets/build-sheets/shakeys-cajun-bloody-mary.pdf": "fa6cba5c9d1d98c2dbda00b67ce35c301d57961358ff794c9f7524f0ad485fab",
  "assets/build-sheets/snake-oil-saloon.pdf": "ffa0035830796cef7d0f351054c80d4be94310f691b1737c78baffefa9658655",
  "assets/build-sheets/the-big-lebowski.pdf": "bd8ee18d330cd57f78b3a84f9b55837f79ea6eb072135b196ffa0fb5797e9b58",
  "assets/build-sheets/the-mixtress.pdf": "9d42e0b81b761435f2bdfa93376693f41e6e297127b3baa960a7464e24305ce8",
  "assets/build-sheets/turbo-lover-espresso-martini.pdf": "9c74836d988d77f84d90eb369700f760e0c364fe691223c06e05f3efab3c3c09",
  "assets/build-sheets/verdita.pdf": "9dbd2cf964c94357a0ea975dfc0a215c2c7b19de48193ff5c71bcb17f6248bd9",
  "assets/build-sheets/voodoo-child.pdf": "7b028145a68261bf50544c9ca1efb51ecb8961143fea54496920b5d51683f852",
  "assets/build-sheets/voodoo-smoked-old-fashioned.pdf": "51432d36bace719db80235b2c70fedeb136c312286e386679fc2216896d899c2",
  "assets/icons/voodoo-180.png": "9d44848330b3b5902a44090dfe8cdf928a4844a390103a71946d77e839e8e699",
  "assets/icons/voodoo-192.png": "336e48def81a85c14bc52ca636df45997d1cb514c34ec223afde9751ff42ec8e",
  "assets/icons/voodoo-512.png": "4d7ba1695bab552fb556246e63f09bede3108cf3e91b4202e45db4ad39d3851f",
  "assets/icons/voodoo.svg": "32640d71b3458a776d7d06aa9659704b735fe6759aa9345d897efbb47b6da536",
  "data/drinks.json": "09f050e2246f76cb26f9e4677e30b6ea8c6cf02b44b569bf3406246e600a108b",
  "data/food.json": "40e576d18b2a4402d0555b44f4a24b69214800ba4aa450ea852c17433a478f63",
  "index.html": "b731289d7d0fd5cc8fc6968dfc08cfd6b65dbf77f6f66a718c69b8abded26629",
  "js/app.js": "79ace819bbdd1e72f4ba735d120556873ed1f6ac6e97ba1db4be2266fb61de96",
  "js/build-sheets.js": "a55493963853d602ca70acee6ea7efc4fec0c58a8a3b6e2e691c3286e996e188",
  "js/catalog.js": "945a3d7a896c3d72edc6947c0113b898a2cf36af13756ac51e29e7ee9c71f0be",
  "js/data-schema.js": "9c5f8a57d0270921ef6e014e25a8a5dd67f165f8a986721c80fdc4eae1ccc0c8",
  "js/data.js": "fe02c0a713f3fa6c0c96754def5a138e15af316fe816c1ed8e601cc637169331",
  "js/pairing-guidance.js": "458aec33ddc40976eb2436dc62b9f2e111972228dd26634bfe39dd3aca7aee1d",
  "js/provenance.js": "c89d8b7f491d1f3d1a0acdf4af748b8c82db821c9573f850832830ab3c8941de",
  "js/route.js": "ba146a4f0d9d64d7191c9fa20e59ce1e9bd3f8f91af295ddb8d8ac0420e1a7ac",
  "js/storage.js": "64a4c24ce024633ac130bae015d8a041add4ecbbaaf604ea19318a83ab757c47",
  "js/style-guides.js": "4004b97daba8e57ee676f35986b9adc7f104415bd0841c70774013df7b4185f3",
  "manifest.webmanifest": "2da16551e41489aba7173f1c40fdde09be27fba0c377fc6adb29ed9206305ca2",
  "styles.css": "e25d5d7c0cd76eb58d712d56b14ab98e57926c0fab83674f6997212d8c1f188e"
};
// END GENERATED RELEASE
const CACHE = `${PREFIX}${RELEASE_ID}`;
const REQUIRED = ['./', './index.html', './styles.css', './js/app.js', './js/catalog.js', './js/storage.js', './js/route.js', './js/data.js', './js/data-schema.js', './js/pairing-guidance.js', './js/provenance.js', './data/drinks.json', './manifest.webmanifest', './assets/icons/voodoo.svg', './assets/icons/voodoo-180.png', './assets/icons/voodoo-192.png', './assets/icons/voodoo-512.png', './js/build-sheets.js', './js/style-guides.js'];
const OPTIONAL = ['./assets/amethyst-marble.webp', './data/food.json', './ASSET_CREDITS.md', './RESEARCH_AUDIT.md', './assets/drink-tray.webp', './assets/whiskey-rocks.jpg', './assets/citrus-cocktail.jpg', './assets/wine-service.jpg'];
const ASSET_PATHS = new Set([...REQUIRED, ...OPTIONAL].map((path) => new URL(path, self.registration.scope).pathname));
const relativePath = path => path.slice(new URL(self.registration.scope).pathname.length) || 'index.html';
const pinned = path => Object.hasOwn(RELEASE_HASHES, relativePath(path));
const PDF_PATHS = Object.keys(RELEASE_HASHES).filter(path=>/^assets\/build-sheets\/[a-z0-9-]+\.pdf$/.test(path));
const BUILD_SHEET_PATHS = new Set(PDF_PATHS.map(path=>new URL(path,self.registration.scope).pathname));
const MIGRATABLE_PATHS = ['data/food.json', ...PDF_PATHS];

// A successful HTTP status alone does not establish that a deployment asset
// is usable. In particular GitHub/proxies may return HTML with status 200.
async function validateResponse(path, response) {
  if (!response || response.status !== 200 || response.redirected) throw new Error('Invalid asset response');
  const contentType = response.headers.get('content-type') || '';
  const relative = path.slice(new URL(self.registration.scope).pathname.length);
  if (relative === '' || relative === 'index.html') {
    const html = await response.clone().text();
    if (!html.includes('id="app"') || !html.includes('src="js/app.js"')) throw new Error('Invalid library shell');
  } else if (relative === 'data/drinks.json') {
    globalThis.VoodooDataSchema.checkCatalog(await response.clone().json());
  } else if (relative === 'data/food.json') {
    globalThis.VoodooDataSchema.checkFood(await response.clone().json());
  } else if (relative === 'manifest.webmanifest') {
    const manifest = await response.clone().json();
    if (!manifest?.name || !manifest?.start_url) throw new Error('Invalid manifest');
  } else if (relative.endsWith('.js') && !/javascript|ecmascript/i.test(contentType)) {
    throw new Error('Invalid script asset');
  } else if (relative.endsWith('.css') && !/text\/css/i.test(contentType)) {
    throw new Error('Invalid stylesheet asset');
  } else if (/\.(?:png|webp|jpg|svg)$/.test(relative) && !/^image\//i.test(contentType)) {
    throw new Error('Invalid image asset');
  } else if (relative.endsWith('.pdf') && !/application\/pdf/i.test(contentType)) {
    throw new Error('Invalid PDF asset');
  }
  if (pinned(path)) {
    const hash = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
    const actual = [...new Uint8Array(hash)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
    if (actual !== RELEASE_HASHES[relativePath(path)]) throw new Error(`Release asset mismatch: ${relativePath(path)}`);
  }
  return response;
}

async function verifiedCacheEntry(cache,url) {
  const response=await cache.match(url.href);
  try {await validateResponse(url.pathname,response);return true;}
  catch {return false;}
}

// On-demand, read-only verification of the controlling release's actual
// cached bytes. A missing cache is not created; optional resources are not
// fetched or counted from other app/release caches.
async function checkOfflineCache() {
  const report={type:'voodoo:offline-status',ok:true,revision:RELEASE_REVISION,releaseId:RELEASE_ID,coreVerified:0,coreTotal:REQUIRED.length,foodVerified:false,pdfVerified:0,pdfTotal:PDF_PATHS.length};
  if (!(await caches.keys()).includes(CACHE)) return report;
  const cache=await caches.open(CACHE);
  const verified=async path=>{
    const url=new URL(path,self.registration.scope);
    return verifiedCacheEntry(cache,url);
  };
  // Sequential checks avoid holding all PDF/catalog bodies in memory at once.
  for(const path of REQUIRED) if(await verified(path)) report.coreVerified++;
  report.foodVerified=await verified('data/food.json');
  for(const path of PDF_PATHS) if(await verified(path)) report.pdfVerified++;
  return report;
}
// Explicit repair is limited to the controlling release's core and menu.
// Never replace verified copies, purge caches, or prefetch optional PDFs.
let offlineRepair=null;
function repairOfflineCache() {
  if(offlineRepair)return offlineRepair;
  offlineRepair=(async()=>{
    const cache=await caches.open(CACHE);
    const deadline=Date.now()+24000;
    for(const path of [...REQUIRED,'data/food.json']) {
      const url=new URL(path,self.registration.scope);
      if(await verifiedCacheEntry(cache,url))continue;
      if(Date.now()>=deadline)break;
      if(await recoverOldAsset(url,cache) && await verifiedCacheEntry(cache,url))continue;
      const remaining=Math.min(8000,deadline-Date.now());
      if(remaining<=0)break;
      const controller=new AbortController();
      let timer;
      try {
        await Promise.race([(async()=>{
          const response=await fetch(url.href,{signal:controller.signal,cache:'reload'});
          await validateResponse(url.pathname,response);
          if(!controller.signal.aborted)await cache.put(url.href,response);
        })(),new Promise((_,reject)=>{
          timer=setTimeout(()=>{controller.abort();reject(new Error('Offline repair timed out'));},remaining);
        })]);
      } catch { /* An unavailable or different deployment remains unverified. */ }
      finally {clearTimeout(timer);}
    }
    return {...await checkOfflineCache(),type:'voodoo:offline-repair-status'};
  })().catch(()=>({type:'voodoo:offline-repair-status',ok:false})).finally(()=>{offlineRepair=null;});
  return offlineRepair;
}

// Single explicitly requested original. Verify both the source and the copy
// actually persisted; a successful download alone is not an offline save.
const pdfSaves=new Map();
async function saveOfflinePdf(path) {
  if (!PDF_PATHS.includes(path)) return false;
  if (pdfSaves.has(path)) return pdfSaves.get(path);
  const work=(async()=>{
    const url=new URL(path,self.registration.scope);
    const cache=await caches.open(CACHE);
    const verified=async()=>{
      try {await validateResponse(url.pathname,await cache.match(url.href));return true;}
      catch {return false;}
    };
    if(await verified()) return true;
    if(await recoverOldAsset(url,cache)) return verified();
    const controller=new AbortController();
    let timer;
    try {
      await Promise.race([(async()=>{
        const response=await fetch(url.href,{signal:controller.signal,cache:'reload'});
        await validateResponse(url.pathname,response);
        if(!controller.signal.aborted) await cache.put(url.href,response);
      })(),new Promise((_,reject)=>{
        timer=setTimeout(()=>{controller.abort();reject(new Error('PDF save timed out'));},10000);
      })]);
      return verified();
    } finally {clearTimeout(timer);}
  })().catch(()=>false);
  pdfSaves.set(path,work);
  try {return await work;} finally {pdfSaves.delete(path);}
}
self.addEventListener('message',event=>{
  if (!event.ports?.[0]) return;
  const port=event.ports[0],type=event.data?.type;
  let work;
  if(type==='voodoo:offline-check') work=checkOfflineCache().catch(()=>({type:'voodoo:offline-status',ok:false}));
  else if(type==='voodoo:offline-repair') work=repairOfflineCache();
  else if(type==='voodoo:save-pdf') {
    const path=typeof event.data.path==='string'?event.data.path:'';
    work=saveOfflinePdf(path).then(ok=>({type:'voodoo:pdf-status',path,ok}));
  } else return;
  event.waitUntil(work.then(report=>port.postMessage(report)).catch(()=>{}));
});

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(REQUIRED.map(path => new Request(new URL(path, self.registration.scope), {cache:'reload'})));
    // A new worker must not activate until its complete required set is usable.
    await Promise.all(REQUIRED.map(async path => {
      const url = new URL(path, self.registration.scope);
      await validateResponse(url.pathname, await cache.match(url.href));
    }));
    // Optional assets may fail without blocking the working library.
    await Promise.allSettled(OPTIONAL.map(async path => {
      const url = new URL(path, self.registration.scope);
      const controller = new AbortController();
      let timer;
      try {
        await Promise.race([(async () => {
          const response = await fetch(url.href, { signal: controller.signal, cache: 'reload' });
          await validateResponse(url.pathname, response);
          if (!controller.signal.aborted) await cache.put(url.href, response);
        })(), new Promise((_, reject) => {
          timer = setTimeout(() => { controller.abort(); reject(new Error('Optional asset timed out')); }, 3500);
        })]);
      } finally { clearTimeout(timer); }
    }));
    // New installations can activate; upgrades wait until old controlled pages close.
    if (!self.registration.active) await self.skipWaiting();
  })());
});

// Copy only previously downloaded, byte-matching optional resources. Do not
// download every PDF, and never read caches belonging to a different app.
async function migrateOptionalAssets() {
  const oldKeys = (await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE);
  if (!oldKeys.length) return;
  const current = await caches.open(CACHE);
  for (const key of oldKeys) {
    let safeToRemove = true;
    try {
      const old = await caches.open(key);
      for (const path of MIGRATABLE_PATHS) {
        const url = new URL(path, self.registration.scope);
        const response = await old.match(url.href);
        if (!response) continue;
        try { await validateResponse(url.pathname, response); }
        catch { continue; } // Wrong release, incomplete, or invalid response.
        // Mere presence does not prove that the new cache has the exact file.
        // Do not discard an older verified original until its replacement
        // has been read back and verified, including silent write failures.
        try {
          if (await verifiedCacheEntry(current,url)) continue;
          await current.put(url.href, response);
          if (!(await verifiedCacheEntry(current,url))) safeToRemove=false;
        } catch { safeToRemove = false; }
      }
    } catch { safeToRemove = false; }
    if (safeToRemove) await caches.delete(key).catch(() => {});
  }
}

// A failed migration may leave an older scoped cache. Recover only this URL
// after verifying it against the current release, never by filename alone.
async function recoverOldAsset(url, current) {
  try {
    const keys = (await caches.keys()).filter(key=>key.startsWith(PREFIX) && key !== CACHE);
    for (const key of keys) {
      const old = await caches.open(key);
      const response = await old.match(url.href);
      if (!response) continue;
      try { await validateResponse(url.pathname, response); }
      catch { continue; }
      if (current) await current.put(url.href,response.clone()).catch(()=>{});
      return response;
    }
  } catch { /* Cache storage may be unavailable. Network recovery is separate. */ }
  return null;
}

// Serve a single byte range from the checked whole PDF. Unsupported/malformed
// or conditional ranges receive the full representation, never mixed bytes.
async function pdfResponse(response, request) {
  const range = request.headers?.get('range');
  if (!range || request.headers?.has('if-range')) return response;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!match || (!match[1] && !match[2])) return response;
  if (match[1] && match[2] && Number(match[2]) < Number(match[1])) return response;
  const bytes = await response.clone().arrayBuffer();
  const size = bytes.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size-Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size-1,Number(match[2])) : size-1;
  if (start >= size || end < start) return new Response(null,{status:416,headers:{
    'Content-Range':`bytes */${size}`, 'Accept-Ranges':'bytes',
  }});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{
    'Content-Type':'application/pdf', 'Accept-Ranges':'bytes',
    'Content-Range':`bytes ${start}-${end}/${size}`, 'Content-Length':String(end-start+1),
  }});
}

self.addEventListener('activate', (event) => {
  event.waitUntil(migrateOptionalAssets().catch(()=>{}).then(()=>self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isBuildSheet = BUILD_SHEET_PATHS.has(url.pathname);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || (!ASSET_PATHS.has(url.pathname) && !isBuildSheet)) return;
  const cacheKey = new URL(url.pathname, url.origin).href;
  event.respondWith((async () => {
    let cache;
    let cached;
    try { cache = await caches.open(CACHE); cached = await cache.match(cacheKey); } catch { /* Network still works when caching is unavailable. */ }
    const migratable=MIGRATABLE_PATHS.includes(relativePath(url.pathname));
    if(cached && migratable) {
      try { await validateResponse(url.pathname,cached); }
      catch { cached=null; } // Never serve a corrupt menu or original PDF.
    }
    // Required assets and food data belong to this worker's exact release.
    if (cached && pinned(url.pathname)) return isBuildSheet ? pdfResponse(cached,event.request) : cached;
    if (migratable) {
      const recovered = await recoverOldAsset(new URL(cacheKey),cache);
      if (recovered) return isBuildSheet ? pdfResponse(recovered,event.request) : recovered;
    }
    const controller = new AbortController();
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new Error('Network timeout')); }, cached ? 3500 : 10000);
    });
    try {
      return await Promise.race([(async () => {
        // A PDF viewer may start with a Range request. Fetch the small whole
        // source once, validate its hash, then serve the requested slice.
        const response = await fetch(isBuildSheet ? cacheKey : event.request, { signal: controller.signal, ...(pinned(url.pathname) ? {cache:'reload'} : {}) });
        await validateResponse(url.pathname, response);
        if (cache && !controller.signal.aborted) await cache.put(cacheKey, response.clone()).catch(() => {});
        return isBuildSheet ? pdfResponse(response,event.request) : response;
      })(), timeout]);
    } catch {
      return cached || new Response('This resource is not available offline. Reconnect and reload.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    } finally { clearTimeout(timer); }
  })());
});
