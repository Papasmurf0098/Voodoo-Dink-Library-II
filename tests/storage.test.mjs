import test from 'node:test';
import assert from 'node:assert/strict';
import { loadFavorites, saveFavorites, loadRecent, pushRecent, loadPreferences } from '../js/storage.js';

test('local preferences tolerate malformed and unavailable storage', () => {
  const data = new Map();
  globalThis.localStorage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
  saveFavorites(new Set(['one', 'two']));
  assert.deepEqual([...loadFavorites()], ['one', 'two']);
  data.set('nightcap:v2:preferences', 'null');
  assert.deepEqual(loadPreferences(), { sort: 'relevance', density: 'comfortable', shortcuts: true });
  data.set('nightcap:v2:preferences', '{broken');
  assert.equal(loadPreferences().sort, 'relevance');
  data.set('nightcap:v2:preferences', '{"sort":"unknown","density":"compact"}');
  assert.deepEqual(loadPreferences(), { sort: 'relevance', density: 'compact', shortcuts: true });
  data.set('nightcap:v2:preferences', '{"sort":"name","density":"compact"}');
  assert.equal(loadPreferences().sort, 'name');
  const recent = pushRecent(Array.from({ length: 30 }, (_, i) => String(i)), '4');
  assert.equal(recent[0], '4');
  assert.equal(recent.length, 24);
  assert.equal(new Set(recent).size, recent.length);
  assert.deepEqual(loadRecent(), recent);
  globalThis.localStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(loadFavorites().size, 0);
  assert.doesNotThrow(() => saveFavorites(new Set(['one'])));
});

test('saved backups validate format, merge canonical IDs and report unavailable profiles', async () => {
  const { createSavedBackup, readSavedBackup, cleanIds, saveRecent } = await import('../js/storage.js');
  const entries = [{ id: 'one', legacyIds: ['old-one'] }, { id: 'two', legacyIds: [] }];
  const backup = createSavedBackup(new Set(['old-one', 'one', 'missing']), new Date('2026-09-18T00:00:00Z'));
  assert.deepEqual(readSavedBackup(backup, entries), { ids: ['one','missing'], unavailable: 1 });
  assert.deepEqual(cleanIds([null, 3, '', 'one', 'one', {}, 'two']), ['one', 'two']);
  for (const text of ['null', '{bad', '{}', JSON.stringify({ format: 'voodoo-saved-profiles', version: 9, favorites: [] }), JSON.stringify({ format: 'voodoo-saved-profiles', version: 1, favorites: [null] }), 'x'.repeat(262145)]) {
    assert.throws(() => readSavedBackup(text, entries));
  }
  assert.equal(saveRecent(['one']), false);
  assert.equal(saveFavorites(new Set(['one'])), false);
});

test('saved group backups remain version 1 compatible and merge names and canonical drink IDs',async()=>{
  const {createSavedBackup,readSavedBackup,mergeSavedGroups,groupKey}=await import('../js/storage.js');
  const entries=[{id:'a',legacyIds:['legacy-a']},{id:'b',legacyIds:[]},{id:'c',legacyIds:[]}];
  const existing=[{name:'Service',ids:['a']},{name:'Whiskey study',ids:['c']}];
  const backup=createSavedBackup(new Set(['legacy-a','b']),new Date('2026-12-23T00:00:00Z'),[{name:'service',ids:['legacy-a','b','c']}]);
  const parsed=JSON.parse(backup);
  assert.equal(parsed.version,1);
  assert.deepEqual(parsed.groups,[{name:'service',ids:['legacy-a','b']}]);
  const read=readSavedBackup(backup,entries);
  assert.deepEqual(read.groups,[{name:'service',ids:['a','b']}]);
  assert.deepEqual(mergeSavedGroups(existing,read.groups),[{name:'Service',ids:['a','b']},{name:'Whiskey study',ids:['c']}]);
  assert.equal(groupKey(' Service '),groupKey('service'));
  const legacy=readSavedBackup(createSavedBackup(new Set(['a'])),entries);
  assert.deepEqual(legacy,{ids:['a'],unavailable:0});
  for(const groups of [{},[{name:'',ids:['a']}],[{name:'Private',ids:['b']}],[{name:'Too long'.repeat(10),ids:['a']}],[{name:'Oops',ids:[null]}]]){
    assert.throws(()=>readSavedBackup(JSON.stringify({format:'voodoo-saved-profiles',version:1,favorites:['a'],groups}),entries));
  }
});

