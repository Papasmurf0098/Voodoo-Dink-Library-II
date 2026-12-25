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
    assert.equal(ui.$('#dishSelect').options.length, 50);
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
    assert.match(card.querySelector('.catalog-card__pairing-reason').textContent, /grapefruit and citrus impressions connect aromatically/);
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
    assert.match(ui.$('.service-pairings').textContent, /Garden District Ceviche.*grapefruit and citrus/is);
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
    const cells = row.querySelectorAll('.compare-columns p');
    assert.match(cells[0].textContent,/grapefruit and citrus impressions/);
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
    assert.match(ui.$('#profilePairings').textContent,/No reviewed pairing/);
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

test('load more during a pending search never appends cards to a stale result order',async()=>{
  const ui=await mount();
  try{
    const input=ui.$('#searchInput');
    input.value='grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-action="load-more"]');
    const cards=[...ui.win.document.querySelectorAll('[data-card-id]')];
    assert.deepEqual(cards.map(card=>card.dataset.cardId),['the-grinch']);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    await until(()=>ui.win.location.search.includes('q=grinch'));
    assert.equal(ui.$('#catalogDeck').children.length,1);
  }finally{ui.close();}
});

test('grouping saved drinks is optional, private, and scopes study without changing saved membership',async()=>{
  const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['bourbon-peach-tea','verdita']}});
  try{
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    assert.equal(ui.$('#profileGroups').hidden,false);
    ui.$('#profileGroups').open=true;
    const name=ui.$('#groupName');name.value='Shift training';
    ui.click('[data-action="add-group"]');
    assert.match(ui.$('#groupMemberships').textContent,/Shift training/);
    name.value='Cocktail practice';ui.click('[data-action="add-group"]');
    assert.match(ui.$('#groupMemberships').textContent,/Cocktail practice/);
    assert.equal(JSON.parse(ui.win.localStorage.getItem('nightcap:v2:favorites')).length,2);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    const picker=ui.$('#savedGroupSelect');
    const opt=[...picker.options].find(option=>option.textContent.includes('Shift training'));
    assert.ok(opt);
    picker.value=opt.value;picker.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('.card-open').dataset.drinkId,'bourbon-peach-tea');
    assert.doesNotMatch(ui.win.location.href,/Shift|training|group=/i);
    ui.click('[data-action="study-start"]');
    assert.match(ui.$('#studyQuestion').textContent,/Bourbon Peach Tea/);
    ui.click('[data-action="study-exit"]');
    ui.click('[data-drink-id="bourbon-peach-tea"]');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#savedGroupSelect').value,opt.value);
    ui.click('[data-filter="savedGroup"]');
    assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  }finally{ui.close();}
});

test('group edits preserve the open profile, and cross-tab changes update memberships and saved filter',async()=>{
  const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['verdita','bourbon-peach-tea'],'nightcap:v2:saved-groups':[{name:'Practice',ids:['verdita']}]}});
  try{
    ui.click('[data-drink-id="verdita"]');
    const panel=ui.$('#profileGroups');panel.open=true;
    const scroll=ui.$('.profile-scroll');
    const field=ui.$('#groupName');field.value='Next';field.focus();
    ui.click('[data-action="add-group"]');
    assert.equal(ui.$('.profile-scroll'),scroll);
    assert.equal(ui.$('#profileGroups'),panel);
    ui.win.localStorage.setItem('nightcap:v2:saved-groups',JSON.stringify([{name:'Practice',ids:['verdita','bourbon-peach-tea']}]));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:'nightcap:v2:saved-groups',storageArea:ui.win.localStorage}));
    assert.match(ui.$('#groupMemberships').textContent,/Practice/);
    assert.doesNotMatch(ui.$('#groupMemberships').textContent,/Next/);
    ui.click('#groupMemberships [data-action="remove-group"]');
    assert.doesNotMatch(ui.$('#groupMemberships').textContent,/Practice/);
    assert.equal(ui.$('#profileGroups'),panel);
    ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    const picker=ui.$('#savedGroupSelect');picker.value=[...picker.options].find(o=>o.textContent.includes('Practice')).value;
    picker.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('.card-open').dataset.drinkId,'bourbon-peach-tea');
  }finally{ui.close();}
});

test('group backup restore merges group membership and rejects malformed extension before changing saved profiles',async()=>{
  const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['verdita'],'nightcap:v2:saved-groups':[{name:'Practice',ids:['verdita']}]}});
  try{
    const input=ui.$('#backupInput');
    const restore=async (favorites,groups)=>{
      const text=JSON.stringify({format:'voodoo-saved-profiles',version:1,favorites,...(groups===undefined?{}:{groups})});
      Object.defineProperty(input,'files',{configurable:true,value:[{size:text.length,text:async()=>text}]});
      input.dispatchEvent(new ui.win.Event('change',{bubbles:true}));await pause();
    };
    await restore(['bourbon-peach-tea'],[{name:'practice',ids:['bourbon-peach-tea']}]);
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem('nightcap:v2:saved-groups')),[{name:'Practice',ids:['verdita','bourbon-peach-tea']}]);
    await restore(['makers-mark']);
    assert.equal(JSON.parse(ui.win.localStorage.getItem('nightcap:v2:saved-groups'))[0].ids.length,2);
    await restore(['the-grinch'],[{name:'broken',ids:['not-in-backup']}]);
    assert.match(ui.$('#toastMessage').textContent,/not in Saved/);
    assert.ok(!JSON.parse(ui.win.localStorage.getItem('nightcap:v2:favorites')).includes('the-grinch'));
  }finally{ui.close();}
});

test('removing a saved drink hides its group membership but Undo restores it without losing group data',async()=>{
  const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['verdita','bourbon-peach-tea'],'nightcap:v2:saved-groups':[{name:'Practice',ids:['verdita']}]}});
  try{
    const select=ui.$('#savedGroupSelect');select.value='practice';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    ui.click('[data-favorite-id="verdita"]');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem('nightcap:v2:saved-groups')),[{name:'Practice',ids:['verdita']}]);
    ui.click('[data-action="undo"]');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('.card-open').dataset.drinkId,'verdita');
  }finally{ui.close();}
});

test('unsaved group edits stay visible after cross-tab update and are saved on a later successful edit',async()=>{
  const ui=await mount('?drink=verdita',{storage:{'nightcap:v2:favorites':['verdita','bourbon-peach-tea']}});
  try{
    const proto=ui.win.Storage.prototype;
    const original=proto.setItem;
    let blocked=true;
    proto.setItem=function(key,value){
      if(blocked&&key==='nightcap:v2:saved-groups')throw new Error('quota');
      return original.call(this,key,value);
    };
    ui.$('#profileGroups').open=true;
    const field=ui.$('#groupName');field.value='Local';ui.click('[data-action="add-group"]');
    assert.match(ui.$('#groupFeedback').textContent,/session only/);
    assert.equal(ui.$('#storageStatus').hidden,false);
    original.call(ui.win.localStorage,'nightcap:v2:saved-groups',JSON.stringify([{name:'Remote',ids:['bourbon-peach-tea']}]));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:'nightcap:v2:saved-groups',storageArea:ui.win.localStorage}));
    assert.match(ui.$('#groupMemberships').textContent,/Local/);
    blocked=false;
    field.value='Next';ui.click('[data-action="add-group"]');
    const saved=JSON.parse(ui.win.localStorage.getItem('nightcap:v2:saved-groups'));
    assert.deepEqual(saved.map(group=>group.name).sort(),['Local','Next','Remote']);
    assert.equal(ui.$('#storageStatus').hidden,true);
  }finally{ui.close();}
});

