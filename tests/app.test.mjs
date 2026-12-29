import {EXPECTED_ACTIVE_DISH_COUNT} from './food-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { root, pause, until, mount } from './app-fixture.mjs';

test('profile navigation closes to its originating collection and supports Back/Forward', async () => {
  const ui = await mount('?family=Whiskey');
  try {
    ui.click('[data-action="load-more"]');
    const count = ui.$('#catalogDeck').children.length;
    ui.win.scrollTo({ top: 1200 });
    const trigger = ui.click('.card-open');
    const first = new URL(ui.win.location.href).searchParams.get('drink');
    await pause();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'), 'false');
    ui.click('.related-card');
    const second = new URL(ui.win.location.href).searchParams.get('drink');
    assert.notEqual(first, second);
    ui.win.history.back();
    await until(() => ui.$('#profileTitle')?.textContent === trigger.textContent);
    ui.win.history.forward();
    await until(() => new URL(ui.win.location.href).searchParams.get('drink') === second);
    ui.click('.profile-back');
    await until(() => !ui.$('#profileLayer').classList.contains('is-open'));
    await pause();
    assert.equal(ui.win.location.search, '?family=Whiskey');
    assert.equal(ui.$('#catalogDeck').children.length, count);
    assert.equal(ui.win.scrollY, 1200);
    assert.equal(ui.win.document.activeElement.dataset.drinkId, first);
  } finally { ui.close(); }
});

test('bookmarking preserves the open profile DOM, focus, reading position and sources', async () => {
  const ui = await mount('?drink=bourbon-peach-tea');
  try {
    await pause();
    const scroll = ui.$('.profile-scroll');
    scroll.scrollTop = 340;
    ui.$('.research-panel').open = true;
    const button = ui.click('#profilePanel [data-favorite-id]');
    assert.equal(ui.$('.profile-scroll'), scroll);
    assert.equal(scroll.scrollTop, 340);
    assert.equal(ui.$('.research-panel').open, true);
    assert.equal(ui.win.document.activeElement, button);
    assert.equal(button.getAttribute('aria-pressed'), 'true');
    assert.equal(ui.$('#favoriteCount').textContent, '1');
    ui.click('.profile-back');
    assert.equal(ui.win.location.search, '');
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'), 'true');
  } finally { ui.close(); }
});

test('modified shortcuts do not open profiles, plain R does', async () => {
  const ui = await mount();
  try {
    ui.win.document.dispatchEvent(new ui.win.KeyboardEvent('keydown', { key: 'r', ctrlKey: true, bubbles: true }));
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'), 'true');
    ui.win.document.dispatchEvent(new ui.win.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'), 'false');
  } finally { ui.close(); }
});

export { mount, pause, until };

test('cocktail profile links directly to its own build PDF with source context', async () => {
  const ui = await mount('?drink=verdita');
  try {
    const link = ui.$('.build-sheet-link');
    assert.equal(link.getAttribute('href'), './assets/build-sheets/verdita.pdf');
    assert.equal(link.target, '_blank');
    assert.match(link.rel, /noopener/);
    assert.match(link.getAttribute('aria-label'), /Verdita.*PDF/);
    assert.match(ui.$('.build-sheet').textContent, /Original training page 3/);
  } finally { ui.close(); }
});

test('missing cocktail build is explicit and non-cocktail profiles have no build section', async () => {
  const cocktail = await mount('?drink=bellini');
  try {
    assert.equal(cocktail.$('.build-sheet-link'), null);
    assert.match(cocktail.$('.build-sheet-missing').textContent, /not supplied/);
  } finally { cocktail.close(); }
  const spirit = await mount('?drink=chopin-potato-vodka');
  try {
    assert.equal(spirit.$('.build-sheet'), null);
    assert.equal(spirit.$('.build-sheet-missing'), null);
  } finally { spirit.close(); }
});

test('spirit menu sections remain available outside Refine and filter the correct profiles', async () => {
  const ui = await mount('?family=Spirit');
  try {
    const categories = [...ui.win.document.querySelectorAll('#categoryTabs [data-category]')];
    assert.deepEqual(categories.map((node) => node.dataset.category), ['All', 'Vodka', 'Gin', 'Rum', 'Aperitif', 'Tequila', 'Mezcal', 'Liqueur']);
    assert.equal(ui.$('#categoryTabs').closest('#filterDrawer'), null);
    assert.equal(ui.$('#filterToggle').getAttribute('aria-expanded'), 'false');
    assert.match(ui.$('[data-category="Aperitif"]').textContent, /Aperitifs/);
    for (const category of ['Vodka', 'Gin', 'Rum', 'Aperitif', 'Tequila', 'Mezcal', 'Liqueur']) {
      ui.click(`[data-category="${category}"]`);
      assert.equal(new URL(ui.win.location.href).searchParams.get('category'), category);
      assert.ok(ui.$('#catalogDeck').children.length > 0);
      assert.ok([...ui.win.document.querySelectorAll('.catalog-card__category')].every((node) => node.textContent === category));
      assert.equal(ui.$(`[data-category="${category}"]`).getAttribute('aria-pressed'), 'true');
      assert.equal(ui.win.document.activeElement.dataset.category, category);
    }
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('[data-category="All"]').getAttribute('aria-pressed'), 'true');
    assert.equal(ui.$('[data-category="Vodka"]'), null);
  } finally { ui.close(); }
});

test('spirit subcategory deep links preserve category on opening and closing a profile', async () => {
  const ui = await mount('?family=Spirit&category=Tequila');
  try {
    assert.equal(ui.$('[data-category="Tequila"]').getAttribute('aria-pressed'), 'true');
    ui.click('.card-open');
    ui.click('.profile-back');
    await until(() => !ui.$('#profileLayer').classList.contains('is-open'));
    assert.equal(ui.$('[data-category="Tequila"]').getAttribute('aria-pressed'), 'true');
    assert.equal(new URL(ui.win.location.href).searchParams.get('category'), 'Tequila');
  } finally { ui.close(); }
});

