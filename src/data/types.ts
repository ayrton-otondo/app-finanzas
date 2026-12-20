export type Kind = 'expense' | 'income';
export type Period = 'week' | 'month' | 'year';
export type Frequency = 'once' | 'weekly' | 'monthly' | 'yearly';

export type List = { id: string; name: string };

export type Category = { id: string; name: string; icon: string; color: string; kind: Kind };

export type Transaction = {
  id: string;
  listId: string;
  kind: Kind;
  /** Integer cents, always positive. `kind` gives the sign. */
  cents: number;
  description: string;
  categoryId: string;
  tags: string[];
  /** Local date, YYYY-MM-DD. */
  date: string;
  recurrenceId?: string;
};

export type Recurrence = {
  id: string;
  frequency: Exclude<Frequency, 'once'>;
  /** Date of the first transaction. */
  startDate: string;
  /** Number of occurrences already created, the first one included. */
  count: number;
  template: Omit<Transaction, 'id' | 'date' | 'recurrenceId'>;
};

export type Data = {
  version: 1;
  lists: List[];
  categories: Category[];
  tags: string[];
  transactions: Transaction[];
  recurrences: Recurrence[];
  /** Limit in cents for each period, by category id. */
  budgets: Record<string, number>;
  settings: { period: Period; currency: string; currentListId: string; monthStartDay: number };
};
