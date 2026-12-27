import type { CsvRow } from '@/utils/csv';

import type { Data } from './types';

/** Adds CSV rows. Creates missing lists, categories and tags. Skips entries that already exist. */
export function importRows(data: Data, rows: CsvRow[], newId: () => string) {
  const lists = [...data.lists];
  const categories = [...data.categories];
  const tags = new Set(data.tags);
  const transactions = [...data.transactions];
  const key = (t: Data['transactions'][number]) => [t.listId, t.date, t.kind, t.cents, t.categoryId, t.description, t.tags.join(' ')].join('|');
  // Count existing copies, so that two equal purchases in the file are both kept.
  const existing = new Map<string, number>();
  for (const t of transactions) existing.set(key(t), (existing.get(key(t)) ?? 0) + 1);
  let added = 0;
  const perList = new Map<string, number>();

  for (const row of rows) {
    let list = lists.find((l) => l.name === row.list);
    if (!list) lists.push((list = { id: newId(), name: row.list || 'Importados' }));
    let category = categories.find((c) => c.name === row.category && c.kind === row.kind);
    if (!category) {
      category = { id: newId(), name: row.category || 'Importados', icon: row.emoji ?? '🛍️', kind: row.kind };
      categories.push(category);
    }
    const entry = { id: newId(), listId: list.id, kind: row.kind, cents: row.cents, description: row.description, categoryId: category.id, tags: row.tags, date: row.date };
    const left = existing.get(key(entry)) ?? 0;
    if (left > 0) {
      existing.set(key(entry), left - 1);
      continue;
    }
    row.tags.forEach((t) => tags.add(t));
    transactions.push(entry);
    added++;
    perList.set(list.id, (perList.get(list.id) ?? 0) + 1);
  }
  // Open the list that received the most entries, so the user sees them.
  const [openList] = [...perList].sort((a, b) => b[1] - a[1])[0] ?? [data.settings.currentListId];
  const settings = { ...data.settings, currentListId: openList };
  return { data: { ...data, lists, categories, tags: [...tags], transactions, settings }, added, lists: perList.size };
}
