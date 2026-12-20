import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, shadows } from '@/theme';

type Props = {
  children?: ReactNode;
  variant?: 'regular' | 'strong';
  borderRadius: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Figma "Glass/Regular" and "Glass/Strong".
 * iOS blurs what is behind. Android shows only the translucent fill.
 */
export function GlassSurface({ children, variant = 'regular', borderRadius, style }: Props) {
  const strong = variant === 'strong';
  return (
    <View style={[styles.surface, { borderRadius }, style]}>
      <View style={[StyleSheet.absoluteFill, styles.clip, { borderRadius }]}>
        {Platform.OS === 'ios' && (
          <BlurView tint="dark" intensity={strong ? 40 : 24} style={StyleSheet.absoluteFill} />
        )}
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: strong ? colors.glassFillStrong : colors.glassFill }]}
        />
      </View>
      {children}
      <View
        style={[
          StyleSheet.absoluteFill,
          { borderRadius, boxShadow: strong ? shadows.glassInnerStrong : shadows.glassInner },
          styles.noTouch,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  surface: { borderWidth: 1, borderColor: colors.glassStroke, boxShadow: shadows.glassDrop },
  clip: { overflow: 'hidden' },
  noTouch: { pointerEvents: 'none' },
});