test('rolodex links open complete collections, clear stale filters and focus results', async () => {
  const ui = await mount('?scope=favorites&q=missing&dish=pear&flavor=Smoke');
  try {
    assert.equal(ui.win.document.querySelectorAll('.rolodex-card [data-tray-family]').length, 4);
    for (const [family, title] of [['Wine', 'Wine'], ['Spirit', 'Spirits'], ['Whiskey', 'Whiskey'], ['Cocktail', 'Cocktails']]) {
      const link = ui.$(`.rolodex-card [data-tray-family="${family}"]`);
      assert.equal(new URL(link.href).searchParams.get('family'), family);
      link.click();
      assert.equal(ui.$('#stageTitle').textContent, title);
      assert.equal(ui.$('#searchInput').value, '');
      assert.ok(ui.$('#catalogDeck').children.length > 0);
      assert.equal(ui.win.document.activeElement.id, 'stageTitle');
      assert.equal(new URL(ui.win.location.href).searchParams.get('scope'), null);
      assert.equal(new URL(ui.win.location.href).searchParams.get('dish'), null);
    }
    ui.click('.tray-mobile-key [data-tray-family="Wine"]');
    assert.equal(ui.$('#stageTitle').textContent, 'Wine');
    ui.click('.card-open');
    assert.equal(ui.$('#mainContent').inert, true);
    ui.click('.profile-back');
    await until(() => ui.$('#mainContent').inert === false);
  } finally { ui.close(); }
});

test('tray native links preserve modified-click behavior and route history', async () => {
  const ui = await mount('?family=Beer');
  try {
    const link = ui.$('.rolodex-card [data-tray-family="Wine"]');
    const modified = new ui.win.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
    let intercepted;
    // Observe app behavior, then suppress jsdom's unsupported native new-tab navigation.
    ui.win.addEventListener('click', (event) => { intercepted = event.defaultPrevented; event.preventDefault(); }, { once: true });
    link.dispatchEvent(modified);
    assert.equal(intercepted, false);
    assert.equal(ui.$('#stageTitle').textContent, 'Beer');
    link.click();
    ui.win.history.back();
    await until(() => ui.$('#stageTitle').textContent === 'Beer');
  } finally { ui.close(); }
});

test('profile exposes pairing cautions and honest source-check scope', async () => {
  const ui = await mount('?drink=voodoo-ranger');
  try {
    await pause();
    assert.match(ui.$('#profilePanel').textContent, /Hop bitterness and alcohol may intensify/);
    assert.match(ui.$('.research-panel').textContent, /2026-10-03/);
    assert.match(ui.$('.research-panel').textContent, /reference product/);
    assert.equal(ui.$('.pairing-method'), null);
    assert.doesNotMatch(ui.$('#profilePanel').textContent, /How to use these pairings/);
  } finally { ui.close(); }
});

test('Saved distinguishes empty collections from filters that hide saved profiles', async () => {
  const ui = await mount('?scope=favorites&family=Whiskey&q=zzzz', { storage: { 'nightcap:v2:favorites': ['bourbon-peach-tea'] } });
  try {
    assert.equal(ui.$('.empty-state h2').textContent, 'No matching profiles');
    assert.equal(ui.$('[data-action="random"]').disabled, true);
    ui.click('.empty-state [data-action="clear-filters"]');
    assert.equal(ui.$('.card-open').textContent, 'Bourbon Peach Tea');
    assert.equal(ui.win.location.search, '?scope=favorites');
    assert.equal(ui.$('[data-action="random"]').disabled, false);
    ui.click('.card-save');
    assert.equal(ui.$('.empty-state h2').textContent, 'Nothing saved yet');
    ui.click('.empty-state [data-action="reset"]');
    assert.equal(ui.$('#resultCount').textContent, '359 profiles');
  } finally { ui.close(); }
});

test('removing a single filter preserves other selections and updates controls and URL', async () => {
  const ui = await mount('?family=Cocktail&flavor=Citrus&menu=listed');
  try {
    ui.click('[data-filter="flavor"]');
    assert.equal(ui.$('#flavorSelect').value, '');
    assert.equal(ui.$('#menuSelect').value, 'listed');
    assert.equal(ui.win.location.search, '?family=Cocktail&menu=listed');
    assert.equal(ui.win.document.activeElement, ui.$('#resultCount'));
    const family = ui.click('.family-tab[data-family="Whiskey"]');
    assert.equal(ui.win.document.activeElement.dataset.family, family.dataset.family);
  } finally { ui.close(); }
});

test('loading more retains existing cards and focuses the first new profile', async () => {
  const ui = await mount();
  try {
    const first = ui.$('.catalog-card');
    ui.click('[data-action="load-more"]');
    assert.equal(ui.$('.catalog-card'), first);
    assert.equal(ui.$('#catalogDeck').children.length, 84);
    assert.equal(ui.win.document.activeElement, ui.$('#catalogDeck').children[42].querySelector('.card-open'));
  } finally { ui.close(); }
});

test('a direct link can explore related profiles and still close into the library', async () => {
  const ui = await mount('?drink=bourbon-peach-tea');
  try {
    ui.click('.related-card');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'), 'true');
    assert.equal(ui.win.location.search, '');
  } finally { ui.close(); }
});

test('sharing has a selectable canonical link when native sharing and clipboard are unavailable', async () => {
  const ui = await mount('?drink=bourbon-peach-tea&scope=favorites&q=tea');
  try {
    ui.click('[data-action="share-profile"]');
    await until(() => !ui.$('#shareLink').hidden);
    assert.equal(ui.$('#profileLink').value, 'https://example.com/library/?drink=bourbon-peach-tea');
    assert.equal(ui.win.document.activeElement, ui.$('#profileLink'));
  } finally { ui.close(); }
});

test('a failed food menu leaves drinks usable and can be retried without resetting search', async () => {
  let foodFails = true;
  const ui = await mount('?q=peach', { fetch: async (path) => path.includes('food') && foodFails
    ? new Response('', { status: 503 }) : new Response(readFileSync(new URL(path, root), 'utf8')) });
  try {
    assert.ok(ui.$('.card-open'));
    assert.equal(ui.$('#foodStatus').hidden, false);
    assert.equal(ui.$('#dishSelect').disabled, true);
    foodFails = false;
    ui.click('[data-action="retry-food"]');
    await until(() => ui.$('#foodStatus').hidden);
    assert.equal(ui.$('#dishSelect').options.length, EXPECTED_ACTIVE_DISH_COUNT+1);
    assert.match(ui.$('#dishSelect option[value="tasso-ham-mac-cheese"]').textContent,/Tasso Ham Mac & Cheese · Sides \(0\)/);
    assert.ok(ui.$('#dishSelect option[value="oysters-rockefeller"]'));
    assert.equal(ui.$('#searchInput').value, 'peach');
  } finally { ui.close(); }
});

