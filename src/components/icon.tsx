import { SvgXml } from 'react-native-svg';

import { colors } from '@/theme';

import { iconXml } from './icon-xml';

export type IconName = keyof typeof iconXml;
export const iconNames = Object.keys(iconXml) as IconName[];

type Props = { name: IconName; color?: string; size?: number };

export function Icon({ name, color = colors.textPrimary, size = 24 }: Props) {
  return <SvgXml xml={iconXml[name]} width={size} height={size} color={color} />;
}
