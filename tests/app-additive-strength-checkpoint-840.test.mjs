import test from 'node:test';import assert from 'node:assert/strict';import {mount,root,until} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
const key='voodoo:study-session:v1',button='[data-action="study-start-strength-source"]';
const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
function updatedCatalog({changed=false}={}){const p=structuredClone(payload);const add=p.entries.find(e=>e.id==='singin-in-havana');add.research.sources.find(s=>s.accessStatus==='retrieved'&&s.url==='https://shop.barrelofmonks.com/products/single-in-havana-4pk').supports='Synthetic 4.5% ABV reference';if(changed)p.entries.find(e=>e.id==='abita-purple-haze').research.sources.find(s=>s.accessStatus==='retrieved'&&s.url.includes('abita.com')).supports='Synthetic changed 4.2% ABV support';return p;}
function fetchCatalog(p){return async path=>new Response(path==='./data/drinks.json'||path.endsWith('/drinks.json')?JSON.stringify(p):readFileSync(new URL(path,root),'utf8'));}
async function paused(route,catalog){
 const ui=await mount(route,catalog?{fetch:fetchCatalog(catalog)}:{});try{ui.click(button);ui.click('[data-action="study-reveal"]');const question=ui.$('#studyQuestion').textContent;ui.click('[data-action="study-exit"]');return {question,snapshot:JSON.parse(ui.win.sessionStorage.getItem(key)),history:structuredClone(ui.win.history.state)};}finally{ui.close();}
}
test('new matching source adds exactly one new card while restoring the exact revealed answer and keeping original selection unchanged',async()=>{
 const route='?family=Beer&strength=reference',old=await paused(route),round=old.snapshot.rounds['strength-source:reference'];assert.equal(typeof round.strengthSourceContext,'string');assert.equal(round.strengthSourceCatalogIds.length,106);assert.doesNotMatch(JSON.stringify(round),/ABV|Beer/);
 const ui=await mount(route,{sessionStorage:{[key]:JSON.stringify(old.snapshot)},initialHistory:old.history,fetch:fetchCatalog(updatedCatalog())});try{
  assert.match(ui.$(button).textContent,/Resume sourced strengths/);const next=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds['strength-source:reference'];assert.deepEqual(next.cards,round.cards);assert.deepEqual(next.remaining,['singin-in-havana']);assert.equal(next.strengthSourceCatalogIds.length,107);ui.click(button);assert.equal(ui.$('#studyQuestion').textContent,old.question);assert.ok(ui.$('#studyAnswer'));assert.match(ui.$('#studyTitle').textContent,/Source-matched/);
 }finally{ui.close();}
});
test('existing source changed alongside additive evidence does not restore an old source-only revealed answer',async()=>{
 const route='?family=Beer&strength=reference',old=await paused(route);
 const ui=await mount(route,{sessionStorage:{[key]:JSON.stringify(old.snapshot)},initialHistory:old.history,fetch:fetchCatalog(updatedCatalog({changed:true}))});try{assert.match(ui.$(button).textContent,/Study sourced strengths \(8\)/);assert.doesNotMatch(ui.$(button).textContent,/Resume/);ui.click(button);assert.equal(ui.$('#studyAnswer'),null);}finally{ui.close();}
});
test('legacy broad 839 roster recovers exact previous cards but filtered legacy checkpoints never migrate',async()=>{
 for(const [route,canResume] of [['?strength=reference',true],['?family=Beer&strength=reference',false]]){
 const historical=structuredClone(payload),later=new Set(["casamigos-blanco","casamigos-reposado","casamigos-anejo","don-julio-blanco","don-julio-reposado","don-julio-70-cristalino","don-julio-1942","patron-silver","patron-extra-anejo","espolon-blanco","funky-buddha-floridian","funky-buddha-hop-gun","abita-andygator","la-fin-du-monde","michelob-ultra","eagle-rare-10-year","wl-weller-antique-107","wl-weller-special-reserve","colonel-eh-taylor-jr-small-batch","colonel-eh-taylor-jr-single-barrel","old-charter-oak-chinkapin-oak","blantons-gold-edition","wheatley-vodka","bernheim-original-wheat-whiskey","mellow-corn","heaven-hill-bottled-in-bond-7-year","elijah-craig-small-batch","elijah-craig-toasted-barrel","evan-williams-1783-small-batch","evan-williams-bottled-in-bond-100-proof","evan-williams-black-label","nikka-coffey-grain-whisky","nikka-yoichi-single-malt","nikka-miyagikyo-single-malt","nikka-taketsuru-pure-malt","hakushu-12-year","hibiki-21-year","suntory-toki","jameson-black-barrel","jameson-caskmates-ipa-edition","jameson-caskmates-stout-edition","redbreast-12-year","redbreast-15-year","green-spot","st-george-terroir-gin","st-george-botanivore","the-botanist-islay-dry-gin","aviation-american-gin","sipsmith-london-dry-gin","monkey-47-schwarzwald-dry-gin","gray-whale-gin"]);
 // Synthetic historical view: source-only roster is the exact pre-addition 55;
 // the newly supported exact identities are unavailable to the 839 snapshot.
 for(const e of historical.entries)if(later.has(e.id))e.name+=' (synthetic historical source unavailable)';
 const old=await paused(route,historical),round=old.snapshot.rounds['strength-source:reference'];assert.equal(round.strengthSourceCatalogIds.length,55);delete round.strengthSourceContext;delete round.strengthSourceCatalogIds;
 const ui=await mount(route,{sessionStorage:{[key]:JSON.stringify(old.snapshot)},initialHistory:old.history,fetch:fetchCatalog(updatedCatalog())});try{assert.equal(/Resume/.test(ui.$(button).textContent),canResume,route);if(canResume){ui.click(button);assert.equal(ui.$('#studyQuestion').textContent,old.question);assert.ok(ui.$('#studyAnswer'));}}finally{ui.close();}
 }
});