test('a malformed catalog presents a recoverable error instead of an empty collection', async () => {
  const ui = await mount('', { fetch: async (path) => new Response(path.includes('drinks') ? '{"entries":[]}' : readFileSync(new URL(path, root), 'utf8')) });
  try {
    assert.equal(ui.$('.fatal-state h1').textContent, 'Library unavailable');
    assert.equal(ui.$('.fatal-state button').textContent, 'Try again');
  } finally { ui.close(); }
});

test('storage failures preserve session bookmarks and display a persistent notice', async () => {
  const ui = await mount();
  try {
    Object.defineProperty(globalThis, 'localStorage', { value: { setItem() { throw new Error('quota'); }, getItem() { return null; } }, configurable: true });
    const button = ui.click('.card-save');
    assert.equal(button.getAttribute('aria-pressed'), 'true');
    assert.equal(ui.$('#storageStatus').hidden, false);
    assert.match(ui.$('#toastMessage').textContent, /this session/);
    ui.click('.view-chip[data-scope="favorites"]');
    assert.equal(ui.$('#catalogDeck').children.length, 1);
  } finally { ui.close(); }
});

test('cross-tab saves update the collection without replacing an open profile', async () => {
  const ui = await mount('?drink=bourbon-peach-tea');
  try {
    const scroll = ui.$('.profile-scroll');
    ui.win.localStorage.setItem('nightcap:v2:favorites', '["bourbon-peach-tea"]');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage', { key: 'nightcap:v2:favorites', storageArea: ui.win.localStorage }));
    assert.equal(ui.$('#profilePanel [data-favorite-id]').getAttribute('aria-pressed'), 'true');
    assert.equal(ui.$('.profile-scroll'), scroll);
  } finally { ui.close(); }
});

test('restoring a backup merges profiles and malformed files leave saved data intact', async () => {
  const ui = await mount('?scope=favorites', { storage: { 'nightcap:v2:favorites': ['bourbon-peach-tea'] } });
  try {
    const input = ui.$('#backupInput');
    const restore = async (text) => {
      Object.defineProperty(input, 'files', { configurable: true, value: [{ size: text.length, text: async () => text }] });
      input.dispatchEvent(new ui.win.Event('change', { bubbles: true }));
      await pause();
    };
    await restore(JSON.stringify({ format: 'voodoo-saved-profiles', version: 1, favorites: ['verdita', 'missing'] }));
    assert.equal(ui.$('#favoriteCount').textContent, '2');
    assert.match(ui.$('#toastMessage').textContent, /1 saved profile added · 1 unavailable/);
    await restore('{bad');
    assert.equal(ui.$('#favoriteCount').textContent, '2');
    assert.match(ui.$('#toastMessage').textContent, /not a valid/);
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem('nightcap:v2:favorites')), ['bourbon-peach-tea', 'verdita','missing']);
  } finally { ui.close(); }
});

test('recent-history clearing and bookmark removal can be undone', async () => {
  const ui = await mount('?scope=recent', { storage: { 'nightcap:v2:recent': ['verdita'], 'nightcap:v2:favorites': ['verdita'] } });
  try {
    ui.click('[data-action="clear-recent"]');
    assert.equal(ui.$('.empty-state h2').textContent, 'No recent profiles');
    ui.click('[data-action="undo"]');
    assert.equal(ui.$('.card-open').textContent, 'Verdita');
    ui.click('.view-chip[data-scope="favorites"]');
    ui.click('.card-save');
    assert.equal(ui.$('.empty-state h2').textContent, 'Nothing saved yet');
    ui.click('[data-action="undo"]');
    assert.equal(ui.$('.card-open').textContent, 'Verdita');
  } finally { ui.close(); }
});

test('Back restores the previous profile reading position and expanded sources', async () => {
  const ui = await mount();
  try {
    ui.click('.card-open');
    await pause();
    const name = ui.$('#profileTitle').textContent;
    ui.$('.research-panel').open = true;
    ui.$('.profile-scroll').scrollTop = 480;
    ui.$('.profile-scroll').dispatchEvent(new ui.win.Event('scroll'));
    await pause();
    ui.click('.related-card');
    ui.win.history.back();
    await until(() => ui.$('#profileTitle').textContent === name);
    assert.equal(ui.$('.profile-scroll').scrollTop, 480);
    assert.equal(ui.$('.research-panel').open, true);
  } finally { ui.close(); }
});

test('dish deep links survive food-menu failure and resolve after retry', async () => {
  let foodFails = true;
  const ui = await mount('?dish=garden-district-ceviche', { fetch: async (path) => path.includes('food') && foodFails
    ? new Response('', { status: 503 }) : new Response(readFileSync(new URL(path, root), 'utf8')) });
  try {
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'), 'garden-district-ceviche');
    foodFails = false;
    ui.click('[data-action="retry-food"]');
    await until(() => ui.$('#foodStatus').hidden);
    assert.equal(ui.$('#dishSelect').value, 'garden-district-ceviche');
    assert.match(ui.$('#selectedDish').textContent, /Garden District Ceviche/);
  } finally { ui.close(); }
});

test('backup download contains every saved profile, including those hidden by filters', async () => {
  const { resolveObjectURL } = await import('node:buffer');
  const ui = await mount('?scope=favorites&q=peach', { storage: { 'nightcap:v2:favorites': ['bourbon-peach-tea', 'verdita'] } });
  try {
    let blob;
    let filename;
    ui.win.document.addEventListener('click', (event) => {
      if (event.target.download) { event.preventDefault(); filename = event.target.download; blob = resolveObjectURL(event.target.href); }
    });
    ui.click('[data-action="backup-saved"]');
    assert.match(filename, /^voodoo-saved-\d{4}-\d{2}-\d{2}\.json$/);
    assert.deepEqual(JSON.parse(await blob.text()).favorites, ['bourbon-peach-tea', 'verdita']);
  } finally { ui.close(); }
});

