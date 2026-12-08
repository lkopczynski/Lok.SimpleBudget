import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueOccurrences, firstIndexAfter, futureOccurrences, localDate, occurrenceTime, validDate } from '../app/recurrence.js';

const rule = (overrides = {}) => ({
  time: new Date(2024, 0, 31, 12).getTime(),
  period: 'monthly', startDate: '', endDate: '', nextIndex: 0, ...overrides,
});

test('monthly schedules clamp short months without drifting', () => {
  const schedule = rule();
  assert.deepEqual([0, 1, 2, 13].map((i) => localDate(new Date(occurrenceTime(schedule, i)))),
    ['2024-01-31', '2024-02-29', '2024-03-31', '2025-02-28']);
});

test('start and inclusive end dates bound due occurrences', () => {
  const schedule = rule({ period: 'weekly', startDate: '2024-02-01', endDate: '2024-02-15' });
  const dates = dueOccurrences(schedule, new Date(2024, 2, 1).getTime())
    .map(({ time }) => localDate(new Date(time)));
  assert.deepEqual(dates, ['2024-02-01', '2024-02-08', '2024-02-15']);
  assert.equal(dueOccurrences({ ...schedule, nextIndex: 3 }, new Date(2024, 2, 1).getTime()).length, 0);
});

test('future occurrences include only dates after now and before the period end', () => {
  const schedule = rule({ period: 'weekly', startDate: '2024-02-01', endDate: '2024-02-15' });
  const now = new Date(2024, 1, 5, 12).getTime();
  const end = new Date(2024, 1, 16).getTime();
  const dates = futureOccurrences(schedule, now, end).map(({ time }) => localDate(new Date(time)));
  assert.deepEqual(dates, ['2024-02-08', '2024-02-15']);
  assert.equal(schedule.nextIndex, 0);
  assert.deepEqual(futureOccurrences(schedule, now, new Date(2024, 1, 15, 12).getTime())
    .map(({ time }) => localDate(new Date(time))), ['2024-02-08']);
});

test('editing starts with the next occurrence, not a past or current one', () => {
  const schedule = rule();
  assert.equal(firstIndexAfter(schedule, new Date(2024, 1, 29, 12).getTime()), 2);
  assert.equal(firstIndexAfter(schedule, new Date(2023, 0, 1).getTime()), 0);
});

test('weekly schedules keep local time across daylight saving changes', () => {
  const schedule = rule({ period: 'weekly', time: new Date(2024, 2, 3, 12).getTime() });
  const next = new Date(occurrenceTime(schedule, 1));
  assert.equal(localDate(next), '2024-03-10');
  assert.equal(next.getHours(), 12);
});

test('biweekly schedules repeat every 14 calendar days within their date bounds', () => {
  const schedule = rule({ period: 'biweekly', startDate: '2024-03-03', endDate: '2024-03-31' });
  const due = dueOccurrences(schedule, new Date(2024, 3, 5).getTime());
  assert.deepEqual(due.map(({ time }) => localDate(new Date(time))), ['2024-03-03', '2024-03-17', '2024-03-31']);
  assert.deepEqual(due.map(({ time }) => new Date(time).getHours()), [12, 12, 12]);
  assert.equal(dueOccurrences({ ...schedule, nextIndex: 2 }, new Date(2024, 2, 30).getTime()).length, 0);
});

test('editing a biweekly schedule chooses the first future occurrence', () => {
  const schedule = rule({ period: 'biweekly', startDate: '2024-03-03' });
  assert.equal(firstIndexAfter(schedule, new Date(2024, 2, 17, 11, 59).getTime()), 1);
  assert.equal(firstIndexAfter(schedule, new Date(2024, 2, 17, 12).getTime()), 2);
  assert.equal(firstIndexAfter(schedule, new Date(2024, 1, 1).getTime()), 0);
});

test('date validation rejects impossible dates', () => {
  assert.equal(validDate('2024-02-29'), true);
  assert.equal(validDate('2023-02-29'), false);
  assert.equal(validDate('2024-13-01'), false);
});