test('unreadable group storage preserves the current session fallback',async()=>{
  const {loadSavedGroups}=await import('../js/storage.js');
  const existing=[{name:'Practice',ids:['a']}];
  const entries=[{id:'a',legacyIds:[]}];
  globalThis.localStorage={getItem(){throw new Error('blocked');}};
  assert.deepEqual(loadSavedGroups(entries,existing),existing);
  globalThis.localStorage={getItem(){return 'corrupt';}};
  assert.deepEqual(loadSavedGroups(entries,existing),existing);
  globalThis.localStorage={getItem(){return null;}};
  assert.deepEqual(loadSavedGroups(entries,existing),[]);
});

test('saved snapshot distinguishes absent data from malformed or inaccessible records',async()=>{
  const {readFavoriteSnapshot}=await import('../js/storage.js');
  let raw=null;
  globalThis.localStorage={getItem(){return raw;}};
  assert.deepEqual(readFavoriteSnapshot(),[]);
  raw='["one","one","future"]';
  assert.deepEqual(readFavoriteSnapshot(),['one','future']);
  for(const value of ['','{bad','null','{}','["one",42]','[""]']){
    raw=value;assert.equal(readFavoriteSnapshot(),null,value);
  }
  globalThis.localStorage={getItem(){throw Error('blocked');}};
  assert.equal(readFavoriteSnapshot(),null);
});

test('group write snapshot is strict, preserves unavailable IDs and normalizes known legacy IDs',async()=>{
  const {readSavedGroupSnapshot,projectSavedGroups}=await import('../js/storage.js');
  const entries=[{id:'a',legacyIds:['old-a']}];
  let raw=null;globalThis.localStorage={getItem:()=>raw};
  assert.deepEqual(readSavedGroupSnapshot(entries),[]);
  raw=JSON.stringify([{name:'Service',ids:['old-a','future']},{name:'Unavailable',ids:['missing']}]);
  const stable=readSavedGroupSnapshot(entries);
  assert.deepEqual(stable,[{name:'Service',ids:['a','future']},{name:'Unavailable',ids:['missing']}]);
  assert.deepEqual(projectSavedGroups(stable,entries),[{name:'Service',ids:['a']}]);
  for(const value of ['','null','{}','{bad','[{"name":"Service","ids":["a"]},null]','[{"name":"Bad","ids":[null]}]']){
    raw=value;assert.equal(readSavedGroupSnapshot(entries),null,value);
  }
  globalThis.localStorage={getItem(){throw Error('blocked');}};
  assert.equal(readSavedGroupSnapshot(entries),null);
});

test('group edit replay validates final capacity rather than a temporary add/remove overflow',async()=>{
  const {applySavedGroupEdits}=await import('../js/storage.js');
  const original=Array.from({length:24},(_,i)=>({name:'Group '+i,ids:['a']}));
  const add={type:'merge',groups:[{name:'Pending',ids:['b']}]};
  const remove={type:'remove',key:'pending',id:'b'};
  assert.throws(()=>applySavedGroupEdits(original,[add]),/limited/);
  assert.deepEqual(applySavedGroupEdits(original,[add,remove]),original);
  assert.equal(original.length,24);
});

