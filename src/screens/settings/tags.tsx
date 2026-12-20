import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { Confirm, Field } from '@/components/sheet';
import { useStore } from '@/data/store';
import { close } from '@/screens/transaction';
import { colors, type } from '@/theme';

export function Tags() {
  const { data, update } = useStore();
  const [name, setName] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);

  const add = () => {
    const clean = name.trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase();
    if (clean) update((d) => ({ ...d, tags: [...new Set([...d.tags, `#${clean}`])] }));
    setName('');
  };

  const remove = () => {
    const without = (tags: string[]) => tags.filter((t) => t !== removing);
    update((d) => ({
      ...d,
      tags: without(d.tags),
      transactions: d.transactions.map((t) => ({ ...t, tags: without(t.tags) })),
      recurrences: d.recurrences.map((r) => ({ ...r, template: { ...r.template, tags: without(r.template.tags) } })),
    }));
    setRemoving(null);
  };

  return (
    <Screen title="Etiquetas" onClose={close}>
      <Field autoCapitalize="none" value={name} onChangeText={setName} placeholder="#nueva-etiqueta" maxLength={24} onSubmitEditing={add} />
      <Button label="Agregar" onPress={add} />
      {data.tags.length ? (
        <Card>
          {data.tags.map((tag) => (
            <SettingsRow key={tag} icon="hash" title={tag} subtitle="Toca para eliminar" onPress={() => setRemoving(tag)} />
          ))}
        </Card>
      ) : (
        <Text style={[type.body, styles.muted]}>Todavía no hay etiquetas.</Text>
      )}
      <Confirm
        visible={!!removing}
        title={`¿Eliminar ${removing}?`}
        message="Se quita de todos los movimientos."
        actions={[{ label: 'Eliminar', onPress: remove }]}
        onClose={() => setRemoving(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ muted: { color: colors.textMuted } });
