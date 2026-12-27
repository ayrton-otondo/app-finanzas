/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fromCsv, toCsv, type CsvRow } from './csv.ts';
import { addMonths, applyRecurrences, comparison, formatCompact, formatMoney, periodOffset, periodRange, toCents, totals } from './finance.ts';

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

test('MonAI export', () => {
  const header = 'date,purpose,amount,currency,original_amount,original_currency,exchange_rate,category,emoji,creator,creator_name,tags,timezone,id,recurrence_id,recurrence_interval';
  const text = `${header}\n2026-01-01T01:06:00Z,"Cena, cine",-152.29,BOB,,,,"Salidas",🎉,"x",,"cena;amigos","America/La_Paz","A",,\n2026-01-01T04:00:00Z,"Gym",300.0,BOL,,,,"Cuidado",🧴,"x",,"","America/La_Paz","B",,`;
  assert.deepEqual(fromCsv(text, 'Gastos mensuales (1).csv'), [
    { date: '2025-12-31', kind: 'expense', cents: 15229, currency: 'BOB', category: 'Salidas', description: 'Cena, cine', tags: ['#cena', '#amigos'], list: 'Gastos mensuales', emoji: '🎉' },
    { date: '2026-01-01', kind: 'income', cents: 30000, currency: 'BOL', category: 'Cuidado', description: 'Gym', tags: [], list: 'Gastos mensuales', emoji: '🧴' },
  ]);
});

test('compact amounts', () => {
  assert.equal(formatCompact(458107), '4,581.07');
  assert.equal(formatCompact(60002050), '600,021');
  assert.equal(formatCompact(123471789), '1.23 M');
  assert.equal(formatCompact(150000000), '1.5 M');
  assert.equal(formatCompact(99999999), '1 M');
});

test('period that contains a date', () => {
  assert.equal(periodOffset('month', '2026-12-20', '2026-12-01'), 0);
  assert.equal(periodOffset('month', '2026-12-20', '2026-10-31'), -2);
  assert.equal(periodOffset('month', '2026-12-05', '2026-12-10', 10), 1);
  assert.equal(periodOffset('week', '2026-12-20', '2026-12-21'), 1);
  assert.equal(periodOffset('year', '2026-12-20', '2024-02-29'), -2);
});

test('comparison with the previous period', () => {
  const spend = (date: string, cents: number) => ({ ...base, id: date, kind: 'expense' as const, cents, date });
  const list = [spend('2026-10-05', 5000), spend('2026-11-05', 10000), spend('2026-11-28', 90000), spend('2026-12-03', 8000), spend('2026-12-30', 70000)];
  // Later days of either month do not count yet.
  assert.equal(comparison(list, 'expense', 'month', '2026-12-20', 0), '20% menos que a esta altura de noviembre');
  assert.equal(comparison(list, 'expense', 'month', '2026-12-20', -1), '1,900% más que en octubre');
  assert.equal(comparison(list, 'income', 'month', '2026-12-20', 0), null);
  assert.equal(comparison(list, 'expense', 'month', '2026-12-20', 1), null);
  assert.equal(comparison([spend('2026-11-10', 100), spend('2026-12-10', 100)], 'expense', 'month', '2026-12-10', 0, 10), 'Igual que a esta altura del período anterior');
});