test('ABV sort explains reference limits and separates menu designations from numeric evidence', async () => {
  const ui = await mount('?sort=abv-asc');
  try {
    assert.match(ui.$('#strengthSortNote').textContent,/232.*numeric.*127.*without/i);
    assert.match(ui.$('#strengthSortNote').textContent,/not.*venue.*pour/i);
    const zero = ui.$('[data-card-id="iced-tea"] .card-strength');
    assert.match(zero.textContent,/0% ABV.*Menu designation/s);
    const numeric = [...ui.win.document.querySelectorAll('.card-strength')].find(n=>n.textContent.includes('Reference ABV'));
    assert.ok(numeric);
    ui.click('[data-action="toggle-filters"]');
    const select=ui.$('#strengthScopeSelect');
    select.value='menu-nonalcoholic';
    select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'11 profiles');
    assert.match(ui.$('#strengthSortNote').textContent,/9.*numeric.*2.*without/i);
    assert.match(ui.$('[data-card-id="vicki-vallencourt"] .card-strength').textContent,/Non-alcoholic.*Menu designation/s);
    assert.equal(new URL(ui.win.location.href).searchParams.get('strength'),'menu-nonalcoholic');
    ui.click('[data-card-id="vicki-vallencourt"] .card-open');
    assert.match(ui.$('.profile-hero__strength').textContent,/Non-alcoholic.*Menu designation/s);
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    assert.equal(ui.$('#strengthScopeSelect').value,'menu-nonalcoholic');
    ui.click('[data-filter="strengthScope"]');
    assert.equal(ui.$('#strengthScopeSelect').value,'');
    assert.equal(ui.$('#resultCount').textContent,'359 profiles');
  } finally { ui.close(); }
});

test('unknown recipe or vintage strengths remain unranked and clearly identified on cards and profile', async () => {
  const ui=await mount('?family=Cocktail&strength=unconfirmed&sort=abv-desc');
  try {
    assert.equal(ui.$('#resultCount').textContent,'34 profiles');
    assert.match(ui.$('#strengthSortNote').textContent,/0.*numeric.*34.*without/i);
    assert.match(ui.$('[data-card-id="the-grinch"] .card-strength').textContent,/ABV not published.*Recipe dependent/s);
    ui.click('[data-card-id="the-grinch"] .card-open');
    assert.match(ui.$('.profile-hero__strength').textContent,/Recipe dependent/);
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    ui.click('[data-action="clear-filters"]');
    assert.equal(ui.$('#strengthScopeSelect').value,'');
    assert.equal(ui.$('#resultCount').textContent,'359 profiles');
    const sort=ui.$('#sortSelect');
    sort.value='name';
    sort.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#strengthSortNote').hidden,true);
  } finally {ui.close();}
});

test('training text is available in the profile without opening a PDF, with exact source and separate measures', async () => {
  const ui=await mount('?q=saint+vallencourt');
  try {
    ui.click('[data-card-id="saint-vallencourt"] .card-open');
    const section=ui.$('#profileTraining');
    assert.ok(section);
    assert.equal(section.open,false);
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileTraining"]');
    assert.equal(section.open,true);
    assert.equal(ui.win.document.activeElement,section);
    assert.match(section.textContent,/Original training page 9/);
    assert.match(section.textContent,/not.*current.*recipe/i);
    assert.match(ui.$('#profileTraining [data-training-field="ingredients"]').textContent,/1.00 oz Strawberry Puree/);
    assert.match(ui.$('#profileTraining [data-training-field="build"]').textContent,/4.25 oz Saint Vallencourt Batch/);
    assert.match(ui.$('#profileTraining [data-training-field="ice"]').textContent,/Pellet/);
    assert.match(ui.$('#profileTraining [data-training-field="presentation"]').textContent,/Lemon wheel in Glass/);
    assert.equal(ui.$('.build-sheet-link').getAttribute('href'),'./assets/build-sheets/saint-vallencourt.pdf');
    ui.click('.related-card');
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle')?.textContent==='Saint Vallencourt');
    assert.equal(ui.$('#profileTraining').open,true);
  } finally {ui.close();}
});

test('training text separates menu alternatives, missing quantities, and absent sheets', async () => {
  const ui=await mount('?drink=the-big-lebowski');
  try {
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileTraining"]');
    assert.match(ui.$('#profileTraining [data-training-field="ingredients"]').textContent,/1 oz Whipped Cream/);
    assert.doesNotMatch(ui.$('#profileTraining [data-training-field="ingredients"]').textContent,/coconut/);
    assert.match(ui.$('#profileTraining').textContent,/menu.*coconut cream/i);
  } finally {ui.close();}
  const frozen=await mount('?drink=frozen-hurricane');
  try {
    assert.match(frozen.$('#profileTraining').textContent,/no batch quantities/i);
    assert.match(frozen.$('#profileTraining [data-training-field="build"]').textContent,/Pour from Machine/);
    assert.doesNotMatch(frozen.$('#profileTraining [data-training-field="ingredients"]').textContent,/\d+ oz/);
  } finally {frozen.close();}
  const absent=await mount('?drink=the-grinch');
  try {
    assert.equal(absent.$('#profileTraining'),null);
    assert.equal(absent.$('[data-profile-section="profileTraining"]'),null);
  } finally {absent.close();}
});

test('a waiting offline update announces safe reopening without discarding the current view', async () => {
  let reg, serviceWorker, args;
  const ui=await mount('?drink=verdita',{serviceWorker(win){
    reg=new win.EventTarget();
    reg.waiting={state:'installed'};
    serviceWorker=new win.EventTarget();
    serviceWorker.controller={};
    serviceWorker.register=async (...input)=>{args=input;return reg;};
    return serviceWorker;
  }});
  try {
    await until(()=>ui.$('#updateStatus') && !ui.$('#updateStatus').hidden);
    assert.match(ui.$('#updateStatus').textContent,/close.*reopen/i);
    assert.equal(args[0],'./sw.js');
    assert.deepEqual(args[1],{updateViaCache:'none'});
    assert.equal(ui.$('#profileTitle').textContent,'Verdita');
    const scroll=ui.$('.profile-scroll');
    reg.waiting=null;
    serviceWorker.dispatchEvent(new ui.win.Event('controllerchange'));
    assert.equal(ui.$('#updateStatus').hidden,true);
    assert.equal(ui.$('.profile-scroll'),scroll);
  }finally{ui.close();}
});

test('new worker installation only announces a ready update, not a first installation or unfinished transfer', async () => {
  let reg, serviceWorker, worker;
  const ui=await mount('',{serviceWorker(win){
    reg=new win.EventTarget(); serviceWorker=new win.EventTarget(); worker=new win.EventTarget();
    reg.waiting=null; reg.installing=null; serviceWorker.controller=null;
    serviceWorker.register=async()=>reg;
    return serviceWorker;
  }});
  try {
    await pause();
    assert.equal(ui.$('#updateStatus').hidden,true);
    reg.installing=worker; worker.state='installing';
    reg.dispatchEvent(new ui.win.Event('updatefound'));
    assert.equal(ui.$('#updateStatus').hidden,true);
    // First install: no previous controlled release.
    worker.state='installed'; reg.waiting=worker;
    worker.dispatchEvent(new ui.win.Event('statechange'));
    assert.equal(ui.$('#updateStatus').hidden,true);
    serviceWorker.controller={}; reg.waiting=null;
    reg.installing=worker; worker.state='installing';
    reg.dispatchEvent(new ui.win.Event('updatefound'));
    assert.equal(ui.$('#updateStatus').hidden,true);
    worker.state='installed'; reg.waiting=worker;
    worker.dispatchEvent(new ui.win.Event('statechange'));
    assert.equal(ui.$('#updateStatus').hidden,false);
  }finally{ui.close();}
});

test('training study reveals exact independent source fields without changing saved or recent', async () => {
  const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['the-big-lebowski','the-grinch'],'nightcap:v2:recent':['verdita']}});
  try {
    const before=Object.fromEntries(Object.keys(ui.win.localStorage).map(k=>[k,ui.win.localStorage.getItem(k)]));
    const button=ui.$('[data-action="study-start-build"]');
    assert.equal(button.hidden,false);
    assert.match(button.textContent,/1/);
    ui.click('[data-action="study-start-build"]');
    assert.match(ui.$('#studyTitle').textContent,/Training builds/);
    assert.equal(ui.$('#studyQuestion').textContent,'The Big Lebowski');
    assert.match(ui.$('#studyPanel').textContent,/original training page 23/i);
    assert.equal(ui.$('#studyAnswer'),null);
    assert.doesNotMatch(ui.$('#studyPanel').textContent,/1 oz Whipped Cream/);
    assert.equal(ui.$('#catalogDeck').hidden,true);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer [data-training-field="ingredients"]').textContent,/1 oz Whipped Cream/);
    assert.doesNotMatch(ui.$('#studyAnswer [data-training-field="ingredients"]').textContent,/coconut cream/);
    assert.match(ui.$('#studyAnswer').textContent,/menu.*coconut cream/i);
    assert.match(ui.$('#studyAnswer').textContent,/not a confirmed current house recipe/i);
    assert.equal(ui.$('#studyAnswer .training-source-link').getAttribute('href'),'./assets/build-sheets/the-big-lebowski.pdf');
    assert.equal(ui.$('#studyAnswer .recipe-menu-context a').getAttribute('href'),'https://voodoobayou.com/menu/');
    assert.equal(ui.$('#studyAnswer').querySelectorAll('a[href$=".pdf"]').length,1);
    assert.equal(ui.win.document.activeElement.id,'studyAnswer');
    ui.$('#studyAnswer').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.win.document.activeElement,button);
    assert.deepEqual(Object.fromEntries(Object.keys(ui.win.localStorage).map(k=>[k,ui.win.localStorage.getItem(k)])),before);
  }finally{ui.close();}
});

