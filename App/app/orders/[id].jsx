import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, ORDER_STATUS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatDate, formatMoney, formatTime, orderCode } from '../../lib/format';
import { Badge, Button, EmptyState, ProductImage, Screen, ScreenHeader } from '../../components/ui';

const FLOW = ['placed', 'processing', 'shipped', 'delivered'];

const FLOW_COPY = {
  placed: { title: 'Order placed', text: 'We received your order and payment.' },
  processing: { title: 'Preparing your parcel', text: 'Our warehouse is packing your items.' },
  shipped: { title: 'On the way', text: 'Handed to the courier. Tracking is live.' },
  delivered: { title: 'Delivered', text: 'Left at the front door. Enjoy!' },
  cancelled: { title: 'Cancelled', text: 'This order was cancelled and refunded.' },
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const order = selectors.order(state, id);

  if (!order) {
    return (
      <Screen>
        <ScreenHeader title="Order details" />
        <EmptyState icon="alert-circle-outline" title="Order not found" actionLabel="My orders" onAction={() => router.replace('/orders')} />
      </Screen>
    );
  }

  const status = ORDER_STATUS[order.status] || ORDER_STATUS.placed;
  const currentIndex = FLOW.indexOf(order.status);
  const cancelled = order.status === 'cancelled';
  const timeline = cancelled ? [{ status: 'cancelled', at: order.timeline[order.timeline.length - 1]?.at }] : order.timeline;

  return (
    <Screen>
      <ScreenHeader
        title={orderCode(order.id)}
        subtitle={`Placed ${formatDate(order.createdAt)}`}
        right={<Badge label={status.label} color={status.color} bg={status.bg} icon={status.icon} />}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.statusCard}>
          <View style={[styles.statusIcon, { backgroundColor: status.bg }]}>
            <Ionicons name={status.icon} size={26} color={status.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.statusTitle}>{FLOW_COPY[order.status]?.title || status.label}</Text>
            <Text style={styles.statusText}>{FLOW_COPY[order.status]?.text}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{cancelled ? 'Timeline' : 'Tracking timeline'}</Text>
          {timeline.map((step, index) => {
            const meta = ORDER_STATUS[step.status] || ORDER_STATUS.placed;
            const isLast = index === timeline.length - 1;
            return (
              <View key={`${step.status}-${index}`} style={styles.stepRow}>
                <View style={styles.stepRail}>
                  <View style={[styles.stepDot, { backgroundColor: isLast ? meta.color : COLORS.surfaceAlt, borderColor: meta.color }]}>
                    {isLast ? <Ionicons name="checkmark" size={10} color={COLORS.textInverse} /> : null}
                  </View>
                  {!isLast ? <View style={[styles.stepLine, { backgroundColor: meta.color }]} /> : null}
                </View>
                <View style={styles.stepBody}>
                  <Text style={styles.stepTitle}>{meta.label}</Text>
                  <Text style={styles.stepTime}>
                    {formatDate(step.at)} · {formatTime(step.at)}
                  </Text>
                </View>
              </View>
            );
          })}
          {!cancelled && currentIndex < FLOW.length - 1 ? (
            <View style={styles.nextStep}>
              <Ionicons name="time-outline" size={14} color={COLORS.primary} />
              <Text style={styles.nextText}>
                Next: {FLOW_COPY[FLOW[currentIndex + 1]]?.title || 'Delivery'}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items ({order.items.length})</Text>
          {order.items.map((item, index) => (
            <View key={`${item.productId}-${index}`} style={styles.itemRow}>
              <View style={[styles.thumb, { backgroundColor: item.color }]}>
                <ProductImage product={item} size={48} width={48} height={48} radius={8} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.sku ? `${item.sku} · ` : ''}Qty {item.quantity} · {formatMoney(item.price)} each
                </Text>
                {item.selectedOptions?.map((option) => <Text key={option.id} style={styles.itemMeta}>{option.group_label}: {option.value}{Number(option.extend_price) ? ` (+${formatMoney(option.extend_price)})` : ''}</Text>)}
              </View>
              <Text style={styles.itemPrice}>{formatMoney(item.price * item.quantity)}</Text>
            </View>
          ))}
          <Button
            label="Buy these again"
            variant="soft"
            size="sm"
            icon="repeat-outline"
            onPress={() => {
              actions.reorder(order.id);
              toast('Items added to your cart');
              router.push('/(tabs)/cart');
            }}
            style={{ marginTop: SPACING.md }}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery address</Text>
          <Text style={styles.addressName}>{order.address?.name}</Text>
          <Text style={styles.addressText}>
            {order.address?.line1}
            {order.address?.line2 ? `, ${order.address.line2}` : ''}
          </Text>
          <Text style={styles.addressText}>
            {order.address?.city}, {order.address?.state} {order.address?.zip}
          </Text>
          <Text style={styles.addressText}>{order.address?.phone}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment summary</Text>
          <Row label="Subtotal" value={formatMoney(order.subtotal)} />
          {order.discount ? <Row label="Discount" value={`-${formatMoney(order.discount)}`} accent={COLORS.success} /> : null}
          <Row label="Shipping" value={order.shipping ? formatMoney(order.shipping) : 'Free'} />
          <Row label="Tax" value={formatMoney(order.tax)} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatMoney(order.total)}</Text>
          </View>
          <View style={styles.paymentRow}>
            <Ionicons name="card-outline" size={15} color={COLORS.textSecondary} />
            <Text style={styles.paymentText}>{order.payment}</Text>
          </View>
        </View>

        {order.note ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Delivery note</Text>
            <Text style={styles.addressText}>{order.note}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          {['placed', 'processing'].includes(order.status) ? (
            <Button
              label="Cancel order"
              variant="outline"
              onPress={() => {
                actions.cancelOrder(order.id);
                toast('Order cancelled · refund on the way', 'info');
              }}
              style={{ flex: 1 }}
            />
          ) : null}
          <Button label="Get help" variant="soft" icon="chatbubble-outline" onPress={() => router.push('/support')} style={{ flex: 1 }} />
        </View>
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </Screen>
  );
}

function Row({ label, value, accent }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, accent && { color: accent }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  statusIcon: { width: 48, height: 48, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  statusTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  statusText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2, lineHeight: 16 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.md,
    ...SHADOW.sm,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  stepRow: { flexDirection: 'row', gap: SPACING.md },
  stepRail: { alignItems: 'center', width: 18 },
  stepDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLine: { width: 2, flex: 1, minHeight: 22, opacity: 0.35 },
  stepBody: { flex: 1, paddingBottom: SPACING.lg },
  stepTitle: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  stepTime: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  nextStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  nextText: { fontSize: 11, fontWeight: '600', color: COLORS.primary },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
  thumb: { width: 52, height: 52, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  itemName: { fontSize: 12, fontWeight: '600', color: COLORS.text, lineHeight: 17 },
  itemMeta: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  itemPrice: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  addressName: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  addressText: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 17 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  rowLabel: { fontSize: 12, color: COLORS.textSecondary },
  rowValue: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  totalValue: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  paymentRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: SPACING.md },
  paymentText: { fontSize: 11, color: COLORS.textSecondary },
  actions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
});
