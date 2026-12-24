// Append individually researched specs. This does not research or verify a source by itself.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {pairingGuidance} from '../js/pairing-guidance.js';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');
const catalog=read('data/drinks.json'), report=read('data/flavor-audit.json'), ledger=read('audits/recursive-review.json');
const date=process.argv[2], paths=process.argv.slice(3);
assert.match(date,/^\d{4}-\d{2}-\d{2}$/);assert.ok(paths.length);
const specs=paths.flatMap(p=>read(p));
const seen=new Set(ledger.reviews.map(r=>r.id));
const snapshot=d=>structuredClone(Object.fromEntries(['tasting','research','pairings','pairingReview','signatureTraits','tags','strength','ingredients','menu'].map(k=>[k,d[k]])));
let inserted=0;
for(const s of specs){
 if(seen.has(s.id))continue;
 const d=catalog.entries.find(d=>d.id===s.id);assert.ok(d,s.id);
 for(const k of ['scope','uncertainty','confidence','status','summary'])assert.ok(typeof s[k]==='string'&&s[k].trim(),s.id+' '+k);
 assert.ok(['corrected','verified','partial','unresolved'].includes(s.outcome),s.id);
 assert.ok(Array.isArray(s.sources)&&s.sources.length,s.id);
 const sources=s.sources.map(x=>{
   const url=x.url;
   if(typeof url==='string'&&/^(?:\.\/)?assets\/build-sheets\/[a-z0-9-]+\.pdf$/.test(url)){
     const path=url.replace(/^\.\//,'');assert.ok(fs.existsSync(path),path);
     return {...x,url:'https://github.com/Papasmurf0098/Voodoo-Dink-Library-II/blob/main/'+path,accessed:date};
   }
   return {...x,accessed:date};
 });
 for(const x of sources){assert.match(x.url,/^https?:\/\//);assert.ok(x.supports&&x.title&&x.type&&x.accessStatus,s.id)}
 if(s.outcome==='verified'||s.outcome==='corrected')assert.ok(sources.some(x=>!/(unavailable|failed|not-retrieved)/i.test(x.accessStatus)),s.id);
 const before=snapshot(d);
 if(s.tasting){assert.ok(Array.isArray(s.tasting.aroma)&&Array.isArray(s.tasting.flavor)&&typeof s.tasting.body==='string'&&typeof s.tasting.finish==='string',s.id);d.tasting=s.tasting}
 if(s.traits)d.signatureTraits=s.traits;
 if(s.tags)d.tags=s.tags;
 const r=d.research;
 r.reviewedAt=date;r.confidence=s.confidence;r.profileLevel=s.scope;r.ambiguityStatus=s.uncertainty;
 r.caveats=[s.uncertainty,...(s.caveats??[])];r.sources=[...sources,...r.sources];r.sourceTypesConsulted=[...new Set(r.sources.map(x=>x.type))];
 r.tastingBasis=s.tastingBasis||(['Cocktail','Mocktail'].includes(d.family)
  ? 'Ingredient/build-based sensory expectations, not firsthand tasting or measured recipe balance. Menu and training sheets may describe different versions; no exact dilution, sweetness or finished strength inferred.'
  : ['Soft Drink','Water'].includes(d.family)
    ? 'Product or menu identity and scoped published evidence; descriptions explicitly marked as expectations are editorial, not firsthand venue tasting.'
    : 'Published evidence for a reference product, scoped to the stated expression or release, not firsthand venue tasting. No ingredients or strength inferred from sensory notes.');
 r.resolution=s.summary;r.conflictsFound=s.uncertainty;r.flavorCheck={checkedAt:date,status:s.status,summary:s.summary,evidenceUrls:sources.filter(x=>!/(unavailable|failed|not-retrieved)/i.test(x.accessStatus)).map(x=>x.url)};
 if(s.pairReasons){assert.equal(s.pairReasons.length,d.pairings.restaurant.length,s.id);d.pairings.restaurant.forEach((p,i)=>{assert.ok(s.pairReasons[i].length>20,s.id);p.reason=s.pairReasons[i];p.conditional=true})}
 d.pairingReview={...d.pairingReview,reviewedAt:date,rulesCheckedAt:date,conditional:true,basis:'Existing dish suggestions assessed against the scoped reference. Food-service availability and ingredients not freshly checked. These are not restaurant endorsements or tested guarantees.'};
 const row=report.profiles.find(p=>p.id===d.id);assert.ok(row,s.id);
 Object.assign(row,{flavorEvidence:s.status,evidenceBasis:s.scope,corrections:[s.summary],pairingCount:d.pairings.restaurant.length,pairingCautionCount:d.pairings.restaurant.reduce((n,p)=>n+pairingGuidance(d,p).length,0),openQuestions:[s.uncertainty]});
 ledger.reviews.push({id:d.id,checkedAt:date,outcome:s.outcome,scope:s.scope,sources,remainingUncertainty:s.uncertainty,summary:s.summary,before,after:snapshot(d)});
 seen.add(d.id);inserted++;
}
const meta={...catalog.audit.recursiveReview,checkedAt:date,reviewedRecords:seen.size,remainingRecords:catalog.entries.length-seen.size};catalog.audit.recursiveReview=meta;report.recursiveReview=meta;
report.counts.lowConfidenceProfiles=catalog.entries.filter(d=>!d.duplicateOf&&d.research.confidence==='Low').length;report.counts.evidenceStatuses={};for(const d of catalog.entries){const k=d.research.flavorCheck.status;report.counts.evidenceStatuses[k]=(report.counts.evidenceStatuses[k]||0)+1}
if(inserted){write('data/drinks.json',catalog);fs.copyFileSync('data/drinks.json','drinks.json');write('data/flavor-audit.json',report);write('audits/recursive-review.json',ledger)}
console.log({inserted,totalReviewed:seen.size,spiritReviewed:catalog.entries.filter(d=>['Whiskey','Spirit'].includes(d.family)&&seen.has(d.id)).length,remaining:meta.remainingRecords});
