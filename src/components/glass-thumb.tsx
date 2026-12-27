import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { transition } from '@/motion';
import { radius } from '@/theme';

import { GlassSurface } from './glass-surface';

/** Raised glass behind the active side of a switch. Fades in and out. */
export function GlassThumb({ active }: { active: boolean }) {
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: active ? 1 : 0 }, transition(['opacity'])]}>
      <GlassSurface variant="strong" borderRadius={radius.full} style={styles.fill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
