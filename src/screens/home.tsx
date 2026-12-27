import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Amount } from '@/components/amount';
import { CategoryBar } from '@/components/category-bar';
import { GlassSurface } from '@/components/glass-surface';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { Pill } from '@/components/pill';
import { PressableScale } from '@/components/pressable-scale';
import { Background } from '@/components/screen';
import { Field, Option, Sheet } from '@/components/sheet';
import { StatPill } from '@/components/stat-pill';
import { useToast } from '@/components/toast';
import { TransactionRow } from '@/components/transaction-row';
import { sampleTransactions } from '@/data/seed';
import { useStore } from '@/data/store';
import type { Kind } from '@/data/types';
import { colors, fitNumber, gap, padding, radius, screenMargin, shadows, type } from '@/theme';
import {
  comparison,
  currencySymbol,
  dayLabel,
  formatCompact,
  formatMoney,
  formatShort,
  groupByDay,
  periodLabel,
  periodOffset,
  periodRange,
  totals,
} from '@/utils/finance';

/** Days drawn at first, and added by each "Ver más". A year or a search can match over a thousand entries. */
const DAYS_SHOWN = 45;

const PERIOD_NAME = { week: 'de la semana', month: 'del mes', year: 'del año' };

export function Home() {
  const { data, update, today } = useStore();
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<Kind | null>('expense');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState<string | null>(null);
  const [days, setDays] = useState(DAYS_SHOWN);
  const [sheet, setSheet] = useState<'list' | 'period' | null>(null);

  const { period, currency, currentListId, monthStartDay } = data.settings;
  // Show the entry that was just saved, whatever filters were on.
  const { notice } = useToast();
  const [seen, setSeen] = useState(notice);
  if (notice !== seen) {
    setSeen(notice);
    if (notice?.entry) {
      setKind(notice.entry.kind);
      setCategoryId(null);
      setSearch(null);
      setOffset(periodOffset(period, today, notice.entry.date, monthStartDay));
    }
  }

  const list = data.lists.find((l) => l.id === currentListId) ?? data.lists[0];
  const all = data.transactions.filter((t) => t.listId === list.id);
  const range = periodRange(period, today, offset, monthStartDay);
  const inPeriod = all.filter((t) => t.date >= range.start && t.date <= range.end);
  const sum = totals(inPeriod);
  const barKind: Kind = kind ?? 'expense';
  const spentBy = (id: string) => inPeriod.filter((t) => t.categoryId === id).reduce((total, t) => total + t.cents, 0);
  const usedHere = new Set(all.map((t) => t.categoryId));
  const bars = data.categories
    // Categories used only in other lists stay out.
    .filter((c) => c.kind === barKind && usedHere.has(c.id))
    .map((category) => ({ category, spent: spentBy(category.id) }))
    .sort((a, b) => b.spent - a.spent);
  const highest = bars[0]?.spent ?? 0;
  const balanceText = fitNumber(type.displayTotal, formatMoney(sum.balance), 10);
  const change = comparison(all, barKind, period, today, offset, monthStartDay);
  const byId = new Map(data.categories.map((c) => [c.id, c]));

  const query = search?.trim().toLowerCase();
  const visible = query
    ? all.filter((t) => [t.description, byId.get(t.categoryId)?.name, ...t.tags].join(' ').toLowerCase().includes(query))
    : inPeriod.filter((t) => (!kind || t.kind === kind) && (!categoryId || t.categoryId === categoryId));

  const grouped = groupByDay(visible);
  const oldest = all.reduce((min, t) => (t.date < min ? t.date : min), today);
  const periodsBack = Math.max(12, -periodOffset(period, today, oldest, monthStartDay));
  const symbol = currencySymbol(currency);
  const toggleKind = (next: Kind) => {
    setKind(kind === next ? null : next);
    setCategoryId(null);
  };

  return (
    <Background>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + screenMargin.top, paddingBottom: insets.bottom + screenMargin.bottom + 104 }]}>
        <View style={styles.topBar}>
          <View style={styles.listPill}>
            <Pill label={list.name} onPress={() => setSheet('list')} />
          </View>
          <IconButton icon="calendar" label="Elegir período" onPress={() => setSheet('period')} />
          <IconButton icon="settings" label="Configuración" onPress={() => router.push('/settings')} />
        </View>

        {search !== null ? (
          <Field autoFocus value={search} onChangeText={setSearch} placeholder="Buscar texto, categoría o etiqueta" />
        ) : (
          <>
            <View style={styles.total}>
              <View style={styles.periodRow}>
                <PressableScale accessibilityLabel="Período anterior" onPress={() => setOffset(offset - 1)}>
                  <View style={styles.arrow}>
                    <Icon name="chevron-left" color={colors.textSecondary} />
                  </View>
                </PressableScale>
                <Text style={type.body}>{periodLabel(period, range)}</Text>
                <PressableScale accessibilityLabel="Período siguiente" disabled={offset >= 1} accessibilityState={{ disabled: offset >= 1 }} onPress={() => setOffset(offset + 1)}>
                  <View style={[styles.arrow, offset >= 1 && styles.disabled]}>
                    <Icon name="chevron-right" color={colors.textSecondary} />
                  </View>
                </PressableScale>
              </View>
              <Text style={[type.caption, styles.muted]}>Saldo {PERIOD_NAME[period]}</Text>
              <View style={styles.amount}>
                {/* A new value fades in, so a change is noticed. */}
                <Animated.Text key={sum.balance} entering={FadeIn.duration(180)} numberOfLines={1} adjustsFontSizeToFit style={balanceText}>
                  <Amount value={formatMoney(sum.balance)} style={balanceText} />
                </Animated.Text>
                <Text style={[type.body, styles.currency]}>{currency}</Text>
              </View>
              <GlassSurface borderRadius={radius.full} style={styles.stats}>
                <StatPill kind="expense" value={formatShort(sum.expense)} active={kind === 'expense'} onPress={() => toggleKind('expense')} />
                <StatPill kind="income" value={formatShort(sum.income)} active={kind === 'income'} onPress={() => toggleKind('income')} />
              </GlassSurface>
              {change && (
                <Text style={[type.caption, styles.change]}>
                  {barKind === 'expense' ? 'Gastos' : 'Ingresos'}: {change}
                </Text>
              )}
            </View>

            {highest > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.bars}>
                {bars.map(({ category: c, spent }) => {
                  const budget = data.budgets[c.id];
                  return (
                    <CategoryBar
                      key={c.id}
                      icon={c.icon}
                      label={c.name}
                      value={formatCompact(spent)}
                      fullValue={formatShort(spent)}
                      level={spent / highest}
                      empty={spent === 0}
                      // Warns from 80% of the budget.
                      warning={!!budget && spent / budget >= 0.8}
                      selected={categoryId === c.id}
                      dimmed={!!categoryId && categoryId !== c.id}
                      onPress={() => setCategoryId(categoryId === c.id ? null : c.id)}
                    />
                  );
                })}
              </ScrollView>
            )}
          </>
        )}

        {grouped.slice(0, days).map((day, index) => (
          <Animated.View
            key={day.date}
            style={styles.day}
            entering={FadeInDown.duration(220).delay(Math.min(index, 5) * 40)}
            layout={LinearTransition.duration(200)}>
            <View style={styles.dayHeader}>
              <Text style={[type.caption, styles.muted]}>{dayLabel(day.date, today)}</Text>
              <Text style={[type.caption, styles.muted]}>
                {day.total < 0 ? '-' : ''}
                {symbol} <Amount value={formatMoney(Math.abs(day.total))} style={type.caption} />
              </Text>
            </View>
            <Card>
              {day.items.map((t) => {
                const category = byId.get(t.categoryId);
                return (
                  <TransactionRow
                    key={t.id}
                    icon={category?.icon ?? '🛍️'}
                    category={category?.name ?? 'Sin categoría'}
                    title={t.description || category?.name || 'Movimiento'}
                    tag={t.tags.join(' ')}
                    amount={`${t.kind === 'income' ? '+' : ''}${symbol} ${formatMoney(t.cents)}`}
                    income={t.kind === 'income'}
                    onPress={() => router.push({ pathname: '/transaction', params: { id: t.id } })}
                  />
                );
              })}
            </Card>
          </Animated.View>
        ))}

        {grouped.length > days && <Button label="Ver más" variant="secondary" onPress={() => setDays(days + DAYS_SHOWN)} />}

        {visible.length === 0 && (
          <View style={styles.empty}>
            <Text style={[type.body, styles.emptyText]}>
              {query ? 'No hay resultados.' : all.length ? 'No hay movimientos con este filtro.' : 'Todavía no hay movimientos. Toca + para agregar el primero.'}
            </Text>
            {data.transactions.length === 0 && (
              <Button
                label="Cargar datos de ejemplo"
                variant="secondary"
                onPress={() => update((d) => ({ ...d, tags: ['#valeria', '#internet'], transactions: sampleTransactions(list.id, today) }))}
              />
            )}
          </View>
        )}
      </ScrollView>

      <LinearGradient
        colors={[`${colors.bgApp}00`, `${colors.bgApp}eb`, colors.bgApp]}
        locations={[0, 0.55, 1]}
        style={styles.fade}
      />
      <View style={[styles.actions, { bottom: insets.bottom + screenMargin.bottom }]}>
        <IconButton
          icon={search === null ? 'search' : 'x'}
          label={search === null ? 'Buscar' : 'Cerrar búsqueda'}
          onPress={() => setSearch(search === null ? '' : null)}
        />
        <PressableScale accessibilityLabel="Agregar movimiento" onPress={() => router.push('/transaction')}>
          <View style={styles.fab}>
            <Icon name="plus" color={colors.textOnPrimary} />
          </View>
        </PressableScale>
      </View>

      <Sheet visible={sheet === 'list'} title="Tus listas" onClose={() => setSheet(null)}>
        {data.lists.map((l) => (
          <Option
            key={l.id}
            label={l.name}
            selected={l.id === list.id}
            onPress={() => {
              update((d) => ({ ...d, settings: { ...d.settings, currentListId: l.id } }));
              setCategoryId(null);
              setSheet(null);
            }}
          />
        ))}
        <Option
          label="Administrar listas"
          onPress={() => {
            setSheet(null);
            router.push('/settings/lists');
          }}
        />
      </Sheet>
      <Sheet visible={sheet === 'period'} title="Período" onClose={() => setSheet(null)}>
        {Array.from({ length: periodsBack + 2 }, (_, i) => 1 - i).map((o) => (
          <Option
            key={o}
            label={periodLabel(period, periodRange(period, today, o, monthStartDay))}
            detail={o === 0 ? 'actual' : undefined}
            selected={o === offset}
            onPress={() => {
              setOffset(o);
              setSheet(null);
            }}
          />
        ))}
      </Sheet>
    </Background>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: screenMargin.side, gap: gap.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  listPill: { flex: 1, alignItems: 'flex-start' },
  total: { alignItems: 'center', gap: gap['2xs'] },
  periodRow: { flexDirection: 'row', alignItems: 'center', gap: gap.xs },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.3 },
  change: { color: colors.textSecondary, marginTop: padding.xs },
  amount: { flexDirection: 'row', alignItems: 'flex-end', gap: gap.xs, maxWidth: '100%' },
  currency: { color: colors.textMuted, marginBottom: padding.sm },
  stats: {
    flexDirection: 'row',
    maxWidth: '100%',
    gap: gap['2xs'],
    marginTop: padding.xs,
    padding: padding['2xs'],
  },
  // Bars scroll to the edge of the screen.
  bleed: { marginHorizontal: -screenMargin.side },
  bars: { flexGrow: 1, paddingHorizontal: screenMargin.side, justifyContent: 'center', gap: gap.xs },
  day: { gap: gap.xs },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: padding.xs },
  muted: { color: colors.textMuted },
  empty: { gap: gap.md, paddingVertical: padding.md },
  emptyText: { color: colors.textSecondary, textAlign: 'center' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 166, pointerEvents: 'none' },
  actions: {
    position: 'absolute',
    left: screenMargin.side,
    right: screenMargin.side,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `${shadows.glowDrop}, ${shadows.glowInner}`,
  },
});
