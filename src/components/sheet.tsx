import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, gap, padding, radius, type } from '@/theme';

import { Button } from './button';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

type SheetProps = { visible: boolean; title: string; onClose: () => void; children: ReactNode };

/** Bottom sheet for pickers, forms and confirmations. */
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined} style={styles.root}>
        <Pressable accessibilityLabel="Cerrar" style={styles.scrim} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + padding.md }]}>
          <Text style={type.headline}>{title}</Text>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Option({ label, detail, selected, onPress }: { label: string; detail?: string; selected?: boolean; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} accessibilityState={{ selected }}>
      <View style={styles.option}>
        <Text numberOfLines={1} style={[type.body, styles.grow, selected && styles.selected]}>
          {label}
        </Text>
        {detail ? <Text style={[type.caption, styles.muted]}>{detail}</Text> : null}
        {selected ? <Icon name="check" color={colors.brandPrimary} /> : null}
      </View>
    </PressableScale>
  );
}

export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.textMuted} {...props} style={[styles.field, props.style]} />;
}

export function Confirm({
  visible,
  title,
  message,
  actions,
  onClose,
}: {
  visible: boolean;
  title: string;
  message?: string;
  actions: { label: string; onPress: () => void }[];
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      {message ? <Text style={[type.body, styles.secondary]}>{message}</Text> : null}
      {actions.map((a) => (
        <Button key={a.label} label={a.label} variant="glass" onPress={a.onPress} />
      ))}
      <Button label="Cancelar" variant="glass" onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', width: '100%', maxWidth: 430, alignSelf: 'center' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.overlayScrim },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.bgSurface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    padding: padding.md,
    gap: gap.md,
  },
  body: { gap: gap.sm },
  option: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, minHeight: 44, paddingHorizontal: padding.xs },
  grow: { flex: 1 },
  selected: { color: colors.brandPrimary },
  muted: { color: colors.textMuted },
  secondary: { color: colors.textSecondary },
  field: {
    ...type.body,
    lineHeight: undefined,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassStroke,
    backgroundColor: colors.glassFill,
    paddingHorizontal: padding.md,
  },
});
