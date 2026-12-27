import { StyleSheet, Text } from 'react-native';

/** Keys saved by earlier versions, before categories used emoji. */
const LEGACY: Record<string, string> = {
  utensils: '🍽️',
  home: '🏠',
  car: '🚗',
  bag: '🛍️',
  wallet: '👛',
  coin: '🪙',
  tag: '🏷️',
  user: '👤',
  bell: '🔔',
  moon: '🌙',
  calendar: '📅',
  repeat: '🔁',
};

export const CATEGORY_EMOJI = ['🍽️', '🛒', '☕', '🍕', '🏠', '💡', '🚗', '⛽', '🚌', '🛍️', '👕', '🎬', '🎮', '✈️', '🏥', '💊', '📚', '🎓', '🐶', '🎁', '💼', '👛', '💰', '📈'];

/** A category icon is an emoji. */
export function CategoryIcon({ value, size = 24 }: { value: string; size?: number }) {
  return (
    <Text allowFontScaling={false} style={[styles.emoji, { width: size, height: size, lineHeight: size, fontSize: size * 0.8 }]}>
      {LEGACY[value] ?? value}
    </Text>
  );
}

const styles = StyleSheet.create({ emoji: { textAlign: 'center' } });
