import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { ActionSheet } from '../../components/Sheets';
import { COLORS, ORDER_STATUS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatMoney, formatNumber, orderCode, timeAgo } from '../../lib/format';
import { Avatar, Badge, Chip, EmptyState, ProductImage, Screen } from '../../components/ui';

const STATUS_KEYS = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState(null);

  const orders = useMemo(
    () => [...state.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [state.orders]
  );

  const customers = state.users;

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.status !== 'cancelled');
    return {
      revenue: paid.reduce((sum, o) => sum + o.total, 0),
      units: paid.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0),
      open: orders.filter((o) => ['placed', 'processing', 'shipped'].includes(o.status)).length,
    };
  }, [orders]);

  const counts = useMemo(() => {
    const map = { all: orders.length };
    for (const key of STATUS_KEYS) map[key] = 0;
    for (const order of orders) map[order.status] = (map[order.status] || 0) + 1;
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = status === 'all' || order.status === status;
      if (!matchesStatus) return false;
      if (!term) return true;
      const customer = customers.find((u) => u.id === order.userId);
      return (
        orderCode(order.id).toLowerCase().includes(term) ||
        String(order.id).includes(term) ||
        (customer?.name || '').toLowerCase().includes(term) ||
        (customer?.email || '').toLowerCase().includes(term)
      );
    });
  }, [orders, customers, query, status]);

  const options = STATUS_KEYS.map((key) => {
    const meta = ORDER_STATUS[key];
    return {
      value: key,
      label: meta.label,
      icon: meta.icon,
      color: meta.color,
      current: editing?.status === key,
    };
  });

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Orders</Text>
          <Text style={styles.subtitle}>
            {formatNumber(orders.length)} orders · {formatMoney(stats.revenue, { compact: true })} revenue
          </Text>
        </View>
        <TouchableOpacity style={styles.storeBtn} onPress={() => router.push('/(tabs)')}>
          <Ionicons name="storefront-outline" size={15} color={COLORS.primary} />
          <Text style={styles.storeBtnText}>Store</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statRow}>
        <StatCard icon="cash-outline" color={COLORS.success} bg={COLORS.successSoft} label="Revenue" value={formatMoney(stats.revenue, { compact: true })} />
        <StatCard icon="hourglass-outline" color={COLORS.accent} bg={COLORS.accentSoft} label="Open" value={formatNumber(stats.open)} />
        <StatCard icon="cube-outline" color={COLORS.primary} bg={COLORS.primarySoft} label="Units" value={formatNumber(stats.units)} />
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={17} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search order code or customer..."
            placeholderTextColor={COLORS.textMuted}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.chipBlock}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {['all', ...STATUS_KEYS].map((item) => {
            const meta = ORDER_STATUS[item];
            return (
              <Chip
                key={item}
                label={`${meta?.label || 'All'} ${counts[item] || 0}`}
                active={status === item}
                tone={meta?.color || COLORS.text}
                onPress={() => setStatus(item)}
              />
            );
          })}
        </ScrollView>
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="No orders here"
          message="Try another status filter or search term."
          actionLabel="Clear filters"
          onAction={() => {
            setQuery('');
            setStatus('all');
          }}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const meta = ORDER_STATUS[item.status] || ORDER_STATUS.placed;
            const customer = customers.find((u) => u.id === item.userId);
            const units = item.items.reduce((sum, i) => sum + i.quantity, 0);
            return (
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.card}
                onPress={() => router.push(`/orders/${item.id}`)}
              >
                <View style={styles.cardTop}>
                  <View style={styles.orderIcon}>
                    <Ionicons name="receipt-outline" size={18} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.code}>{orderCode(item.id)}</Text>
                    <Text style={styles.time}>
                      {timeAgo(item.createdAt)} · {units} {units === 1 ? 'item' : 'items'}
                    </Text>
                  </View>
                  <Badge label={meta.label} color={meta.color} bg={meta.bg} />
                </View>

                <View style={styles.customerRow}>
                  <Avatar name={customer?.name || 'Guest'} color={customer?.avatarColor || COLORS.textMuted} size={28} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.customerName} numberOfLines={1}>{customer?.name || 'Guest checkout'}</Text>
                    <Text style={styles.customerEmail} numberOfLines={1}>{customer?.email || 'No account'}</Text>
                  </View>
                  <Text style={styles.total}>{formatMoney(item.total)}</Text>
                </View>

                <View style={styles.itemRow}>
                  {item.items.slice(0, 4).map((line) => (
                    <View key={`${item.id}-${line.productId}`} style={[styles.thumb, { backgroundColor: line.color || COLORS.surfaceAlt }]}> 
                      <ProductImage product={line} size={36} width={36} height={36} radius={7} />
                    </View>
                  ))}
                  {item.items.length > 4 ? (
                    <View style={[styles.thumb, styles.thumbMore]}>
                      <Text style={styles.thumbMoreText}>+{item.items.length - 4}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.itemsHint} numberOfLines={1}>
                    {item.items.map((line) => `${line.name} ×${line.quantity}`).join(', ')}
                  </Text>
                </View>

                <View style={styles.cardFooter}>
                  <TouchableOpacity
                    style={styles.detailBtn}
                    onPress={() => router.push(`/orders/${item.id}`)}
                  >
                    <Text style={styles.detailBtnText}>View details</Text>
                    <Ionicons name="arrow-forward" size={13} color={COLORS.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.statusBtn} onPress={() => setEditing(item)}>
                    <Ionicons name="swap-horizontal" size={14} color={COLORS.textInverse} />
                    <Text style={styles.statusBtnText}>Update status</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          }}
          ListFooterComponent={<View style={{ height: SPACING.xxl }} />}
        />
      )}

      <ActionSheet
        visible={Boolean(editing)}
        title={editing ? `Order ${orderCode(editing.id)}` : ''}
        options={options}
        onCancel={() => setEditing(null)}
        onSelect={(option) => {
          if (editing && option.value !== editing.status) {
            actions.setOrderStatus(editing.id, option.value);
            toast(`${orderCode(editing.id)} marked ${option.label.toLowerCase()}`, option.value === 'cancelled' ? 'info' : 'success');
          }
          setEditing(null);
        }}
      />
    </Screen>
  );
}

function StatCard({ icon, color, bg, label, value }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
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
  statRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.xl, marginTop: SPACING.lg },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.sm,
  },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  statValue: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },
  searchWrap: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 46,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    ...SHADOW.sm,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text, paddingVertical: 0 },
  chipBlock: { paddingVertical: SPACING.md },
  chipRow: { paddingHorizontal: SPACING.xl, gap: SPACING.sm },
  list: { paddingHorizontal: SPACING.xl },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  orderIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  time: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  customerName: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  customerEmail: { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },
  total: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.md },
  thumb: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbMore: { backgroundColor: COLORS.surfaceAlt },
  thumbMoreText: { fontSize: 9, fontWeight: '700', color: COLORS.textSecondary },
  itemsHint: { flex: 1, fontSize: 10, color: COLORS.textMuted, marginLeft: SPACING.xs },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  detailBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detailBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.text,
  },
  statusBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.textInverse },
});
