import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Calendar03Icon from '@hugeicons/core-free-icons/Calendar03Icon';
import Search02Icon from '@hugeicons/core-free-icons/Search02Icon';
import Settings02Icon from '@hugeicons/core-free-icons/Settings02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { SvgXml } from 'react-native-svg';

import { colors } from '@/theme';

import { iconXml } from './icon-xml';

/**
 * Icons chosen by the user from Hugeicons (free set). They replace the Figma ones.
 * Import each icon by its own path: the package index would bundle thousands of them.
 */
const HUGEICONS = {
  'chevron-down': ArrowDown01Icon,
  'chevron-left': ArrowLeft01Icon,
  'chevron-right': ArrowRight01Icon,
  calendar: Calendar03Icon,
  search: Search02Icon,
  settings: Settings02Icon,
} as const;

export type IconName = keyof typeof iconXml | keyof typeof HUGEICONS;

type Props = { name: IconName; color?: string; size?: number };

export function Icon({ name, color = colors.textPrimary, size = 24 }: Props) {
  if (name in HUGEICONS) {
    return <HugeiconsIcon icon={HUGEICONS[name as keyof typeof HUGEICONS]} size={size} color={color} strokeWidth={1.5} />;
  }
  return <SvgXml xml={iconXml[name as keyof typeof iconXml]} width={size} height={size} color={color} />;
}