test('ABV selection orders cards numerically, updates the URL, and survives reload', async () => {
  const records = JSON.parse(readFileSync(new URL('data/drinks.json', root), 'utf8')).entries;
  const known = records.filter((entry) => !entry.duplicateOf && Number.isFinite(entry.strength?.abv));
  const ui = await mount();
  let preferences;
  try {
    for (const sort of ['abv-asc', 'abv-desc']) {
      const select = ui.$('#sortSelect');
      select.value = sort;
      select.dispatchEvent(new ui.win.Event('change', { bubbles: true }));
      assert.equal(new URL(ui.win.location.href).searchParams.get('sort'), sort);
      const expected = [...known].sort((a, b) => (a.strength.abv - b.strength.abv) * (sort === 'abv-desc' ? -1 : 1) || a.name.localeCompare(b.name));
      const cards = [...ui.win.document.querySelectorAll('#catalogDeck .card-open')];
      assert.ok(cards.length > 0);
      assert.deepEqual(cards.map((card) => card.dataset.drinkId), expected.slice(0, cards.length).map((entry) => entry.id));
    }
    preferences = JSON.parse(ui.win.localStorage.getItem('nightcap:v2:preferences'));
    assert.equal(preferences.sort, 'abv-desc');
  } finally { ui.close(); }
  const restored = await mount('', { storage: { 'nightcap:v2:preferences': preferences } });
  try { assert.equal(restored.$('#sortSelect').value, 'abv-desc'); } finally { restored.close(); }
  const linked = await mount('?sort=abv-asc');
  try { assert.equal(linked.$('#sortSelect').value, 'abv-asc'); } finally { linked.close(); }
});

test('rolodex rotation wraps, keeps controls focused and exposes only the active card', async () => {
  const ui = await mount();
  try {
    const active = () => ui.$('.rolodex-card[data-offset="0"]');
    assert.equal(active().dataset.slide, '0');
    const next = ui.click('[data-spin="1"]');
    assert.equal(active().dataset.slide, '1');
    assert.equal(ui.win.document.activeElement, next);
    assert.match(ui.$('#rolodexStatus').textContent, /02 \/ 04 · Whiskey/);
    for (const card of ui.win.document.querySelectorAll('.rolodex-card')) {
      const current = card.dataset.offset === '0';
      assert.equal(card.inert, !current);
      assert.equal(card.getAttribute('aria-hidden'), String(!current));
      assert.equal(card.querySelector('a').tabIndex, current ? 0 : -1);
    }
    const viewport = ui.$('.rolodex__viewport');
    viewport.focus();
    const key = (value) => viewport.dispatchEvent(new ui.win.KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }));
    key('End'); assert.equal(active().dataset.slide, '3');
    key('ArrowRight'); assert.equal(active().dataset.slide, '0');
    key('ArrowLeft'); assert.equal(active().dataset.slide, '3');
    key('Home'); assert.equal(active().dataset.slide, '0');
    active().querySelector('a').focus();
    ui.win.document.activeElement.dispatchEvent(new ui.win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    assert.equal(ui.win.document.activeElement, viewport);
    assert.equal(ui.win.location.search, '');
    ui.click('.rolodex-card[data-offset="0"] a');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'), 'Whiskey');
  } finally { ui.close(); }
});

test('rolodex horizontal swipe turns cards but vertical gestures and canceled pointers do not', async () => {
  const ui = await mount();
  try {
    const viewport = ui.$('.rolodex__viewport');
    const pointer = (type, x, y) => {
      const event = new ui.win.MouseEvent(type, { clientX: x, clientY: y, bubbles: true });
      Object.defineProperties(event, { pointerId: { value: 1 }, isPrimary: { value: true } });
      viewport.dispatchEvent(event);
    };
    pointer('pointerdown', 220, 100); pointer('pointerup', 110, 105);
    assert.equal(ui.$('.rolodex-card[data-offset="0"]').dataset.slide, '1');
    pointer('pointerdown', 220, 100); pointer('pointerup', 205, 250);
    assert.equal(ui.$('.rolodex-card[data-offset="0"]').dataset.slide, '1');
    pointer('pointerdown', 220, 100); pointer('pointercancel', 150, 100); pointer('pointerup', 80, 100);
    assert.equal(ui.$('.rolodex-card[data-offset="0"]').dataset.slide, '1');
    assert.equal(ui.win.location.search, '');
  } finally { ui.close(); }
});

test('breadcrumbs expose nested pages, navigate from a profile and preserve Back', async () => {
  const ui = await mount('?family=Spirit&category=Tequila');
  try {
    assert.deepEqual([...ui.win.document.querySelectorAll('#libraryBreadcrumbs li')].map((el) => el.textContent), ['Library', 'Spirits', 'Tequila']);
    const name = ui.click('.card-open').textContent;
    await pause();
    assert.equal(ui.$('#profilePanel .breadcrumbs [aria-current]').textContent, name);
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileSources"]');
    assert.equal(ui.$('#profileSources').open, true);
    assert.equal(ui.win.document.activeElement.id, 'profileSources');
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profilePairings"]');
    assert.equal(ui.win.document.activeElement.id, 'profilePairings');
    ui.click('#profilePanel [data-breadcrumb-category="Tequila"]');
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'), 'true');
    assert.equal(ui.win.document.activeElement.id, 'stageTitle');
    assert.equal(ui.win.location.search, '?family=Spirit&category=Tequila');
    ui.win.history.back();
    await until(() => ui.$('#profileLayer').getAttribute('aria-hidden') === 'false');
    assert.equal(ui.$('#profileTitle').textContent, name);
  } finally { ui.close(); }
});

test('profile comparison searches exact drink names and compares scoped fields without route or saved changes', async () => {
 const ui=await mount('?drink=makers-mark');
 try {
   const before=ui.win.location.href;
   ui.click('#profileSections > summary');
   ui.click('[data-profile-section="profileCompare"]');
   const input=ui.$('#compareSearch');
   assert.ok(ui.$('#profileCompare').open);
   input.value='Woodford Reserve Rye';
   input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
   assert.match(ui.$('#compareResults').textContent,/Woodford Reserve Rye/);
   ui.click('[data-compare-id="woodford-reserve-rye"]');
   const result=ui.$('#compareOutput');
   assert.equal(result.hidden,false);
   assert.match(result.textContent,/Maker.s Mark/);
   assert.match(result.textContent,/Woodford Reserve Rye/);
   assert.match(result.textContent,/Strength reference/);
   assert.match(result.textContent,/reference product|producer reference|reference bottle/i);
   assert.equal(ui.win.location.href,before);
   assert.equal(ui.$('#favoriteCount').textContent,'0');
   assert.equal(ui.win.document.activeElement.id,'compareHeading');
   ui.click('[data-action="compare-clear"]');
   assert.equal(result.hidden,true);
   assert.equal(ui.win.document.activeElement.id,'compareSearch');
   input.value='zzzz no match';
   input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
   assert.match(ui.$('#compareStatus').textContent,/No matching/);
 } finally {ui.close()}
});

