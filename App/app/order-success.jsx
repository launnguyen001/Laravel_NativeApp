import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { selectors, useApp } from '../lib/store';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { formatDate, formatMoney, orderCode } from '../lib/format';
import { Button, Screen } from '../components/ui';

export default function OrderSuccessScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const state = useApp();
  const order = selectors.order(state, id);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.circleBig}>
            <View style={styles.circleSmall}>
              <Ionicons name="checkmark" size={42} color={COLORS.textInverse} />
            </View>
          </View>
          <Text style={styles.title}>Order confirmed!</Text>
          <Text style={styles.subtitle}>
            Thanks for shopping with us. We sent a receipt to your email and will ping you when your parcel ships.
          </Text>
        </View>

        {order ? (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Order number</Text>
              <Text style={styles.value}>{orderCode(order.id)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Total paid</Text>
              <Text style={styles.total}>{formatMoney(order.total)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Placed on</Text>
              <Text style={styles.value}>{formatDate(order.createdAt)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Payment</Text>
              <Text style={styles.value}>{order.payment}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Deliver to</Text>
              <Text style={[styles.value, { maxWidth: '60%', textAlign: 'right' }]} numberOfLines={2}>
                {order.address?.line1}, {order.address?.city}
              </Text>
            </View>
          </View>
        ) : null}

        <View style={styles.tipCard}>
          <Ionicons name="notifications-outline" size={18} color={COLORS.primary} />
          <Text style={styles.tipText}>Enable push notifications to follow your delivery in real time.</Text>
        </View>

        <Button
          label="Track my order"
          icon="navigate-outline"
          onPress={() => (order ? router.replace(`/orders/${order.id}`) : router.replace('/orders'))}
          style={{ marginTop: SPACING.xl }}
        />
        <Button
          label="Continue shopping"
          variant="outline"
          onPress={() => router.replace('/(tabs)')}
          style={{ marginTop: SPACING.sm }}
        />
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xxl * 2 },
  hero: { alignItems: 'center' },
  circleBig: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: COLORS.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  circleSmall: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.lg,
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.sm,
    maxWidth: 320,
  },
  card: {
    marginTop: SPACING.xxl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    ...SHADOW.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  label: { fontSize: 12, color: COLORS.textSecondary },
  value: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  total: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  divider: { height: 1, backgroundColor: COLORS.borderLight },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
  },
  tipText: { flex: 1, fontSize: 11, color: COLORS.primary, lineHeight: 16 },
});
