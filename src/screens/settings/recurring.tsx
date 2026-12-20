import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { Confirm } from '@/components/sheet';
import { useStore } from '@/data/store';
import { close } from '@/screens/transaction';
import { colors, type } from '@/theme';
import { dayLabel, formatMoney, occurrence } from '@/utils/finance';

const LABELS = { weekly: 'Semanal', monthly: 'Mensual', yearly: 'Anual' };

export function Recurring() {
  const { data, update, today } = useStore();
  const [removing, setRemoving] = useState<string | null>(null);

  return (
    <Screen title="Recurrentes" onClose={close}>
      {data.recurrences.length ? (
        <Card>
          {data.recurrences.map((r) => (
            <SettingsRow
              key={r.id}
              icon="repeat"
              title={`${r.template.description || data.categories.find((c) => c.id === r.template.categoryId)?.name} · ${formatMoney(r.template.cents)}`}
              subtitle={`${LABELS[r.frequency]} · próxima: ${dayLabel(occurrence(r.startDate, r.frequency, r.count), today)}`}
              onPress={() => setRemoving(r.id)}
            />
          ))}
        </Card>
      ) : (
        <Text style={[type.body, styles.muted]}>Para crear una, elige una frecuencia al registrar un movimiento.</Text>
      )}
      <Confirm
        visible={!!removing}
        title="¿Detener la repetición?"
        message="Los movimientos ya creados se conservan."
        actions={[
          {
            label: 'Detener',
            onPress: () => {
              update((d) => ({ ...d, recurrences: d.recurrences.filter((r) => r.id !== removing) }));
              setRemoving(null);
            },
          },
        ]}
        onClose={() => setRemoving(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ muted: { color: colors.textMuted } });
