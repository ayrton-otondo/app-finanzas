import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

/** Flat container that groups list rows. */
export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { alignSelf: 'stretch', borderRadius: radius.lg, backgroundColor: colors.bgSurface },
});