test('comparison with a cocktail does not assign its base spirit ABV or expose research as a venue fact', async () => {
 const ui=await mount('?drink=voodoo-smoked-old-fashioned');
 try {
   ui.click('#profileSections > summary');
   ui.click('[data-profile-section="profileCompare"]');
   const input=ui.$('#compareSearch');
   input.value='James E Pepper 1776 Straight Rye';
   input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
   ui.click('[data-compare-id="james-e-pepper-1776-straight-rye"]');
   const result=ui.$('#compareOutput');
   assert.match(result.textContent,/ABV not published/);
   assert.match(result.textContent,/50\.0% ABV/);
   assert.match(result.textContent,/ingredient|build/i);
   assert.match(result.textContent,/not.*venue|venue.*not/i);
   assert.equal(ui.$('#profileTitle').textContent,'Voodoo Smoked Old Fashioned');
 }finally{ui.close()}
});

test('service brief puts useful scoped flavor and food guidance ahead of detailed tasting', async () => {
 const ui=await mount('?drink=makers-mark');
 try {
   const brief=ui.$('#profileService');
   assert.ok(brief?.textContent.includes('Service brief'));
   assert.match(brief.textContent,/Palate.*oak.*vanilla.*fruit/is);
   assert.match(brief.textContent,/Suggested pairings/is);
   assert.match(brief.textContent,/reference is not venue tasting/i);
   assert.ok(brief.compareDocumentPosition(ui.$('.tasting-section')) & ui.win.Node.DOCUMENT_POSITION_FOLLOWING);
   assert.equal(ui.win.document.querySelectorAll('.quick-read').length,1);
 }finally{ui.close()}
});

test('service brief shows conditional recipe ingredients and unresolved identity without suggesting a taste', async () => {
 const ui=await mount('?drink=the-big-lebowski');
 try {
   const brief=ui.$('#profileService');
   assert.match(brief.textContent,/Ingredient-based expectation/i);
   assert.match(brief.textContent,/whipped cream.*coconut cream|coconut cream.*whipped cream/is);
   assert.match(brief.textContent,/Confirm/i);
 }finally{ui.close()}
 const other=await mount('?drink=membership-flight');
 try {
   const brief=other.$('#profileService');
   assert.match(brief.textContent,/composition.*not published/i);
   assert.doesNotMatch(brief.textContent,/Suggested pairings/);
   assert.equal(brief.querySelector('.service-taste'),null);
 }finally{other.close()}
});

test('library cards distinguish menu-listed and historical recipe references', async () => {
 const ui=await mount('?q=blanche%20devereaux');
 try {
   assert.match(ui.$('[data-card-id="blanche-devereaux-vol-3"] .micro-tags').textContent,/Menu listed/);
   assert.match(ui.$('[data-card-id="blanche-devereaux-vol-2"] .micro-tags').textContent,/Not on retrieved menu/);
   assert.match(ui.$('[data-card-id="blanche-devereaux-vol-2"] .micro-tags').textContent,/Recipe reference|Confirm expression/);
   assert.doesNotMatch(ui.$('[data-card-id="blanche-devereaux-vol-3"] .micro-tags').textContent,/in stock|available now/i);
 }finally{ui.close()}
});

test('default best-match search leads with the exact drink and explicit A–Z survives reload', async () => {
 const ui=await mount('?q=old+fashioned');
 try {
   assert.equal(ui.$('#sortSelect').value,'relevance');
   assert.equal(ui.$('#catalogDeck .card-open').dataset.drinkId,'house-old-fashioned');
   const select=ui.$('#sortSelect');
   select.value='name';
   select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
   assert.equal(ui.$('#catalogDeck .card-open').dataset.drinkId,'breakfast-old-fashioned');
   assert.equal(new URL(ui.win.location.href).searchParams.get('sort'),'name');
   assert.equal(JSON.parse(ui.win.localStorage.getItem('nightcap:v2:preferences')).sort,'name');
 }finally{ui.close()}
 const again=await mount('?q=old+fashioned&sort=name');
 try {assert.equal(again.$('#catalogDeck .card-open').dataset.drinkId,'breakfast-old-fashioned')}finally{again.close()}
 const saved=await mount('',{storage:{'nightcap:v2:preferences':{sort:'name',density:'comfortable'}}});
 try {assert.equal(saved.$('#sortSelect').value,'name')}finally{saved.close()}
});

test('search does not replace the library while text composition is in progress', async () => {
 const ui=await mount('?q=aperol');
 try {
   const input=ui.$('#searchInput');
   const original=ui.win.location.search;
   input.dispatchEvent(new ui.win.CompositionEvent('compositionstart',{bubbles:true}));
   input.value='Tito';
   input.dispatchEvent(new ui.win.InputEvent('input',{bubbles:true,isComposing:true,data:'Tito'}));
   await pause(140);
   assert.equal(ui.win.location.search,original);
   input.value="Tito's";
   input.dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true,data:"Tito's"}));
   await until(()=>new URL(ui.win.location.href).searchParams.get('q')==="Tito's");
   assert.equal(ui.$('#catalogDeck .card-open').dataset.drinkId,'titos-handmade-vodka');
 }finally{ui.close()}
});

test('study mode reveals a scoped source-backed reference without modifying saved or recent', async () => {
  const ui = await mount('?q=belle+glos+clark');
  try {
    const before = JSON.stringify(ui.win.localStorage);
    const route = ui.win.location.search;
    ui.click('[data-action="study-start"]');
    assert.equal(ui.$('#catalogDeck').hidden, true);
    assert.match(ui.$('#studyQuestion').textContent, /Belle Glos Clark/);
    assert.equal(ui.$('#studyAnswer'), null);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent, /Ripe cherry.*cranberry.*blueberry pastry/);
    assert.match(ui.$('#studyAnswer').textContent, /2018 vintage reference/);
    assert.match(ui.$('#studyAnswer').textContent, /Venue vintage is unknown/);
    assert.match(ui.$('#studyAnswer a').href, /2018-Belle-Glos/);
    ui.click('[data-action="study-next"]');
    assert.match(ui.$('#studyQuestion').textContent, /Round complete/);
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.$('#catalogDeck').hidden, false);
    assert.equal(ui.$('#studyPanel').hidden, true);
    assert.equal(ui.win.document.activeElement.dataset.action, 'study-start');
    assert.equal(ui.win.location.search, route);
    assert.equal(JSON.stringify(ui.win.localStorage), before);
  } finally { ui.close(); }
});

