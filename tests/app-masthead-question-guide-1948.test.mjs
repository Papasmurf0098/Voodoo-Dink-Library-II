import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';
const jump='#questionGuideJump',help='#searchQuestionHelp';
test('home search examples shortcut opens existing guide, keeps route, and closes back to the masthead',async()=>{
 const scroll=[];const u=await mount('',{onScrollIntoView:id=>scroll.push(id)});try{const origin=u.win.location.href,b=u.$(jump),h=u.$(help);assert.ok(b&&!b.hidden&&!b.disabled);assert.ok(u.$('.masthead').contains(b));assert.equal(b.getAttribute('aria-controls'),'searchQuestionHelp');u.click(jump);assert.ok(h.open);assert.equal(u.win.document.activeElement,h.querySelector('summary'));assert.equal(b.getAttribute('aria-expanded'),'true');assert.equal(u.win.location.href,origin);assert.equal(h.querySelectorAll('[data-action="search-question-example"]').length,76);u.click('[data-action="search-question-close"]');assert.ok(!h.open);assert.equal(u.win.document.activeElement,b);assert.equal(scroll.at(-1),b.id);assert.equal(b.getAttribute('aria-expanded'),'false');assert.equal(u.win.location.href,origin);
 }finally{u.close();}
});
test('shortcut stays hidden on active public and private filters; running an example never returns to empty home',async()=>{
 for(const q of ['?q=Meiomi','?family=Wine','?dish=gumbo','?scope=favorites']){const u=await mount(q);try{assert.ok(u.$(jump).hidden&&u.$(jump).disabled);u.$('#searchInput').focus();u.$(jump).dispatchEvent(new u.win.MouseEvent('click',{bubbles:true}));assert.equal(u.win.document.activeElement,u.$('#searchInput'));assert.ok(!u.$(help).open);}finally{u.close();}}
 const v=await mount();try{v.click(jump);const b=[...v.$(help).querySelectorAll('[data-action="search-question-example"]')].find(n=>n.textContent==='What wine pairs with Raw Oysters?');b.click();assert.equal(v.$('#searchInput').value,b.textContent);assert.ok(v.$(jump).hidden);assert.ok(!v.$(help).open);assert.notEqual(v.win.document.activeElement,v.$(jump));}finally{v.close();}
});
test('native summary close and open via bottom summary preserve their own origin',async()=>{
 const u=await mount();try{const h=u.$(help);u.click(jump);u.click(help+' summary');await until(()=>!h.open&&u.win.document.activeElement===u.$(jump));u.click(help+' summary');assert.ok(h.open);u.click('[data-action="search-question-close"]');assert.equal(u.win.document.activeElement,h.querySelector('summary'));}finally{u.close();}
});
test('masthead shortcut keeps wrap-safe 44px target and independent mobile grid row',()=>{const css=readFileSync(new URL('styles.css',root),'utf8');assert.match(css,/\.question-guide-jump\s*\{[^}]*min-height:\s*44px[^}]*overflow-wrap:\s*anywhere/);assert.match(css,/\.question-guide-jump\s*\{[^}]*grid-row:\s*3/);});
