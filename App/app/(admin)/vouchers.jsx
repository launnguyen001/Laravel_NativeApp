import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, couponStatus, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { ConfirmDialog } from '../../components/Sheets';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatDate, formatMoney, formatNumber } from '../../lib/format';
import { Badge, Chip, EmptyState, Screen } from '../../components/ui';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'paused', label: 'Paused' },
  { key: 'expired', label: 'Expired' },
];

const STATUS_META = {
  active: { label: 'Active', color: COLORS.success, bg: COLORS.successSoft },
  paused: { label: 'Paused', color: COLORS.textSecondary, bg: COLORS.surfaceAlt },
  expired: { label: 'Expired', color: COLORS.danger, bg: COLORS.dangerSoft },
  used: { label: 'Used up', color: COLORS.accent, bg: COLORS.accentSoft },
};

function valueLabel(coupon) {
  if (coupon.type === 'shipping') return 'Free shipping';
  if (coupon.type === 'fixed') return `${formatMoney(coupon.value)} off`;
  return `${coupon.value}% off`;
}

function isEnded(coupon) {
  return ['expired', 'used'].includes(couponStatus(coupon));
}

export default function AdminVouchers() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const [filter, setFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);

  const coupons = state.coupons;
  const redemptions = coupons.reduce((sum, coupon) => sum + (coupon.usedCount || 0), 0);

  const counts = useMemo(
    () => ({
      all: coupons.length,
      active: coupons.filter((coupon) => couponStatus(coupon) === 'active').length,
      paused: coupons.filter((coupon) => couponStatus(coupon) === 'paused').length,
      expired: coupons.filter(isEnded).length,
    }),
    [coupons]
  );

  const filtered = useMemo(() => {
    return coupons
      .filter((coupon) => {
        if (filter === 'all') return true;
        const status = couponStatus(coupon);
        return filter === 'expired' ? ['expired', 'used'].includes(status) : status === filter;
      })
      .sort((a, b) => {
        const aActive = couponStatus(a) === 'active' ? 0 : 1;
        const bActive = couponStatus(b) === 'active' ? 0 : 1;
        return aActive - bActive || a.code.localeCompare(b.code);
      });
  }, [coupons, filter]);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Vouchers</Text>
            <Text style={styles.subtitle}>
              {coupons.length} codes · {counts.active} active · {formatNumber(redemptions)} redemptions
            </Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/(admin)/voucher-form')}>
            <Ionicons name="add" size={17} color={COLORS.textInverse} />
            <Text style={styles.addBtnText}>Add voucher</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsCard}>
          <Stat label="Active" value={formatNumber(counts.active)} color={COLORS.success} />
          <View style={styles.statDivider} />
          <Stat label="Paused" value={formatNumber(counts.paused)} color={COLORS.textSecondary} />
          <View style={styles.statDivider} />
          <Stat label="Ended" value={formatNumber(counts.expired)} color={COLORS.danger} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((item) => (
            <Chip
              key={item.key}
              label={`${item.label} ${counts[item.key] || 0}`}
              active={filter === item.key}
              onPress={() => setFilter(item.key)}
            />
          ))}
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState
            icon="pricetags-outline"
            title={coupons.length ? 'No vouchers match' : 'No vouchers yet'}
            message={
              coupons.length
                ? 'Try another status filter.'
                : 'Create your first voucher to run a promotion.'
            }
            actionLabel={coupons.length ? 'Reset filter' : 'Add voucher'}
            onAction={() =>
              coupons.length ? setFilter('all') : router.push('/(admin)/voucher-form')
            }
          />
        ) : (
          filtered.map((coupon) => {
            const status = couponStatus(coupon);
            const meta = STATUS_META[status] || STATUS_META.paused;
            const expired = coupon.expiresAt
              ? new Date(coupon.expiresAt).getTime() < Date.now()
              : false;
            const usedUp = coupon.usageLimit
              ? (coupon.usedCount || 0) >= coupon.usageLimit
              : false;
            const showToggle = !expired && !usedUp;
            return (
              <View key={coupon.id || coupon.code} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.iconBox}>
                    <Ionicons name="pricetag-outline" size={19} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.codeRow}>
                      <Text style={styles.code}>{coupon.code}</Text>
                      <Badge
                        label={valueLabel(coupon)}
                        color={COLORS.success}
                        bg={COLORS.successSoft}
                      />
                    </View>
                    <Text style={styles.label} numberOfLines={2}>
                      {coupon.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="cart-outline" size={12} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>
                      {coupon.minSpend
                        ? `Min. ${formatMoney(coupon.minSpend)}`
                        : 'No minimum'}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={12} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>
                      {coupon.expiresAt ? `Expires ${formatDate(coupon.expiresAt)}` : 'No expiry'}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="repeat-outline" size={12} color={COLORS.textMuted} />
                    <Text style={styles.metaText}>{formatNumber(coupon.usedCount || 0)} used</Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <Badge label={meta.label} color={meta.color} bg={meta.bg} />
                  <View style={styles.actions}>
                    {showToggle ? (
                      <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => {
                          actions.toggleCoupon(coupon.id);
                          toast(
                            coupon.active ? `${coupon.code} paused` : `${coupon.code} activated`,
                            'info'
                          );
                        }}
                      >
                        <Ionicons
                          name={coupon.active ? 'pause-outline' : 'play-outline'}
                          size={16}
                          color={COLORS.primary}
                        />
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity
                      style={styles.iconBtn}
                      onPress={() =>
                        router.push({
                          pathname: '/(admin)/voucher-form',
                          params: { id: coupon.id },
                        })
                      }
                    >
                      <Ionicons name="create-outline" size={16} color={COLORS.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconBtn, styles.deleteBtn]}
                      onPress={() => setPendingDelete(coupon)}
                    >
                      <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <ConfirmDialog
        visible={Boolean(pendingDelete)}
        title="Delete voucher?"
        message={
          pendingDelete
            ? `${pendingDelete.code} will stop working immediately and be removed from the list.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          actions.deleteCoupon(pendingDelete.id);
          toast(`${pendingDelete.code} deleted`, 'info');
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </Screen>
  );
}

function Stat({ label, value, color }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, color && { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingTop: SPACING.md,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    ...SHADOW.sm,
  },
  addBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.textInverse },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    ...SHADOW.sm,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  statDivider: { width: 1, height: 26, backgroundColor: COLORS.borderLight },
  filterRow: { gap: SPACING.sm, paddingVertical: SPACING.md },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
    ...SHADOW.sm,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  code: { fontSize: 15, fontWeight: '800', color: COLORS.text, letterSpacing: 0.5 },
  label: { fontSize: 11, color: COLORS.textSecondary, marginTop: 3, lineHeight: 16 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 10, color: COLORS.textMuted },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: { backgroundColor: COLORS.dangerSoft },
});
