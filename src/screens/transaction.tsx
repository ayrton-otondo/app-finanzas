import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Amount } from '@/components/amount';
import { Button } from '@/components/button';
import { Calendar } from '@/components/calendar';
import { Chip } from '@/components/chip';
import { GlassSurface } from '@/components/glass-surface';
import { GlassThumb } from '@/components/glass-thumb';
import { IconButton } from '@/components/icon-button';
import { KeypadKey } from '@/components/keypad-key';
import { Pill } from '@/components/pill';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Confirm, Field, Option, Sheet } from '@/components/sheet';
import { useToast } from '@/components/toast';
import { newId, useStore } from '@/data/store';
import type { Frequency, Kind } from '@/data/types';
import { colors, fitNumber, gap, padding, radius, screenMargin, type } from '@/theme';
import { centsToInput, dayLabel, toCents } from '@/utils/finance';

const FREQUENCIES: Record<Frequency, string> = { once: 'Una vez', weekly: 'Semanal', monthly: 'Mensual', yearly: 'Anual' };
const KEYS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'backspace']];

export const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function TransactionScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, update, today } = useStore();
  const { notify } = useToast();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const existing = data.transactions.find((t) => t.id === id);
  const recurrence = data.recurrences.find((r) => r.id === existing?.recurrenceId);

  const [kind, setKind] = useState<Kind>(existing?.kind ?? 'expense');
  const [amount, setAmount] = useState(existing ? centsToInput(existing.cents) : '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [picked, setPicked] = useState(existing?.categoryId);
  const [tags, setTags] = useState(existing?.tags ?? []);
  const [date, setDate] = useState(existing?.date ?? today);
  const [frequency, setFrequency] = useState<Frequency>(recurrence?.frequency ?? 'once');
  const [listId, setListId] = useState(existing?.listId ?? data.settings.currentListId);
  const [sheet, setSheet] = useState<'date' | 'frequency' | 'list' | 'tag' | 'delete' | null>(null);
  const [newTag, setNewTag] = useState('');
  const [missing, setMissing] = useState<'amount' | 'category' | null>(null);
  const reduceMotion = useReducedMotion();
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  // Leaving with changes asks first. This also covers the back button and the swipe.
  const values = JSON.stringify([kind, amount, description, picked, tags, date, frequency, listId]);
  const [initialValues] = useState(values);
  const [leaving, setLeaving] = useState(false);
  const [blocked, setBlocked] = useState<{ leave: () => void } | null>(null);
  const allowLeaving = usePreventRemove(values !== initialValues && !leaving, ({ repeat }) => setBlocked({ leave: repeat }));
  const finish = () => {
    setLeaving(true);
    allowLeaving();
    close();
  };

  // Most used first.
  const uses = (categoryId: string) => data.transactions.filter((t) => t.categoryId === categoryId).length;
  const categories = data.categories
    .filter((c) => c.kind === kind)
    .map((category) => ({ category, count: uses(category.id) }))
    .sort((a, b) => b.count - a.count)
    .map(({ category }) => category);
  // Suggest the category used last time with the same description.
  const previous = description.trim()
    ? [...data.transactions].reverse().find((t) => t.kind === kind && t.description.toLowerCase() === description.trim().toLowerCase())
    : undefined;
  const categoryId = categories.find((c) => c.id === picked)?.id ?? categories.find((c) => c.id === previous?.categoryId)?.id;
  const cents = toCents(amount);
  const amountText = fitNumber(type.displayTotal, amount || '0', 9);
  const valid = cents > 0 && !!categoryId;

  // The keypad always fits: its keys shrink on short screens.
  const keyHeight = Math.max(44, Math.min(60, Math.floor((windowHeight - insets.top - insets.bottom - 500) / 5)));

  const press = (key: string) => {
    if (missing === 'amount') setMissing(null);
    setAmount((current) => {
      if (key === 'backspace') return current.slice(0, -1);
      const next = current === '0' && key !== '.' ? key : current + key;
      return /^\d{0,9}(\.\d{0,2})?$/.test(next) ? next : current;
    });
  };

  const save = () => {
    if (!cents || !categoryId) {
      setMissing(cents ? 'category' : 'amount');
      // A short shake points at the amount.
      if (!cents && !reduceMotion) {
        shake.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 80 }), withTiming(-5, { duration: 80 }), withTiming(0, { duration: 50 })));
      }
      if (process.env.EXPO_OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    if (process.env.EXPO_OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const entry = { listId, kind, cents, description: description.trim(), categoryId, tags };
    update((d) => {
      const knownTags = [...new Set([...d.tags, ...tags])];
      if (existing) {
        return {
          ...d,
          tags: knownTags,
          transactions: d.transactions.map((t) => (t.id === existing.id ? { ...t, ...entry, date } : t)),
        };
      }
      const recurrenceId = frequency === 'once' ? undefined : newId();
      return {
        ...d,
        tags: knownTags,
        settings: { ...d.settings, currentListId: listId },
        transactions: [...d.transactions, { ...entry, id: newId(), date, recurrenceId }],
        recurrences: recurrenceId
          ? [...d.recurrences, { id: recurrenceId, frequency: frequency as Exclude<Frequency, 'once'>, startDate: date, count: 1, template: entry }]
          : d.recurrences,
      };
    });
    notify(existing ? { text: 'Cambios guardados' } : { text: kind === 'expense' ? 'Gasto guardado' : 'Ingreso guardado', entry: { kind, date } });
    finish();
  };

  const remove = (alsoRecurrence: boolean) => {
    if (!existing) return;
    setSheet(null);
    const index = data.transactions.indexOf(existing);
    const stopped = alsoRecurrence ? recurrence : undefined;
    update((d) => ({
      ...d,
      transactions: d.transactions.filter((t) => t.id !== existing.id),
      recurrences: d.recurrences.filter((r) => r.id !== stopped?.id),
    }));
    notify({
      text: 'Movimiento eliminado',
      undo: () =>
        update((d) => ({
          ...d,
          transactions: [...d.transactions.slice(0, index), existing, ...d.transactions.slice(index)],
          recurrences: stopped ? [...d.recurrences, stopped] : d.recurrences,
        })),
    });
    finish();
  };

  const addTag = () => {
    const name = newTag.trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase();
    if (name) setTags((current) => [...new Set([...current, `#${name}`])]);
    setNewTag('');
    setSheet(null);
  };

  return (
    <Screen
      onClose={close}
      header={
        <View style={styles.header}>
          <GlassSurface borderRadius={radius.full} style={styles.toggle}>
            {(['expense', 'income'] as const).map((k) => (
              <PressableScale key={k} accessibilityState={{ selected: kind === k }} onPress={() => setKind(k)}>
                <View style={styles.kind}>
                  <GlassThumb active={kind === k} />
                  <Text style={[type.body, kind !== k && styles.muted]}>{k === 'expense' ? 'Gasto' : 'Ingreso'}</Text>
                </View>
              </PressableScale>
            ))}
          </GlassSurface>
          {/* Deleting can be undone, so only a recurring entry asks first. */}
          {existing && <IconButton icon="trash" label="Eliminar" onPress={() => (recurrence ? setSheet('delete') : remove(false))} />}
        </View>
      }
      footer={
        <>
          <View style={styles.keypad}>
            {KEYS.map((keys) => (
              <View key={keys[0]} style={styles.keys}>
                {keys.map((key) => (
                  <KeypadKey key={key} value={key} height={keyHeight} onPress={press} />
                ))}
              </View>
            ))}
          </View>
          <View style={!valid && styles.disabled}>
            <Button label="Guardar" onPress={save} />
          </View>
        </>
      }>
      <Animated.View style={[styles.amountBlock, shakeStyle]}>
        <View style={styles.amountRow}>
          <Text numberOfLines={1} style={[amountText, { color: colors[kind] }]}>
            <Amount value={amount || '0'} style={amountText} />
          </Text>
          <Text style={[type.body, styles.currency]}>{data.settings.currency}</Text>
        </View>
        {missing === 'amount' && (
          <Text accessibilityRole="alert" style={[type.captionStrong, styles.error]}>
            Escribe un monto
          </Text>
        )}
      </Animated.View>

      <View style={styles.group}>
        <Text accessibilityRole={missing === 'category' && !categoryId ? 'alert' : undefined} style={[type.captionStrong, missing === 'category' && !categoryId ? styles.error : styles.muted]}>
          {missing === 'category' && !categoryId ? 'Elige una categoría' : 'Categoría'}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
          {categories.map((c) => (
            <Chip key={c.id} emoji={c.icon} label={c.name} selected={c.id === categoryId} onPress={() => setPicked(c.id)} />
          ))}
        </ScrollView>
      </View>

      <Field value={description} onChangeText={setDescription} placeholder="Descripción" maxLength={80} returnKeyType="done" />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
        <Chip icon="plus" label="Etiqueta" accessibilityLabel="Nueva etiqueta" onPress={() => setSheet('tag')} />
        {[...new Set([...tags, ...data.tags])].map((tag) => (
          <Chip
            key={tag}
            label={tag}
            selected={tags.includes(tag)}
            onPress={() => setTags(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag])}
          />
        ))}
      </ScrollView>

      <View style={styles.row}>
        <Pill label={date === today ? 'Hoy' : dayLabel(date, today)} onPress={() => setSheet('date')} />
        {/* The repetition of a saved entry is managed in Configuración. */}
        {!existing && <Pill label={FREQUENCIES[frequency]} onPress={() => setSheet('frequency')} />}
        <Pill label={data.lists.find((l) => l.id === listId)?.name ?? ''} onPress={() => setSheet('list')} />
      </View>

      <Sheet visible={sheet === 'date'} title="Fecha" onClose={() => setSheet(null)}>
        <Calendar
          value={date}
          onChange={(next) => {
            setDate(next);
            setSheet(null);
          }}
        />
      </Sheet>
      <Sheet visible={sheet === 'frequency'} title="Frecuencia" onClose={() => setSheet(null)}>
        {(Object.keys(FREQUENCIES) as Frequency[]).map((f) => (
          <Option
            key={f}
            label={FREQUENCIES[f]}
            selected={f === frequency}
            onPress={() => {
              setFrequency(f);
              setSheet(null);
            }}
          />
        ))}
      </Sheet>
      <Sheet visible={sheet === 'list'} title="Lista" onClose={() => setSheet(null)}>
        {data.lists.map((l) => (
          <Option
            key={l.id}
            label={l.name}
            selected={l.id === listId}
            onPress={() => {
              setListId(l.id);
              setSheet(null);
            }}
          />
        ))}
      </Sheet>
      <Sheet visible={sheet === 'tag'} title="Nueva etiqueta" onClose={() => setSheet(null)}>
        <Field autoFocus autoCapitalize="none" value={newTag} onChangeText={setNewTag} placeholder="#etiqueta" maxLength={24} onSubmitEditing={addTag} />
        <Button label="Agregar" onPress={addTag} />
      </Sheet>
      <Confirm
        visible={sheet === 'delete'}
        title="¿Eliminar movimiento?"
        message={recurrence ? 'Es recurrente. Puedes quitar solo este o también detener la repetición.' : undefined}
        onClose={() => setSheet(null)}
        actions={
          recurrence
            ? [
                { label: 'Solo este', onPress: () => remove(false) },
                { label: 'Este y la recurrencia', onPress: () => remove(true) },
              ]
            : []
        }
      />
      <Confirm
        visible={!!blocked}
        title="¿Descartar los cambios?"
        message="Lo que escribiste no se guardará."
        cancelLabel="Seguir editando"
        onClose={() => setBlocked(null)}
        actions={[
          {
            label: 'Descartar',
            onPress: () => {
              setLeaving(true);
              setBlocked(null);
              blocked?.leave();
            },
          },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toggle: { flexDirection: 'row', padding: padding['2xs'] },
  kind: { minHeight: 40, justifyContent: 'center', paddingHorizontal: padding.md },
  amountBlock: { alignItems: 'center' },
  amountRow: { flexDirection: 'row', alignItems: 'flex-end', gap: gap.xs, maxWidth: '100%' },
  currency: { color: colors.textMuted, marginBottom: padding.sm },
  group: { gap: gap.xs },
  // Chips scroll to the edge of the screen.
  bleed: { marginHorizontal: -screenMargin.side, flexGrow: 0 },
  chips: { gap: gap.xs, paddingHorizontal: screenMargin.side },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.xs },
  muted: { color: colors.textMuted },
  error: { color: colors.expense },
  disabled: { opacity: 0.4 },
  keypad: { gap: gap.xs },
  keys: { flexDirection: 'row', gap: gap.xs },
});