test('training study samples ten distinct mapped original pages and changes of collection end the round', async () => {
  const ui=await mount('?family=Cocktail');
  try {
    const button=ui.$('[data-action="study-start-build"]');
    assert.match(button.textContent,/25/);
    ui.click('[data-action="study-start-build"]');
    const seen=new Set();
    const {COCKTAIL_BUILD_SHEETS}=await import('../js/build-sheets.js');
    const records=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
    for(let i=0;i<10;i++){
      assert.match(ui.$('#studyProgress').textContent,new RegExp((i+1)+' of 10'));
      const name=ui.$('#studyQuestion').textContent;
      assert.equal(seen.has(name),false);seen.add(name);
      const entry=records.find(e=>e.name===name && COCKTAIL_BUILD_SHEETS[e.id]);
      assert.ok(entry,name);
      ui.click('[data-action="study-reveal"]');
      assert.equal(ui.$('#studyAnswer .training-source-link').getAttribute('href'),COCKTAIL_BUILD_SHEETS[entry.id].href);
      assert.equal(ui.$('#studyAnswer').querySelectorAll('a[href$=".pdf"]').length,1);
      if(entry.menu.status==='not-found')assert.match(ui.$('#studyAnswer').textContent,/Historical reference/);
      ui.click('[data-action="study-next"]');
    }
    assert.match(ui.$('#studyQuestion').textContent,/Round complete/);
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(button.hidden,true);
    assert.equal(ui.$('#catalogDeck').hidden,false);
  }finally{ui.close();}
});

test('a pending search cannot launch an outdated training round, and lost saved training focus returns to results', async () => {
  const ui=await mount('?family=Cocktail');
  try {
    const input=ui.$('#searchInput');
    input.value='the grinch';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-action="study-start-build"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('[data-action="study-start-build"]').hidden,true);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  }finally{ui.close();}
  const saved=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':['verdita']}});
  try{
    saved.click('[data-action="study-start-build"]');
    saved.win.localStorage.setItem('nightcap:v2:favorites','[]');
    saved.win.dispatchEvent(new saved.win.StorageEvent('storage',{key:'nightcap:v2:favorites',newValue:'[]'}));
    assert.equal(saved.$('#studyPanel').hidden,true);
    assert.equal(saved.win.document.activeElement,saved.$('#resultCount'));
  }finally{saved.close();}
});

test('training study uses only the selected private Saved group and does not alter its URL', async () => {
  const ui=await mount('?scope=favorites',{storage:{
    'nightcap:v2:favorites':['verdita','bourbon-peach-tea','the-grinch'],
    'nightcap:v2:saved-groups':[{name:'Private shift practice',ids:['verdita','the-grinch']}],
  }});
  try{
    const select=ui.$('#savedGroupSelect');
    select.value=[...select.options].find(o=>o.textContent.includes('Private shift practice')).value;
    select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'2 profiles');
    assert.match(ui.$('[data-action="study-start-build"]').textContent,/1/);
    const route=ui.win.location.href;
    ui.click('[data-action="study-start-build"]');
    assert.equal(ui.$('#studyQuestion').textContent,'Verdita');
    ui.click('[data-action="study-next"]');
    assert.match(ui.$('#studyQuestion').textContent,/Round complete/);
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.win.location.href,route);
    assert.doesNotMatch(route,/private|practice|group/i);
    assert.equal(ui.$('#savedGroupSelect').value,select.value);
  }finally{ui.close();}
});

test('training search finds source-only terms, identifies matching source lines and opens the exact source', async () => {
  const ui=await mount('?q=black+tape');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    ui.click('[data-action="toggle-filters"]');
    ui.click('#trainingOnly');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.match(ui.$('#searchInput').placeholder,/training/i);
    assert.equal(new URL(ui.win.location.href).searchParams.get('training'),'1');
    assert.match(ui.$('[data-filter="trainingOnly"]').textContent,/Training sheets/);
    const card=ui.$('[data-card-id="espresso-old-fashioned"]');
    assert.match(card.querySelector('.card-training-match').textContent,/Original training page 2/);
    assert.match(card.querySelector('.card-training-match').textContent,/Build.*Black Tape/s);
    assert.match(card.querySelector('.card-training-match').textContent,/not.*current/i);
    assert.equal(card.querySelector('.catalog-card__preview'),null);
    ui.click('[data-card-id="espresso-old-fashioned"] .card-open');
    await until(()=>ui.win.document.activeElement.id==='profileTraining');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.match(ui.$('#profileTraining').textContent,/3 oz Espresso O.F/);
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    assert.equal(ui.$('#trainingOnly').checked,true);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    ui.click('[data-filter="trainingOnly"]');
    assert.equal(ui.$('#trainingOnly').checked,false);
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.has('training'),false);
  }finally{ui.close();}
});

test('same-sheet search changes its preview without falsely combining source and menu terms', async () => {
  const ui=await mount('?q=whipped+cream&training=1');
  try{
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    const input=ui.$('#searchInput');
    const change=async(value,count)=>{
      input.value=value;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
      await until(()=>ui.$('#resultCount').textContent===count && new URL(ui.win.location.href).searchParams.get('q')===value);
    };
    await change('black tape','1 profile');
    const card=()=>ui.$('[data-card-id="espresso-old-fashioned"] .card-training-match');
    assert.match(card().textContent,/Black Tape/);
    await change('fat mustache','1 profile');
    assert.match(card().textContent,/Fat Mustache Orange Curl/);
    assert.doesNotMatch(card().textContent,/Black Tape/);
    await change('coconut cream','0 profiles');
    ui.click('[data-filter="trainingOnly"]');
    assert.equal(ui.$('#resultCount').textContent,'2 profiles');
    assert.ok(ui.$('[data-card-id="the-big-lebowski"] .catalog-card__preview'));
  }finally{ui.close();}
});

test('empty profile search offers the separate training search and clearing filters restores ordinary cards', async()=>{
  const ui=await mount('?q=candle+reviver');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    ui.click('[data-action="training-search"]');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.match(ui.$('[data-card-id="saint-vallencourt"] .card-training-match').textContent,/Candle Reviver glass/);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    ui.click('[data-action="toggle-filters"]');
    ui.click('[data-action="clear-filters"]');
    assert.equal(ui.$('#resultCount').textContent,'359 profiles');
    assert.equal(ui.$('#trainingOnly').checked,false);
    assert.equal(ui.$('#searchInput').value,'');
    assert.equal(ui.$('.card-training-match'),null);
  }finally{ui.close();}
});

test('dish lookup finds menu components and exact service context, then preserves current drink filters',async()=>{
  const ui=await mount('?family=Wine&flavor=Citrus');
  try{
    ui.click('#dishLookup summary');
    await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
    const field=ui.$('#dishLookupInput');
    field.value='brunch crab';
    field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
    const result=ui.$('[data-action="choose-dish"][data-dish="crab-benedict"]');
    assert.ok(result);
    assert.match(result.textContent,/Crabcake Benedict/);
    assert.match(result.textContent,/4 reviewed drink suggestions/);
    assert.match(result.textContent,/poached eggs/);
    assert.equal(ui.$('#dishLookupResults').children.length,1);
    assert.match(ui.$('#dishLookup').textContent,/not.*allergen/i);
    ui.click('[data-action="choose-dish"][data-dish="crab-benedict"]');
    assert.equal(ui.$('#dishLookup').open,false);
    assert.equal(ui.$('#dishSelect').value,'crab-benedict');
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'crab-benedict');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
    assert.equal(new URL(ui.win.location.href).searchParams.get('flavor'),'Citrus');
    assert.match(ui.$('#selectedDish').textContent,/4 reviewed.*full library/i);
    assert.equal(ui.win.document.activeElement,ui.$('#dishSelect'));
  }finally{ui.close();}
});

