import { DEFAULT_SORT, SORT_OPTIONS } from './catalog.js';

export const STORAGE_KEYS = Object.freeze({
  favorites: 'nightcap:v2:favorites',
  groups: 'nightcap:v2:saved-groups',
  recent: 'nightcap:v2:recent',
  preferences: 'nightcap:v2:preferences',
});
export let storageWritable = true;

export function cleanIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter((id) => typeof id === 'string' && id.trim().length > 0))] : [];
}

// A missing key is a valid empty collection. An unreadable or malformed
// snapshot is not: callers must never replace it with an assumed empty list.
export function readFavoriteSnapshot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favorites);
    if (raw == null) return [];
    const value = JSON.parse(raw);
    if (!Array.isArray(value) || value.some(id=>typeof id!=='string' || !id.trim())) return null;
    return cleanIds(value);
  } catch { return null; }
}
export function loadFavorites() { return new Set(readFavoriteSnapshot() || []); }
export function saveFavorites(set) { return write(STORAGE_KEYS.favorites, cleanIds([...set])); }
export function readRecentSnapshot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.recent);
    if (raw == null) return [];
    const value = JSON.parse(raw);
    if (!Array.isArray(value) || value.some(id=>typeof id!=='string' || !id.trim())) return null;
    return cleanIds(value).slice(0,24);
  } catch { return null; }
}
export function loadRecent() { return readRecentSnapshot() || []; }
// Keep unknown IDs in storage for newer releases, but map known legacy aliases
// before applying the existing 24-entry bound.
export function normalizeRecentIds(ids,entries) {
  const known=new Map(entries.flatMap(entry=>[[entry.id,entry.id],...(entry.legacyIds||[]).map(id=>[id,entry.id])]));
  return cleanIds(ids.map(id=>known.get(id)||id)).slice(0,24);
}
export function saveRecent(list) { return write(STORAGE_KEYS.recent, cleanIds(list).slice(0, 24)); }
export function pushRecent(list, id) {
  const next = cleanIds([id, ...list]).slice(0, 24);
  saveRecent(next);
  return next;
}
function normalizePreferences(raw) {
  return {
    sort: SORT_OPTIONS.includes(raw?.sort) ? raw.sort : DEFAULT_SORT,
    density: raw?.density === 'compact' ? 'compact' : 'comfortable',
    shortcuts: raw?.shortcuts !== false,
  };
}
export function readPreferenceSnapshot() {
  let raw;
  try { raw=localStorage.getItem(STORAGE_KEYS.preferences); }
  catch { storageWritable=false; return null; }
  let parsed;
  try { parsed=raw?JSON.parse(raw):{}; } catch { parsed={}; }
  return normalizePreferences(parsed);
}
export function loadPreferences() { return readPreferenceSnapshot() || normalizePreferences({}); }
export function savePreferences(preferences) { return write(STORAGE_KEYS.preferences, preferences); }
// Persist only the explicitly edited settings over the latest readable
// defaults. A route's sort is not itself a change to the stored preference.
export function patchPreferences(edits) {
  const current=readPreferenceSnapshot();
  if(!current)return null;
  const next=normalizePreferences({...current,...edits});
  return savePreferences(next)?next:null;
}

export function canonicalIds(ids, entries, {keepUnknown=false}={}) {
  const index = new Map();
  for (const entry of entries) {
    index.set(entry.id, entry.id);
    for (const id of entry.legacyIds || []) index.set(id, entry.id);
  }
  return [...new Set(cleanIds(ids).map((id) => index.get(id) || (keepUnknown ? id : null)).filter(Boolean))];
}

// Optional local tags: case-insensitive names, canonical IDs, bounded backups.
const MAX_GROUPS = 24;
const MAX_MEMBERSHIPS = 512;
const MAX_GROUP_NAME = 36;
function normalizedGroupName(value) {
  if (typeof value !== 'string') return '';
  const name = value.normalize('NFKC').trim().replace(/\s+/g, ' ');
  return name.length <= MAX_GROUP_NAME && !/[\x00-\x1f\x7f]/.test(name) ? name : '';
}
export function groupKey(value) { return normalizedGroupName(value).toLowerCase(); }

export function mergeSavedGroups(existing, incoming) {
  const groups = new Map();
  for (const row of [...existing, ...incoming]) {
    const name = normalizedGroupName(row?.name);
    if (!name || !Array.isArray(row?.ids) || row.ids.some(id => typeof id !== 'string' || !id.trim() || id.length > 200)) {
      throw new Error('Choose a group name of 1–36 characters and valid profiles.');
    }
    const key = groupKey(name);
    const prior = groups.get(key);
    const ids = cleanIds([...(prior?.ids || []), ...row.ids]);
    if (ids.length) groups.set(key, { name: prior?.name || name, ids });
  }
  const result = [...groups.values()];
  if (result.length > MAX_GROUPS || result.reduce((sum,group)=>sum+group.ids.length,0) > MAX_MEMBERSHIPS) {
    throw new Error('Saved groups are limited to 24 groups and 512 memberships.');
  }
  return result;
}
// Preserve unknown profile IDs from a newer catalog. Unlike the display
// recovery parser, a write snapshot must be valid in its entirety.
export function readSavedGroupSnapshot(entries) {
  try {
    const value = localStorage.getItem(STORAGE_KEYS.groups);
    if (value == null) return [];
    const raw = JSON.parse(value);
    if (!Array.isArray(raw)) return null;
    const validated = mergeSavedGroups([],raw);
    const known = new Map(entries.flatMap(entry=>[[entry.id,entry.id],...(entry.legacyIds || []).map(id=>[id,entry.id])]));
    return mergeSavedGroups([],validated.map(group=>({...group,ids:group.ids.map(id=>known.get(id) || id)})));
  } catch { return null; }
}
export function projectSavedGroups(groups,entries) {
  return groups.map(group=>({...group,ids:canonicalIds(group.ids,entries)})).filter(group=>group.ids.length);
}

