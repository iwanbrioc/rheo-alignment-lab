import {test} from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {createIdentity} from '../mesh-engine.mjs';
import {signCommons, importCommons, commonsPacket, visibleCommons} from '../v04/commons.mjs';

test('offline counterparties converge; only the author can withdraw, even when delivered first',async()=>{
  const opts={now:Date.now(),cryptoApi:webcrypto};
  const alice=await createIdentity(webcrypto), bob=await createIdentity(webcrypto);
  const post=await signCommons(alice,{type:'offer',title:'Seed swap',note:'Bring spare seeds',area:'Town centre',expires:opts.now+60000},opts);
  const spoof=await signCommons(bob,{type:'withdraw',target:post.id},opts);
  const withdrawal=await signCommons(alice,{type:'withdraw',target:post.id},opts);
  const load=(rows,record)=>importCommons(rows,commonsPacket([record]),opts);
  let first=await load([],post);
  first=await load(first,spoof);
  assert.deepEqual(visibleCommons(first,opts.now),[post]);
  first=await load(first,withdrawal);
  let second=await load([],withdrawal);
  assert.deepEqual(visibleCommons(second,opts.now),[]);
  second=await load(await load(second,post),spoof);
  assert.deepEqual(first,second);
  assert.deepEqual(visibleCommons(second,opts.now),[]);
  assert.deepEqual(await load(second,post),second);
  assert.deepEqual(visibleCommons([post],opts.now+60000),[]);
  await assert.rejects(importCommons(first,commonsPacket([post,{...withdrawal,body:{type:'withdraw',target:spoof.id}}]),opts),/signature/i);
  assert.equal(first.length,3);
  await assert.rejects(signCommons(alice,{...post.body,location:[1,2]},opts),/Invalid Commons post/);
});
