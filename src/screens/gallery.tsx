import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmbientGlow } from '@/components/ambient-glow';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CategoryBar } from '@/components/category-bar';
import { Chip } from '@/components/chip';
import { Icon, iconNames } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { KeypadKey } from '@/components/keypad-key';
import { Pill } from '@/components/pill';
import { SettingsRow } from '@/components/settings-row';
import { StatPill } from '@/components/stat-pill';
import { TransactionRow } from '@/components/transaction-row';
import { categoryColors, colors, gap, padding, type } from '@/theme';

/** Temporary screen to compare every component with Figma. Replaced in Phase 3. */
export function Gallery() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <AmbientGlow size={320} left={200} top={-120} />
      <AmbientGlow size={300} left={-140} top={560} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + padding.md, paddingBottom: insets.bottom + padding['2xl'] }]}>
        <Text style={type.titleLarge}>Componentes</Text>

        <Section title="Botones e inputs glass">
          <View style={styles.row}>
            <IconButton icon="search" label="Buscar" />
            <Pill label="Gastos mensuales" />
          </View>
          <Button label="Guardar" />
          <Button label="Guardar" variant="glass" />
        </Section>

        <Section title="Chips y stats">
          <View style={styles.row}>
            <Chip icon="utensils" label="Alimentación" />
            <Chip icon="utensils" label="Alimentación" selected />
          </View>
          <View style={styles.row}>
            <StatPill kind="expense" value="0.00" />
            <StatPill kind="expense" value="0.00" active />
            <StatPill kind="income" value="0.00" />
            <StatPill kind="income" value="0.00" active />
          </View>
        </Section>

        <Section title="Filas de lista">
          <Card>
            <TransactionRow icon="utensils" category="Alimentación" title="Puppis" tag="#valeria" amount="Bs 20.00" />
            <SettingsRow icon="tag" title="Editar categorías" subtitle="En tu lista actual" />
          </Card>
        </Section>

        <Section title="Teclado y barras">
          <View style={styles.keys}>
            <KeypadKey value="1" />
            <KeypadKey value="backspace" />
          </View>
          <View style={styles.row}>
            <CategoryBar icon="utensils" label="Alimentación" color={categoryColors[0]} value="20" fill={0.52} />
            <CategoryBar icon="home" label="Hogar" color={categoryColors[1]} value="0" fill={0.52} />
            <CategoryBar icon="car" label="Transporte" color={categoryColors[2]} value="0" fill={0.52} />
            <CategoryBar icon="bag" label="Gastos varios" color={categoryColors[3]} value="0" fill={0.52} />
          </View>
        </Section>

        <Section title="Iconos">
          <View style={styles.row}>
            {iconNames.map((name) => (
              <Icon key={name} name={name} />
            ))}
          </View>
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={type.headline}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp, overflow: 'hidden' },
  content: { paddingHorizontal: padding.md, gap: gap.xl },
  section: { gap: gap.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm },
});
