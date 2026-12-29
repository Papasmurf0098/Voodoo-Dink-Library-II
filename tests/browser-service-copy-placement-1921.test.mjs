import test from 'node:test';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';import {measureLayout} from './browser/layout-probe.mjs';
test('profile service reference geometry measures only fixed relative placement, with and without tasting text',()=>{
 const d=new JSDOM('<div id="catalogDeck"></div><section id="profileService"><h2 id="serviceBriefTitle">PRIVATE HEADING</h2><div id="profileServiceTaste"><p data-service-taste-notes>PRIVATE TASTE</p><div class="service-brief-copy"><button data-action="copy-service-brief">PRIVATE COPY</button></div></div><div class="service-confirm">PRIVATE CONFIRMATION</div></section>',{pretendToBeVisual:true});
 try{
  const w=d.window,doc=w.document;Object.defineProperty(w,'innerWidth',{value:320});Object.defineProperty(w,'innerHeight',{value:568});Object.defineProperty(doc.documentElement,'clientWidth',{value:320});
  const rect=(top,height)=>({top,bottom:top+height,left:12,right:292,width:280,height});let copyTop=760;
  const set=(q,fn)=>{const e=doc.querySelector(q);e.getBoundingClientRect=fn;e.getClientRects=()=>[fn()];};
  set('#profileService',()=>rect(100,3100));set('#serviceBriefTitle',()=>rect(113,116));set('#profileServiceTaste',()=>rect(295,550));set('[data-service-taste-notes]',()=>rect(390,130));set('[data-action="copy-service-brief"]',()=>rect(copyTop,97));set('.service-confirm',()=>rect(900,800));
  const measure=()=>measureLayout({contentDocument:doc,contentWindow:w}).profileServiceCopyPlacement;
  assert.deepEqual(measure(),{topFromHeading:647,height:97,topFromTasteEnd:240,afterTaste:true,beforeConfirmation:true});assert.doesNotMatch(JSON.stringify(measure()),/PRIVATE/);
  const home=doc.querySelector('.service-brief-copy'),section=doc.querySelector('#profileService');section.append(home);copyTop=2477;
  assert.deepEqual(measure(),{topFromHeading:2364,height:97,topFromTasteEnd:1957,afterTaste:true,beforeConfirmation:false});
  doc.querySelector('#profileServiceTaste').remove();section.querySelector('#serviceBriefTitle').after(home);copyTop=250;
  assert.deepEqual(measure(),{topFromHeading:137,height:97,topFromTasteEnd:null,afterTaste:null,beforeConfirmation:true});
  home.hidden=true;assert.equal(measure(),null);
 }finally{d.window.close();}
});
