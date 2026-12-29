// Read-only public-catalog source coverage. Not current venue availability or
// user behavior. Mirrors exact one-dish numeric shortlist eligibility.
import {readFileSync} from 'node:fs';
import {strengthScope,explicitStrengthUnitEvidence,parseReferenceStrengthQuery} from '../js/catalog.js';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const safeUrl=url=>{try{return ['https:','http:'].includes(new URL(url).protocol);}catch{return false;}};
const scopes=[['Bourbon','category','under 100 proof'],['Bourbon','category','under 90 proof'],['Rye whiskey','category','under 100 proof'],['Gin','category','under 100 proof'],['Beer','family','under 8% ABV'],['Spirit','family','under 40% ABV'],['Wine','family','under 14% ABV']];
export function auditStrengthShortlists(){
  const entries=read('data/drinks.json').entries.filter(e=>!e.duplicateOf&&e.menu?.status==='listed'),dishes=read('data/food.json').dishes.filter(d=>d.status==='listed');
  const summaries=scopes.map(([name,field,bound])=>{
    const q=parseReferenceStrengthQuery(bound);if(!q?.valid||q.cutoff!=='below'||q.inclusive)throw Error('Unexpected audit bound');
    const eligible=entries.filter(e=>e[field]===name&&strengthScope(e.strength)==='reference'&&Number.isFinite(e.strength[q.unit])&&e.strength[q.unit]<q.value);
    const rows=dishes.map(d=>{
      const matches=eligible.filter(e=>e.pairings?.restaurant?.some(p=>p.dishId===d.id));
      const small=matches.length>0&&matches.length<=5;
      const reviewed=small&&matches.every(e=>{const p=e.pairings.restaurant.find(p=>p.dishId===d.id);return p.reason&&safeUrl(p.sourceUrl)&&p.editorialReview?.checkedAt&&safeUrl(p.editorialReview.drinkSourceUrl)&&safeUrl(p.editorialReview.foodSourceUrl);});
      const sourced=reviewed?matches.filter(e=>explicitStrengthUnitEvidence(e,q.unit).some(s=>safeUrl(s.url)&&s.accessed&&s.supports)):[];
      return {dish:d.id,count:matches.length,kind:!matches.length?'zero':!small?'large':!reviewed?'pairing-source-gap':sourced.length===matches.length?'complete':'numeric-source-gap',...(reviewed?{sourced:sourced.map(e=>e.id),missing:matches.filter(e=>!sourced.includes(e)).map(e=>e.id)}:{})};
    });
    const totals=Object.fromEntries(['zero','large','pairing-source-gap','complete','numeric-source-gap'].map(kind=>[kind,rows.filter(r=>r.kind===kind).length]));
    return {scope:name,field,bound,totals,rows};
  });
  return {scope:'synthetic menu-listed single-dish numeric reference candidates; no actual venue bottle, service, availability or user behavior',dishCount:dishes.length,scenarios:summaries.length*dishes.length,summaries};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify(auditStrengthShortlists(),null,2));
