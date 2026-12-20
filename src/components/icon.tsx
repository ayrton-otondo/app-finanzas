import { StyleSheet, Text } from 'react-native';

/** The app uses emoji instead of the Figma icons. The keys are also the values saved in each category. */
const EMOJI = {
  plus: '➕',
  x: '❌',
  'chevron-down': '🔽',
  'chevron-right': '▶️',
  search: '🔍',
  calendar: '📅',
  sliders: '⚙️',
  check: '✅',
  backspace: '⬅️',
  hash: '#️⃣',
  utensils: '🍽️',
  car: '🚗',
  home: '🏠',
  bag: '🛍️',
  repeat: '🔁',
  list: '📋',
  share: '🔗',
  download: '📥',
  upload: '📤',
  target: '🎯',
  coin: '🪙',
  moon: '🌙',
  tag: '🏷️',
  user: '👤',
  bell: '🔔',
  trash: '🗑️',
  wallet: '👛',
} as const;

export type IconName = keyof typeof EMOJI;

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <Text
      allowFontScaling={false}
      style={[styles.emoji, { width: size, height: size, lineHeight: size, fontSize: size * 0.8 }]}>
      {EMOJI[name] ?? EMOJI.bag}
    </Text>
  );
}

const styles = StyleSheet.create({ emoji: { textAlign: 'center' } });
