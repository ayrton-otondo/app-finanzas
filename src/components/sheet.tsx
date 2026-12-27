import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { EASE_OUT_WORKLET, EASE_SHEET } from '@/motion';

import { colors, gap, padding, radius, screenMargin, type } from '@/theme';

import { Button } from './button';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

type SheetProps = { visible: boolean; title: string; onClose: () => void; children: ReactNode };

/** Bottom sheet for pickers, forms and confirmations. */
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  // The modal stays mounted until the exit animation ends.
  const [mounted, setMounted] = useState(visible);
  const [height, setHeight] = useState(600);
  const progress = useSharedValue(0);
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      progress.set(withTiming(1, { duration: reduceMotion ? 120 : 300, easing: EASE_SHEET }));
    } else {
      progress.set(
        withTiming(0, { duration: reduceMotion ? 100 : 200, easing: EASE_OUT_WORKLET }, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
    }
  }, [visible, reduceMotion, progress]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? progress.get() : 1,
    transform: [{ translateY: reduceMotion ? 0 : (1 - progress.get()) * height }],
  }));

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined} style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, scrimStyle]}>
          <Pressable accessibilityLabel="Cerrar" style={styles.scrim} onPress={onClose} />
        </Animated.View>
        <Animated.View
          onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
          style={[styles.sheet, { paddingBottom: insets.bottom + screenMargin.footer }, sheetStyle]}>
          <Text style={type.headline}>{title}</Text>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
            {children}
          </ScrollView>
        </Animated.View>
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
        {selected ? <Icon name="check" /> : null}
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
  cancelLabel = 'Cancelar',
  onClose,
}: {
  visible: boolean;
  title: string;
  message?: string;
  actions: { label: string; onPress: () => void }[];
  cancelLabel?: string;
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      {message ? <Text style={[type.body, styles.secondary]}>{message}</Text> : null}
      {actions.map((a) => (
        <Button key={a.label} label={a.label} variant="secondary" onPress={a.onPress} />
      ))}
      <Button label={cancelLabel} variant="secondary" onPress={onClose} />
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
  selected: { fontFamily: type.headline.fontFamily },
  muted: { color: colors.textMuted },
  secondary: { color: colors.textSecondary },
  field: {
    ...type.body,
    lineHeight: undefined,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassStroke,
    backgroundColor: colors.bgSurfaceRaised,
    paddingHorizontal: padding.md,
  },
});
