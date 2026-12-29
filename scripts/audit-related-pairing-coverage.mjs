import {readFileSync} from 'node:fs';
import {normalizeCatalog,getRelated,getRelatedForReviewedDishes} from '../js/catalog.js';
const root=new URL('../',import.meta.url),entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root)))),dishes=JSON.parse(readFileSync(new URL('data/food.json',root))).dishes;
const listed=new Set(dishes.filter(d=>d.status==='listed').map(d=>d.id));
const hasReviewed=(e,id)=>e.menu?.status==='listed'&&!e.duplicateOf&&e.pairings?.restaurant?.some(p=>p.dishId===id&&p.reason&&p.sourceUrl&&p.editorialReview?.checkedAt&&p.editorialReview?.drinkSourceUrl&&p.editorialReview?.foodSourceUrl);
let contexts=0,withEligible=0,priorNone=0,afterNone=0,increase=0,decrease=0,priorCount=0,afterCount=0,noShared=0;const examples=[];
for(const origin of entries.filter(e=>e.menu.status==='listed')){
 const top=getRelated(entries,origin);
 for(const pair of origin.pairings?.restaurant||[]){
  if(!listed.has(pair.dishId))continue;
  const result=getRelatedForReviewedDishes(entries,origin,[pair.dishId]);if(!result.scoped)continue;contexts++;
  if(!result.eligibleCount){noShared++;continue}
  withEligible++;
  const old=top.filter(e=>hasReviewed(e,pair.dishId)).length,next=result.reviewedIds.size;
  priorCount+=old;afterCount+=next;if(!old)priorNone++;if(!next)afterNone++;if(next>old)increase++;if(next<old)decrease++;
  if(!old&&examples.length<5)examples.push({entry:origin.name,dish:pair.name,before:old,after:next,first:result.entries[0].name});
 }
}
console.log(JSON.stringify({contexts,withEligible,noShared,priorNone,afterNone,increase,decrease,priorCount,afterCount,examples},null,2));
