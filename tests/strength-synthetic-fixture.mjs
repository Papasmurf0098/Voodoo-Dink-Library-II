import{readFileSync}from'node:fs';
import{root}from'./app-fixture.mjs';
// Simulate an exact identity without the new producer-sidecar support. The
// real catalog is unchanged. The earlier mixed-roster and additive recovery
// scenarios remain reproducible even after every eligible real card matches.
export function strengthCatalogBeforeSingleSource(){const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));payload.entries.find(e=>e.id==='singin-in-havana').name+=' (synthetic source unavailable)';return payload;}
export function fetchStrengthCatalog(payload=strengthCatalogBeforeSingleSource()){return async path=>new Response(path==='./data/drinks.json'||path.endsWith('/drinks.json')?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'));}
