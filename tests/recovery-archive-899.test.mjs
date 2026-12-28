import {retainedCandidate} from '../scripts/verified-candidate-history.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const sourceCommit='5bd319828fd53d46ef3260225dbf658bd9587586',sourceTree='4d86cfb37140266ed0771b47e183da2968232fcf';
const fixed=[["README.md", 17038, "3f62861505d0abcf0a35ed050e6106398674cc3381569fd54a670ac923a107dd"], ["NEXT_SESSION.md", 79416, "622c5b7bb94be2ad5b22ba37beeb44d3a5acd33232b6e4dbb1df642110c5819f"], ["BACKLOG.md", 2187, "20370a916aac5c23a0e652aa098710846e248bbecbce14538d719d618e74a15e"], ["METRICS.md", 31597, "e396aa6fab87ae70c6cb93820e5c0966b61e579131a4f6f70766407e5e7f98c3"], ["RELEASE_NOTES.md", 38020, "f4d08d08a7f62c900c718ca45a800eb4a61920dfa7c23bccca8959d56e906bf8"]];
const archive=name=>name.replace(/\.md$/,'_HISTORY_through-899.md');
test('899 documentation archive preserves each actual verified main byte with source commit and tree',()=>{
 const manifest=JSON.parse(readFileSync(new URL('audits/docs-archive-through-899.json',root),'utf8'));
 assert.equal(manifest.sourceCommit,sourceCommit);assert.equal(manifest.sourceTree,sourceTree);
 assert.deepEqual(manifest.files,fixed.map(([name,bytes,sha256])=>({name,archive:archive(name),bytes,sha256})));
 assert.equal(manifest.archivedBytes,fixed.reduce((n,row)=>n+row[1],0));
 for(const[name,bytes,sha]of fixed){const data=readFileSync(new URL(archive(name),root));assert.equal(data.length,bytes,name);assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);}
});
test('active handoff stays concise, includes every recent candidate, and retains all exact historical links',()=>{
 const readme=readFileSync(new URL('README.md',root),'utf8');let total=0;
 for(const[name]of fixed){const bytes=readFileSync(new URL(name,root));total+=bytes.length;const current=bytes.toString();
  for(const rev of [499,635,710,813,899]){const href=name.replace(/\.md$/,`_HISTORY_through-${rev}.md`);assert.ok(current.includes(`](${href})`),name+' '+rev);assert.ok(readme.includes(`](${href})`),href);}
 }
 assert.ok(total<50000,'active five docs should remain under 50 kB, actual '+total);
 const handoff=readFileSync(new URL('NEXT_SESSION.md',root),'utf8');assert.ok(handoff.indexOf(sourceCommit)<1000);for(let rev=900;rev<=906;rev++)assert.ok(retainedCandidate(handoff,rev,root),'lost recent candidate '+rev);
 assert.ok(handoff.includes('296 independent'));assert.ok(handoff.includes('b6d3ec124cc991adae1304fdae677902e1fe982b'));
});
