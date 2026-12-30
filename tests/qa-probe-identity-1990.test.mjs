import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import * as probe from './browser/layout-probe.mjs';
const frame=(text)=>({contentDocument:{querySelector:selector=>selector==='#libraryRevision'&&text!==null?{textContent:text}:null}});
test('fixture reports exact requested probe revision and rendered library revision, and flags old cached or unavailable combinations',()=>{
 assert.deepEqual(probe.readQaRevisions(frame('Page revision 1989'),'https://example.test/layout-probe.mjs?v=81&revision=1989'),{probeRevision:1989,libraryRevision:1989,revisionMatch:true});
 assert.deepEqual(probe.readQaRevisions(frame('Page revision 1989'),'https://example.test/layout-probe.mjs?v=81&revision=1983'),{probeRevision:1983,libraryRevision:1989,revisionMatch:false});
 assert.deepEqual(probe.readQaRevisions(frame('Page revision 1989 private synthetic data'),'https://example.test/layout-probe.mjs?v=81&revision=private'),{probeRevision:null,libraryRevision:null,revisionMatch:false});
 assert.deepEqual(probe.readQaRevisions(frame(null),'https://example.test/layout-probe.mjs?revision=1989'),{probeRevision:1989,libraryRevision:null,revisionMatch:false});
 assert.deepEqual(probe.readQaRevisions({get contentDocument(){throw Error('blocked');}},'https://example.test/layout-probe.mjs?revision=1989'),{probeRevision:1989,libraryRevision:null,revisionMatch:false});
 const html=readFileSync(new URL('./browser/layout.html',import.meta.url),'utf8');assert.match(html,/id="qaRevisionStatus"/);assert.match(html,/fixtureRevision:renderQaRevision\(\)/);assert.match(html,/Revision mismatch/);
});
test('private note filter and first matching reader target report only fixed numeric geometry, never query, note texts or IDs',()=>{
 const make=(width,height,client=width,scroll=client)=>({clientWidth:client,scrollWidth:scroll,textContent:'secret synthetic private text',value:'synthetic query',dataset:{privateObservationId:'secret ID'},getBoundingClientRect:()=>({width,height,top:0,bottom:height,left:0,right:width}),getClientRects:()=>[{}]});
 const map=new Map([['#savedVenueNoteFind',make(230,100,228,228)],['#savedVenueNoteQuery',make(230,44)],['#savedVenueNoteClear',make(230,60)],['#venueObservationList [data-private-note-match]',make(210,400,208,208)],['#venueObservationList [data-action="next-private-note-match"]',make(210,44)]]);const q={querySelector:selector=>map.get(selector)||null};
 const r=probe.measurePrivateNoteFindGeometry(q,e=>Boolean(e));assert.deepEqual(r,{find:{width:230,clientWidth:228,scrollWidth:228},inputHeight:44,clearHeight:60,matchedNote:{width:210,clientWidth:208,scrollWidth:208},nextHeight:44});assert.doesNotMatch(JSON.stringify(r),/secret|synthetic|query|ID/);
});
