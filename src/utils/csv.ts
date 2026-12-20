import type { Kind } from '../data/types.ts';

export type CsvRow = {
  date: string;
  kind: Kind;
  cents: number;
  currency: string;
  category: string;
  description: string;
  tags: string[];
  list: string;
};

const HEADER = ['fecha', 'tipo', 'monto', 'moneda', 'categoria', 'descripcion', 'etiquetas', 'lista'];

const escape = (value: string) => {
  // A leading = + - @ would run as a formula in spreadsheet apps.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (rows: CsvRow[]) =>
  [
    HEADER.join(','),
    ...rows.map((r) =>
      [
        r.date,
        r.kind === 'income' ? 'ingreso' : 'gasto',
        (r.cents / 100).toFixed(2),
        r.currency,
        escape(r.category),
        escape(r.description),
        escape(r.tags.join(' ')),
        escape(r.list),
      ].join(','),
    ),
  ].join('\n');

const split = (text: string) => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n') {
      rows.push([...row, cell]);
      row = [];
      cell = '';
    } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
};

/** Reads a CSV made by toCsv. Throws an Error with a message for the user. */
export const fromCsv = (text: string): CsvRow[] => {
  const [header, ...rows] = split(text.replace(/^\uFEFF/, ''));
  if (header?.join(',') !== HEADER.join(',')) throw new Error('El archivo no es un CSV exportado por esta app.');
  const unescape = (value: string) => value.replace(/^'(?=[=+\-@\t\r])/, '');
  return rows
    .filter((r) => r.some(Boolean))
    .map((r, i) => {
      const [date, kind, amount, currency, category, description, tags, list] = r;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d+(\.\d{1,2})?$/.test(amount ?? '')) {
        throw new Error(`La fila ${i + 2} tiene una fecha o un monto no válido.`);
      }
      const [int, dec = ''] = amount.split('.');
      return {
        date,
        kind: kind === 'ingreso' ? 'income' : 'expense',
        cents: Number(int) * 100 + Number(dec.padEnd(2, '0')),
        currency,
        category: unescape(category ?? ''),
        description: unescape(description ?? ''),
        tags: unescape(tags ?? '').split(' ').filter(Boolean),
        list: unescape(list ?? ''),
      };
    });
};
