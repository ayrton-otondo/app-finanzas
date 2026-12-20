import * as Haptics from 'expo-haptics';
import { StyleSheet, Text } from 'react-native';

import { radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

type Props = { value: string | 'backspace'; onPress?: (value: string) => void };

export function KeypadKey({ value, onPress }: Props) {
  const isBackspace = value === 'backspace';
  return (
    <PressableScale
      style={styles.key}
      accessibilityLabel={isBackspace ? 'Borrar' : value}
      onPressIn={() => {
        if (process.env.EXPO_OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }}
      onPress={() => onPress?.(value)}>
      <GlassSurface borderRadius={radius.md} style={styles.surface}>
        {isBackspace ? <Icon name="backspace" /> : <Text style={type.titleMedium}>{value}</Text>}
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  key: { flex: 1 },
  surface: { height: 64, alignItems: 'center', justifyContent: 'center' },
});
