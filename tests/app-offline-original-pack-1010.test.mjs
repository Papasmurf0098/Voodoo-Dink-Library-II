import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync,statSync} from 'node:fs';import {mount,until} from './app-fixture.mjs';
const revision=Number(readFileSync(new URL('../js/app.js',import.meta.url),'utf8').match(/^const APP_REVISION = ([1-9][0-9]*);$/m)?.[1]);
const good={type:'voodoo:offline-status',ok:true,revision,releaseId:'12345678abcdef0011223344',coreVerified:19,coreTotal:19,foodVerified:true,pdfVerified:0,pdfTotal:25};
const pack='[data-action="offline-pdf-pack"]',cancel='[data-action="offline-pdf-cancel"]',check='[data-action="offline-check"]';
function mock(){let sw,requests=[];return {requests,get sw(){return sw},options:{serviceWorker(win){win.MessageChannel=class{constructor(){this.port1={onmessage:null,close(){}};this.port2={send:data=>this.port1.onmessage?.({data})};}};sw=new win.EventTarget();sw.controller={postMessage:(data,ports)=>requests.push({data,reply:value=>ports[0].send(value)})};const reg=new win.EventTarget();reg.waiting=null;reg.installing=null;sw.register=async()=>reg;return sw;}}};}
test('only explicit current cache check reveals optional pack; 25 originals requested and verified sequentially',async()=>{
 const m=mock(),u=await mount('',m.options);try{assert.ok(u.$(pack),'pack control exists');assert.equal(u.$(pack).hidden,true);assert.equal(m.requests.length,0);u.click(check);assert.equal(m.requests.length,1);m.requests[0].reply(good);assert.equal(u.$(pack).hidden,false);assert.match(u.$(pack).textContent,/up to 14 MB/i);assert.equal(m.requests.length,1,'check does not auto-download');
 u.click(pack);assert.equal(u.$(check).disabled,true);assert.equal(u.$(cancel).hidden,false);const paths=[];
 for(let i=1;i<=25;i++){await until(()=>m.requests.length===i+1);const req=m.requests[i];assert.equal(req.data.type,'voodoo:save-pdf');assert.match(req.data.path,/^assets\/build-sheets\/[a-z0-9-]+\.pdf$/);paths.push(req.data.path);req.reply({type:'voodoo:pdf-status',path:req.data.path,ok:true});}
 await until(()=>u.$(check).disabled===false);assert.equal(new Set(paths).size,25);assert.match(u.$('#offlinePdfPackStatus').textContent,/25\/25.*verified/i);assert.equal(u.$(pack).hidden,true);assert.equal(u.$(cancel).hidden,true);
 }finally{u.close();}
});
test('incompatible cache, failed save, cancel and controller change never claim completion or fetch more',async()=>{
 const m=mock(),u=await mount('',m.options);try{u.click(check);m.requests[0].reply({...good,revision:revision-1});assert.equal(u.$(pack).hidden,true);u.click(pack);assert.equal(m.requests.length,1);
 u.click(check);m.requests[1].reply(good);u.click(pack);await until(()=>m.requests.length===3);m.requests[2].reply({type:'voodoo:pdf-status',path:'wrong.pdf',ok:true});await until(()=>u.$(check).disabled===false);assert.match(u.$('#offlinePdfPackStatus').textContent,/0\/25.*not verified|0\/25.*stopped/i);assert.equal(m.requests.length,3);
 u.click(pack);await until(()=>m.requests.length===4);u.click(cancel);await until(()=>u.$(check).disabled===false);assert.match(u.$('#offlinePdfPackStatus').textContent,/stopped/i);m.requests[3].reply({type:'voodoo:pdf-status',path:m.requests[3].data.path,ok:true});assert.equal(m.requests.length,4);
 u.click(pack);await until(()=>m.requests.length===5);m.sw.controller={postMessage(){throw Error('stale controller used');}};m.sw.dispatchEvent(new u.win.Event('controllerchange'));await until(()=>u.$(check).disabled===false);assert.match(u.$('#offlinePdfPackStatus').textContent,/library changed/i);assert.equal(u.$(pack).hidden,true);
 }finally{u.close();}
});

test('optional pack copy is size-bounded and controls wrap at a 44px target',()=>{const root=new URL('../assets/build-sheets/',import.meta.url),files=readdirSync(root).filter(x=>x.endsWith('.pdf'));assert.equal(files.length,25);const bytes=files.reduce((sum,file)=>sum+statSync(new URL(file,root)).size,0);assert.ok(bytes<=14000000,bytes);const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8'),rule=css.match(/\.offline-pdf-pack,\s*\.offline-pdf-cancel\s*\{([^}]+)\}/)?.[1];assert.match(rule,/min-height:\s*44px/);assert.match(rule,/overflow-wrap:\s*anywhere/);});
