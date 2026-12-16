import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleState,validateState,addPattern,schedulePattern,togglePath} from './model.mjs';
import {SEED_PATTERNS,validatePatterns} from './patterns.mjs';
test('old v4 data receives examples without losing existing selections',()=>{
 const old=sampleState();delete old.patterns;old.myPath=[old.sessions[0].id];
 const next=validateState(old);assert.equal(next.patterns.length,SEED_PATTERNS.length);assert.deepEqual(next.myPath,old.myPath);
});
test('drafts cannot assert approval and related IDs must exist',()=>{
 const {id,status,...details}=SEED_PATTERNS[0];
 const s=addPattern(sampleState(),{...details,title:'New draft',status:'approved'});
 assert.equal(s.patterns.at(-1).status,'draft');
 assert.throws(()=>validatePatterns([{...SEED_PATTERNS[0],related:['missing']}]));
 assert.throws(()=>validatePatterns([SEED_PATTERNS[0],SEED_PATTERNS[0]]));
});
test('compose pattern into a private portal and My Path, round-trip and leave',()=>{
 const s=schedulePattern(sampleState(),'threshold',{portalId:'',start:'08:00',end:'08:30',space:'Home'});
 const session=s.sessions.at(-1);assert.equal(session.patternId,'threshold');assert.equal(s.portals.at(-1).shareable,false);
 assert.ok(s.myPath.includes(session.id));assert.deepEqual(validateState(JSON.parse(JSON.stringify(s))),s);
 assert.ok(!togglePath(s,session.id).myPath.includes(session.id));
 assert.throws(()=>schedulePattern(s,'threshold',{portalId:'p1',start:'10:30',end:'10:00',space:'Home'}));
});
test('compose in an existing portal without duplicating it',()=>{
 const old=sampleState();const s=schedulePattern(old,'listening',{portalId:'p4',start:'12:00',end:'12:30',space:'Listening Room'});
 assert.equal(s.portals.length,old.portals.length);assert.equal(s.sessions.at(-1).portalId,'p4');
 assert.throws(()=>validateState({...s,patterns:[]}));
});