test('when filters hide all reviewed pairings, browse every drink for the same dish without losing dish context',async()=>{
  const ui=await mount('?dish=gumbo&family=Whiskey&training=1');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(ui.$('#selectedDish').textContent,/3 reviewed drink suggestions/);
    ui.click('[data-action="browse-dish-all"]');
    assert.equal(ui.$('#dishSelect').value,'gumbo');
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'gumbo');
    assert.equal(new URL(ui.win.location.href).searchParams.has('training'),false);
    assert.equal(new URL(ui.win.location.href).searchParams.has('family'),false);
    assert.match(ui.$('.catalog-card__pairing--selected').textContent,/Gumbo Ya Ya/);
  }finally{ui.close();}
});

test('dish lookup limits its initial list, can reveal all choices, and recovers after food fetch failure',async()=>{
  let fail=true;
  const ui=await mount('',{fetch:async path=>{
    if(path.endsWith('food.json')&&fail)throw Error('offline food');
    return new Response(readFileSync(new URL(path,root),'utf8'));
  }});
  try{
    assert.equal(ui.$('#dishLookup').hidden,true);
    fail=false;
    ui.click('[data-action="retry-food"]');
    await until(()=>!ui.$('#dishLookup').hidden);
    ui.click('#dishLookup summary');
    await until(()=>ui.$('#dishLookupResults').children.length===8);
    assert.match(ui.$('#dishLookupCount').textContent,/49 dishes/);
    ui.click('[data-action="dish-lookup-more"]');
    assert.equal(ui.$('#dishLookupResults').children.length,16);
    assert.equal(ui.win.document.activeElement,ui.$('#dishLookupResults').children[8]);
    const field=ui.$('#dishLookupInput');field.value='not on this menu';
    field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.match(ui.$('#dishLookupCount').textContent,/0 dishes/);
    assert.equal(ui.$('#dishLookupResults').children.length,0);
  }finally{ui.close();}
});

test('pork-side menu notes are available in dish lookup, selected detail and exact pairing navigation',async()=>{
  const ui=await mount('?dish=redfish');
  try{
    assert.match(ui.$('#selectedDish').textContent,/braised green beans \(menu lists pork\)/i);
    assert.match(ui.$('#selectedDish').textContent,/Lunch \/ Dinner.*2026-12-23/s);
    const drink=ui.$('.card-open');
    assert.ok(drink);
    ui.click('.card-open');
    ui.click('[data-action="pair-dish"][data-dish="redfish"]');
    assert.equal(ui.$('#dishSelect').value,'redfish');
    assert.match(ui.$('#selectedDish').textContent,/menu lists pork/);
    ui.click('#dishLookup summary');
    await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
    const field=ui.$('#dishLookupInput');
    field.value='lunch pork';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    const chicken=ui.$('[data-action="choose-dish"][data-dish="roast-chicken"]');
    const fish=ui.$('[data-action="choose-dish"][data-dish="redfish"]');
    assert.ok(chicken);assert.ok(fish);
    assert.match(chicken.textContent,/smoky collards \(menu lists pork\)/i);
    assert.match(fish.textContent,/braised green beans \(menu lists pork\)/i);
    ui.click('[data-action="choose-dish"][data-dish="roast-chicken"]');
    assert.match(ui.$('#selectedDish').textContent,/smoky collards \(menu lists pork\)/i);
    assert.match(ui.$('#selectedDish').textContent,/Lunch \/ Dinner.*2026-12-23/s);
    assert.equal(ui.$('#resultCount').textContent,'163 profiles');
  }finally{ui.close();}
});

test('dish examples are optional, show exact diverse reviewed reasons, and retain full filtered results',async()=>{
  const ui=await mount('?dish=roast-chicken');
  try{
    const details=ui.$('#dishExamples');
    assert.equal(details.hidden,false);
    assert.equal(details.open,false);
    assert.match(details.querySelector('summary').textContent,/5.*examples/i);
    assert.equal(ui.$('#resultCount').textContent,'163 profiles');
    ui.click('#dishExamples summary');
    assert.equal(details.open,true);
    assert.match(details.textContent,/not a ranking/i);
    assert.match(details.textContent,/confirm.*actual/i);
    const cards=[...ui.win.document.querySelectorAll('#dishExamples [data-drink-id]')];
    assert.equal(cards.length,5);
    const records=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
    for(const card of cards){
      const entry=records.find(e=>e.id===card.dataset.drinkId);
      const match=entry.pairings.restaurant.find(p=>p.dishId==='roast-chicken');
      assert.ok(match);
      assert.match(ui.$('#dishExamples').textContent,new RegExp(match.reason.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&')));
      assert.equal(entry.menu.status,'listed');
    }
    assert.match(details.textContent,/Blackberry Lemonade/);
    assert.match(details.textContent,/Spearfish Amber/);
    const first=cards[0];
    first.focus();first.click();
    await until(()=>ui.$('#profileLayer').classList.contains('is-open'));
    assert.match(ui.$('#profileService').textContent,/Selected dish.*Brick Oven Roasted Chicken/s);
    ui.click('.profile-back');await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    await until(()=>ui.win.document.activeElement===first);
    assert.equal(details.open,true);
    assert.equal(ui.$('#resultCount').textContent,'163 profiles');
  }finally{ui.close();}
});

test('dish examples respect drinks and other filters and disappear for small or absent sets',async()=>{
  const ui=await mount('?dish=roast-chicken&family=Whiskey');
  try{
    ui.click('#dishExamples summary');
    const records=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
    const picks=[...ui.win.document.querySelectorAll('#dishExamples [data-drink-id]')].map(card=>records.find(e=>e.id===card.dataset.drinkId));
    assert.equal(picks.length,5);
    assert.ok(picks.every(e=>e.family==='Whiskey'));
    ui.click('.family-tab[data-family="Beer"]');
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('#dishExamples').hidden,true);
    ui.click('.family-tab[data-family="All"]');
    assert.equal(ui.$('#dishExamples').hidden,false);
    const select=ui.$('#dishSelect');select.value='gumbo';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    assert.equal(ui.$('#dishExamples').hidden,true);
  }finally{ui.close();}
});

test('dish examples do not reveal answers during study and return when study ends',async()=>{
  const ui=await mount('?dish=roast-chicken');
  try {
    const details=ui.$('#dishExamples');
    ui.click('#dishExamples summary');
    assert.equal(details.open,true);
    ui.click('[data-action="study-start"]');
    assert.equal(details.hidden,true);
    ui.click('[data-action="study-exit"]');
    assert.equal(details.hidden,false);
    assert.equal(details.open,true);
  }finally{ui.close();}
});

test('new source-qualified editorial dish suggestions appear with their exact evidence, separate from venue confirmation',async()=>{
  const ui=await mount('?dish=bbq-shrimp');
  try{
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    assert.match(ui.$('#selectedDish').textContent,/Lunch \/ Dinner.*2026-12-23/s);
    assert.match(ui.$('[data-card-id="santa-margherita"] .catalog-card__pairing--selected').textContent,/dry.*shellfish/is);
    ui.click('[data-card-id="santa-margherita"] .card-open');
    const evidence=ui.$('.pairing-group--selected .pairing-editorial-evidence');
    assert.ok(evidence);
    assert.match(evidence.textContent,/not.*tested/i);
    assert.match(evidence.textContent,/menu.*components/i);
    const links=[...evidence.querySelectorAll('a')].map(a=>a.href);
    assert.ok(links.includes('https://voodoobayou.com/menu/'));
    assert.ok(links.includes('https://www.santamargheritawines.com/pinotgrigio'));
    assert.match(ui.$('.pairing-group--selected').textContent,/Editorial suggestion/);
  }finally{ui.close();}
});

test('search cards explain direct and incidental matches, and update context for identical result IDs', async () => {
  const ui=await mount('?q=coconut%20cream');
  try {
    const first=ui.$('.catalog-card');
    assert.equal(first.dataset.cardId,'the-big-lebowski');
    assert.match(first.querySelector('.card-search-context').textContent,/ingredients/i);
    const incidental=ui.$('[data-card-id="appleton-estate-12-year-old-rare-casks"] .card-search-context');
    assert.match(incidental.textContent,/pairing text/i);
    assert.doesNotMatch(incidental.textContent,/ingredients/i);
    const input=ui.$('#searchInput');
    input.value='lychee';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>ui.$('.catalog-card')?.dataset.cardId==='opera-prima');
    assert.match(ui.$('.card-search-context').textContent,/tasting notes/i);
    input.value='opera prima lychee';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>ui.$('.card-search-context')?.textContent.includes('name / identity'));
    assert.match(ui.$('.card-search-context').textContent,/tasting notes/i);
    assert.equal(ui.$('#catalogDeck').querySelectorAll('.catalog-card').length,1);
  } finally { ui.close(); }
});

