import { normalizeCatalog } from './catalog.js';

// Include parsing in the deadline: a response whose body stalls must not hang boot.
export async function fetchJson(path, { timeoutMs = 10000, fetcher = fetch } = {}) {
  const controller = new AbortController();
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('The request timed out. Reconnect and try again.'));
    }, timeoutMs);
  });
  try {
    return await Promise.race([
      Promise.resolve().then(async () => {
        const response = await fetcher(path, { signal: controller.signal });
        if (!response.ok) throw new Error(`Request failed (${response.status}).`);
        return response.json();
      }),
      deadline,
    ]);
  } finally { clearTimeout(timer); }
}

export function validateCatalog(payload) {
  return normalizeCatalog(globalThis.VoodooDataSchema.checkCatalog(payload));
}
export function validateFood(payload) {
  const dishes = globalThis.VoodooDataSchema.checkFood(payload);
  return dishes.filter((dish) => dish.status !== 'not-found').map((dish) => {
    const legacyDishes=dishes.filter(old=>old.replacedBy===dish.id).map(({id,name})=>({id,name}));
    return {...dish,legacyIds:legacyDishes.map(old=>old.id),legacyDishes};
  }).sort((a, b) => a.name.localeCompare(b.name));
}

export async function loadCatalog(options) { return validateCatalog(await fetchJson('./data/drinks.json', options)); }
export async function loadFood(options) { return validateFood(await fetchJson('./data/food.json', options)); }