test('recent write snapshots distinguish missing from corrupt and preserve newer unknown IDs',async()=>{
  const {readRecentSnapshot,normalizeRecentIds}=await import('../js/storage.js');
  const key='nightcap:v2:recent',data=new Map();
  globalThis.localStorage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
  assert.deepEqual(readRecentSnapshot(),[]);
  for(const raw of ['null','{}','{broken','["valid",3]','[""]']){
    data.set(key,raw);assert.equal(readRecentSnapshot(),null,raw);
  }
  data.set(key,'["legacy","unknown-release","canonical","legacy"]');
  assert.deepEqual(readRecentSnapshot(),['legacy','unknown-release','canonical']);
  assert.deepEqual(normalizeRecentIds(readRecentSnapshot(),[{id:'canonical',legacyIds:['legacy']}]),['canonical','unknown-release']);
  globalThis.localStorage={getItem(){throw Error('blocked');}};
  assert.equal(readRecentSnapshot(),null);
});

test('version-one backup round trips unknown favorites and group membership across catalog versions',async()=>{
  const {createSavedBackup,readSavedBackup}=await import('../js/storage.js');
  const old=[{id:'one',legacyIds:['legacy-one']}],newer=[...old,{id:'future-profile',legacyIds:[]}];
  const file=createSavedBackup(new Set(['legacy-one','future-profile']),new Date('2026-12-24T00:00:00Z'),[{name:'New set',ids:['future-profile','one']}]);
  // The saved set uses the legacy identifier, so a canonical group ID may
  // already have been normalized by a different release. Construct the raw
  // v1 payload exactly as a newer client may have written it.
  const payload=JSON.parse(file);
  payload.groups=[{name:'New set',ids:['one','future-profile']},{name:'Only newer',ids:['future-profile']}];
  const restored=readSavedBackup(JSON.stringify(payload),old);
  assert.deepEqual(restored,{ids:['one','future-profile'],unavailable:1,groups:[{name:'New set',ids:['one','future-profile']},{name:'Only newer',ids:['future-profile']}]});
  const roundtrip=readSavedBackup(createSavedBackup(restored.ids,new Date(),restored.groups),newer);
  assert.deepEqual(roundtrip,{...restored,unavailable:0});
  assert.throws(()=>readSavedBackup(JSON.stringify({...payload,groups:[{name:'Bad',ids:['not-saved']}]}),old));
});

test('backup creation refuses oversized retained references instead of generating an unreadable version-one file',async()=>{
  const {createSavedBackup}=await import('../js/storage.js');
  assert.throws(()=>createSavedBackup(['a'.repeat(201)]),/version 1 backup limits/);
  assert.throws(()=>createSavedBackup(Array.from({length:4097},(_,i)=>'id-'+i)),/version 1 backup limits/);
  assert.throws(()=>createSavedBackup(Array.from({length:1600},(_,i)=>'x'.repeat(190)+i)),/256 KB/);
  assert.doesNotThrow(()=>createSavedBackup(['future-reference']));
});

test('preference patches refuse to overwrite unreadable defaults and tolerate legacy fields',async()=>{
  const {patchPreferences,readPreferenceSnapshot}=await import('../js/storage.js');
  let raw='{"sort":"abv-desc","density":"compact"}',writes=0,blocked=false;
  globalThis.localStorage={
    getItem(){if(blocked)throw Error('read blocked');return raw;},
    setItem(key,value){writes++;raw=value;}
  };
  assert.deepEqual(patchPreferences({shortcuts:false}),{sort:'abv-desc',density:'compact',shortcuts:false});
  assert.equal(writes,1);
  blocked=true;
  assert.equal(readPreferenceSnapshot(),null);
  assert.equal(patchPreferences({sort:'name'}),null);
  assert.equal(writes,1);
  blocked=false;
  assert.deepEqual(JSON.parse(raw),{sort:'abv-desc',density:'compact',shortcuts:false});
  assert.deepEqual(patchPreferences({sort:'name'}),{sort:'name',density:'compact',shortcuts:false});
});
