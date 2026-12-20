import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { Field, Option, Sheet } from '@/components/sheet';
import { newId, useStore } from '@/data/store';
import type { Category } from '@/data/types';
import { close } from '@/screens/transaction';
import { categoryColors, colors, gap, radius, type } from '@/theme';

const ICONS: IconName[] = ['utensils', 'home', 'car', 'bag', 'wallet', 'coin', 'tag', 'user', 'bell', 'moon', 'calendar', 'repeat'];

export function Categories() {
  const { data, update } = useStore();
  const [draft, setDraft] = useState<Category | null>(null);
  const [error, setError] = useState('');
  const isNew = !data.categories.some((c) => c.id === draft?.id);

  const open = (c: Category) => {
    setError('');
    setDraft(c);
  };

  const save = () => {
    if (!draft) return;
    const next = { ...draft, name: draft.name.trim() };
    if (!next.name) return setError('Escribe un nombre.');
    if (data.categories.some((c) => c.id !== next.id && c.kind === next.kind && c.name.toLowerCase() === next.name.toLowerCase())) {
      return setError('Ya existe una categoría con ese nombre.');
    }
    update((d) => ({
      ...d,
      categories: isNew ? [...d.categories, next] : d.categories.map((c) => (c.id === next.id ? next : c)),
    }));
    setDraft(null);
  };

  const remove = () => {
    if (!draft) return;
    const used =
      data.transactions.some((t) => t.categoryId === draft.id) || data.recurrences.some((r) => r.template.categoryId === draft.id);
    if (used) return setError('No se puede eliminar: tiene movimientos.');
    if (data.categories.filter((c) => c.kind === draft.kind).length === 1) return setError('Debe quedar al menos una.');
    update((d) => {
      const budgets = { ...d.budgets };
      delete budgets[draft.id];
      return { ...d, budgets, categories: d.categories.filter((c) => c.id !== draft.id) };
    });
    setDraft(null);
  };

  return (
    <Screen title="Categorías" onClose={close}>
      {(['expense', 'income'] as const).map((kind) => (
        <View key={kind} style={styles.group}>
          <Text style={[type.label, styles.muted]}>{kind === 'expense' ? 'Gastos' : 'Ingresos'}</Text>
          <Card>
            {data.categories
              .filter((c) => c.kind === kind)
              .map((c) => (
                <SettingsRow key={c.id} icon={c.icon as IconName} title={c.name} subtitle="Editar" onPress={() => open(c)} />
              ))}
          </Card>
        </View>
      ))}
      <Button label="Nueva categoría" onPress={() => open({ id: newId(), name: '', icon: 'bag', color: categoryColors[0], kind: 'expense' })} />

      <Sheet visible={!!draft} title={isNew ? 'Nueva categoría' : 'Editar categoría'} onClose={() => setDraft(null)}>
        {draft && (
          <>
            <Field value={draft.name} onChangeText={(name) => setDraft({ ...draft, name })} placeholder="Nombre" maxLength={24} />
            {isNew && (
              <View>
                <Option label="Gasto" selected={draft.kind === 'expense'} onPress={() => setDraft({ ...draft, kind: 'expense' })} />
                <Option label="Ingreso" selected={draft.kind === 'income'} onPress={() => setDraft({ ...draft, kind: 'income' })} />
              </View>
            )}
            <View style={styles.picker}>
              {ICONS.map((icon) => (
                <PressableScale key={icon} accessibilityLabel={`Icono ${icon}`} onPress={() => setDraft({ ...draft, icon })}>
                  <View style={[styles.choice, draft.icon === icon && styles.selected]}>
                    <Icon name={icon} />
                  </View>
                </PressableScale>
              ))}
            </View>
            <View style={styles.picker}>
              {categoryColors.map((color, i) => (
                <PressableScale key={color} accessibilityLabel={`Color ${i + 1}`} onPress={() => setDraft({ ...draft, color })}>
                  <View style={[styles.choice, { backgroundColor: color }, draft.color === color && styles.selected]} />
                </PressableScale>
              ))}
            </View>
            {error ? <Text style={[type.body, styles.error]}>{error}</Text> : null}
            <Button label="Guardar" onPress={save} />
            {!isNew && <Button label="Eliminar" variant="glass" onPress={remove} />}
          </>
        )}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: gap.xs },
  muted: { color: colors.textMuted },
  error: { color: colors.expense },
  picker: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.xs },
  choice: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: { borderColor: colors.textPrimary },
});
