import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, radius, type } from '@/theme';
import { addMonths, fromISO, periodLabel, periodRange, toISO } from '@/utils/finance';

import { PressableScale } from './pressable-scale';

export function Calendar({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const [month, setMonth] = useState(`${value.slice(0, 7)}-01`);
  const first = fromISO(month);
  const blanks = (first.getDay() + 6) % 7;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <Arrow label="Mes anterior" text="‹" onPress={() => setMonth(addMonths(month, -1))} />
        <Text style={type.body}>{periodLabel('month', periodRange('month', month))}</Text>
        <Arrow label="Mes siguiente" text="›" onPress={() => setMonth(addMonths(month, 1))} />
      </View>
      <View style={styles.grid}>
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
          <View key={i} style={styles.cell}>
            <Text style={[type.caption, styles.muted]}>{d}</Text>
          </View>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <View key={`blank-${i}`} style={styles.cell} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const iso = toISO(new Date(first.getFullYear(), first.getMonth(), i + 1));
          const selected = iso === value;
          return (
            <View key={iso} style={styles.cell}>
              <PressableScale accessibilityLabel={iso} onPress={() => onChange(iso)}>
                <View style={[styles.day, selected && styles.selected]}>
                  <Text style={[type.body, selected && styles.onPrimary]}>{i + 1}</Text>
                </View>
              </PressableScale>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function Arrow({ label, text, onPress }: { label: string; text: string; onPress: () => void }) {
  return (
    <PressableScale accessibilityLabel={label} onPress={onPress}>
      <View style={styles.day}>
        <Text style={type.titleMedium}>{text}</Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: gap.xs },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 2 },
  day: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  selected: { backgroundColor: colors.brandPrimary },
  onPrimary: { color: colors.textOnPrimary },
  muted: { color: colors.textMuted },
});
