import { StyleSheet } from 'react-native';

import { radius } from '@/theme';

import { GlassSurface } from './glass-surface';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

type Props = { icon: IconName; label: string; onPress?: () => void };

export function IconButton({ icon, label, onPress }: Props) {
  return (
    <PressableScale accessibilityLabel={label} onPress={onPress}>
      <GlassSurface borderRadius={radius.full} style={styles.button}>
        <Icon name={icon} />
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
