import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/data/store';
import { colors, gap, padding, type } from '@/theme';

import { AmbientGlow } from './ambient-glow';
import { IconButton } from './icon-button';

export function Background({ children }: { children: ReactNode }) {
  const { saveError } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <AmbientGlow size={320} left={200} top={-120} />
      <AmbientGlow size={300} left={-140} top={560} />
      {children}
      {saveError && (
        <Text accessibilityRole="alert" style={[type.captionStrong, styles.error, { paddingBottom: insets.bottom + padding.xs }]}>
          No se pudo guardar. Exporta tus datos a CSV.
        </Text>
      )}
    </View>
  );
}

/** Scrollable screen with a title and a close button. */
export function Screen({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Background>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + padding.xs, paddingBottom: insets.bottom + padding.xl }]}>
        <View style={styles.header}>
          <Text style={[type.titleLarge, styles.title]}>{title}</Text>
          <IconButton icon="x" label="Cerrar" onPress={onClose} />
        </View>
        {children}
      </ScrollView>
    </Background>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp, overflow: 'hidden' },
  content: { paddingHorizontal: padding.md, gap: gap.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  title: { flex: 1 },
  error: { backgroundColor: colors.bgSurfaceRaised, color: colors.expense, textAlign: 'center', paddingTop: padding.xs },
});
