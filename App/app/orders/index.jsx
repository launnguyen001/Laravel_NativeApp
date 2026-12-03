import { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, ORDER_STATUS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatDate, formatMoney, orderCode } from '../../lib/format';
import { Badge, Button, EmptyState, ProductImage, Screen, ScreenHeader } from '../../components/ui';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function OrdersScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const orders = selectors.orders(state);
  const [tab, setTab] = useState('all');

  const filtered = orders.filter((order) => {
    if (tab === 'all') return true;
    if (tab === 'active') return ['placed', 'processing', 'shipped'].includes(order.status);
    return order.status === tab;
  });

  return (
    <Screen>
      <ScreenHeader
        title="My orders"
        subtitle={`${orders.length} orders in total`}
        right={
          <TouchableOpacity onPress={() => router.push('/(tabs)/cart')}>
            <Ionicons name="cart-outline" size={21} color={COLORS.text} />
          </TouchableOpacity>
        }
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {TABS.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[styles.tab, tab === option.key && styles.tabActive]}
            onPress={() => setTab(option.key)}
          >
            <Text style={[styles.tabText, tab === option.key && styles.tabTextActive]}>{option.label}</Text>
            {option.key !== 'all' ? (
              <View style={[styles.tabCount, tab === option.key && styles.tabCountActive]}>
                <Text style={[styles.tabCountText, tab === option.key && { color: COLORS.text }]}>
                  {orders.filter((o) => (option.key === 'active' ? ['placed', 'processing', 'shipped'].includes(o.status) : o.status === option.key)).length}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="No orders here"
          message="When you place an order it will show up in this list."
          actionLabel="Start shopping"
          onAction={() => router.push('/(tabs)')}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {filtered.map((order) => {
            const status = ORDER_STATUS[order.status] || ORDER_STATUS.placed;
            return (
              <TouchableOpacity
                key={order.id}
                activeOpacity={0.9}
                style={styles.card}
                onPress={() => router.push(`/orders/${order.id}`)}
              >
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.code}>{orderCode(order.id)}</Text>
                    <Text style={styles.date}>{formatDate(order.createdAt)}</Text>
                  </View>
                  <Badge label={status.label} color={status.color} bg={status.bg} icon={status.icon} />
                </View>

                <View style={styles.itemsRow}>
                  {order.items.slice(0, 3).map((item, index) => (
                    <View key={`${item.productId}-${index}`} style={[styles.thumb, { backgroundColor: item.color }]}>
                      <ProductImage product={item} size={48} width={48} height={48} radius={8} />
                    </View>
                  ))}
                  {order.items.length > 3 ? (
                    <View style={[styles.thumb, { backgroundColor: COLORS.surfaceAlt }]}>
                      <Text style={styles.moreText}>+{order.items.length - 3}</Text>
                    </View>
                  ) : null}
                  <View style={styles.itemsText}>
                    <Text style={styles.itemsTitle} numberOfLines={1}>
                      {order.items[0]?.name}
                      {order.items.length > 1 ? ` +${order.items.length - 1} more` : ''}
                    </Text>
                    <Text style={styles.itemsMeta}>{order.items.reduce((sum, i) => sum + i.quantity, 0)} items · {order.payment}</Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.total}>{formatMoney(order.total)}</Text>
                  <View style={styles.footerActions}>
                    {['placed', 'processing'].includes(order.status) ? (
                      <Button
                        label="Cancel"
                        size="sm"
                        variant="dangerSoft"
                        onPress={() => {
                          actions.cancelOrder(order.id);
                          toast('Order cancelled', 'info');
                        }}
                      />
                    ) : (
                      <Button
                        label="Buy again"
                        size="sm"
                        variant="soft"
                        onPress={() => {
                          actions.reorder(order.id);
                          toast('Items added to cart');
                        }}
                      />
                    )}
                    <Button label="Details" size="sm" onPress={() => router.push(`/orders/${order.id}`)} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
          <View style={{ height: SPACING.xxl }} />
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: { paddingHorizontal: SPACING.xl, gap: SPACING.sm, paddingBottom: SPACING.md },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  tabText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.textInverse },
  tabCount: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabCountActive: { backgroundColor: COLORS.surface },
  tabCountText: { fontSize: 9, fontWeight: '700', color: COLORS.textMuted },
  content: { paddingHorizontal: SPACING.xl },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  code: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  date: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  itemsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md },
  thumb: { width: 44, height: 44, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  moreText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  itemsText: { flex: 1, marginLeft: SPACING.xs },
  itemsTitle: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  itemsMeta: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  total: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  footerActions: { flexDirection: 'row', gap: SPACING.sm },
});