test('spicy dishes expose non-alcoholic alternatives with exact limited evidence and retain alcohol cautions',async()=>{
  const ui=await mount('?dish=jambalaya');
  try{
    assert.equal(ui.$('#resultCount').textContent,'3 profiles');
    assert.match(ui.$('#selectedDish').textContent,/Spicy;.*okra.*peppers.*Lunch \/ Dinner/s);
    const amber=ui.$('[data-card-id="spearfish-amber"] .catalog-card__pairing--selected');
    assert.match(amber.textContent,/may intensify.*chile heat/i);
    ui.click('[data-card-id="aqua-panna"] .card-open');
    const evidence=ui.$('.pairing-group--selected .pairing-editorial-evidence');
    assert.match(evidence.textContent,/still spring water/i);
    assert.match(evidence.textContent,/no new sensory claims/i);
    assert.ok([...evidence.querySelectorAll('a')].some(a=>a.href==='https://www.acquapanna.com/us/'));
    assert.doesNotMatch(ui.$('.pairing-group--selected').textContent,/alcohol may intensify/i);
  }finally{ui.close();}
});

test('dish pairing practice recalls exact selected suggestions, evidence and cautions without saving or changing routes',async()=>{
  const ui=await mount('?dish=jambalaya');
  try {
    const button=ui.$('[data-action="study-start-pairing"]');
    assert.equal(button.hidden,false);
    assert.match(button.textContent,/3/);
    const route=ui.win.location.href,storage=JSON.stringify({...ui.win.localStorage});
    const records=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
    ui.click('[data-action="study-start-pairing"]');
    const seen=new Set();
    for(let i=0;i<3;i++){
      assert.match(ui.$('#studyProgress').textContent,new RegExp((i+1)+' of 3'));
      const name=ui.$('#studyQuestion').textContent;
      assert.ok(!seen.has(name));seen.add(name);
      const e=records.find(x=>x.name===name),pair=e.pairings.restaurant.find(p=>p.dishId==='jambalaya');
      assert.ok(pair);
      assert.match(ui.$('#studyPanel').textContent,/Jambalaya/);
      assert.equal(ui.$('#studyAnswer'),null);
      assert.ok(!ui.$('#studyPanel').textContent.includes(pair.reason));
      assert.equal(ui.$('#catalogDeck').hidden,true);
      ui.click('[data-action="study-reveal"]');
      assert.ok(ui.$('#studyAnswer').textContent.includes(pair.reason));
      assert.match(ui.$('#studyAnswer').textContent,/not (?:a )?tested/i);
      if(e.id==='aqua-panna')assert.match(ui.$('#studyAnswer').textContent,/no new sensory claims/i);
      if(e.id==='spearfish-amber')assert.match(ui.$('#studyAnswer').textContent,/may intensify.*chile heat/i);
      assert.ok([...ui.$('#studyAnswer').querySelectorAll('a')].some(a=>a.href==='https://voodoobayou.com/menu/'));
      ui.click('[data-action="study-next"]');
    }
    assert.match(ui.$('#studyQuestion').textContent,/Round complete/);
    ui.click('[data-action="study-exit"]');
    assert.equal(ui.win.document.activeElement,button);
    assert.equal(ui.win.location.href,route);
    assert.equal(JSON.stringify({...ui.win.localStorage}),storage);
    assert.equal(ui.$('#catalogDeck').hidden,false);
  }finally{ui.close();}
});

test('pairing practice excludes unresolved references and exits if the selected dish changes even when drink IDs match',async()=>{
  const ui=await mount('?dish=etouffee');
  try{
    const button=ui.$('[data-action="study-start-pairing"]');
    assert.match(button.textContent,/2/);
    ui.click('[data-action="study-start-pairing"]');
    assert.notEqual(ui.$('#studyQuestion').textContent,'Thomas Schmitt Riesling');
    ui.click('[data-action="study-exit"]');
    const input=ui.$('#searchInput');
    input.value='Acqua Panna';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>ui.$('#resultCount').textContent==='1 profile');
    assert.match(button.textContent,/1/);
    ui.click('[data-action="study-start-pairing"]');
    assert.equal(ui.$('#studyQuestion').textContent,'Acqua Panna Natural Spring Water');
    const dish=ui.$('#dishSelect');dish.value='jambalaya';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(ui.$('#studyPanel').hidden,true);
    ui.click('[data-action="study-start-pairing"]');
    assert.match(ui.$('#studyPanel').textContent,/Jambalaya/);
    ui.click('[data-action="study-exit"]');
    dish.value='';dish.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(button.hidden,true);
  }finally{ui.close();}
});

test('pending search or lost saved pairing cannot launch or retain a stale study round',async()=>{
  const ui=await mount('?dish=jambalaya&scope=favorites',{storage:{'nightcap:v2:favorites':['aqua-panna']}});
  try{
    const button=ui.$('[data-action="study-start-pairing"]'),input=ui.$('#searchInput');
    input.value='unfound sample';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-action="study-start-pairing"]');
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
    input.value='';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>!button.hidden);
    ui.click('[data-action="study-start-pairing"]');
    ui.win.localStorage.setItem('nightcap:v2:favorites','[]');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key:'nightcap:v2:favorites',newValue:'[]'}));
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(button.hidden,true);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  }finally{ui.close();}
});

test('pairing practice caps large selections at ten and does not expose example answers until exit',async()=>{
  const ui=await mount('?dish=roast-chicken');
  try{
    const button=ui.$('[data-action="study-start-pairing"]');
    assert.ok(Number(button.textContent.match(/\d+/)[0])>=10);
    const examples=ui.$('#dishExamples');
    ui.click('#dishExamples summary');
    assert.equal(examples.open,true);
    ui.click('[data-action="study-start-pairing"]');
    assert.equal(examples.hidden,true);
    const seen=new Set();
    for(let i=0;i<10;i++){
      assert.match(ui.$('#studyProgress').textContent,new RegExp((i+1)+' of 10'));
      const name=ui.$('#studyQuestion').textContent;
      assert.ok(!seen.has(name),name);seen.add(name);
      assert.equal(ui.$('#studyAnswer'),null);
      ui.click('[data-action="study-next"]');
    }
    assert.equal(ui.$('#studyQuestion').textContent,'Round complete');
    ui.click('[data-action="study-exit"]');
    assert.equal(examples.hidden,false);
    assert.equal(examples.open,true);
    assert.equal(ui.win.document.activeElement,button);
  }finally{ui.close();}
});

test('failed bookmark additions and removals replay over cross-tab updates, with explicit retry',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?scope=favorites',{storage:{[key]:['verdita','bourbon-peach-tea']}});
  try {
    const proto=ui.win.Storage.prototype, set=proto.setItem;
    let blocked=true;
    proto.setItem=function(k,v){if(blocked&&k===key)throw Error('quota');return set.call(this,k,v);};
    ui.click('[data-favorite-id="verdita"]');
    assert.equal(ui.$('#favoriteCount').textContent,'1');
    assert.equal(ui.$('#storageStatus').hidden,false);
    assert.equal(ui.$('[data-action="retry-saved"]').hidden,false);
    ui.click('[data-action="undo"]');
    assert.equal(ui.$('#favoriteCount').textContent,'2');
    ui.click('[data-favorite-id="bourbon-peach-tea"]');
    set.call(ui.win.localStorage,key,JSON.stringify(['verdita','bourbon-peach-tea','the-grinch','future-release']));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#favoriteCount').textContent,'2');
    assert.equal(ui.$('[data-favorite-id="bourbon-peach-tea"]'),null);
    assert.ok(ui.$('[data-favorite-id="the-grinch"]'));
    blocked=false;
    ui.click('[data-action="retry-saved"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)).sort(),['verdita','the-grinch','future-release'].sort());
    assert.equal(ui.$('#storageStatus').hidden,true);
    assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  }finally{ui.close();}
});

