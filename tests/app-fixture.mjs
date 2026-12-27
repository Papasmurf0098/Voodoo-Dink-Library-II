import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

export const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
let instance = 0;
export const pause = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));
export async function until(predicate) {
  for (let i = 0; i < 100; i++) { if (predicate()) return; await pause(); }
  assert.fail('UI did not reach the expected state');
}
export async function mount(search = '', options = {}) {
  const dom = new JSDOM(html, { url: `https://example.com/library/${search}`, pretendToBeVisual: true });
  const win = dom.window;
  win.scrollTo = ({ top }) => Object.defineProperty(win, 'scrollY', { value: top, configurable: true });
  if(options.initialBackEntry){
    const current=win.location.href;
    win.history.replaceState(options.initialBackEntry.state,'',options.initialBackEntry.route);
    win.history.pushState(options.initialHistory,'',current);
  }else if(options.initialHistory)win.history.replaceState(options.initialHistory,'',win.location.href);
  if(options.onScrollIntoView)win.HTMLElement.prototype.scrollIntoView=function(settings){options.onScrollIntoView(this.id,settings);};
  for (const key of ['window', 'document', 'location', 'history', 'localStorage', 'navigator']) {
    Object.defineProperty(globalThis, key, { value: key === 'window' ? win : win[key], configurable: true });
  }
  globalThis.requestAnimationFrame = win.requestAnimationFrame.bind(win);
  if (options.serviceWorker) Object.defineProperty(win.navigator,'serviceWorker',{value:options.serviceWorker(win),configurable:true});
  globalThis.fetch = options.fetch || (async (path) => new Response(readFileSync(new URL(path, root), 'utf8')));
  for (const [key, value] of Object.entries(options.storage || {})) win.localStorage.setItem(key, JSON.stringify(value));
  for(const [key,value] of Object.entries(options.sessionStorage||{}))win.sessionStorage.setItem(key,value);
  if(options.configureSessionStorage)options.configureSessionStorage(win);
  await import(`../js/app.js?test=${++instance}`);
  await until(() => win.document.querySelector('#catalogDeck, .fatal-state'));
  const $ = (selector) => win.document.querySelector(selector);
  const click = (selector) => { const node = $(selector); assert.ok(node, selector); node.focus(); node.click(); return node; };
  return { dom, win, $, click, close: () => dom.window.close() };
}
