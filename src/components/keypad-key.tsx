import * as Haptics from 'expo-haptics';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, type } from '@/theme';

import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

type Props = { value: string | 'backspace'; height: number; onPress?: (value: string) => void };

export function KeypadKey({ value, height, onPress }: Props) {
  const isBackspace = value === 'backspace';
  return (
    <PressableScale
      style={styles.key}
      accessibilityLabel={isBackspace ? 'Borrar' : value}
      onPressIn={() => {
        if (process.env.EXPO_OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }}
      onPress={() => onPress?.(value)}>
      <View style={[styles.surface, { height }]}>
        {isBackspace ? <Icon name="backspace" /> : <Text style={type.titleMedium}>{value}</Text>}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  key: { flex: 1 },
  surface: { borderRadius: radius.md, backgroundColor: colors.bgSurface, alignItems: 'center', justifyContent: 'center' },
});