test('bookmark writes merge the latest storage even before the cross-tab event arrives',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?q=verdita',{storage:{[key]:['bourbon-peach-tea']}});
  try{
    ui.win.localStorage.setItem(key,JSON.stringify(['the-grinch','future-release']));
    ui.click('[data-favorite-id="verdita"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)).sort(),['the-grinch','verdita','future-release'].sort());
    assert.equal(ui.$('#favoriteCount').textContent,'2');
  }finally{ui.close();}
});

test('unreadable or corrupt saved storage never overwrites the original and recovery preserves pending additions',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?q=verdita',{storage:{[key]:['bourbon-peach-tea']}});
  try{
    const proto=ui.win.Storage.prototype,get=proto.getItem;
    let blocked=true;
    proto.getItem=function(k){if(blocked&&k===key)throw Error('read blocked');return get.call(this,k);};
    ui.click('[data-favorite-id="verdita"]');
    assert.equal(ui.$('#favoriteCount').textContent,'2');
    assert.deepEqual(JSON.parse(get.call(ui.win.localStorage,key)),['bourbon-peach-tea']);
    blocked=false;
    ui.win.localStorage.setItem(key,'{broken');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#favoriteCount').textContent,'2');
    ui.click('[data-action="retry-saved"]');
    assert.equal(get.call(ui.win.localStorage,key),'{broken');
    assert.equal(ui.$('#storageStatus').hidden,false);
    ui.win.localStorage.setItem(key,JSON.stringify(['bourbon-peach-tea','the-grinch']));
    ui.click('[data-action="retry-saved"]');
    assert.deepEqual(JSON.parse(get.call(ui.win.localStorage,key)).sort(),['bourbon-peach-tea','the-grinch','verdita'].sort());
    assert.equal(ui.$('#storageStatus').hidden,true);
  }finally{ui.close();}
});

test('backup restore that cannot persist retains imported bookmarks over later cross-tab events',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?scope=favorites',{storage:{[key]:['bourbon-peach-tea']}});
  try{
    const proto=ui.win.Storage.prototype,set=proto.setItem;
    let blocked=true;
    proto.setItem=function(k,v){if(blocked&&k===key)throw Error('quota');return set.call(this,k,v);};
    const input=ui.$('#backupInput'),text=JSON.stringify({format:'voodoo-saved-profiles',version:1,favorites:['verdita']});
    Object.defineProperty(input,'files',{configurable:true,value:[{size:text.length,text:async()=>text}]});
    input.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    await until(()=>ui.$('#favoriteCount').textContent==='2');
    set.call(ui.win.localStorage,key,JSON.stringify(['the-grinch']));
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.equal(ui.$('#favoriteCount').textContent,'2');
    assert.ok(ui.$('[data-favorite-id="verdita"]'));
    blocked=false;
    ui.click('[data-action="retry-saved"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)).sort(),['the-grinch','verdita'].sort());
    assert.equal(ui.$('#storageStatus').hidden,true);
  }finally{ui.close();}
});

test('group edits merge unread cross-tab updates and preserve unavailable profile memberships',async()=>{
  const key='nightcap:v2:saved-groups',favorites='nightcap:v2:favorites';
  const ui=await mount('?drink=verdita',{storage:{[favorites]:['verdita','bourbon-peach-tea'],[key]:[{name:'Local',ids:['bourbon-peach-tea']}]}});
  try{
    ui.win.localStorage.setItem(key,JSON.stringify([{name:'Remote',ids:['bourbon-peach-tea','future-release']},{name:'Future only',ids:['future-release']}]));
    ui.$('#profileGroups').open=true;
    ui.$('#groupName').value='Service';
    ui.click('[data-action="add-group"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),[{name:'Remote',ids:['bourbon-peach-tea','future-release']},{name:'Future only',ids:['future-release']},{name:'Service',ids:['verdita']}]);
    assert.match(ui.$('#groupMemberships').textContent,/Service/);
    assert.ok(!ui.$('#groupSuggestions').textContent.includes('Future only'));
  }finally{ui.close();}
});

test('corrupt or blocked group reads retain local intent and never overwrite original storage',async()=>{
  const key='nightcap:v2:saved-groups',favorites='nightcap:v2:favorites';
  const ui=await mount('?drink=verdita',{storage:{[favorites]:['verdita'],[key]:[{name:'Initial',ids:['verdita']}]}});
  try{
    const proto=ui.win.Storage.prototype,get=proto.getItem;
    let blocked=true;
    proto.getItem=function(k){if(blocked&&k===key)throw Error('blocked');return get.call(this,k);};
    ui.$('#profileGroups').open=true;
    ui.$('#groupName').value='Pending';
    ui.click('[data-action="add-group"]');
    assert.match(ui.$('#groupMemberships').textContent,/Pending/);
    assert.deepEqual(JSON.parse(get.call(ui.win.localStorage,key)),[{name:'Initial',ids:['verdita']}]);
    blocked=false;
    ui.win.localStorage.setItem(key,'{"broken":true}');
    ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
    assert.match(ui.$('#groupMemberships').textContent,/Pending/);
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    ui.click('[data-action="retry-saved"]');
    assert.equal(ui.win.localStorage.getItem(key),'{"broken":true}');
    assert.equal(ui.$('#storageStatus').hidden,false);
    ui.win.localStorage.setItem(key,JSON.stringify([{name:'Remote',ids:['verdita']}]));
    ui.click('[data-action="retry-saved"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),[{name:'Remote',ids:['verdita']},{name:'Pending',ids:['verdita']}]);
    assert.equal(ui.$('#storageStatus').hidden,true);
  }finally{ui.close();}
});

test('group capacity conflict does not overwrite remote groups and removing the local pending edit resolves it',async()=>{
  const key='nightcap:v2:saved-groups',favorites='nightcap:v2:favorites';
  const ui=await mount('?drink=verdita',{storage:{[favorites]:['verdita']}});
  try{
    const remote=Array.from({length:24},(_,i)=>({name:'Remote '+i,ids:['bourbon-peach-tea']}));
    ui.win.localStorage.setItem(key,JSON.stringify(remote));
    ui.$('#profileGroups').open=true;
    ui.$('#groupName').value='One extra';
    ui.click('[data-action="add-group"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),remote);
    assert.match(ui.$('#groupMemberships').textContent,/One extra/i);
    assert.match(ui.$('#storageStatus').textContent,/limit/i);
    ui.click('[data-group="one extra"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),remote);
    assert.equal(ui.$('#storageStatus').hidden,true);
    assert.match(ui.$('#groupMemberships').textContent,/Not assigned/);
  }finally{ui.close();}
});

test('group backup restore merges remote storage before writing and failed group changes can be retried',async()=>{
  const key='nightcap:v2:saved-groups',favorites='nightcap:v2:favorites';
  const ui=await mount('?scope=favorites',{storage:{[favorites]:['verdita'],[key]:[{name:'Old',ids:['verdita']}]}});
  try{
    const proto=ui.win.Storage.prototype,set=proto.setItem;
    let blocked=true;
    proto.setItem=function(k,v){if(blocked&&k===key)throw Error('quota');return set.call(this,k,v);};
    set.call(ui.win.localStorage,key,JSON.stringify([{name:'Latest',ids:['verdita','future-release']}]));
    const input=ui.$('#backupInput'),text=JSON.stringify({format:'voodoo-saved-profiles',version:1,favorites:['the-grinch'],groups:[{name:'Imported',ids:['the-grinch']}]});
    Object.defineProperty(input,'files',{configurable:true,value:[{size:text.length,text:async()=>text}]});
    input.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    await until(()=>ui.$('#favoriteCount').textContent==='2');
    assert.equal(ui.$('#storageStatus').hidden,false);
    assert.match(ui.$('#savedGroupSelect').textContent,/Latest/);
    assert.match(ui.$('#savedGroupSelect').textContent,/Imported/);
    blocked=false;
    ui.click('[data-action="retry-saved"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),[{name:'Latest',ids:['verdita','future-release']},{name:'Imported',ids:['the-grinch']}]);
    assert.equal(ui.$('#storageStatus').hidden,true);
  }finally{ui.close();}
});

test('comparison opens the second profile and Back restores exact comparison, search, disclosure, reading position and focus',async()=>{
  const ui=await mount('?q=Maker%27s%20Mark');
  try{
    ui.click('[data-drink-id="makers-mark"]');
    await pause();
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Woodford Reserve Rye';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="woodford-reserve-rye"]');
    const route=ui.win.location.href, rows=ui.$('#compareOutput').textContent;
    ui.$('.profile-scroll').scrollTop=540;
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Woodford Reserve Rye');
    assert.equal(ui.$('#compareOutput').hidden,true);
    ui.win.history.back();
    await until(()=>ui.win.location.href===route);
    await until(()=>ui.win.document.activeElement?.dataset?.action==='compare-open-profile');
    assert.equal(ui.$('#profileCompare').open,true);
    assert.equal(ui.$('#compareSearch').value,'Woodford Reserve Rye');
    assert.equal(ui.$('#compareOutput').textContent,rows);
    assert.equal(ui.$('.profile-scroll').scrollTop,540);
    assert.equal(ui.$('#favoriteCount').textContent,'0');
    ui.win.history.forward();
    await until(()=>ui.$('#profileTitle').textContent==='Woodford Reserve Rye');
    assert.equal(ui.$('#compareOutput').hidden,true);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),"Maker's Mark");
  }finally{ui.close();}
});

test('direct profile links can compare and revisit the origin without closing to an external page',async()=>{
  const ui=await mount('?drink=makers-mark');
  try{
    ui.click('#profileSections > summary');
    ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Woodford Reserve Rye';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="woodford-reserve-rye"]');
    ui.click('[data-action="compare-open-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Woodford Reserve Rye');
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent.includes("Maker"));
    assert.equal(ui.$('#compareOutput').hidden,false);
    ui.click('[data-action="compare-open-profile"]');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.win.location.search,'');
  }finally{ui.close();}
});

