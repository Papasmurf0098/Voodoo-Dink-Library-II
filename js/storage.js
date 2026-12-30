import { DEFAULT_SORT, SORT_OPTIONS, normalizeText } from './catalog.js';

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

// Private venue observations are deliberately separate from public data and
// Saved v1 backups. One immutable record per unique storage key prevents
// unrelated tabs from replacing an aggregate of each other's new notes.
export const VENUE_OBSERVATION_PREFIX = 'nightcap:v2:venue-observation:';
export const MAX_VENUE_OBSERVATIONS = 128;
export const MAX_VENUE_OBSERVATION_NOTE = 400;
const MAX_VENUE_BACKUP_RECORDS = 256;
const MAX_VENUE_BACKUP_BYTES = 262144;
const OBSERVATION_FIELDS = ['id','profileId','checkedAt','createdAt','note'];
const OBSERVATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const OBSERVATION_CONTROL = /[\x00-\x08\x0b-\x1f\x7f]/;
function observationStore(storage){return storage===undefined?globalThis.localStorage:storage;}
function validObservationDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const stamp=new Date(value+'T00:00:00.000Z');
  return Number.isFinite(stamp.getTime())&&stamp.toISOString().slice(0,10)===value;
}
function validObservationTimestamp(value){
  if(typeof value!=='string')return false;
  const stamp=new Date(value);
  return Number.isFinite(stamp.getTime())&&stamp.toISOString()===value;
}
function validatedVenueObservation(value){
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==OBSERVATION_FIELDS.length||
     OBSERVATION_FIELDS.some(key=>!Object.hasOwn(value,key)||typeof value[key]!=='string'))throw new Error('Invalid private venue observation.');
  const {id,profileId,checkedAt,createdAt,note}=value;
  if(!OBSERVATION_ID.test(id)||!profileId||profileId.length>200||profileId.trim()!==profileId||/[\x00-\x1f\x7f]/.test(profileId)||
     !validObservationDate(checkedAt)||!validObservationTimestamp(createdAt)||
     !note.trim()||note.length>MAX_VENUE_OBSERVATION_NOTE||OBSERVATION_CONTROL.test(note))throw new Error('Choose a valid check date and a private observation of 1–400 characters.');
  return {id,profileId,checkedAt,createdAt,note};
}
function newObservationId(){
  if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();
  if(!globalThis.crypto?.getRandomValues)throw new Error('This browser cannot create a private observation ID.');
  const bytes=globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
  const hex=[...bytes].map(byte=>byte.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
export function createVenueObservation({profileId,checkedAt,note},now=new Date(),id=newObservationId()){
  return validatedVenueObservation({id,profileId,checkedAt,createdAt:now.toISOString(),note:typeof note==='string'?note.trim():note});
}
const sameVenueObservation=(left,right)=>OBSERVATION_FIELDS.every(key=>left?.[key]===right?.[key]);
const observationKey=id=>VENUE_OBSERVATION_PREFIX+id;
function normalizedVenueObservationList(records){
  if(!Array.isArray(records)||records.length>MAX_VENUE_BACKUP_RECORDS)throw new Error('Private observation backup has an unsupported record count.');
  const indexed=new Map();
  for(const value of records){
    const row=validatedVenueObservation(value),previous=indexed.get(row.id);
    if(previous&&!sameVenueObservation(previous,row))throw new Error('Conflicting private observation IDs; nothing was overwritten.');
    if(!previous)indexed.set(row.id,row);
  }
  return [...indexed.values()];
}
export function readVenueObservationSnapshot(storage){
  try{
    const store=observationStore(storage),keys=[];
    for(let i=0;i<store.length;i++){const key=store.key(i);if(typeof key==='string'&&key.startsWith(VENUE_OBSERVATION_PREFIX))keys.push(key);}
    const rows=[];
    for(const key of new Set(keys)){
      const raw=store.getItem(key);
      if(raw==null)continue; // Another tab may have explicitly removed it.
      const record=validatedVenueObservation(JSON.parse(raw));
      if(key!==observationKey(record.id))return null;
      rows.push(record);
    }
    return rows.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||a.id.localeCompare(b.id));
  }catch{return null;}
}
export function appendVenueObservation(value,storage){
  let row;try{row=validatedVenueObservation(value);}catch{return {status:'invalid'};}
  const snapshot=readVenueObservationSnapshot(storage);
  if(!snapshot)return {status:'unreadable'};
  const previous=snapshot.find(record=>record.id===row.id);
  if(previous)return {status:sameVenueObservation(previous,row)?'duplicate':'conflict'};
  if(snapshot.length>=MAX_VENUE_OBSERVATIONS)return {status:'limit'};
  try{
    const store=observationStore(storage),key=observationKey(row.id),current=store.getItem(key);
    if(current!=null){
      const existing=validatedVenueObservation(JSON.parse(current));
      return {status:sameVenueObservation(existing,row)?'duplicate':'conflict'};
    }
    store.setItem(key,JSON.stringify(row));
    const confirmed=store.getItem(key);
    return {status:confirmed!=null&&sameVenueObservation(validatedVenueObservation(JSON.parse(confirmed)),row)?'added':'write-failed'};
  }catch{return {status:'write-failed'};}
}
export function removeVenueObservation(value,storage){
  let row;try{row=validatedVenueObservation(value);}catch{return {status:'invalid'};}
  try{
    const store=observationStore(storage),key=observationKey(row.id),current=store.getItem(key);
    if(current==null)return {status:'absent'};
    const existing=validatedVenueObservation(JSON.parse(current));
    if(!sameVenueObservation(existing,row))return {status:'conflict'};
    store.removeItem(key);
    return {status:store.getItem(key)===null?'removed':'write-failed'};
  }catch{return {status:'write-failed'};}
}
export function projectVenueObservations(records,entries,profileId){
  const index=new Map(entries.flatMap(entry=>[[entry.id,entry.id],...(entry.legacyIds||[]).map(id=>[id,entry.id])]));
  const canonical=index.get(profileId)||profileId;
  return records.filter(row=>(index.get(row.profileId)||row.profileId)===canonical);
}
// Private Saved index only: no note text, record IDs, or raw unavailable IDs.
export function summarizeVenueObservations(records,entries){
  if(records===null)return null;
  const index=new Map(entries.flatMap(entry=>[[entry.id,entry],...(entry.legacyIds||[]).map(id=>[id,entry])]));
  const grouped=new Map();let unavailableCount=0;
  for(const row of records){
    const entry=index.get(row.profileId);
    if(!entry){unavailableCount++;continue;}
    let summary=grouped.get(entry.id);
    if(!summary){summary={id:entry.id,name:entry.name,count:0,latestCheckedAt:row.checkedAt};grouped.set(entry.id,summary);}
    summary.count++;
    if(row.checkedAt>summary.latestCheckedAt)summary.latestCheckedAt=row.checkedAt;
  }
  const profiles=[...grouped.values()].sort((a,b)=>b.latestCheckedAt.localeCompare(a.latestCheckedAt)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
  return {total:records.length,profiles,unavailableCount};
}
// Search private known observations in memory only. Return summary rows, never
// the matched note bodies or raw historical record IDs. Unavailable notes have
// a separate recovery disclosure and are not assigned to a known profile.
export function venueObservationSearchMatcher(query){
  const words=normalizeText(query).split(' ').filter(Boolean);
  return (row,entry)=>{if(!entry||!words.length)return false;const searchable=normalizeText([entry.name,row.checkedAt,row.note].join(' '));return words.every(word=>searchable.includes(word));};
}
export function searchVenueObservationIndex(records,entries,query){
  if(records===null)return null;
  const words=normalizeText(query).split(' ').filter(Boolean);
  if(!words.length)return summarizeVenueObservations(records,entries);
  const index=new Map(entries.flatMap(entry=>[[entry.id,entry],...(entry.legacyIds||[]).map(id=>[id,entry])]));
  const match=venueObservationSearchMatcher(query);
  return summarizeVenueObservations(records.filter(row=>match(row,index.get(row.profileId))),entries);
}
export function createVenueObservationBackup(records,now=new Date()){
  const observations=normalizedVenueObservationList(records);
  const text=JSON.stringify({format:'voodoo-venue-observations',version:1,exportedAt:now.toISOString(),observations},null,2);
  if(new TextEncoder().encode(text).byteLength>MAX_VENUE_BACKUP_BYTES)throw new Error('Private observation backup exceeds 256 KB. No observations were removed.');
  return text;
}
export function readVenueObservationBackup(text){
  if(typeof text!=='string'||text.length>MAX_VENUE_BACKUP_BYTES||new TextEncoder().encode(text).byteLength>MAX_VENUE_BACKUP_BYTES)throw new Error('Choose a private observation backup smaller than 256 KB.');
  let value;try{value=JSON.parse(text);}catch{throw new Error('This file is not a valid private observation backup.');}
  if(value?.format!=='voodoo-venue-observations'||value.version!==1||!validObservationTimestamp(value.exportedAt))throw new Error('Choose a Voodoo private venue observation backup (version 1).');
  return normalizedVenueObservationList(value.observations);
}
export function importVenueObservationBackup(text,storage){
  const incoming=readVenueObservationBackup(text),current=readVenueObservationSnapshot(storage);
  const result={status:'success',added:0,duplicates:0,remaining:incoming.length};
  if(!current)return {...result,status:'unreadable'};
  const existing=new Map(current.map(row=>[row.id,row]));
  if(incoming.some(row=>existing.has(row.id)&&!sameVenueObservation(existing.get(row.id),row)))return {...result,status:'conflict'};
  const newCount=incoming.filter(row=>!existing.has(row.id)).length;
  if(newCount&&current.length+newCount>MAX_VENUE_OBSERVATIONS)return {...result,status:'limit'};
  for(const row of incoming){
    const {status}=appendVenueObservation(row,storage);
    if(status==='added')result.added++;
    else if(status==='duplicate')result.duplicates++;
    else {result.status=status;break;}
    result.remaining--;
  }
  return result;
}
