import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const indexPath='audits/docs-archive-index.json';
const segmentIndex='audits/checkpoint-segments.json';
const segmentScope='exact-main-tree-and-ci-pages-ui; public-byte-comparison-unavailable';
const selectedScope='exact-main-tree-and-ci-pages; selected-public-bytes-verified; browser-ui-unavailable';
const selectedUiScope='exact-main-tree-and-ci-pages-ui; selected-public-bytes-verified';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const contains=(source,id)=>new RegExp('\\bCandidate '+id+'\\b').test(source);
const linked=(source,path)=>source.includes(']('+path+')');
// A checkpoint segment proves the exact Git handoff, not byte identity of
// all deployed public files. Explicit scope, deterministic paths and hashes
// keep these records separate from the older full documentation archives.
function retainedCheckpoint(active,id,root){
 if(!linked(active,segmentIndex))return false;
 let rows;
 try{const index=JSON.parse(readFileSync(new URL(segmentIndex,root)));if(index.version!==1||!Array.isArray(index.segments))return false;rows=index.segments;if(new Set(rows.map(row=>row.revision)).size!==rows.length)return false;}catch{return false;}
 for(const row of rows){
  if(!Number.isSafeInteger(row.revision)||row.revision<id)continue;
  const file='CHECKPOINT_HANDOFF_through-'+row.revision+'.md',manifest='audits/checkpoint-handoff-through-'+row.revision+'.json';
  if(row.manifest!==manifest||!/^[a-f0-9]{40}$/.test(row.sourceCommit)||!/^[a-f0-9]{40}$/.test(row.sourceTree))continue;
  try{
   const raw=readFileSync(new URL(manifest,root));if(hash(raw)!==row.manifestSha256)continue;
   const m=JSON.parse(raw);if(m.revision!==row.revision||m.sourceCommit!==row.sourceCommit||m.sourceTree!==row.sourceTree||m.file!==file||![segmentScope,selectedScope,selectedUiScope].includes(m.verificationScope))continue;
   if([selectedScope,selectedUiScope].includes(m.verificationScope)){const path='audits/public-release-'+row.revision+'-bytes.json';if(m.publicEvidence!==path)continue;const rawEvidence=readFileSync(new URL(path,root));if(hash(rawEvidence)!==m.publicEvidenceSha256)continue;const evidence=JSON.parse(rawEvidence);if(evidence.sourceCommit!==row.sourceCommit||evidence.sourceTree!==row.sourceTree||evidence.revision!==row.revision||!Array.isArray(evidence.results)||!evidence.results.length||!evidence.results.every(r=>r.ok===true&&/^[a-f0-9]{64}$/.test(r.expected)&&r.expected===r.actual)||new Set(evidence.results.map(r=>r.path)).size!==evidence.results.length||!evidence.results.some(r=>r.path==='sw.js'))continue;}
   const bytes=readFileSync(new URL(file,root));if(bytes.length!==m.bytes||hash(bytes)!==m.sha256)continue;
   if(contains(bytes.toString('utf8'),id))return true;
  }catch{continue;}
 }
 return false;
}
// Active candidates are explicit. Historical candidates may live in a directly
// linked, indexed byte-verified handoff. Never infer them from a revision range.
export function retainedCandidate(active,id,root){
 if(!Number.isSafeInteger(id)||id<=0)return false;
 if(contains(active,id))return true;
 if(retainedCheckpoint(active,id,root))return true;
 if(!linked(active,indexPath))return false;
 let rows;
 try{const index=JSON.parse(readFileSync(new URL(indexPath,root)));if(index.version!==1||!Array.isArray(index.archives))return false;rows=index.archives.slice().sort((a,b)=>b.revision-a.revision)}catch{return false}
 for(const row of rows){
  if(!Number.isSafeInteger(row.revision)||row.revision<id)continue;
  const path='NEXT_SESSION_HISTORY_through-'+row.revision+'.md',manifest='audits/docs-archive-through-'+row.revision+'.json';
  if(!linked(active,path)||row.manifest!==manifest)continue;
  try{
   const raw=readFileSync(new URL(manifest,root));
   if(hash(raw)!==row.manifestSha256)continue;
   const m=JSON.parse(raw);
   if(m.sourceCommit!==row.sourceCommit||m.sourceTree!==row.sourceTree||m.archivedBytes!==row.archivedBytes)continue;
   if(!/^[a-f0-9]{40}$/.test(m.sourceCommit)||!/^[a-f0-9]{40}$/.test(m.sourceTree))continue;
   const files=m.files.filter(f=>f.name==='NEXT_SESSION.md'&&f.archive===path);
   if(files.length!==1)continue;
   const bytes=readFileSync(new URL(path,root));
   if(bytes.length!==files[0].bytes||hash(bytes)!==files[0].sha256)continue;
   if(contains(bytes.toString('utf8'),id))return true;
  }catch{continue}
 }
 return false;
}
