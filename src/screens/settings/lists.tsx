import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { Field, Sheet } from '@/components/sheet';
import { newId, useStore } from '@/data/store';
import type { List } from '@/data/types';
import { close } from '@/screens/transaction';
import { colors, type } from '@/theme';

export function Lists() {
  const { data, update } = useStore();
  const [draft, setDraft] = useState<List | null>(null);
  const [confirming, setConfirming] = useState(false);
  const isNew = !data.lists.some((l) => l.id === draft?.id);
  const count = data.transactions.filter((t) => t.listId === draft?.id).length;

  const open = (list: List) => {
    setConfirming(false);
    setDraft(list);
  };

  const save = () => {
    const name = draft?.name.trim();
    if (!draft || !name) return;
    const next = { ...draft, name };
    update((d) => ({
      ...d,
      lists: isNew ? [...d.lists, next] : d.lists.map((l) => (l.id === next.id ? next : l)),
      settings: { ...d.settings, currentListId: next.id },
    }));
    setDraft(null);
  };

  const remove = () => {
    if (!draft) return;
    if (!confirming) return setConfirming(true);
    update((d) => {
      const lists = d.lists.filter((l) => l.id !== draft.id);
      return {
        ...d,
        lists,
        transactions: d.transactions.filter((t) => t.listId !== draft.id),
        recurrences: d.recurrences.filter((r) => r.template.listId !== draft.id),
        settings: { ...d.settings, currentListId: d.settings.currentListId === draft.id ? lists[0].id : d.settings.currentListId },
      };
    });
    setDraft(null);
  };

  return (
    <Screen title="Tus listas" onClose={close}>
      <Card>
        {data.lists.map((l) => (
          <SettingsRow
            key={l.id}
            icon="list"
            title={l.name}
            subtitle={l.id === data.settings.currentListId ? 'Lista actual' : 'Editar'}
            onPress={() => open(l)}
          />
        ))}
      </Card>
      <Button label="Nueva lista" onPress={() => open({ id: newId(), name: '' })} />
      <Sheet visible={!!draft} title={isNew ? 'Nueva lista' : 'Editar lista'} onClose={() => setDraft(null)}>
        {draft && (
          <>
            <Field value={draft.name} onChangeText={(name) => setDraft({ ...draft, name })} placeholder="Nombre" maxLength={24} />
            <Button label={isNew ? 'Crear' : 'Guardar y usar'} onPress={save} />
            {!isNew && data.lists.length > 1 && (
              <>
                {confirming && <Text style={[type.body, styles.warning]}>Se borrarán sus {count} movimientos. No se puede deshacer.</Text>}
                <Button label={confirming ? 'Sí, eliminar' : 'Eliminar lista'} variant="secondary" onPress={remove} />
              </>
            )}
          </>
        )}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({ warning: { color: colors.expense } });
