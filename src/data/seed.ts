import { addDays } from '../utils/finance';

import type { Data } from './types';

export const initialData = (): Data => ({
  version: 1,
  lists: [{ id: 'personal', name: 'Gastos' }],
  categories: [
    { id: 'food', name: 'Alimentación', icon: '🍽️', kind: 'expense' },
    { id: 'home', name: 'Hogar', icon: '🏠', kind: 'expense' },
    { id: 'transport', name: 'Transporte', icon: '🚗', kind: 'expense' },
    { id: 'misc', name: 'Gastos varios', icon: '🛍️', kind: 'expense' },
    { id: 'salary', name: 'Sueldo', icon: '👛', kind: 'income' },
    { id: 'other-income', name: 'Otros ingresos', icon: '🪙', kind: 'income' },
  ],
  tags: [],
  transactions: [],
  recurrences: [],
  budgets: {},
  settings: { period: 'month', currency: 'BOB', currentListId: 'personal', monthStartDay: 1 },
});

/** The entries shown in the Figma mockups. */
export const sampleTransactions = (listId: string, today: string): Data['transactions'] => [
  { id: 'sample-1', listId, kind: 'expense', cents: 2000, description: 'Puppis', categoryId: 'food', tags: ['#valeria'], date: today },
  { id: 'sample-2', listId, kind: 'income', cents: 458107, description: 'Sueldo', categoryId: 'salary', tags: [], date: addDays(today, -1) },
  { id: 'sample-3', listId, kind: 'expense', cents: 15000, description: 'Internet', categoryId: 'home', tags: ['#internet'], date: addDays(today, -1) },
];
