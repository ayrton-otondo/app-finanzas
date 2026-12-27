import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { transition } from '@/motion';

import { gap, radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { CategoryIcon } from './category-icon';
import { PressableScale } from './pressable-scale';

type Props = {
  /** Category emoji. */
  icon: string;
  color: string;
  value: string;
  /** Filled part of the bar, from 0 to 1. */
  fill: number;
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

const HEIGHT = 232;

export function CategoryBar({ icon, color, value, fill, label, selected = false, onPress }: Props) {
  const scale = Math.min(Math.max(fill, 0), 1);
  const reduceMotion = useReducedMotion();
  // Starts empty so the bar grows when it appears.
  const [shown, setShown] = useState(reduceMotion);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <PressableScale accessibilityLabel={`${label}: ${value}`} accessibilityState={{ selected }} onPress={onPress}>
      <GlassSurface borderRadius={radius.lg} style={[styles.track, selected && { borderColor: color }]}>
        <View style={styles.clip}>
          {/* "59" is the 35% opacity of the fill in Figma. */}
          <Animated.View
            style={[
              styles.fill,
              { backgroundColor: `${color}59`, transform: [{ scaleY: shown ? scale : 0 }] },
              reduceMotion ? null : transition(['transform', 'backgroundColor'], 350),
            ]}
          />
        </View>
        <View style={styles.badge}>
          <CategoryIcon value={icon} />
          <Text numberOfLines={1} adjustsFontSizeToFit style={type.captionStrong}>
            {value}
          </Text>
        </View>
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  track: { width: 64, height: HEIGHT },
  clip: { flex: 1, overflow: 'hidden', borderRadius: radius.lg - 1 },
  fill: { ...StyleSheet.absoluteFill, transformOrigin: 'bottom' },
  badge: { position: 'absolute', bottom: 11, left: 4, right: 4, alignItems: 'center', gap: gap['2xs'] },
});
