import test from 'node:test';
import assert from 'node:assert/strict';
import {readStep,writeStep,TRUST_KEY,TRUST_STEPS} from './trust.mjs';
import {SEED_PATTERNS,withSeedPatterns} from './patterns.mjs';
import {sampleState,schedulePattern} from './model.mjs';
test('private action supports save, clear and rejection of free-text data',()=>{
 const map=new Map(),store={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.equal(readStep(store),'');for(const step of TRUST_STEPS){writeStep(store,step);assert.equal(readStep(store),step);}
 assert.throws(()=>writeStep(store,'private name'));writeStep(store,'');assert.equal(map.size,0);map.set(TRUST_KEY,'invalid');assert.equal(readStep(store),'');
});
test('eleven neighbourhood patterns migrate and compose privately',()=>{
 const old=SEED_PATTERNS.filter(p=>!p.id.startsWith('trust-'));
 const next=withSeedPatterns(old);assert.equal(next.filter(p=>p.id.startsWith('trust-')).length,11);
 const s=schedulePattern(sampleState(),'trust-common-table',{portalId:'',start:'08:00',end:'08:30',space:'Shared space'});
 assert.equal(s.portals.at(-1).shareable,false);assert.equal(s.sessions.at(-1).patternId,'trust-common-table');
});
