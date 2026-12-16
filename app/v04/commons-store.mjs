import {createIdentity,actorFor} from '../mesh-engine.mjs';
import {importCommons,mergeVerifiedCommons,signCommons,verifyCommons} from './commons.mjs';

export async function openCommons({idb=globalThis.indexedDB, cryptoApi=globalThis.crypto}={}) {
  if (!idb || !cryptoApi?.subtle) throw Error('Commons needs a secure browser with device storage.');
  const db = await new Promise((resolve,reject)=>{
    const req=idb.open('rheo-public-commons-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('state');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(Error('Close other Commons tabs and try again.'));
  });
  function transact(mode, action) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('state',mode);
      const store=tx.objectStore('state'), req=store.get('board');
      let result, failure;
      req.onsuccess=()=>{
        try { result=action(req.result,store); }
        catch(error) { failure=error; tx.abort(); }
      };
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(failure ?? tx.error ?? Error('Commons save was cancelled.'));
    });
  }
  const options={cryptoApi};
  let current=await transact('readonly', row=>row);
  if (!current) {
    const identity=await createIdentity(cryptoApi);
    current=await transact('readwrite',(row, store)=>{
      if (row) return row;
      const next={identity,records:[]}; store.put(next,'board'); return next;
    });
  }
  const identity=current.identity;
  if (!identity?.privateKey || identity.privateKey.extractable || identity.actor!==await actorFor(identity.key,cryptoApi) ||
      !Array.isArray(current.records) || current.records.length>512) {
    db.close(); throw Error('Commons storage could not be verified. It was not replaced.');
  }
  async function read(){
    const row=await transact('readonly', latest=>{
      if (latest?.identity?.actor!==identity.actor) throw Error('Commons storage changed. Reopen the page.');
      return latest;
    });
    for(const record of row.records) await verifyCommons(record,options);
    return row.records;
  }
  function commit(incoming) {
    return transact('readwrite',(latest,store)=>{
      if (latest?.identity?.actor!==identity.actor) throw Error('Commons storage changed. Reopen the page.');
      const records=mergeVerifiedCommons(latest.records,incoming);
      store.put({...latest,records},'board'); return records;
    });
  }
  await read().catch(error=>{db.close(); throw error;});
  return {
    author:identity.actor,read,
    import: async wire=>commit(await importCommons([],wire,options)),
    add: async body=>commit([await signCommons(identity,body,options)]),
    close:()=>db.close()
  };
}
