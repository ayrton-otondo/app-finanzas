import type { Data, Frequency, Kind, Period, Transaction } from '../data/types.ts';

const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const fromISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (iso: string, days: number) => {
  const date = fromISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
};

/** Adds months and keeps the day, or the last day of a shorter month. */
export const addMonths = (iso: string, months: number) => {
  const date = fromISO(iso);
  const day = date.getDate();
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, last));
  return toISO(target);
};

/** Text such as "12.5" to cents, without float rounding. */
export const toCents = (text: string) => {
  const [int = '', dec = ''] = text.split('.');
  return Number(int || 0) * 100 + Number(dec.padEnd(2, '0').slice(0, 2));
};

export const centsToInput = (cents: number) => (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));

/** 456107 -> "4,561.07" */
export const formatMoney = (cents: number) => {
  const abs = Math.abs(cents);
  const int = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${cents < 0 ? '-' : ''}${int}.${pad(abs % 100)}`;
};

/** Like formatMoney, without ".00". */
export const formatShort = (cents: number) => formatMoney(cents).replace(/\.00$/, '');

export const currencySymbol = (code: string) =>
  ({ BOB: 'Bs', USD: '$', EUR: '€', ARS: '$', PEN: 'S/', CLP: '$', BRL: 'R$', MXN: '$' })[code] ?? code;

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Period that is `offset` periods away from the one that contains `today`. Both ends are included. */
export const periodRange = (period: Period, today: string, offset = 0, monthStartDay = 1) => {
  const now = fromISO(today);
  if (period === 'week') {
    const start = addDays(today, -((now.getDay() + 6) % 7) + offset * 7);
    return { start, end: addDays(start, 6) };
  }
  if (period === 'year') {
    const year = now.getFullYear() + offset;
    return { start: `${year}-01-01`, end: `${year}-12-31` };
  }
  const shift = now.getDate() < monthStartDay ? -1 : 0;
  const start = toISO(new Date(now.getFullYear(), now.getMonth() + shift + offset, monthStartDay));
  return { start, end: addDays(addMonths(start, 1), -1) };
};

export const periodLabel = (period: Period, range: { start: string; end: string }) => {
  const start = fromISO(range.start);
  const short = (iso: string) => `${fromISO(iso).getDate()} ${MONTHS[fromISO(iso).getMonth()].slice(0, 3)}`;
  if (period === 'year') return String(start.getFullYear());
  if (period === 'month' && start.getDate() === 1) return `${MONTHS[start.getMonth()]} ${start.getFullYear()}`;
  return `${short(range.start)} – ${short(range.end)}`;
};

export const dayLabel = (iso: string, today: string) => {
  if (iso === today) return 'hoy';
  if (iso === addDays(today, -1)) return 'ayer';
  if (iso === addDays(today, 1)) return 'mañana';
  const date = fromISO(iso);
  const year = date.getFullYear() === fromISO(today).getFullYear() ? '' : ` ${date.getFullYear()}`;
  return `${date.getDate()} de ${MONTHS[date.getMonth()]}${year}`;
};

export const signed = (t: { kind: Kind; cents: number }) => (t.kind === 'income' ? t.cents : -t.cents);

export const totals = (list: Transaction[]) => {
  let income = 0;
  let expense = 0;
  for (const t of list) {
    if (t.kind === 'income') income += t.cents;
    else expense += t.cents;
  }
  return { income, expense, balance: income - expense };
};

export const groupByDay = (list: Transaction[]) => {
  const days = new Map<string, Transaction[]>();
  for (const t of [...list].sort((a, b) => b.date.localeCompare(a.date))) {
    const items = days.get(t.date);
    if (items) items.push(t);
    else days.set(t.date, [t]);
  }
  return [...days].map(([date, items]) => ({ date, items, total: items.reduce((sum, t) => sum + signed(t), 0) }));
};

export const occurrence = (start: string, frequency: Exclude<Frequency, 'once'>, index: number) =>
  frequency === 'weekly' ? addDays(start, index * 7) : addMonths(start, index * (frequency === 'yearly' ? 12 : 1));

/** Creates the recurring transactions that are due up to `today`. */
export const applyRecurrences = (data: Data, today: string, newId: () => string): Data => {
  const created: Transaction[] = [];
  const recurrences = data.recurrences.map((r) => {
    let count = r.count;
    for (let date = occurrence(r.startDate, r.frequency, count); date <= today; date = occurrence(r.startDate, r.frequency, ++count)) {
      created.push({ ...r.template, id: newId(), date, recurrenceId: r.id });
    }
    return count === r.count ? r : { ...r, count };
  });
  return created.length ? { ...data, recurrences, transactions: [...data.transactions, ...created] } : data;
};
