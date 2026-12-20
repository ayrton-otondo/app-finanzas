import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { Option } from '@/components/sheet';
import { useStore } from '@/data/store';
import { close } from '@/screens/transaction';
import { colors, padding, type } from '@/theme';
import { currencySymbol } from '@/utils/finance';

export function Currency() {
  const { data, update } = useStore();
  return (
    <Screen title="Moneda" onClose={close}>
      <Text style={[type.body, styles.muted]}>Cambia la moneda que se muestra. Los montos no se convierten.</Text>
      <Card>
        <View style={styles.inner}>
          {['BOB', 'USD', 'EUR', 'ARS', 'PEN', 'CLP', 'BRL', 'MXN'].map((code) => (
            <Option
              key={code}
              label={code}
              detail={currencySymbol(code)}
              selected={code === data.settings.currency}
              onPress={() => update((d) => ({ ...d, settings: { ...d.settings, currency: code } }))}
            />
          ))}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ inner: { padding: padding.xs }, muted: { color: colors.textMuted } });
