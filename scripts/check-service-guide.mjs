// Fast, read-only preflight. These are the user-facing service help contracts
// also exercised by the existing full browser/DOM-based guide tests.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export const GUIDE_REQUIREMENTS=Object.freeze([
  ['shared dish name and budget recovery',/no shared.*separate.*budget.*name search/i],
  ['dish group navigation',/jump between dish groups/i],
  ['optional scan distinct from a budget',/optional separate price scan.*not a budget/i],
  ['show prices opens the list',/optional separate price scan.*not a budget.*opens the list/i],
  ['first price and reciprocal return',/First recorded price.*Back to price controls/i],
  ['price beyond preview',/beyond preview.*first recorded price/i],
  ['like-for-like price placement',/Compare recorded amounts by placement.*same.*unit/i],
  ['compact reasons',/Compact.*reasons on demand/i],
  ['practice action placement',/Study action beside.*reference/i],
]);
export function missingServiceGuideRequirements(readme){
  // Historical links and notes do not fulfill an active quick-guide promise.
  const guide=/^## Quick guide\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(readme)?.[1]||'';
  return GUIDE_REQUIREMENTS.filter(([,pattern])=>!pattern.test(guide)).map(([name])=>name);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');
  const missing=missingServiceGuideRequirements(readme);
  if(missing.length){console.error('Active service guide missing: '+missing.join('; ')+'. Preserve user-facing help during archive compaction.');process.exitCode=1;}
  else console.log('Active service guide verified: '+GUIDE_REQUIREMENTS.length+' workflow contracts.');
}
