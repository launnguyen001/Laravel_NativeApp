import { useMemo } from 'react';
import { Dimensions, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, ORDER_STATUS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatMoney, formatNumber, formatShortDate, orderCode, timeAgo } from '../../lib/format';
import { Avatar, Badge, Button, ProductImage, ProgressBar, Screen } from '../../components/ui';

const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);

  const orders = state.orders;
  const products = state.products;
  const users = state.users;

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.status !== 'cancelled');
    const revenue = paid.reduce((sum, o) => sum + o.total, 0);
    const avg = paid.length ? revenue / paid.length : 0;
    const pending = orders.filter((o) => ['placed', 'processing'].includes(o.status)).length;
    const lowStock = products.filter((p) => p.stock <= 10);
    const units = paid.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
    return { revenue, avg, pending, lowStock, units, paid };
  }, [orders, products]);

  const week = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - i);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      const total = orders
        .filter((o) => o.status !== 'cancelled')
        .filter((o) => {
          const at = new Date(o.createdAt).getTime();
          return at >= day.getTime() && at < next.getTime();
        })
        .reduce((sum, o) => sum + o.total, 0);
      days.push({ date: day, total });
    }
    return days;
  }, [orders]);

  const maxDay = Math.max(...week.map((d) => d.total), 1);
  const recent = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.sold - a.sold).slice(0, 5),
    [products]
  );

  const statusCounts = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  }));

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Avatar name={user?.name || 'Admin'} color={COLORS.secondary} size={42} />
            <View>
              <Text style={styles.eyebrow}>Admin console</Text>
              <Text style={styles.title}>{user?.name?.split(' ')[0] || 'Admin'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.storeBtn} onPress={() => router.push('/(tabs)')}>
            <Ionicons name="storefront-outline" size={16} color={COLORS.primary} />
            <Text style={styles.storeBtnText}>Store</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLabel}>Gross revenue</Text>
              <Text style={styles.heroValue}>{formatMoney(stats.revenue)}</Text>
            </View>
            <Badge label="Last 7 days" color={COLORS.success} bg="rgba(16,185,129,0.15)" icon="calendar-outline" />
          </View>

          <View style={styles.chart}>
            {week.map((day) => (
              <View key={day.date.toISOString()} style={styles.chartCol}>
                <View style={styles.chartTrack}>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height: `${Math.max(4, (day.total / maxDay) * 100)}%`,
                        backgroundColor: day.total ? COLORS.textInverse : 'rgba(255,255,255,0.2)',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.chartLabel}>{formatShortDate(day.date).split(' ')[1]}</Text>
              </View>
            ))}
          </View>

          <View style={styles.heroFooter}>
            <HeroStat label="Orders" value={formatNumber(stats.paid.length)} />
            <View style={styles.heroDivider} />
            <HeroStat label="Units sold" value={formatNumber(stats.units)} />
            <View style={styles.heroDivider} />
            <HeroStat label="Avg. order" value={formatMoney(stats.avg)} />
          </View>
        </View>

        <View style={styles.quickGrid}>
          <QuickCard
            icon="time-outline"
            color={COLORS.accent}
            bg={COLORS.accentSoft}
            label="Needs attention"
            value={`${stats.pending} orders`}
            onPress={() => router.push('/(admin)/admin-orders')}
          />
          <QuickCard
            icon="alert-circle-outline"
            color={COLORS.danger}
            bg={COLORS.dangerSoft}
            label="Low stock"
            value={`${stats.lowStock.length} products`}
            onPress={() => router.push('/(admin)/products')}
          />
          <QuickCard
            icon="people-outline"
            color={COLORS.primary}
            bg={COLORS.primarySoft}
            label="Customers"
            value={`${users.filter((u) => u.role === 'user').length} accounts`}
            onPress={() => router.push('/(admin)/users')}
          />
          <QuickCard
            icon="cube-outline"
            color={COLORS.secondary}
            bg={COLORS.secondarySoft}
            label="Catalogue"
            value={`${products.length} products`}
            onPress={() => router.push('/(admin)/products')}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent orders</Text>
          <TouchableOpacity onPress={() => router.push('/(admin)/admin-orders')}>
            <Text style={styles.sectionLink}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          {recent.map((order, index) => {
            const status = ORDER_STATUS[order.status] || ORDER_STATUS.placed;
            const customer = users.find((u) => u.id === order.userId);
            return (
              <TouchableOpacity
                key={order.id}
                style={[styles.orderRow, index !== recent.length - 1 && styles.rowBorder]}
                onPress={() => router.push('/(admin)/admin-orders')}
              >
                <View style={styles.orderIcon}>
                  <Ionicons name="receipt-outline" size={17} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderCode}>{orderCode(order.id)}</Text>
                  <Text style={styles.orderMeta}>
                    {customer?.name || 'Guest'} · {timeAgo(order.createdAt)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text style={styles.orderTotal}>{formatMoney(order.total)}</Text>
                  <Badge label={status.label} color={status.color} bg={status.bg} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Order pipeline</Text>
          <Text style={styles.sectionHint}>{orders.length} total</Text>
        </View>

        <View style={styles.card}>
          {statusCounts.map((item) => {
            const meta = ORDER_STATUS[item.status];
            return (
              <View key={item.status} style={styles.pipelineRow}>
                <View style={[styles.pipelineDot, { backgroundColor: meta.color }]} />
                <Text style={styles.pipelineLabel}>{meta.label}</Text>
                <View style={{ flex: 1, marginHorizontal: SPACING.md }}>
                  <ProgressBar value={orders.length ? item.count / orders.length : 0} color={meta.color} height={5} />
                </View>
                <Text style={styles.pipelineCount}>{item.count}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Best sellers</Text>
          <TouchableOpacity onPress={() => router.push('/(admin)/products')}>
            <Text style={styles.sectionLink}>Manage</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          {topProducts.map((product, index) => (
            <View key={product.id} style={[styles.productRow, index !== topProducts.length - 1 && styles.rowBorder]}>
              <Text style={styles.rank}>{index + 1}</Text>
              <View style={[styles.productThumb, { backgroundColor: product.color }]}> 
                <ProductImage product={product} size={40} width={40} height={40} radius={8} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
                <Text style={styles.productMeta}>
                  {formatNumber(product.sold)} sold · {formatMoney(product.price)}
                </Text>
              </View>
              <Badge
                label={product.stock === 0 ? 'Sold out' : `${product.stock} left`}
                color={product.stock <= 10 ? COLORS.danger : COLORS.textSecondary}
                bg={product.stock <= 10 ? COLORS.dangerSoft : COLORS.surfaceAlt}
              />
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Low stock alerts</Text>
          <Badge label={`${stats.lowStock.length}`} color={COLORS.danger} bg={COLORS.dangerSoft} />
        </View>

        {stats.lowStock.length === 0 ? (
          <View style={styles.allGood}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            <Text style={styles.allGoodText}>Every product is comfortably in stock.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            {stats.lowStock.slice(0, 4).map((product, index) => (
              <View
                key={product.id}
                style={[styles.productRow, index !== Math.min(stats.lowStock.length, 4) - 1 && styles.rowBorder]}
              >
                <View style={[styles.productThumb, { backgroundColor: COLORS.dangerSoft }]}>
                  <Ionicons name="alert-outline" size={18} color={COLORS.danger} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
                  <Text style={styles.productMeta}>{product.category} · {formatMoney(product.price)}</Text>
                </View>
                <Button
                  label="Restock"
                  size="sm"
                  variant="soft"
                  onPress={() => {
                    actions.saveProduct({ ...product, stock: product.stock + 25 });
                    toast(`${product.name} restocked (+25)`);
                  }}
                />
              </View>
            ))}
          </View>
        )}

        <View style={styles.actions}>
          <Button
            label="New product"
            icon="add"
            onPress={() => router.push('/(admin)/product-form')}
            style={{ flex: 1 }}
          />
          <Button
            label="Manage orders"
            variant="outline"
            icon="receipt-outline"
            onPress={() => router.push('/(admin)/admin-orders')}
            style={{ flex: 1 }}
          />
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </Screen>
  );
}

function HeroStat({ label, value }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={styles.heroStatValue}>{value}</Text>
      <Text style={styles.heroStatLabel}>{label}</Text>
    </View>
  );
}

function QuickCard({ icon, color, bg, label, value, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.9} style={[styles.quickCard, { width: (width - SPACING.xl * 2 - SPACING.md) / 2 }]} onPress={onPress}>
      <View style={[styles.quickIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.quickValue}>{value}</Text>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: SPACING.md },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  eyebrow: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  storeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
  },
  storeBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  hero: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.text,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOW.lg,
  },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: SPACING.sm },
  heroLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)' },
  heroValue: { fontSize: 28, fontWeight: '800', color: COLORS.textInverse, marginTop: 2 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm, height: 92, marginTop: SPACING.lg },
  chartCol: { flex: 1, alignItems: 'center', gap: 6 },
  chartTrack: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  chartBar: { width: '100%', borderRadius: 5, minHeight: 4 },
  chartLabel: { fontSize: 9, color: 'rgba(255,255,255,0.5)' },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  heroStatValue: { fontSize: 14, fontWeight: '800', color: COLORS.textInverse },
  heroStatLabel: { fontSize: 9, color: 'rgba(255,255,255,0.55)', marginTop: 2 },
  heroDivider: { width: 1, height: 24, backgroundColor: 'rgba(255,255,255,0.12)' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.md },
  quickCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  quickIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  quickValue: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  quickLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xxl,
    marginBottom: SPACING.md,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  sectionLink: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  sectionHint: { fontSize: 10, color: COLORS.textMuted },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.lg, ...SHADOW.sm },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  orderRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.md },
  orderIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderCode: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  orderMeta: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  orderTotal: { fontSize: 12, fontWeight: '800', color: COLORS.text },
  pipelineRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm + 1 },
  pipelineDot: { width: 8, height: 8, borderRadius: 4 },
  pipelineLabel: { fontSize: 11, color: COLORS.textSecondary, width: 74 },
  pipelineCount: { fontSize: 11, fontWeight: '700', color: COLORS.text, width: 20, textAlign: 'right' },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.md },
  rank: { fontSize: 11, fontWeight: '800', color: COLORS.textMuted, width: 14 },
  productThumb: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productName: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  productMeta: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  allGood: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  allGoodText: { fontSize: 11, fontWeight: '600', color: COLORS.success },
  actions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.xxl },
});