test('comparison history retains a closed disclosure and clear does not resurrect an earlier result',async()=>{
  const ui=await mount('?q=makers+mark');
  try{
    ui.click('[data-drink-id="makers-mark"]');
    await pause();
    const input=ui.$('#compareSearch');ui.$('#profileCompare').open=true;
    input.value='Woodford Reserve Rye';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="woodford-reserve-rye"]');
    ui.$('#profileCompare').open=false;
    const name=ui.$('#profileTitle').textContent;
    ui.click('.related-card');ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent===name);
    assert.equal(ui.$('#profileCompare').open,false);
    assert.equal(ui.$('#compareOutput').hidden,false);
    ui.$('#profileCompare').open=true;
    ui.click('[data-action="compare-clear"]');
    ui.click('.related-card');ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent===name);
    assert.equal(ui.$('#profileCompare').open,true);
    assert.equal(ui.$('#compareOutput').hidden,true);
    assert.equal(ui.$('#compareSearch').value,'Woodford Reserve Rye');
  }finally{ui.close();}
});

test('comparison search does not commit partial composed input and keeps the committed query on return',async()=>{
  const ui=await mount('?drink=makers-mark');
  try {
    const input=ui.$('#compareSearch');
    ui.$('#profileCompare').open=true;
    const before=ui.$('#compareResults').textContent;
    input.dispatchEvent(new ui.win.CompositionEvent('compositionstart',{bubbles:true}));
    input.value='zzzz';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    assert.equal(ui.$('#compareResults').textContent,before);
    input.value='Woodford Reserve Rye';
    input.dispatchEvent(new ui.win.CompositionEvent('compositionend',{bubbles:true}));
    assert.match(ui.$('#compareResults').textContent,/Woodford Reserve Rye/);
    ui.click('[data-compare-id="woodford-reserve-rye"]');
    ui.click('[data-action="compare-open-profile"]');
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle').textContent.includes('Maker'));
    assert.equal(ui.$('#compareSearch').value,'Woodford Reserve Rye');
    assert.equal(ui.$('#compareOutput').hidden,false);
  }finally{ui.close();}
});

test('profile section chooser stays outside the reading pane and jumps directly to every available section', async()=>{
  const ui=await mount('?drink=verdita');
  try{
    await pause();
    const chooser=ui.$('#profileSections');
    assert.ok(chooser);
    assert.equal(chooser.open,false);
    const scroll=ui.$('.profile-scroll');
    assert.equal(scroll.contains(chooser),false);
    const url=ui.win.location.href;
    const storage=JSON.stringify(ui.win.localStorage);
    for(const button of [...chooser.querySelectorAll('[data-profile-section]')]){
      const target=ui.$('#'+button.dataset.profileSection);
      assert.ok(target,button.textContent);
      scroll.scrollTop=1200;
      ui.click('#profileSections > summary');
      assert.equal(chooser.open,true);
      let jumped=false;
      target.scrollIntoView=()=>{assert.equal(chooser.open,false);jumped=true;};
      ui.click('[data-profile-section="'+button.dataset.profileSection+'"]');
      assert.equal(jumped,true);
      assert.equal(chooser.open,false);
      assert.equal(ui.win.document.activeElement,target);
      if(target.tagName==='DETAILS') assert.equal(target.open,true);
    }
    assert.ok(chooser.querySelector('[data-profile-section="profileService"]'));
    assert.ok(chooser.querySelector('[data-profile-section="profileTasting"]'));
    assert.equal(ui.win.location.href,url);
    assert.equal(JSON.stringify(ui.win.localStorage),storage);
  }finally{ui.close();}
});

test('Escape within expanded profile section chooser closes the chooser before the profile',async()=>{
  const ui=await mount('?drink=verdita');
  try{
    await pause();
    ui.click('#profileSections > summary');
    const target=ui.$('[data-profile-section="profileSources"]');
    target.focus();
    target.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    assert.equal(ui.$('#profileSections').open,false);
    assert.equal(ui.win.document.activeElement,ui.$('#profileSections > summary'));
    assert.equal(ui.$('#profileLayer').classList.contains('is-open'),true);
    ui.$('#profileSections > summary').dispatchEvent(new ui.win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
  }finally{ui.close();}
});

test('removing a bookmark inside a profile exposes an accessible undo without losing the reading pane',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?drink=verdita',{storage:{[key]:['verdita']}});
  try{
    await pause();
    const bookmark=ui.$('#profilePanel [data-favorite-id="verdita"]');
    const scroll=ui.$('.profile-scroll');
    scroll.scrollTop=410;
    bookmark.click();
    const undo=ui.$('#toast [data-action="undo"]');
    assert.equal(ui.$('#profilePanel').contains(undo),true);
    assert.equal(undo.hidden,false);
    assert.ok(!undo.inert && !undo.closest('[inert]'));
    ui.win.HTMLElement.prototype.getClientRects=function(){return [{}];};
    undo.focus();
    const tab=new ui.win.KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true});
    undo.dispatchEvent(tab);
    assert.equal(tab.defaultPrevented,true);
    assert.equal(ui.win.document.activeElement,ui.$('.profile-back'));
    assert.equal(bookmark.getAttribute('aria-pressed'),'false');
    ui.click('#toast [data-action="undo"]');
    assert.deepEqual(JSON.parse(ui.win.localStorage.getItem(key)),['verdita']);
    assert.equal(bookmark.getAttribute('aria-pressed'),'true');
    assert.equal(ui.win.document.activeElement,bookmark);
    assert.equal(ui.$('.profile-scroll'),scroll);
    assert.equal(scroll.scrollTop,410);
    assert.equal(undo.hidden,true);
    ui.click('.profile-back');
    await until(()=>!ui.$('#profileLayer').classList.contains('is-open'));
    assert.equal(ui.$('#profilePanel').contains(ui.$('#toast')),false);
  }finally{ui.close();}
});

test('profile undo survives navigation and failed persistence with truthful recovery feedback',async()=>{
  const key='nightcap:v2:favorites';
  const ui=await mount('?drink=verdita',{storage:{[key]:['verdita','the-grinch']}});
  try{
    await pause();
    const proto=ui.win.Storage.prototype, set=proto.setItem;
    proto.setItem=function(k,v){if(k===key)throw Error('quota');return set.call(this,k,v);};
    ui.click('#profilePanel [data-favorite-id="verdita"]');
    const toast=ui.$('#toast');
    ui.click('.related-card');
    await pause();
    assert.equal(ui.$('#toast'),toast);
    assert.equal(ui.$('#profilePanel').contains(toast),true);
    assert.equal(ui.$('#toast [data-action="undo"]').hidden,false);
    assert.match(ui.$('#toastMessage').textContent,/Verdita/);
    ui.click('#toast [data-action="undo"]');
    assert.match(ui.$('#toastMessage').textContent,/session.*unavailable/i);
    assert.equal(ui.$('#favoriteCount').textContent,'2');
    assert.equal(ui.win.document.activeElement,ui.$('.profile-back'));
    assert.equal(ui.$('#storageStatus').hidden,false);
  }finally{ui.close();}
});

