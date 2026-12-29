import test from 'node:test';import assert from 'node:assert/strict';import{JSDOM}from'jsdom';import{measureLayout}from'./browser/layout-probe.mjs';
test('comparison pairing copy probe records fixed geometry for single and both-dish scopes, not private text',()=>{
 const d=new JSDOM('<div id="catalogDeck"></div><div id="comparePairingRow"><h4>PRIVATE DISH</h4><button data-action="compare-return-overview">PRIVATE RETURN</button><div class="service-brief-copy"><button data-action="copy-comparison-pairing">PRIVATE COPY</button></div><div class="compare-columns">PRIVATE REASONS</div></div>',{pretendToBeVisual:true});
 try{
  const w=d.window,doc=w.document;Object.defineProperty(w,'innerWidth',{value:320});Object.defineProperty(w,'innerHeight',{value:568});Object.defineProperty(doc.documentElement,'clientWidth',{value:320});
  const rect=(top,height)=>({top,bottom:top+height,left:12,right:292,width:280,height});let copyTop=450;
  const set=(q,fn)=>{const e=doc.querySelector(q);e.getBoundingClientRect=fn;e.getClientRects=()=>[fn()];};
  set('#comparePairingRow',()=>rect(100,2900));set('#comparePairingRow h4',()=>rect(110,74));set('[data-action="compare-return-overview"]',()=>rect(327,100));set('[data-action="copy-comparison-pairing"]',()=>rect(copyTop,97));set('.compare-columns',()=>rect(560,2000));
  const measure=()=>measureLayout({contentDocument:doc,contentWindow:w}).comparisonPairingCopyPlacement;
  assert.deepEqual(measure(),{topFromHeading:340,height:97,afterReturn:true,beforeDetails:true});assert.doesNotMatch(JSON.stringify(measure()),/PRIVATE/);
  const home=doc.querySelector('.service-brief-copy'),r=doc.querySelector('#comparePairingRow');r.append(home);copyTop=2854;
  assert.deepEqual(measure(),{topFromHeading:2744,height:97,afterReturn:true,beforeDetails:false});
  const col=doc.querySelector('.compare-columns');col.className='compare-table-dish';r.querySelector('[data-action="compare-return-overview"]').after(home);copyTop=450;assert.equal(measure().beforeDetails,true);
  home.hidden=true;assert.equal(measure(),null);
 }finally{d.window.close();}
});
