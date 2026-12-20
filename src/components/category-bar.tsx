import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

type Props = {
  icon: IconName;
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
  const height = Math.min(Math.max(fill, 0), 1) * HEIGHT;
  return (
    <PressableScale accessibilityLabel={`${label}: ${value}`} accessibilityState={{ selected }} onPress={onPress}>
      <GlassSurface borderRadius={radius.lg} style={[styles.track, selected && { borderColor: color }]}>
        <View style={styles.clip}>
          {/* "59" is the 35% opacity of the fill in Figma. */}
          <View style={{ height, backgroundColor: `${color}59` }} />
        </View>
        <View style={styles.badge}>
          <Icon name={icon} color={colors.textPrimary} />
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
  clip: { flex: 1, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: radius.lg - 1 },
  badge: { position: 'absolute', bottom: 11, left: 4, right: 4, alignItems: 'center', gap: gap['2xs'] },
});
