import test from 'node:test';
import assert from 'node:assert/strict';
import {choosePlan,trainSynthetic,syntheticReadiness} from './planner.mjs';
const slots=[{id:'s1',role:'desk',block:1},{id:'s2',role:'runner',block:2}];
const people=[
 {id:'A',trained:['desk','runner'],prefers:['desk'],blocks:[1,2],walkMinutes:4,prior:0},
 {id:'B',trained:['desk'],prefers:[],blocks:[1],walkMinutes:8,prior:0},
 {id:'C',trained:['runner'],prefers:['runner'],blocks:[1],walkMinutes:1,prior:0},
];
test('maximizes coverage, not the attractive first assignment',()=>{
 assert.ok(syntheticReadiness(slots[0],people[0])>syntheticReadiness(slots[0],people[1]));
 const plan=choosePlan(slots,people);
 assert.equal(plan.filled,2);
 assert.deepEqual(plan.assignment.map(a=>a.person),['B','A']);
});
test('replans and leaves gaps visible when a coordinator vetoes a pairing',()=>{
 const plan=choosePlan(slots,people,{reject:[['s2','A']]});
 assert.equal(plan.filled,1);
 assert.deepEqual(plan.assignment.map(a=>a.person),['A',null]);
});
test('never fills a role with someone untrained or unavailable',()=>{
 assert.equal(choosePlan([slots[1]],[people[1],people[2]]).assignment[0].person,null);
});
test('rejects ambiguous or out-of-range records',()=>{
 assert.throws(()=>choosePlan([slots[0],slots[0]],people),TypeError);
 assert.throws(()=>choosePlan(slots,[{...people[0],walkMinutes:99}]),TypeError);
 assert.throws(()=>choosePlan(Array(9).fill(slots[0]),people),RangeError);
});
test('synthetic tie-break is deterministic and de-emphasizes overburdened long trips',()=>{
 assert.deepEqual(trainSynthetic(),trainSynthetic());
 assert.ok(syntheticReadiness(slots[0],people[0]) > syntheticReadiness(slots[0],{...people[0],prior:4,walkMinutes:28}));
});
