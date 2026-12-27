import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#styleQuestionJump';
function submit(u,words){const input=u.$('#searchInput');input.value=words;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('exact general style question opens existing sourced guide without changing drink or dish selection',async()=>{
 const u=await mount('?family=Wine&dish=gumbo');try{
 const words='What is bourbon?',b=submit(u,words),origin=u.win.location.href;
 assert.ok(b,'exact style action absent');assert.equal(b.hidden,false);assert.match(b.textContent,/General style guide.*Bourbon vs\. rye/i);assert.equal(u.$('#styleGuide').open,false);assert.equal(u.$('[data-action="study-start-style"]').hidden,true);assert.equal(u.win.document.activeElement.id,'styleQuestionJump');
 u.click(jump);assert.equal(u.$('#styleGuide').open,true);await until(()=>u.win.document.activeElement.id==='styleGuideQuestionTitle');const guide=u.$('#styleGuideTopics');assert.equal(guide.querySelectorAll('.style-guide-topic').length,1);assert.match(guide.textContent,/51% corn.*51% rye/i);assert.match(guide.textContent,/not confirmation of any venue bottle/i);assert.equal(u.win.location.href,origin);assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
 }finally{u.close();}
});
test('exact same-guide comparison stays general; stale, explicit product, private and unsupported questions do not open it',async()=>{
 const u=await mount();try{const b=submit(u,'What is the difference between tequila and mezcal?');assert.match(b.textContent,/Tequila vs\. mezcal/);u.click(jump);assert.equal(u.$('#styleGuide').open,true);const field=u.$('#searchInput');field.value='What is Monkey Shoulder?';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(b.hidden,true);b.click();assert.equal(u.$('#styleGuide').open,false);u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(u.$(jump).hidden,true);assert.match(u.$('#drinkQuestionJump').textContent,/Recorded identity.*Monkey Shoulder/);}finally{u.close();}
 for(const route of ['?q=What%20is%20bur','?q=What%20is%20the%20difference%20between%20gin%20and%20bourbon','?scope=favorites&q=What%20is%20bourbon','?training=1&q=What%20is%20bourbon']){const x=await mount(route);try{assert.equal(x.$(jump).hidden,true);}finally{x.close();}}
});
