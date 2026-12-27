import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import{JSDOM}from'jsdom';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function shell(){const timers=[];const dom=new JSDOM(html,{url:'https://example.com/library/?q=Stella',runScripts:'dangerously',beforeParse(win){win.setTimeout=(fn,ms)=>{timers.push({fn,ms});return timers.length;};win.localStorage.setItem('nightcap:v2:favorites','["stella"]');}});const w=dom.window,$=s=>w.document.querySelector(s);return{dom,w,$,timers,close:()=>w.close()};}
test('optional external typography is non-blocking on screen and becomes available after stylesheet load',()=>{
 const ui=shell();try{const font=ui.$('link[href^="https://fonts.googleapis.com/css"]');assert.equal(font.media,'print');font.dispatchEvent(new ui.w.Event('load'));assert.equal(font.media,'all');assert.equal(ui.$('link[href="styles.css"]').media,'');}
 finally{ui.close();}
});
test('slow module startup reveals an accessible reload control after bounded delay without clearing data or stealing focus',()=>{
 const ui=shell();try{const recovery=ui.$('#bootRecovery'),status=ui.$('#bootStatus');assert.ok(recovery);assert.equal(recovery.hidden,true);assert.equal(status.getAttribute('role'),'status');assert.equal(status.textContent,'Opening the library…');
 const timer=ui.timers.find(t=>t.ms===15000);assert.ok(timer);const focus=ui.w.document.activeElement;timer.fn();assert.equal(recovery.hidden,false);assert.match(status.textContent,/taking longer/i);assert.match(recovery.textContent,/wait.*try again/i);assert.match(recovery.textContent,/saved.*not.*clear/i);assert.equal(ui.w.document.activeElement,focus);assert.equal(ui.$('#bootRetry').type,'button');assert.equal(ui.w.localStorage.getItem('nightcap:v2:favorites'),'["stella"]');assert.equal(ui.w.location.search,'?q=Stella');
 }finally{ui.close();}
});
test('module failure is immediate and timer never overwrites it; unrelated asset failures are not app errors',()=>{
 const ui=shell();try{ui.$('.marble-scene').dispatchEvent(new ui.w.Event('error'));assert.equal(ui.$('#bootRecovery')?.hidden,true);ui.$('#libraryModule').dispatchEvent(new ui.w.Event('error'));assert.equal(ui.$('#bootRecovery').hidden,false);const message=ui.$('#bootStatus').textContent;assert.match(message,/app code.*could not.*load/i);ui.timers.find(t=>t.ms===15000).fn();assert.equal(ui.$('#bootStatus').textContent,message);assert.equal(ui.w.localStorage.getItem('nightcap:v2:favorites'),'["stella"]');}
 finally{ui.close();}
});
test('late watchdog or module event cannot replace a successfully rendered library or normal catalog error',()=>{
 for(const markup of ['<main id="catalogDeck">Library loaded</main>','<section class="fatal-state">Library unavailable</section>']){
  const ui=shell();try{ui.$('#app').innerHTML=markup;const before=ui.$('#app').innerHTML;ui.timers.find(t=>t.ms===15000)?.fn();ui.$('#libraryModule')?.dispatchEvent(new ui.w.Event('error'));assert.equal(ui.$('#app').innerHTML,before);}finally{ui.close();}
 }
});