// Apply all explicit intents, then validate capacity on the final set.
// This allows a pending add followed by its removal to resolve overflow.
export function applySavedGroupEdits(groups,edits) {
  const result = new Map(groups.map(group=>[groupKey(group.name),{name:group.name,ids:new Set(group.ids)}]));
  for (const edit of edits) {
    if (edit.type === 'merge') {
      for (const group of mergeSavedGroups([],edit.groups)) {
        const key = groupKey(group.name);
        if (!result.has(key)) result.set(key,{name:group.name,ids:new Set()});
        for (const id of group.ids) result.get(key).ids.add(id);
      }
    } else if (edit.type === 'remove') {
      const group = result.get(edit.key);
      group?.ids.delete(edit.id);
      if (group && !group.ids.size) result.delete(edit.key);
    }
  }
  return mergeSavedGroups([], [...result.values()].map(group=>({name:group.name,ids:[...group.ids]})));
}

export function loadSavedGroups(entries, fallback = []) {
  let value;
  try { value = localStorage.getItem(STORAGE_KEYS.groups); }
  catch { return fallback; }
  let raw;
  try { raw = value ? JSON.parse(value) : []; } catch { return fallback; }
  if (!Array.isArray(raw)) return fallback;
  let result = [];
  for (const row of raw) {
    if (!row || !Array.isArray(row.ids)) continue;
    try { result = mergeSavedGroups(result, [{name:row.name,ids:canonicalIds(row.ids,entries)}]); }
    catch { /* Preserve other valid stored groups. */ }
  }
  return result;
}
export function saveSavedGroups(groups) {
  return write(STORAGE_KEYS.groups, mergeSavedGroups([],groups));
}

export function createSavedBackup(favorites, now = new Date(), groups = []) {
  const ids = cleanIds([...favorites]);
  if(ids.length>4096||ids.some(id=>id.length>200))throw new Error('Saved references exceed the version 1 backup limits. Nothing was removed.');
  const saved = new Set(ids);
  const savedGroups = mergeSavedGroups([],groups).map(row=>({name:row.name,ids:row.ids.filter(id=>saved.has(id))})).filter(row=>row.ids.length);
  const text=JSON.stringify({ format: 'voodoo-saved-profiles', version: 1, exportedAt: now.toISOString(), favorites: ids, ...(savedGroups.length ? {groups:savedGroups} : {}) }, null, 2);
  if(new TextEncoder().encode(text).byteLength>262144)throw new Error('Saved-profile backup exceeds 256 KB. Nothing was removed.');
  return text;
}

export function readSavedBackup(text, entries) {
  if (typeof text !== 'string' || text.length > 262144) throw new Error('Choose a saved-profile backup smaller than 256 KB.');
  let payload;
  try { payload = JSON.parse(text); } catch { throw new Error('This file is not a valid saved-profile backup.'); }
  if (payload?.format !== 'voodoo-saved-profiles' || payload.version !== 1 || !Array.isArray(payload.favorites)
    || payload.favorites.length > 4096 || payload.favorites.some((id) => typeof id !== 'string' || !id.trim() || id.length > 200)) {
    throw new Error('Choose a Voodoo saved-profile backup (version 1).');
  }
  const ids = canonicalIds(payload.favorites, entries,{keepUnknown:true});
  const known = new Set(entries.flatMap((entry) => [entry.id, ...(entry.legacyIds || [])]));
  const result = { ids, unavailable: cleanIds(payload.favorites).filter((id) => !known.has(id)).length };
  if (Object.hasOwn(payload,'groups')) {
    if (!Array.isArray(payload.groups)) throw new Error('Invalid saved groups in backup.');
    const raw = mergeSavedGroups([],payload.groups);
    const allowed = new Set(ids);
    result.groups=mergeSavedGroups([],raw.map(row=>({name:row.name,ids:canonicalIds(row.ids,entries,{keepUnknown:true})})));
    for (const row of result.groups) for (const id of row.ids) {
      if (!allowed.has(id)) throw new Error('Backup group contains a profile not in Saved.');
    }
  }
  return result;
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    storageWritable = true;
    return true;
  } catch {
    storageWritable = false;
    return false;
  }
}