test('study mode excludes unresolved identities, caps rounds and exits when selection changes', async () => {
  const ui = await mount('?family=Whiskey');
  try {
    ui.click('[data-action="study-start"]');
    assert.match(ui.$('#studyProgress').textContent, /1 of 10/);
    const first = ui.$('#studyQuestion').textContent;
    ui.click('[data-action="study-next"]');
    assert.match(ui.$('#studyProgress').textContent, /2 of 10/);
    assert.notEqual(ui.$('#studyQuestion').textContent, first);
    assert.equal(ui.$('#studyAnswer'), null);
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('#studyPanel').hidden, true);
    assert.equal(ui.$('#catalogDeck').hidden, false);
    const search = ui.$('#searchInput');
    search.value = 'Chalk Hill';
    search.dispatchEvent(new ui.win.Event('input', { bubbles: true }));
    await pause(400);
    assert.notEqual(ui.$("#resultCount").textContent, "0 profiles");
    assert.equal(ui.$('[data-action="study-start"]').disabled, true);
  } finally { ui.close(); }
});

test('cocktail study distinguishes ingredient expectations and Escape returns to saved selection', async () => {
  const ui = await mount('?q=bourbon+peach+tea&scope=favorites', {
    storage: { 'nightcap:v2:favorites': ['bourbon-peach-tea'] },
  });
  try {
    const route = ui.win.location.search;
    const start = ui.$('[data-action="study-start"]');
    assert.equal(start.disabled, false);
    ui.click('[data-action="study-start"]');
    assert.match(ui.$('#studyQuestion').textContent, /Bourbon Peach Tea/);
    assert.match(ui.$('#studyPanel').textContent, /documented ingredients/);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent, /Expected flavors/);
    assert.match(ui.$('#studyAnswer').textContent, /dilution are not specified/);
    assert.match(ui.$('#studyAnswer').textContent, /Peach · Tea · Bourbon · Syrup/);
    ui.$('#studyAnswer').dispatchEvent(new ui.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(ui.$('#studyPanel').hidden, true);
    assert.equal(ui.win.location.search, route);
    assert.equal(ui.win.document.activeElement, start);
  } finally { ui.close(); }
});

test('dish-filtered result cards explain the selected pairing instead of another dish', async () => {
  const ui = await mount('?dish=garden-district-ceviche&q=casamigos+blanco');
  try {
    const card = ui.$('[data-card-id="casamigos-blanco"]');
    assert.ok(card);
    assert.match(card.querySelector('.catalog-card__pairing').textContent, /Garden District Ceviche/);
    assert.doesNotMatch(card.querySelector('.catalog-card__pairing').textContent, /Shakey/);
    assert.match(card.querySelector('.catalog-card__pairing-reason').textContent, /Grapefruit and vanilla on the palate offer a fruit-led contrast.*citrus and agave aromas.*jalapeño and spirit heat/i);
    assert.match(card.querySelector('.catalog-card__pairing-caution').textContent, /may overpower this dish/);
    assert.match(card.querySelector('.catalog-card__pairing').textContent, /reference/i);
    ui.click('[data-filter="dish"]');
    assert.equal(ui.$('.catalog-card__pairing-reason'), null);
    assert.match(ui.$('[data-card-id="casamigos-blanco"] .catalog-card__pairing').textContent, /Shakey/);
  } finally { ui.close(); }
});

test('opening a result keeps the selected dish first in service brief and kitchen details', async () => {
  const ui = await mount('?dish=garden-district-ceviche&q=casamigos+blanco');
  try {
    ui.click('[data-drink-id="casamigos-blanco"]');
    assert.match(ui.$('.service-pairings').textContent, /Garden District Ceviche.*Grapefruit and vanilla on the palate.*citrus and agave aromas/is);
    assert.doesNotMatch(ui.$('.service-pairings').textContent, /Shakey/);
    const groups = ui.win.document.querySelectorAll('#profilePairings .pairing-group');
    assert.match(groups[0].textContent, /Garden District Ceviche/);
    assert.match(groups[0].textContent, /Selected dish/);
    assert.match(groups[1].textContent, /Shakey/);
    assert.match(ui.$('#profilePairings').textContent, /Editorial|editorial/);
    ui.click('.profile-back');
    await until(() => !ui.$('#profileLayer').classList.contains('is-open'));
    assert.equal(ui.$('#dishSelect').value, 'garden-district-ceviche');
    await until(() => ui.win.document.activeElement.dataset.drinkId === 'casamigos-blanco');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'casamigos-blanco');
  } finally { ui.close(); }
});

test('a directly linked profile without the selected pairing never suggests a false match', async () => {
  const ui = await mount('?dish=garden-district-ceviche&drink=bourbon-peach-tea');
  try {
    assert.match(ui.$('.service-pairings').textContent, /No reviewed suggestion for Garden District Ceviche/);
    assert.match(ui.$('#profilePairings .pairing-group').textContent, /Roasted Peach Salad/);
    assert.doesNotMatch(ui.$('#profilePairings').textContent,/Selected dish/);
  } finally { ui.close(); }
});

test('comparison uses the selected dish for both drinks rather than unrelated suggestions', async () => {
  const ui = await mount('?dish=garden-district-ceviche&drink=casamigos-blanco');
  try {
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileCompare"]');
    const input = ui.$('#compareSearch');
    input.value = 'Bourbon Peach Tea';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="bourbon-peach-tea"]');
    const row = [...ui.win.document.querySelectorAll('.compare-row')].find(node => node.querySelector('h4').textContent.includes('Garden District Ceviche'));
    assert.ok(row);
    const cells = row.querySelector('.compare-columns').children;
    assert.equal(cells.length,2);
    assert.ok(cells[0].querySelector('details[data-pairing-evidence-dish="garden-district-ceviche"]'));
    assert.equal(cells[1].querySelector('details[data-pairing-evidence-dish]'),null);
    assert.match(cells[0].textContent,/Grapefruit and vanilla on the palate.*citrus and agave aromas.*jalapeño and spirit heat/i);
    assert.match(cells[0].textContent,/may overpower this dish/);
    assert.match(cells[1].textContent,/No reviewed suggestion/);
    assert.doesNotMatch(row.textContent,/Shakey|Roasted Peach Salad/);
    assert.equal(ui.$('#compareOutput').querySelectorAll('.compare-row').length,8);
    assert.match(ui.$('#compareIngredientRow').textContent,/No ingredient list recorded.*Peach-infused Benchmark bourbon/is);
  } finally {ui.close();}
});

