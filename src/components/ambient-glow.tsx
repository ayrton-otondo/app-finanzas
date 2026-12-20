import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { colors } from '@/theme';

type Props = { size: number; left: number; top: number };

/**
 * Blurred green circle behind the screens (Figma "ambient glow").
 * The Figma SVG uses a blur filter, so a radial gradient reproduces it.
 */
export function AmbientGlow({ size, left, top }: Props) {
  const spread = size * 0.3462;
  const box = size + spread * 2;
  return (
    <View style={[styles.glow, { left: left - spread, top: top - spread }]}>
      <Svg width={box} height={box} viewBox="0 0 440 440">
        <Defs>
          <RadialGradient id="glow" cx="220" cy="220" r="220" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={colors.brandPrimary} stopOpacity={0.4} />
            <Stop offset="0.32" stopColor={colors.brandPrimary} stopOpacity={0.36} />
            <Stop offset="0.59" stopColor={colors.brandPrimary} stopOpacity={0.2} />
            <Stop offset="0.8" stopColor={colors.brandPrimary} stopOpacity={0.05} />
            <Stop offset="1" stopColor={colors.brandPrimary} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx="220" cy="220" r="220" fill="url(#glow)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ glow: { position: 'absolute', pointerEvents: 'none' } });
