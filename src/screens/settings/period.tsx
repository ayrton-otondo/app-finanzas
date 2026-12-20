import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { Option } from '@/components/sheet';
import { useStore } from '@/data/store';
import type { Data } from '@/data/types';
import { close } from '@/screens/transaction';
import { colors, padding, type } from '@/theme';

export function PeriodSettings() {
  const { data, update } = useStore();
  const { period, monthStartDay } = data.settings;
  const set = (change: Partial<Data['settings']>) => update((d) => ({ ...d, settings: { ...d.settings, ...change } }));

  return (
    <Screen title="Período" onClose={close}>
      <Card>
        <View style={styles.inner}>
          <Option label="Semanal" selected={period === 'week'} onPress={() => set({ period: 'week' })} />
          <Option label="Mensual" selected={period === 'month'} onPress={() => set({ period: 'month' })} />
          <Option label="Anual" selected={period === 'year'} onPress={() => set({ period: 'year' })} />
        </View>
      </Card>
      {period === 'month' && (
        <>
          <Text style={[type.body, styles.muted]}>El mes empieza el día</Text>
          <Card>
            <View style={styles.inner}>
              {[1, 5, 10, 15, 20, 25, 28].map((day) => (
                <Option key={day} label={String(day)} selected={day === monthStartDay} onPress={() => set({ monthStartDay: day })} />
              ))}
            </View>
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ inner: { padding: padding.xs }, muted: { color: colors.textMuted } });
