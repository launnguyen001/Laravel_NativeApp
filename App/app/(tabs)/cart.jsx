import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, computeTotals, FREE_SHIPPING_THRESHOLD, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import VoucherPicker from '../../components/VoucherPicker';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatMoney } from '../../lib/format';
import {
  Badge,
  Button,
  EmptyState,
  ProductImage,
  ProgressBar,
  QuantityStepper,
  Screen,
} from '../../components/ui';

export default function CartScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const lines = selectors.cartLines(state);
  const totals = computeTotals(state, { shippingMethod: 'standard' });
  const coupon = selectors.activeCoupon(state);

  const checkout = () => {
    if (!selectors.user(state)) {
      toast('Sign in to continue to checkout', 'info');
      router.push('/login');
      return;
    }
    router.push('/checkout');
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My cart</Text>
          <Text style={styles.subtitle}>
            {lines.length ? `${lines.length} item${lines.length > 1 ? 's' : ''} · ${formatMoney(totals.subtotal)}` : 'Nothing here yet'}
          </Text>
        </View>
        {lines.length ? (
          <TouchableOpacity onPress={() => { actions.clearCart(); toast('Cart cleared', 'info'); }}>
            <Text style={styles.clear}>Clear</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {lines.length === 0 ? (
        <EmptyState
          icon="cart-outline"
          title="Your cart is empty"
          message={`Browse the catalogue and add something you love. Free shipping over ${formatMoney(FREE_SHIPPING_THRESHOLD)}.`}
          actionLabel="Start shopping"
          onAction={() => router.push('/(tabs)/categories')}
        />
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            {totals.subtotal < FREE_SHIPPING_THRESHOLD ? (
              <View style={styles.shippingCard}>
                <View style={styles.shippingRow}>
                  <Ionicons name="rocket-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.shippingText}>
                    Add {formatMoney(FREE_SHIPPING_THRESHOLD - totals.subtotal)} more for free shipping
                  </Text>
                </View>
                <ProgressBar value={totals.subtotal / FREE_SHIPPING_THRESHOLD} height={5} />
              </View>
            ) : (
              <View style={[styles.shippingCard, { backgroundColor: COLORS.successSoft }]}>
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                <Text style={[styles.shippingText, { color: COLORS.success }]}>You unlocked free standard shipping</Text>
              </View>
            )}

            <View style={styles.list}>
              {lines.map((line) => (
                <View key={`${line.productId}-${line.skuId || 'default'}-${(line.skuOptionIds || []).join('-')}`} style={styles.item}>
                  <TouchableOpacity onPress={() => router.push(`/product/${line.productId}`)}>
                    <ProductImage product={line.product} size={76} />
                  </TouchableOpacity>
                  <View style={styles.itemBody}>
                    <View style={styles.itemTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemBrand}>{line.product.brand}</Text>
                        <Text style={styles.itemName} numberOfLines={2}>
                          {line.product.name}
                        </Text>
                        {line.sku ? <Text style={styles.itemBrand}>{line.sku}</Text> : null}
                        {Object.values(line.variant || {}).length ? <Text style={styles.itemBrand}>{Object.values(line.variant).join(' · ')}</Text> : null}
                        {line.selectedOptions?.map((option) => <Text key={option.id} style={styles.itemBrand}>{option.group_label}: {option.value}{Number(option.extend_price) ? ` (+${formatMoney(option.extend_price)})` : ''}</Text>)}
                      </View>
                      <TouchableOpacity onPress={() => actions.removeFromCart(line.productId, line.skuId, line.skuOptionIds)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={17} color={COLORS.textMuted} />
                      </TouchableOpacity>
                    </View>
                    {line.stock <= 5 ? (
                      <Badge label={`Only ${line.stock} left`} color={COLORS.danger} bg={COLORS.dangerSoft} />
                    ) : null}
                    <View style={styles.itemBottom}>
                      <Text style={styles.itemPrice}>{formatMoney(line.unitPrice)}</Text>
                      <QuantityStepper
                        value={line.quantity}
                        max={line.stock}
                        onChange={(qty) => actions.setQuantity(line.productId, qty, line.skuId, line.skuOptionIds)}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>

            <VoucherPicker style={{ marginTop: SPACING.lg }} />

            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Order summary</Text>
              <SummaryRow label={`Subtotal (${lines.length})`} value={formatMoney(totals.subtotal)} />
              {totals.discount > 0 ? (
                <SummaryRow label={`Discount (${coupon?.code})`} value={`-${formatMoney(totals.discount)}`} accent={COLORS.success} />
              ) : null}
              <SummaryRow label="Shipping" value={totals.shipping === 0 ? 'Free' : formatMoney(totals.shipping)} accent={totals.shipping === 0 ? COLORS.success : undefined} />
              <SummaryRow label="Tax (8%)" value={formatMoney(totals.tax)} />
              <View style={styles.summaryDivider} />
              <View style={styles.summaryTotalRow}>
                <Text style={styles.summaryTotalLabel}>Total</Text>
                <Text style={styles.summaryTotalValue}>{formatMoney(totals.total)}</Text>
              </View>
            </View>

            <View style={{ height: 110 }} />
          </ScrollView>

          <View style={styles.checkoutBar}>
            <View>
              <Text style={styles.checkoutLabel}>Total</Text>
              <Text style={styles.checkoutTotal}>{formatMoney(totals.total)}</Text>
            </View>
            <Button label="Checkout" icon="arrow-forward" iconRight="arrow-forward" onPress={checkout} style={{ flex: 1, maxWidth: 220 }} />
          </View>
        </>
      )}
    </Screen>
  );
}

function SummaryRow({ label, value, accent }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, accent && { color: accent }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  clear: { fontSize: 13, fontWeight: '600', color: COLORS.danger },
  content: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.sm },
  shippingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primarySoft,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    flexWrap: 'wrap',
  },
  shippingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  shippingText: { fontSize: 11, fontWeight: '600', color: COLORS.primary, flex: 1 },
  list: { marginTop: SPACING.lg, gap: SPACING.md },
  item: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.sm,
  },
  itemBody: { flex: 1, gap: 4 },
  itemTop: { flexDirection: 'row', gap: SPACING.sm },
  itemBrand: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  itemName: { fontSize: 13, fontWeight: '600', color: COLORS.text, lineHeight: 17, marginTop: 1 },
  itemBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xs },
  itemPrice: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  summary: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  summaryTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { fontSize: 12, color: COLORS.textSecondary },
  summaryValue: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  summaryDivider: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: SPACING.sm },
  summaryTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryTotalLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  summaryTotalValue: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  checkoutBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    ...SHADOW.lg,
  },
  checkoutLabel: { fontSize: 11, color: COLORS.textMuted },
  checkoutTotal: { fontSize: 18, fontWeight: '800', color: COLORS.text },
});