test('all current dish results show their own documented pairing and reason', async () => {
  const ui = await mount();
  try {
    const catalog = JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries.filter(entry=>!entry.duplicateOf);
    const select = ui.$('#dishSelect');
    let checked=0, oldWrong=0;
    for (const option of [...select.options].filter(item=>item.value)) {
      select.value=option.value;
      select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
      while (ui.$('[data-action="load-more"]')) ui.click('[data-action="load-more"]');
      const expected=catalog.filter(entry=>entry.pairings?.restaurant?.some(pair=>pair.dishId===option.value));
      const cards=[...ui.win.document.querySelectorAll('[data-card-id]')];
      assert.equal(cards.length,expected.length,option.value);
      for (const card of cards) {
        const entry=expected.find(item=>item.id===card.dataset.cardId);
        assert.ok(entry,card.dataset.cardId);
        const pair=entry.pairings.restaurant.find(item=>item.dishId===option.value);
        assert.equal(card.querySelector('.catalog-card__pairing--selected > strong').textContent,`For ${pair.name}`);
        assert.equal(card.querySelector('.catalog-card__pairing-reason').textContent,pair.reason);
        checked++;
        if (entry.pairings.restaurant[0]!==pair) oldWrong++;
      }
    }
    assert.equal(checked,catalog.flatMap(entry=>entry.pairings?.restaurant||[]).length);
    assert.ok(oldWrong>0,'fixture should include non-first matches');
  } finally {ui.close();}
});

test('single-key shortcuts can be disabled without losing keyboard access or other preferences', async () => {
  const ui = await mount();
  try {
    ui.click('#filterToggle');
    const setting=ui.$('#shortcutToggle');
    assert.ok(setting);
    assert.equal(setting.checked,true);
    setting.click();
    assert.equal(ui.$('.command-search kbd').hidden,true);
    ui.win.document.body.focus();
    ui.win.document.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'r',bubbles:true}));
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    ui.$('#filterToggle').focus();
    ui.$('#filterToggle').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'/',bubbles:true}));
    assert.equal(ui.win.document.activeElement,ui.$('#filterToggle'));
    ui.click('[data-density="compact"]');
    const stored=JSON.parse(ui.win.localStorage.getItem('nightcap:v2:preferences'));
    assert.equal(stored.shortcuts,false);
    assert.equal(stored.density,'compact');
    ui.click('.stage-header [data-action="random"]');
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'false');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  } finally {ui.close();}
  const next=await mount('',{storage:{'nightcap:v2:preferences':{sort:'name',density:'compact',shortcuts:false}}});
  try {
    assert.equal(next.$('#shortcutToggle').checked,false);
    assert.equal(next.$('.command-search kbd').hidden,true);
  } finally {next.close();}
});

test('cross-tab refresh retains the same card control and falls back to remaining results when removed', async()=>{
  const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['bourbon-peach-tea','verdita']}});
  try {
    const refresh=ids=>{
      ui.win.localStorage.setItem('nightcap:v2:favorites',JSON.stringify(ids));
      ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:'nightcap:v2:favorites',storageArea:ui.win.localStorage}));
    };
    ui.$('[data-drink-id="verdita"]').focus();
    refresh(['bourbon-peach-tea','verdita','makers-mark']);
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'verdita');
    refresh(['bourbon-peach-tea','makers-mark']);
    assert.ok(ui.win.document.activeElement.dataset.drinkId);
    assert.notEqual(ui.win.document.activeElement.dataset.drinkId,'verdita');
    refresh([]);
    assert.equal(ui.win.document.activeElement.id,'resultCount');
  }finally{ui.close();}
});

test('modal tab wrapping ignores disabled and closed-section controls', async()=>{
  const ui=await mount('?drink=verdita');
  try {
    await pause();
    // jsdom does not perform layout; supply a visible rect for all candidates.
    ui.win.HTMLElement.prototype.getClientRects=function(){return [{}];};
    const panel=ui.$('#profilePanel');
    const disabled=ui.win.document.createElement('button');
    disabled.disabled=true;panel.append(disabled);
    const last=ui.$('#profileSources > summary');
    assert.equal(ui.$('#profileSources').open,false);
    last.focus();
    const forward=new ui.win.KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true});
    last.dispatchEvent(forward);
    assert.equal(forward.defaultPrevented,true);
    assert.equal(ui.win.document.activeElement,ui.$('.profile-back'));
    const reverse=new ui.win.KeyboardEvent('keydown',{key:'Tab',shiftKey:true,bubbles:true,cancelable:true});
    ui.$('.profile-back').dispatchEvent(reverse);
    assert.equal(reverse.defaultPrevented,true);
    assert.equal(ui.win.document.activeElement,last);
  }finally{ui.close();}
});

test('bookmark toggle has a stable drink-specific accessible name', async()=>{
  const ui=await mount('?q=bourbon+peach+tea');
  try{
    const button=ui.$('[data-favorite-id="bourbon-peach-tea"]');
    assert.match(button.getAttribute('aria-label'),/Bourbon Peach Tea/);
    const label=button.getAttribute('aria-label');
    button.click();
    assert.equal(button.getAttribute('aria-pressed'),'true');
    assert.equal(button.getAttribute('aria-label'),label);
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    assert.equal(ui.$('#profilePanel [data-favorite-id]').getAttribute('aria-label'),label);
  }finally{ui.close();}
});

test('Escape closes an open Refine drawer and restores focus to its toggle', async()=>{
  const ui=await mount();
  try{
    ui.click('#filterToggle');ui.$('#confidenceSelect').focus();
    const event=new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});
    ui.$('#confidenceSelect').dispatchEvent(event);
    assert.equal(event.defaultPrevented,true);
    assert.equal(ui.$('#filterToggle').getAttribute('aria-expanded'),'false');
    assert.equal(ui.$('#filterDrawer').getAttribute('aria-hidden'),'true');
    assert.equal(ui.win.document.activeElement,ui.$('#filterToggle'));
  }finally{ui.close();}
});

test('a study round whose last saved card disappears restores focus to results, not a disabled button',async()=>{
  const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['bourbon-peach-tea']}});
  try {
    ui.click('[data-action="study-start"]');
    assert.equal(ui.win.document.activeElement.id,'studyQuestion');
    ui.win.localStorage.setItem('nightcap:v2:favorites','[]');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:'nightcap:v2:favorites',storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.$('[data-action="study-start"]').disabled,true);
    assert.equal(ui.win.document.activeElement.id,'resultCount');
  }finally{ui.close();}
});

