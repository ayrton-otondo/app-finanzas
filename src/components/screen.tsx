import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/data/store';
import { colors, fonts, gap, padding, screenMargin, type } from '@/theme';

import { IconButton } from './icon-button';

export function Background({ children }: { children: ReactNode }) {
  const { saveError } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      {children}
      {saveError && (
        <Text accessibilityRole="alert" style={[type.captionStrong, styles.error, { paddingBottom: insets.bottom + padding.xs }]}>
          No se pudo guardar. Exporta tus datos a CSV.
        </Text>
      )}
    </View>
  );
}

type ScreenProps = {
  title?: string;
  /** Replaces the title. */
  header?: ReactNode;
  /** Stays visible below the scrolling content. */
  footer?: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

/** Scrollable screen with a title and a close button. */
export function Screen({ title, header, footer, onClose, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const [first, ...rest] = (title ?? '').split(' ');
  return (
    <Background>
      <ScrollView
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + screenMargin.top, paddingBottom: footer ? padding.sm : insets.bottom + screenMargin.bottom }]}>
        <View style={styles.header}>
          {/* First word in medium, the rest in light. */}
          {header ?? (
            <Text style={[type.titleLarge, styles.title]}>
              <Text style={styles.strong}>{first}</Text>
              {rest.length ? ` ${rest.join(' ')}` : ''}
            </Text>
          )}
          <IconButton icon="x" label="Cerrar" onPress={onClose} />
        </View>
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + screenMargin.footer }]}>{footer}</View> : null}
    </Background>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp, overflow: 'hidden' },
  scroll: { flex: 1 },
  footer: { paddingHorizontal: screenMargin.side, paddingTop: padding.xs, gap: gap.sm },
  content: { paddingHorizontal: screenMargin.side, gap: gap.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  title: { flex: 1 },
  strong: { fontFamily: fonts.displayMedium },
  error: { backgroundColor: colors.bgSurfaceRaised, color: colors.expense, textAlign: 'center', paddingTop: padding.xs },
});
