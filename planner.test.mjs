import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {solve} from './planner.mjs';
import {sample} from './example.mjs';
const copy = () => structuredClone(sample);
test('CLI returns optimal sample and diagnostics', () => {
  const proc = spawnSync(process.execPath, ['demo.mjs'], { encoding:'utf8' });
  assert.equal(proc.status, 0, proc.stderr);
  const plan = JSON.parse(proc.stdout);
  assert.deepEqual(plan.sections, ['DB-B','QA-A','WR-A']);
  assert.equal(plan.score, 22);
  assert.equal(plan.credits, 10);
  assert.deepEqual(plan.conflicts,[['DB-A','QA-A']]);
  assert.deepEqual(plan.unavailable, ['ML-A']);
});
test('travel rule and exact boundary', () => {
  const x = copy(); x.travelMinutes = 5;
  assert.deepEqual(solve(x).sections, ['DB-A','QA-A','WR-A']);
  x.travelMinutes = 6;
  assert.deepEqual(solve(x).sections, ['DB-B','QA-A','WR-A']);
});
test('input order has no effect, including stable output order', () => {
  const x = copy(); x.courses.reverse();
  assert.deepEqual(solve(x), solve(sample));
});
test('credit budget exact optimum beats greedy priority', () => {
  const x = copy(); x.creditCap = 6; x.unavailable = [];
  assert.deepEqual(solve(x).sections, ['QA-A','WR-A']);
  assert.equal(solve(x).score, 14);
});
test('two sections of the same course are mutually exclusive', () => {
  const x = copy(); x.courses = x.courses.slice(0,2);
  assert.deepEqual(solve(x).sections, ['DB-A']);
});
test('validation rejects impossible times, numeric types and duplicate IDs', () => {
  const x = copy(); x.courses[0].meetings[0].end = '08:59';
  assert.throws(() => solve(x), /must end after/);
  assert.throws(() => solve({...copy(),creditCap:'10'}), /whole number/);
  x.courses[0].meetings[0].end = '10:00'; x.courses.push(x.courses[0]);
  assert.throws(() => solve(x), /unique/);
});
test('availability uses actual slots rather than adding synthetic travel after them', () => {
  const x = copy(); x.courses = [x.courses[0]];
  x.unavailable = [{day:'Mon',start:'10:00',end:'10:05'}];
  assert.deepEqual(solve(x).sections,['DB-A']);
});
