import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const indexPath='audits/docs-archive-index.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const contains=(source,id)=>new RegExp('\\bCandidate '+id+'\\b').test(source);
const linked=(source,path)=>source.includes(']('+path+')');
// Active candidates are explicit. Historical candidates may live in a directly
// linked, indexed byte-verified handoff. Never infer them from a revision range.
export function retainedCandidate(active,id,root){
 if(!Number.isSafeInteger(id)||id<=0)return false;
 if(contains(active,id))return true;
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