test('seasonal Grinch shows dated scope, ingredient expectations, and missing exact build',async()=>{
  const ui=await mount('?q=grinch');
  try{
    const card=ui.$('[data-card-id="the-grinch"]');
    assert.ok(card);
    assert.match(card.textContent,/Seasonal listing/);
    ui.click('[data-drink-id="the-grinch"]');
    assert.match(ui.$('#profileTitle').textContent,/The Grinch/);
    assert.match(ui.$('#profileService').textContent,/Seasonal menu listing/);
    assert.match(ui.$('#profileService').textContent,/2026-12-23/);
    assert.match(ui.$('#profileService').textContent,/Ingredient-based expectation/);
    assert.match(ui.$('#profileService').textContent,/vanilla.*mint|mint.*vanilla/i);
    assert.match(ui.$('.profile-hero__strength').textContent,/ABV not published/);
    assert.ok(ui.$('.build-sheet-missing'));
    assert.match(ui.$('#profilePairings').textContent,/Midnight Fortune.*Beignets/is);
    assert.match(ui.$('#profilePairings').textContent,/Seasonal listing: confirm current service/i);
  }finally{ui.close();}
});

test('accuracy panel highlights dated latest evidence and retains limited older sources separately',async()=>{
  const ui=await mount('?drink=belle-glos-clark-telephone');
  try{
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileSources"]');
    const latest=ui.$('#latestEvidence');
    assert.ok(latest);
    assert.match(latest.textContent,/2026-12-22/);
    assert.match(latest.textContent,/Primary reference rechecked/);
    assert.equal(latest.querySelectorAll('li').length,1);
    assert.match(latest.querySelector('a').href,/2018-Belle-Glos/);
    assert.match(latest.textContent,/Retrieved/);
    const older=ui.$('#sourceHistory');
    assert.equal(older.open,false);
    assert.equal(older.querySelectorAll('li').length,3);
    assert.match(older.textContent,/Identity only; sensory evidence unresolved/);
    assert.match(older.textContent,/Access status not recorded/);
    assert.match(older.textContent,/2022 Pinot Noir/);
  }finally{ui.close();}
});

test('unresolved reference keeps distinct dated records and restores expanded source history on Back',async()=>{
  const ui=await mount('?q=four+roses+private+selection');
  try{
    ui.click('[data-drink-id="four-roses-private-selection"]');
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileSources"]');
    assert.match(ui.$('#latestEvidence').textContent,/Identity unresolved/);
    const latest=ui.$('#latestEvidence');
    assert.equal(latest.querySelectorAll('li').length,2);
    const older=ui.$('#sourceHistory');
    assert.equal(older.querySelectorAll('li').length,2);
    assert.ok([...older.querySelectorAll('a')].some(a=>a.href===latest.querySelector('a').href));
    older.open=true; older.dispatchEvent(new ui.win.Event('toggle'));
    await pause();
    ui.click('.related-card');
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent.includes('Four Roses Private Selection'));
    assert.equal(ui.$('#profileSources').open,true);
    assert.equal(ui.$('#sourceHistory').open,true);
  }finally{ui.close();}
});

test('study source label comes from the latest dated record, not an older duplicate URL',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
  const entry=catalog.entries.find(x=>x.id==='bourbon-peach-tea');
  entry.research.sources.unshift({...entry.research.sources[0],title:'Obsolete fixture source',accessed:'2026-01-01'});
  const ui=await mount('?scope=favorites&q=bourbon+peach+tea',{storage:{'nightcap:v2:favorites':['bourbon-peach-tea']},fetch:async path=>new Response(path.includes('drinks')?JSON.stringify(catalog):readFileSync(new URL(path,root),'utf8'))});
  try{
    ui.click('[data-action="study-start"]');
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/Voodoo Bayou location-linked menu/);
    assert.doesNotMatch(ui.$('#studyAnswer').textContent,/Obsolete fixture source/);
  }finally{ui.close();}
});

test('study does not treat an undated historical URL as evidence for the latest review',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
  const entry=catalog.entries.find(x=>x.id==='bourbon-peach-tea');
  entry.research.sources=entry.research.sources.map(s=>({...s,accessed:'2026-01-01'}));
  const ui=await mount('?scope=favorites&q=bourbon+peach+tea',{storage:{'nightcap:v2:favorites':['bourbon-peach-tea']},fetch:async path=>new Response(path.includes('drinks')?JSON.stringify(catalog):readFileSync(new URL(path,root),'utf8'))});
  try{
    assert.equal(ui.$('[data-action="study-start"]').disabled,true);
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileSources"]');
    assert.match(ui.$('#latestEvidence').textContent,/No matching dated source records/);
    assert.ok(ui.$('#sourceHistory'));
  }finally{ui.close();}
});

test('changing sort preserves unchanged family and category controls and result order',async()=>{
  const ui=await mount('?family=Whiskey');
  try{
    const family=ui.$('.family-tab[data-family="Whiskey"]');
    const category=ui.$('.category-tab[data-category="All"]');
    const select=ui.$('#sortSelect');
    select.value='name-desc';
    select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('.family-tab[data-family="Whiskey"]'),family);
    assert.equal(ui.$('.category-tab[data-category="All"]'),category);
    assert.equal(ui.$('#sortSelect').value,'name-desc');
    const names=[...ui.win.document.querySelectorAll('.card-open')].map(node=>node.textContent);
    assert.deepEqual(names,[...names].sort((a,b)=>b.localeCompare(a)));
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('.family-tab[data-family="Wine"]').getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('.category-tab[data-category="All"]').getAttribute('aria-pressed'),'true');
  }finally{ui.close();}
});

test('unchanged result cards survive density and unrelated cross-tab Saved updates',async()=>{
  const ui=await mount('?family=Whiskey');
  try{
    const card=ui.$('.catalog-card');
    const id=card.dataset.cardId;
    const open=card.querySelector('.card-open');
    ui.click('#filterToggle');ui.click('[data-density="compact"]');
    assert.equal(ui.$('.catalog-card'),card);
    open.focus();
    ui.win.localStorage.setItem('nightcap:v2:favorites',JSON.stringify([id]));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:'nightcap:v2:favorites',storageArea:ui.win.localStorage}));
    assert.equal(ui.$('.catalog-card'),card);
    assert.equal(ui.win.document.activeElement,open);
    assert.equal(card.querySelector('.card-save').getAttribute('aria-pressed'),'true');
  }finally{ui.close();}
});
