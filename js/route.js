import { FAMILY_ORDER, BEVERAGE_MENU_SECTIONS, FLAVOR_FILTERS, getCategories, canonicalCategory, DEFAULT_SORT, SORT_OPTIONS, STRENGTH_SCOPES, TRAINING_FIELDS, TASTING_SEARCH_SCOPES } from './catalog.js';

export const FILTER_DEFAULTS = Object.freeze({
  query: '', family: 'All', category: 'All', confidence: 'All',
  pairingsOnly: false, caveatsOnly: false, dish: '', dishLegacy: '', flavor: '', menu: '', menuSection: '', strengthScope: '', trainingOnly: false, trainingField: '', ingredientsOnly:false, tastingOnly:false, tastingStage:'',
});

// Keep the active dish ID canonical for filtering, but retain the original
// historical link in the URL until the user explicitly selects another dish.
export function resolveDishRoute(id, food) {
  const dish=food.find(item=>item.id===id||item.legacyIds?.includes(id));
  return {dish:dish?.id||'',dishLegacy:dish&&dish.id!==id?id:''};
}

export function readRoute(search, entries, food, defaultSort = DEFAULT_SORT) {
  const params = new URLSearchParams(search);
  const family = FAMILY_ORDER.includes(params.get('family')) ? params.get('family') : 'All';
  const requestedCategory = canonicalCategory(family,params.get('category'));
  const category = getCategories(entries, family).some(({ name }) => name === requestedCategory) ? requestedCategory : 'All';
  const drink = params.get('drink');
  const selectedId = entries.find((entry) => entry.id === drink || entry.legacyIds.includes(drink))?.id || null;
  const comparison=params.get('compare');
  const compareId=selectedId&&comparison?entries.find(entry=>entry.id===comparison||entry.legacyIds.includes(comparison))?.id:null;
  const sharedCompareId=compareId&&compareId!==selectedId?compareId:null;
  const tastingOnly=params.get('training') !== '1' && params.get('ingredients') !== '1' && params.get('tasting') === '1';
  return {
    ...FILTER_DEFAULTS, family, category, selectedId, sharedCompareId,
    missingCompare:Boolean(selectedId&&comparison&&!sharedCompareId),
    query: params.get('q') || '',
    confidence: ['High', 'Medium', 'Low'].includes(params.get('confidence')) ? params.get('confidence') : 'All',
    scope: ['favorites', 'recent'].includes(params.get('scope')) ? params.get('scope') : 'all',
    sort: SORT_OPTIONS.includes(params.get('sort')) ? params.get('sort') : defaultSort,
    pairingsOnly: params.get('pairings') === '1',
    caveatsOnly: params.get('caveats') === '1',
    ...resolveDishRoute(params.get('dish'),food),
    flavor: Object.hasOwn(FLAVOR_FILTERS, params.get('flavor')) ? params.get('flavor') : '',
    menu: ['listed', 'not-found'].includes(params.get('menu')) ? params.get('menu') : '',
    menuSection: Object.hasOwn(BEVERAGE_MENU_SECTIONS,params.get('menuSection')) ? params.get('menuSection') : '',
    strengthScope: Object.hasOwn(STRENGTH_SCOPES, params.get('strength')) ? params.get('strength') : '',
    trainingOnly: params.get('training') === '1',
    ingredientsOnly: params.get('training') !== '1' && params.get('ingredients') === '1',
    tastingOnly,
    tastingStage:tastingOnly&&TASTING_SEARCH_SCOPES.includes(params.get('tastingStage'))?params.get('tastingStage'):'',
    trainingField: params.get('training') === '1' && Object.hasOwn(TRAINING_FIELDS,params.get('trainingField')) ? params.get('trainingField') : '',
    missingDrink: Boolean(drink && !selectedId),
  };
}

export function routeUrl(pathname, state) {
  const params = new URLSearchParams();
  const fields = { query: 'q', family: 'family', category: 'category', confidence: 'confidence', scope: 'scope', sort: 'sort', selectedId: 'drink', dish: 'dish', flavor: 'flavor', menu: 'menu', menuSection: 'menuSection', strengthScope: 'strength' };
  const defaults = { ...FILTER_DEFAULTS, scope: 'all', sort: DEFAULT_SORT, selectedId: null };
  for (const [key, param] of Object.entries(fields)) {
    if (state[key] && state[key] !== defaults[key]) params.set(param, key==='dish'&&state.dishLegacy?state.dishLegacy:state[key]);
  }
  if (state.pairingsOnly) params.set('pairings', '1');
  if (state.caveatsOnly) params.set('caveats', '1');
  if (state.trainingOnly) {
    params.set('training', '1');
    if (Object.hasOwn(TRAINING_FIELDS,state.trainingField)) params.set('trainingField',state.trainingField);
  } else if (state.ingredientsOnly) params.set('ingredients','1');
  else if (state.tastingOnly) {
    params.set('tasting','1');
    if(TASTING_SEARCH_SCOPES.includes(state.tastingStage)) params.set('tastingStage',state.tastingStage);
  }
  return `${pathname}${params.size ? `?${params}` : ''}`;
}

export function profileUrl(href, id) {
  const url = new URL(href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('drink', id);
  return url.href;
}

// Share just public profile identities, never the sender's query, dish,
// saved memberships or reading history. Recipient validates both identities.
export function comparisonUrl(href,leftId,rightId) {
  const url=new URL(profileUrl(href,leftId));
  if(rightId&&rightId!==leftId)url.searchParams.set('compare',rightId);
  return url.href;
}
