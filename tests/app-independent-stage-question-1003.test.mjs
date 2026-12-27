import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#tastingQuestionJump',back='#tastingQuestionReturn';
function submit(u,q){const field=u.$('#searchInput');field.value=q;field.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('explicit independent-note question selects only distinct source and stage, no primary taste substitution',async()=>{
 const u=await mount();try{const q='Which whiskeys have pine in additional palate notes?',b=submit(u,q),origin=u.win.location.href;assert.equal(b.hidden,false);assert.match(b.textContent,/1 exact independent palate \/ texture word match.*pine.*not verified venue taste/i);assert.equal(u.$('#resultCount').textContent,'Independent tasting reference search');u.click(jump);const route=new URL(u.win.location.href);assert.equal(route.searchParams.get('family'),'Whiskey');assert.equal(route.searchParams.get('tastingStage'),'Additional palate / texture');assert.equal(route.searchParams.get('q'),'"pine"');assert.equal(u.$('#resultCount').textContent,'1 profile');assert.match(u.$('#catalogDeck').textContent,/Additional tasting reference.*Not confirmation of venue taste/s);assert.doesNotMatch(u.$('#catalogDeck').textContent,/Compass Box Peat Monster|Ichiro|Buffalo Trace straight rye/);
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$(jump).hidden,false);
 }finally{u.close();}
});
test('primary and independent questions remain distinct, exact and nonautomatic',async()=>{
 const u=await mount();try{let b=submit(u,'Which whiskeys have pine on the palate?');assert.match(b.textContent,/2 exact recorded Palate word matches/);b=submit(u,'Which whiskeys have pine in independent palate references?');assert.match(b.textContent,/1 exact independent palate \/ texture word match/);assert.equal(new URL(u.win.location.href).searchParams.has('tasting'),false);for(const q of ['Which whiskeys have no pine in additional palate notes?','Which whiskeys have pine in unspecified palate notes?','Which whiskeys have pine in additional aroma and palate notes?']){submit(u,q);assert.equal(u.$(jump).hidden,true,q);}
 }finally{u.close();}
});