test('late native share rejection never copies or focuses a profile that was left',async()=>{
  const ui=await mount('?drink=verdita');
  try{
    await pause();
    let rejectShare;const copied=[];
    Object.defineProperty(ui.win.navigator,'share',{value:()=>new Promise((_,reject)=>{rejectShare=reject;}),configurable:true});
    Object.defineProperty(ui.win.navigator,'clipboard',{value:{writeText:async value=>copied.push(value)},configurable:true});
    ui.click('[data-action="share-profile"]');
    ui.click('.related-card');
    await pause();
    rejectShare(new Error('unsupported'));
    await pause();
    assert.deepEqual(copied,[]);
    assert.equal(ui.$('#shareLink').hidden,true);
    assert.notEqual(ui.win.document.activeElement,ui.$('#profileLink'));
  }finally{ui.close();}
});

test('late clipboard completion cannot replace the current profile notification or undo',async()=>{
  const ui=await mount('?drink=verdita',{storage:{'nightcap:v2:favorites':['verdita']}});
  try{
    await pause();
    let finish;
    Object.defineProperty(ui.win.navigator,'clipboard',{value:{writeText:()=>new Promise(resolve=>{finish=resolve;})},configurable:true});
    ui.click('[data-action="share-profile"]');
    ui.click('.related-card');
    await pause();
    ui.win.history.back();
    await until(()=>ui.$('#profileTitle')?.textContent==='Verdita');
    await pause();
    ui.click('#profilePanel [data-favorite-id="verdita"]');
    finish();
    await pause();
    assert.match(ui.$('#toastMessage').textContent,/Removed/);
    assert.equal(ui.$('#toast [data-action="undo"]').hidden,false);
  }finally{ui.close();}
});

test('partial-word search result is explicitly identified even when the matched identity is already on the card',async()=>{
  const ui=await mount('?q=pear&family=Beer');
  try{
    const card=ui.$('[data-card-id="spearfish-amber"]');
    assert.ok(card,'broad substring match remains available');
    assert.match(card.querySelector('.card-search-context')?.textContent||'',/Partial-word search matches/);
    const input=ui.$('#searchInput');input.value='spearf';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    await until(()=>!ui.$('[data-card-id="spearfish-amber"] .card-search-context')?.textContent.includes('Partial-word'));
    assert.ok(ui.$('[data-card-id="spearfish-amber"]'));
  }finally{ui.close();}
});

test('fresh deep-linked service collections and queries reach their relevant section on first render',async()=>{
  const cases=[
    ['?dish=roast-chicken&flavor=Fruit','stageTitle'],
    ['?family=Whiskey','stageTitle'],
    ['?scope=favorites','stageTitle'],
    ['?q=pear&family=Whiskey','resultCount'],
    ['?training=1&q=black+tape','resultCount'],
    ['?q=pear#stageTitle','stageTitle'],
    ['#mainContent','mainContent'],
  ];
  for(const [route,target] of cases){
    const scrolls=[];
    const ui=await mount(route,{onScrollIntoView:(id,settings)=>scrolls.push([id,settings])});
    try{
      assert.equal(ui.win.document.activeElement.id,target,route);
      assert.deepEqual(scrolls,[[target,{block:'start',behavior:'instant'}]],route);
      assert.ok(!ui.$('#profileLayer').classList.contains('is-open'));
      assert.equal(ui.win.history.length,1,'no extra history row');
    }finally{ui.close();}
  }
});

test('home, invalid filters, restored navigation and direct drink links never force a library jump',async()=>{
  for(const [route,initialHistory] of [
    ['',null],['?unknown=1',null],['?family=not-a-family',null],
    ['?family=Whiskey',{voodoo:{selectedId:null,visible:42,scrollY:840}}],['?drink=the-big-lebowski&q=pear',null],
  ]){
    const scrolls=[];
    const ui=await mount(route,{initialHistory,onScrollIntoView:id=>scrolls.push(id)});
    try{
      assert.ok(!scrolls.includes('stageTitle')&&!scrolls.includes('resultCount'),route);
      if(route.includes('drink='))assert.equal(ui.$('#profileTitle').textContent,'The Big Lebowski');
      else assert.equal(ui.win.document.activeElement,ui.win.document.body,route);
    }finally{ui.close();}
  }
});

test('search result toolbar can reopen the existing search field without altering active selection or query',async()=>{
  const scrolls=[];
  const ui=await mount('?q=vanilla&family=Whiskey&dish=roast-chicken',{onScrollIntoView:(id,settings)=>scrolls.push([id,settings])});
  try{
    const url=ui.win.location.href,history=JSON.stringify(ui.win.history.state),storage=JSON.stringify(ui.win.localStorage);
    const input=ui.$('#searchInput'),button=ui.$('[data-action="edit-search"]');
    assert.ok(button,'result toolbar has a direct search affordance');
    assert.equal(button.textContent.trim(),'Edit search');
    const ids=[...ui.win.document.querySelectorAll('.card-open')].map(x=>x.dataset.drinkId);
    ui.click('[data-action="edit-search"]');
    assert.equal(ui.win.document.activeElement,input);
    assert.equal(input.value,'vanilla');
    assert.equal(input.selectionStart,0);
    assert.equal(input.selectionEnd,input.value.length);
    assert.deepEqual(scrolls.at(-1),['searchInput',{block:'center',behavior:'instant'}]);
    assert.equal(ui.win.location.href,url);
    assert.equal(JSON.stringify(ui.win.history.state),history);
    assert.equal(JSON.stringify(ui.win.localStorage),storage);
    assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(x=>x.dataset.drinkId),ids);
    input.value='pear';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    input.closest('form').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
    assert.equal(ui.win.document.activeElement.id,'resultCount');
    const params=new URL(ui.win.location.href).searchParams;
    assert.equal(params.get('q'),'pear');assert.equal(params.get('family'),'Whiskey');assert.equal(params.get('dish'),'roast-chicken');
  }finally{ui.close();}
});

test('search selection action starts from empty query and retains training and ingredient search modes',async()=>{
  const cases=[
    ['?family=Cocktail','Search selection','Search the drink library'],
    ['?training=1&trainingField=presentation','Search selection','Search original training sheets'],
    ['?ingredients=1&q=lime','Edit search','Search recorded ingredient references'],
  ];
  for(const [route,label,inputLabel] of cases){
    const ui=await mount(route);
    try{
      const before=ui.win.location.href,button=ui.$('[data-action="edit-search"]');
      assert.equal(button?.textContent.trim(),label);
      ui.click('[data-action="edit-search"]');
      assert.equal(ui.win.document.activeElement.id,'searchInput');
      assert.equal(ui.$('#searchInput').getAttribute('aria-label'),inputLabel);
      assert.equal(ui.win.location.href,before);
    }finally{ui.close();}
  }
});

test('dish cards consolidate generic reference caution but keep full guidance in the profile and specific warnings on cards',async()=>{
  const plain=await mount('?dish=roast-chicken&q=1792');
  try{
    const card=plain.$('[data-card-id="1792-small-batch"] .catalog-card__pairing--selected');
    assert.match(card.querySelector('small').textContent,/Editorial suggestion.*Reference-dependent.*confirm bottle or recipe/i);
    assert.equal(card.querySelector('.catalog-card__pairing-caution'),null);
    assert.match(card.querySelector('.catalog-card__pairing-reason').textContent,/Bourbon jus bridges/);
    plain.click('[data-card-id="1792-small-batch"] .card-open');
    assert.match(plain.$('.pairing-group--selected').textContent,/Confirm the bottle or recipe first; this match uses the reference profile/);
  }finally{plain.close();}
  const spicy=await mount('?dish=garden-district-ceviche&q=casamigos+blanco');
  try{
    const card=spicy.$('[data-card-id="casamigos-blanco"] .catalog-card__pairing--selected');
    assert.match(card.querySelector('small').textContent,/Reference-dependent.*confirm bottle or recipe/i);
    const cautions=card.querySelector('.catalog-card__pairing-caution').textContent;
    assert.match(cautions,/may overpower this dish/i);assert.match(cautions,/may intensify chile heat/i);
    assert.doesNotMatch(cautions,/Confirm the bottle or recipe first/);
  }finally{spicy.close();}
});
