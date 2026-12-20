/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fromCsv, toCsv, type CsvRow } from './csv.ts';
import { addMonths, applyRecurrences, formatMoney, periodRange, toCents, totals } from './finance.ts';

const base = { listId: 'l', categoryId: 'c', tags: [], description: '' };

test('money is exact', () => {
  assert.equal(toCents('0.29'), 29);
  assert.equal(toCents('19.9'), 1990);
  assert.equal(toCents('.5'), 50);
  assert.equal(formatMoney(456107), '4,561.07');
  assert.equal(formatMoney(-2000), '-20.00');
});

test('balance matches the Figma mockup', () => {
  const t = totals([
    { ...base, id: '1', kind: 'expense', cents: 2000, date: '2026-12-20' },
    { ...base, id: '2', kind: 'income', cents: 458107, date: '2026-12-20' },
  ]);
  assert.equal(t.balance, 456107);
});

test('periods', () => {
  assert.deepEqual(periodRange('month', '2026-12-20'), { start: '2026-12-01', end: '2026-12-31' });
  assert.deepEqual(periodRange('month', '2026-12-20', 1), { start: '2027-01-01', end: '2027-01-31' });
  assert.deepEqual(periodRange('month', '2026-12-05', 0, 10), { start: '2026-11-10', end: '2026-12-09' });
  assert.deepEqual(periodRange('week', '2026-12-20'), { start: '2026-12-14', end: '2026-12-20' });
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
});

test('recurring entries are created once and keep their day', () => {
  let id = 0;
  const data = {
    transactions: [],
    recurrences: [{ id: 'r', frequency: 'monthly' as const, startDate: '2026-10-31', count: 1, template: { ...base, kind: 'expense' as const, cents: 100 } }],
  } as unknown as Parameters<typeof applyRecurrences>[0];
  const next = applyRecurrences(data, '2026-12-31', () => String(id++));
  assert.deepEqual(next.transactions.map((t) => t.date), ['2026-11-30', '2026-12-31']);
  assert.equal(applyRecurrences(next, '2026-12-31', () => 'x'), next);
});

test('csv round trip and formula protection', () => {
  const rows: CsvRow[] = [{ date: '2026-12-20', kind: 'expense', cents: 2050, currency: 'BOB', category: 'Hogar', description: '=HYPERLINK("a,b")\nx', tags: ['#cena'], list: 'Personal' }];
  const csv = toCsv(rows);
  assert.ok(csv.includes(`"'=HYPERLINK`));
  assert.deepEqual(fromCsv(csv), rows);
  assert.throws(() => fromCsv('a,b\n1,2'));
});
