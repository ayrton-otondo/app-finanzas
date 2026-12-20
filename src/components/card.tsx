import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { radius } from '@/theme';

import { GlassSurface } from './glass-surface';

/** Glass container that groups list rows. */
export function Card({ children }: { children: ReactNode }) {
  return (
    <GlassSurface borderRadius={radius.lg} style={styles.card}>
      {children}
    </GlassSurface>
  );
}

const styles = StyleSheet.create({ card: { alignSelf: 'stretch' } });
