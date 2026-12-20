import { StyleSheet, Text, View } from 'react-native';

import { gap, radius, type } from '@/theme';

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
  onPress?: () => void;
};

const HEIGHT = 232;

export function CategoryBar({ icon, color, value, fill, label, onPress }: Props) {
  const height = Math.min(Math.max(fill, 0), 1) * HEIGHT;
  return (
    <PressableScale accessibilityLabel={`${label}: ${value}`} onPress={onPress}>
      <GlassSurface borderRadius={radius.lg} style={styles.track}>
        <View style={styles.clip}>
          {/* "29" is the alpha used by brand/primary-subtle. */}
          <View style={{ height, backgroundColor: `${color}29` }} />
        </View>
        <View style={styles.badge}>
          <Icon name={icon} color={color} />
          <Text style={type.captionStrong}>{value}</Text>
        </View>
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  track: { width: 64, height: HEIGHT },
  clip: { flex: 1, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: radius.lg - 1 },
  badge: { position: 'absolute', bottom: 11, left: 0, right: 0, alignItems: 'center', gap: gap['2xs'] },
});
