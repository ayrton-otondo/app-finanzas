import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/card';
import type { IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { importRows } from '@/data/import';
import { newId, useStore } from '@/data/store';
import { close } from '@/screens/transaction';
import { colors, type } from '@/theme';
import { fromCsv, toCsv } from '@/utils/csv';
import { pickCsv, saveCsv } from '@/utils/csv-io';

const PERIODS = { week: 'Semanal', month: 'Mensual', year: 'Anual' };

export function Settings() {
  const { data, update, today } = useStore();
  const [status, setStatus] = useState('');

  const exportCsv = async () => {
    const rows = data.transactions.map((t) => ({
      date: t.date,
      kind: t.kind,
      cents: t.cents,
      currency: data.settings.currency,
      category: data.categories.find((c) => c.id === t.categoryId)?.name ?? '',
      description: t.description,
      tags: t.tags,
      list: data.lists.find((l) => l.id === t.listId)?.name ?? '',
    }));
    try {
      await saveCsv(`gastos-${today}.csv`, toCsv(rows));
      setStatus(`${rows.length} movimientos exportados.`);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return; // the user closed the share sheet
      setStatus('No se pudo exportar.');
    }
  };

  const importCsv = async () => {
    try {
      const files = await pickCsv();
      if (!files.length) return;
      const rows = files.flatMap((file) => fromCsv(file.text, file.name));
      const { added, lists } = importRows(data, rows, newId);
      update((d) => importRows(d, rows, newId).data);
      const skipped = rows.length - added;
      setStatus(`${added} movimientos importados${lists > 1 ? ` en ${lists} listas` : ''}.${skipped ? ` ${skipped} ya estaban.` : ''}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No se pudo importar.');
    }
  };

  const link = (icon: IconName, title: string, subtitle: string, href: Href) => (
    <SettingsRow icon={icon} title={title} subtitle={subtitle} onPress={() => router.push(href)} />
  );

  return (
    <Screen title="Configuración" onClose={close}>
      <Text style={[type.label, styles.section]}>Contenido</Text>
      <Card>
        {link('tag', 'Editar categorías', `${data.categories.length} categorías`, '/settings/categories')}
        {link('target', 'Presupuestos', 'Alertas y límites por categoría', '/settings/budgets')}
        {link('hash', 'Editar etiquetas', `${data.tags.length} etiquetas`, '/settings/tags')}
        {link('repeat', 'Transacciones recurrentes', `${data.recurrences.length} activas`, '/settings/recurring')}
        {link('calendar', 'Período predeterminado', PERIODS[data.settings.period], '/settings/period')}
        {link('list', 'Tus listas', data.lists.length === 1 ? '1 lista' : `${data.lists.length} listas`, '/settings/lists')}
        {link('coin', 'Moneda', data.settings.currency, '/settings/currency')}
        <SettingsRow icon="download" title="Exportar CSV" subtitle="Descarga tus datos" onPress={exportCsv} />
        <SettingsRow icon="upload" title="Importar CSV" subtitle="De esta app o de MonAI, uno o varios" onPress={importCsv} />
      </Card>
      {status ? (
        <Text accessibilityLiveRegion="polite" style={[type.body, styles.section]}>
          {status}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ section: { color: colors.textMuted } });
