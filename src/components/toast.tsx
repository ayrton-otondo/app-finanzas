import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Transaction } from '@/data/types';
import { colors, gap, padding, radius, screenMargin, type } from '@/theme';

import { PressableScale } from './pressable-scale';

type Notice = {
  text: string;
  undo?: () => void;
  /** A new entry. Inicio changes its filters so that it is visible. */
  entry?: Pick<Transaction, 'kind' | 'date'>;
};

type ToastContext = { notice: Notice | null; notify: (notice: Notice) => void };

const Context = createContext<ToastContext | null>(null);

/** Short confirmation above the bottom buttons, with an optional undo. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!notice) return;
    // Undo needs time to read and reach.
    const id = setTimeout(() => setNotice(null), notice.undo ? 7000 : 2500);
    return () => clearTimeout(id);
  }, [notice]);

  return (
    <Context value={{ notice, notify: setNotice }}>
      {children}
      {notice && (
        <View style={[styles.position, { bottom: insets.bottom + screenMargin.bottom + 48 + padding.md }]}>
          <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} accessibilityLiveRegion="polite" role="status" style={styles.toast}>
            <Text style={type.body}>{notice.text}</Text>
            {notice.undo && (
              <PressableScale
                onPress={() => {
                  notice.undo?.();
                  setNotice(null);
                }}>
                <View style={styles.undo}>
                  <Text style={type.headline}>Deshacer</Text>
                </View>
              </PressableScale>
            )}
          </Animated.View>
        </View>
      )}
    </Context>
  );
}

export function useToast() {
  const toast = useContext(Context);
  if (!toast) throw new Error('useToast needs ToastProvider');
  return toast;
}

const styles = StyleSheet.create({
  position: { position: 'absolute', left: screenMargin.side, right: screenMargin.side, alignItems: 'center', pointerEvents: 'box-none' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
    minHeight: 48,
    paddingHorizontal: padding.lg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurfaceRaised,
  },
  undo: { minHeight: 44, justifyContent: 'center' },
});
