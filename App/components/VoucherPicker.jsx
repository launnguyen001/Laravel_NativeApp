import { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from './Typography';
import { Ionicons } from '@expo/vector-icons';
import { actions, selectors, useApp } from '../lib/store';
import { useToast } from './Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { formatMoney } from '../lib/format';
import { Badge, Button } from './ui';

function valueLabel(coupon) {
  if (coupon.type === 'shipping') return 'Free shipping';
  if (coupon.type === 'fixed') return `${formatMoney(coupon.value)} off`;
  return `${coupon.value}% off`;
}

export default function VoucherPicker({ style }) {
  const state = useApp();
  const toast = useToast();
  const coupon = selectors.activeCoupon(state);
  const subtotal = selectors.cartSubtotal(state);
  const available = [...selectors.availableCoupons(state)].sort((a, b) => a.minSpend - b.minSpend);
  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);

  const apply = async (value) => {
    if (!String(value || '').trim()) return;
    setApplying(true);
    try {
      const result = await actions.applyCoupon(value);
      toast(result.message, result.ok ? 'success' : 'error');
      if (result.ok) setCode('');
    } finally {
      setApplying(false);
    }
  };

  return (
    <View style={[styles.card, style]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="pricetag-outline" size={16} color={COLORS.primary} />
          <Text style={styles.title}>Vouchers</Text>
        </View>
        <Badge label={`${available.length} available`} />
      </View>

      {coupon ? (
        <View style={styles.applied}>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
          <View style={{ flex: 1 }}>
            <Text style={styles.appliedCode}>{coupon.code}</Text>
            <Text style={styles.appliedLabel}>{coupon.label}</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              actions.clearCoupon();
              toast('Coupon removed', 'info');
            }}
          >
            <Text style={styles.remove}>Remove</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={setCode}
            placeholder="Enter voucher code"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="characters"
            onSubmitEditing={() => apply(code)}
          />
          <Button
            label="Apply"
            size="sm"
            onPress={() => apply(code)}
            loading={applying}
            style={{ paddingHorizontal: SPACING.lg }}
          />
        </View>
      )}

      {available.length ? (
        <>
          <Text style={styles.sectionLabel}>Available vouchers</Text>
          <View style={{ gap: SPACING.sm }}>
            {available.map((item) => {
              const applied = coupon?.code === item.code;
              const eligible = subtotal >= item.minSpend;
              const missing = Math.max(0, item.minSpend - subtotal);
              return (
                <TouchableOpacity
                  key={item.id || item.code}
                  activeOpacity={0.85}
                  disabled={applied || !eligible || applying}
                  onPress={() => apply(item.code)}
                  style={[styles.voucher, applied && styles.voucherApplied]}
                >
                  <View style={styles.voucherIcon}>
                    <Ionicons name="ticket-outline" size={17} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.voucherTop}>
                      <Text style={styles.voucherCode}>{item.code}</Text>
                      <Badge
                        label={valueLabel(item)}
                        color={COLORS.success}
                        bg={COLORS.successSoft}
                      />
                    </View>
                    <Text style={styles.voucherLabel} numberOfLines={2}>
                      {item.label}
                    </Text>
                    <Text style={styles.voucherMeta}>
                      {item.minSpend
                        ? `Min. ${formatMoney(item.minSpend)}`
                        : 'No minimum'}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.action,
                      applied && { color: COLORS.success },
                      !eligible && !applied && { color: COLORS.textMuted },
                    ]}
                  >
                    {applied
                      ? 'Applied'
                      : eligible
                        ? 'Apply'
                        : `Spend ${formatMoney(missing)} more`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      ) : (
        <Text style={styles.empty}>No vouchers available right now.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  input: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 13,
    color: COLORS.text,
  },
  applied: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  appliedCode: { fontSize: 13, fontWeight: '800', color: COLORS.success },
  appliedLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  remove: { fontSize: 11, fontWeight: '700', color: COLORS.danger },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  voucher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  voucherApplied: { borderColor: COLORS.success, backgroundColor: COLORS.successSoft },
  voucherIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voucherTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  voucherCode: { fontSize: 12, fontWeight: '800', color: COLORS.text, letterSpacing: 0.3 },
  voucherLabel: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2, lineHeight: 14 },
  voucherMeta: { fontSize: 9, color: COLORS.textMuted, marginTop: 2 },
  action: { fontSize: 10, fontWeight: '700', color: COLORS.primary, textAlign: 'right', maxWidth: 78 },
  empty: { fontSize: 11, color: COLORS.textMuted, marginTop: SPACING.md },
});
