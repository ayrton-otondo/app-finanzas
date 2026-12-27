import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Calendar } from '@/components/calendar';
import { Chip } from '@/components/chip';
import { IconButton } from '@/components/icon-button';
import { KeypadKey } from '@/components/keypad-key';
import { Pill } from '@/components/pill';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Confirm, Field, Option, Sheet } from '@/components/sheet';
import { newId, useStore } from '@/data/store';
import type { Frequency, Kind } from '@/data/types';
import { transition } from '@/motion';
import { colors, fitNumber, gap, padding, radius, type } from '@/theme';
import { centsToInput, dayLabel, toCents } from '@/utils/finance';

const FREQUENCIES: Record<Frequency, string> = { once: 'Una vez', weekly: 'Semanal', monthly: 'Mensual', yearly: 'Anual' };
const KEYS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'backspace']];

export const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function TransactionScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, update, today } = useStore();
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
  const reduceMotion = useReducedMotion();
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  const categories = data.categories.filter((c) => c.kind === kind);
  // Suggest the category used last time with the same description.
  const previous = description.trim()
    ? [...data.transactions].reverse().find((t) => t.kind === kind && t.description.toLowerCase() === description.trim().toLowerCase())
    : undefined;
  const categoryId = categories.find((c) => c.id === picked)?.id ?? categories.find((c) => c.id === previous?.categoryId)?.id ?? categories[0]?.id;
  const cents = toCents(amount);
  const valid = cents > 0 && !!categoryId;

  const press = (key: string) =>
    setAmount((current) => {
      if (key === 'backspace') return current.slice(0, -1);
      const next = current === '0' && key !== '.' ? key : current + key;
      return /^\d{0,9}(\.\d{0,2})?$/.test(next) ? next : current;
    });

  const save = () => {
    if (!valid) {
      // The amount is missing: say so with a short shake.
      if (!reduceMotion) {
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
        transactions: [...d.transactions, { ...entry, id: newId(), date, recurrenceId }],
        recurrences: recurrenceId
          ? [...d.recurrences, { id: recurrenceId, frequency: frequency as Exclude<Frequency, 'once'>, startDate: date, count: 1, template: entry }]
          : d.recurrences,
      };
    });
    close();
  };

  const remove = (alsoRecurrence: boolean) => {
    setSheet(null);
    update((d) => ({
      ...d,
      transactions: d.transactions.filter((t) => t.id !== existing?.id),
      recurrences: alsoRecurrence ? d.recurrences.filter((r) => r.id !== recurrence?.id) : d.recurrences,
    }));
    close();
  };

  const addTag = () => {
    const name = newTag.trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase();
    if (name) setTags((current) => [...new Set([...current, `#${name}`])]);
    setNewTag('');
    setSheet(null);
  };

  return (
    <Screen onClose={close}>
      <View style={styles.row}>
        <Pill label={date === today ? 'Hoy' : dayLabel(date, today)} onPress={() => setSheet('date')} />
        {/* The repetition of a saved entry is managed in Configuración. */}
        <Pill label={FREQUENCIES[frequency]} onPress={existing ? undefined : () => setSheet('frequency')} />
        <Pill label={data.lists.find((l) => l.id === listId)?.name ?? ''} onPress={() => setSheet('list')} />
      </View>

      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Descripción"
        placeholderTextColor={colors.textMuted}
        maxLength={80}
        returnKeyType="done"
        style={styles.description}
      />

      <Animated.View style={[styles.amountRow, shakeStyle]}>
        <View style={styles.toggle}>
          <Animated.View
            style={[styles.thumb, { backgroundColor: colors[kind], transform: [{ translateX: kind === 'expense' ? 0 : 52 }] }, transition(['transform', 'backgroundColor'])]}
          />
          {(['expense', 'income'] as const).map((k) => (
            <PressableScale
              key={k}
              accessibilityLabel={k === 'expense' ? 'Gasto' : 'Ingreso'}
              accessibilityState={{ selected: kind === k }}
              onPress={() => setKind(k)}>
              <View style={styles.sign}>
                <Animated.Text style={[type.headline, { color: kind === k ? colors.textOnPrimary : colors.textMuted }, transition(['color'])]}>
                  {k === 'expense' ? '−' : '+'}
                </Animated.Text>
              </View>
            </PressableScale>
          ))}
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[fitNumber(type.displayAmount, amount || '0', 7), styles.amount, { color: colors[kind] }]}>
          {amount || '0'}
        </Text>
        <Text style={[type.body, styles.muted]}>{data.settings.currency}</Text>
      </Animated.View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {categories.map((c) => (
          <Chip key={c.id} emoji={c.icon} label={c.name} selected={c.id === categoryId} onPress={() => setPicked(c.id)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {[...new Set([...tags, ...data.tags])].map((tag) => (
          <Chip
            key={tag}
            icon="hash"
            label={tag}
            selected={tags.includes(tag)}
            onPress={() => setTags(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag])}
          />
        ))}
      </ScrollView>

      <View style={styles.saveRow}>
        <IconButton icon="hash" label="Nueva etiqueta" onPress={() => setSheet('tag')} />
        {existing && <IconButton icon="trash" label="Eliminar" onPress={() => setSheet('delete')} />}
        <View style={[styles.save, !valid && styles.disabled]}>
          <Button label="Guardar" onPress={save} />
        </View>
      </View>

      <View style={styles.keypad}>
        {KEYS.map((keys) => (
          <View key={keys[0]} style={styles.keys}>
            {keys.map((key) => (
              <KeypadKey key={key} value={key} onPress={press} />
            ))}
          </View>
        ))}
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
            : [{ label: 'Eliminar', onPress: () => remove(false) }]
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.xs },
  description: { ...type.titleLarge, lineHeight: undefined, padding: 0, minHeight: 36 },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: gap.md },
  toggle: {
    flexDirection: 'row',
    gap: gap['2xs'],
    padding: padding['2xs'],
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    backgroundColor: colors.glassFill,
  },
  thumb: { position: 'absolute', top: padding['2xs'], left: padding['2xs'], width: 48, height: 36, borderRadius: radius.full },
  sign: { width: 48, height: 36, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  amount: { flexShrink: 1 },
  muted: { color: colors.textMuted },
  chips: { gap: gap.xs },
  saveRow: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  save: { flex: 1 },
  disabled: { opacity: 0.4 },
  keypad: { gap: gap.sm },
  keys: { flexDirection: 'row', gap: gap.sm },
});
