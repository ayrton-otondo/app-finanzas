import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import type { IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { Field, Sheet } from '@/components/sheet';
import { useStore } from '@/data/store';
import { close } from '@/screens/transaction';
import { colors, type } from '@/theme';
import { centsToInput, formatShort, periodRange, toCents } from '@/utils/finance';

export function Budgets() {
  const { data, update, today } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const { period, monthStartDay, currentListId, currency } = data.settings;
  const range = periodRange(period, today, 0, monthStartDay);
  const category = data.categories.find((c) => c.id === editing);

  const save = (cents: number) => {
    if (!editing) return;
    update((d) => {
      const budgets = { ...d.budgets };
      if (cents > 0) budgets[editing] = cents;
      else delete budgets[editing];
      return { ...d, budgets };
    });
    setEditing(null);
  };

  return (
    <Screen title="Presupuestos" onClose={close}>
      <Text style={[type.body, styles.muted]}>Límite por período en {currency}. La barra avisa desde el 80%.</Text>
      <Card>
        {data.categories
          .filter((c) => c.kind === 'expense')
          .map((c) => {
            const spent = data.transactions
              .filter((t) => t.categoryId === c.id && t.listId === currentListId && t.date >= range.start && t.date <= range.end)
              .reduce((s, t) => s + t.cents, 0);
            const limit = data.budgets[c.id];
            const detail = limit
              ? `${formatShort(spent)} de ${formatShort(limit)}${spent >= limit * 0.8 ? ' · ¡Atención!' : ''}`
              : 'Sin límite';
            return (
              <SettingsRow
                key={c.id}
                icon={c.icon as IconName}
                title={c.name}
                subtitle={detail}
                onPress={() => {
                  setAmount(limit ? centsToInput(limit) : '');
                  setEditing(c.id);
                }}
              />
            );
          })}
      </Card>
      <Sheet visible={!!editing} title={category?.name ?? ''} onClose={() => setEditing(null)}>
        <Field
          autoFocus
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={(text) => {
            const next = text.replace(',', '.');
            if (/^\d{0,9}(\.\d{0,2})?$/.test(next)) setAmount(next);
          }}
          placeholder="Monto límite"
        />
        <Button label="Guardar" onPress={() => save(toCents(amount))} />
        <Button label="Quitar límite" variant="glass" onPress={() => save(0)} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({ muted: { color: colors.textMuted } });
