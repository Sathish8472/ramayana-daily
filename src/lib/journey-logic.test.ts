/// <reference types="node" />
// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, computeStreak, isUnlocked, mergeLogs, planToday, weekdayIndex } from './journey-logic.ts';

// 2027-01-04 is a Monday.
const MON = '2027-01-04';

test('weekdays start on Monday', () => {
  assert.equal(weekdayIndex(MON), 0);
  assert.equal(weekdayIndex(addDays(MON, 6)), 6);
});

test('streak counts days in a row, and today not read yet does not break it', () => {
  const log = { 1: MON, 2: addDays(MON, 1), 3: addDays(MON, 2) };
  assert.equal(computeStreak(log, addDays(MON, 2)).current, 3);
  assert.equal(computeStreak(log, addDays(MON, 3)).current, 3);
});

test('one missed day a week is a free rest day', () => {
  const log = { 1: MON, 2: addDays(MON, 2) }; // missed Tuesday
  const s = computeStreak(log, addDays(MON, 2));
  assert.equal(s.current, 2);
  assert.deepEqual(s.restDays, [addDays(MON, 1)]);
});

test('two missed days in one week break the streak', () => {
  const log = { 1: MON, 2: addDays(MON, 2), 3: addDays(MON, 4) }; // missed Tue and Thu
  assert.equal(computeStreak(log, addDays(MON, 4)).current, 2);
});

test('missing two days in a row breaks the streak', () => {
  const log = { 1: MON };
  assert.equal(computeStreak(log, addDays(MON, 3)).current, 0);
});

test('a missed yesterday is covered by the rest day', () => {
  const log = { 1: MON };
  assert.equal(computeStreak(log, addDays(MON, 2)).current, 1);
});

test('no reads means no streak', () => {
  assert.equal(computeStreak({}, MON).current, 0);
});

test('one new day opens each calendar day', () => {
  const log = { 1: MON };
  assert.equal(isUnlocked(2, log, MON), true); // no need to wait for tomorrow
  assert.equal(isUnlocked(2, log, addDays(MON, 1)), true);
  assert.equal(isUnlocked(3, log, addDays(MON, 5)), false); // day 2 not read yet
  assert.equal(isUnlocked(9, log, MON, true), true);
});

test('today plan', () => {
  assert.deepEqual(planToday({}, MON, 21), { kind: 'read', day: 1 });
  assert.deepEqual(planToday({ 1: MON }, MON, 21), { kind: 'doneToday', day: 1, next: 2 });
  assert.deepEqual(planToday({ 1: MON }, addDays(MON, 1), 21), { kind: 'read', day: 2 });
  assert.deepEqual(planToday({ 1: MON, 2: MON }, MON, 21), { kind: 'doneToday', day: 2, next: 3 });
  assert.deepEqual(planToday({ 1: MON, 2: MON }, MON, 2), { kind: 'finished', lastDay: 2 });
});

test('merging keeps the earliest date', () => {
  assert.deepEqual(mergeLogs({ 1: '2027-01-05' }, { 1: '2027-01-04', 2: '2027-01-06' }), {
    1: '2027-01-04',
    2: '2027-01-06',
  });
});
