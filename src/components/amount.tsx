import { Text, type TextStyle } from 'react-native';

/** Text of an amount with smaller decimals. Goes inside a Text that uses the same `style`. */
export function Amount({ value, style }: { value: string; style: TextStyle }) {
  const [, whole, decimals, rest] = /^([^.]*)(\.\d*)?(.*)$/.exec(value) ?? [];
  if (!decimals) return value;
  const size = style.fontSize ?? 0;
  // Small text shrinks less, so the decimals stay readable.
  const fontSize = size >= 30 ? Math.round(size * 0.55) : Math.min(size, Math.max(10, Math.round(size * 0.75)));
  return (
    <>
      {whole}
      {/* Its own line height, so the line does not grow when decimals appear. */}
      <Text style={{ fontSize, lineHeight: fontSize }}>{decimals}</Text>
      {rest}
    </>
  );
}
