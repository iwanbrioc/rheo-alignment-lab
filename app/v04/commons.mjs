// Small, transport-independent public Commons. Private records have no wire type.
import { actorFor, base64url, bytes, canonical } from '../mesh-engine.mjs';

const TYPES = new Set(['offer', 'request', 'notice']);
const LIMIT = 512;
const MAX_PACKET = 48_000;
const MAX_LIFETIME = 7 * 86400000;
const FINGERPRINT = /^[A-Za-z0-9_-]{43}$/;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const ECDSA = {name:'ECDSA', hash:'SHA-256'};
const exact = (obj, fields) => obj && Object.getPrototypeOf(obj) === Object.prototype &&
  Object.keys(obj).length === fields.length && fields.every(k => Object.hasOwn(obj,k));
const text = (s, max) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;

function validate(record, now) {
  const {id, author, key, issued, body, signature} = record ?? {};
  if (!exact(record,['v','id','author','key','issued','body','signature']) || record.v !== 1 ||
      !ID.test(id) || !FINGERPRINT.test(author) || !/^[A-Za-z0-9_-]{86}$/.test(signature) ||
      !exact(key,['kty','crv','x','y']) || key.kty !== 'EC' || key.crv !== 'P-256' ||
      !FINGERPRINT.test(key.x) || !FINGERPRINT.test(key.y) ||
      !Number.isSafeInteger(issued) || issued < 0 || issued > now + 300000) throw Error('Invalid Commons envelope.');
  if (body?.type === 'withdraw') {
    if (!exact(body,['type','target']) || !ID.test(body.target) || id === body.target) throw Error('Invalid withdrawal.');
  } else if (!exact(body,['type','title','note','area','expires']) || !TYPES.has(body.type) ||
      !text(body.title,80) || !text(body.note,260) || !text(body.area,60) ||
      !Number.isSafeInteger(body.expires) || body.expires <= issued || body.expires - issued > MAX_LIFETIME) {
    throw Error('Invalid Commons post.');
  }
}
const payload = record => { const {signature, ...fields} = record; return {domain:'rheo-commons-v1', ...fields}; };

export async function signCommons(identity, body, {now = Date.now(), cryptoApi = globalThis.crypto} = {}) {
  const {kty, crv, x, y} = identity.key;
  const record = {v:1,id:cryptoApi.randomUUID(),author:identity.actor,key:{kty,crv,x,y},issued:now,body:{...body}};
  const pending = {...record, signature:'A'.repeat(86)};
  validate(pending, now);
  return {...record, signature:base64url(await cryptoApi.subtle.sign(ECDSA, identity.privateKey, bytes(payload(record))))};
}

export async function verifyCommons(record, {now = Date.now(), cryptoApi = globalThis.crypto} = {}) {
  validate(record, now);
  if (await actorFor(record.key, cryptoApi) !== record.author) throw Error('Commons signer does not match author.');
  const key = await cryptoApi.subtle.importKey('jwk',record.key,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const signature = Uint8Array.from(atob(record.signature.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
  if (base64url(signature) !== record.signature ||
      !await cryptoApi.subtle.verify(ECDSA,key,signature,bytes(payload(record)))) throw Error('Invalid Commons signature.');
  return record;
}

export function commonsPacket(records) {
  if (!Array.isArray(records) || records.length > LIMIT) throw Error('Commons packet is too large.');
  const wire = JSON.stringify({protocol:'rheo-commons',version:1,records});
  if (new TextEncoder().encode(wire).length > MAX_PACKET) throw Error('Commons packet exceeds 48 KB; export fewer records.');
  return wire;
}

export async function importCommons(local, wire, options = {}) {
  if (typeof wire !== 'string' || wire.length > MAX_PACKET || new TextEncoder().encode(wire).length > MAX_PACKET)
    throw Error('Commons packet exceeds 48 KB.');
  const packet = JSON.parse(wire);
  if (!exact(packet,['protocol','version','records']) || packet.protocol !== 'rheo-commons' ||
      packet.version !== 1 || !Array.isArray(packet.records) || packet.records.length > LIMIT)
    throw Error('Unsupported Commons packet.');
  for (const record of packet.records) await verifyCommons(record,options);
  return mergeVerifiedCommons(local,packet.records);
}

// Only use with records already signature-verified by importCommons/signCommons.
export function mergeVerifiedCommons(local, incoming) {
  const merged = new Map(local.map(r=>[r.id,r]));
  for (const record of incoming) {
    const previous = merged.get(record.id);
    if (previous && canonical(payload(previous)) !== canonical(payload(record))) throw Error('Conflicting record ID.');
    // ECDSA signatures can have equivalent encodings; the signed content defines an event.
    if (!previous || record.signature < previous.signature) merged.set(record.id,record);
    if (merged.size > LIMIT) throw Error('Commons capacity reached. No records imported.');
  }
  return [...merged.values()].sort((a,b)=>a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

// Retain signed withdrawals even if they arrive before their target.
export function visibleCommons(records, now = Date.now()) {
  const removed = new Set(records.filter(r=>r.body.type==='withdraw').map(r=>r.author+':'+r.body.target));
  return records.filter(r=>r.body.type!=='withdraw' && r.body.expires>now && !removed.has(r.author+':'+r.id))
    .sort((a,b)=>b.issued-a.issued || (a.id < b.id ? -1 : 1));
}
