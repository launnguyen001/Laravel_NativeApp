import { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, computeTotals, EXPRESS_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD, selectors, STANDARD_SHIPPING_FEE, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import VoucherPicker from '../components/VoucherPicker';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { formatMoney } from '../lib/format';
import { Badge, Button, EmptyState, ProductImage, Screen, ScreenHeader } from '../components/ui';

const SHIPPING_OPTIONS = [
  { key: 'standard', label: 'Standard delivery', sub: '2 – 4 business days', price: STANDARD_SHIPPING_FEE },
  { key: 'express', label: 'Express delivery', sub: 'Tomorrow before 12pm', price: EXPRESS_SHIPPING_FEE },
  { key: 'pickup', label: 'Store pickup', sub: 'Ready in 2 hours · 1280 Market St', price: 0 },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const addresses = selectors.addresses(state);
  const cards = selectors.cards(state);
  const lines = selectors.cartLines(state);
  const coupon = selectors.activeCoupon(state);

  const [addressId, setAddressId] = useState(selectors.defaultAddress(state)?.id || addresses[0]?.id);
  const [paymentId, setPaymentId] = useState(selectors.defaultCard(state)?.id || cards[0]?.id || 'cod');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(false);

  const totals = computeTotals(state, { shippingMethod });

  if (!user) {
    return (
      <Screen>
        <ScreenHeader title="Checkout" />
        <EmptyState
          icon="lock-closed-outline"
          title="Sign in to checkout"
          message="We keep your addresses and order history tied to your account."
          actionLabel="Sign in"
          onAction={() => router.push('/login')}
        />
      </Screen>
    );
  }

  if (!lines.length) {
    return (
      <Screen>
        <ScreenHeader title="Checkout" />
        <EmptyState
          icon="cart-outline"
          title="Your cart is empty"
          message="Add a few products before checking out."
          actionLabel="Browse products"
          onAction={() => router.replace('/(tabs)/categories')}
        />
      </Screen>
    );
  }

  const address = addresses.find((a) => a.id === addressId) || addresses[0];
  const card = cards.find((c) => c.id === paymentId);
  const paymentLabel = paymentId === 'cod' ? 'Cash on delivery' : card ? `${card.brand} •••• ${card.last4}` : 'Cash on delivery';

  const placeOrder = async () => {
    if (!address) {
      toast('Please add a delivery address first', 'error');
      router.push('/addresses');
      return;
    }
    setPlacing(true);
    try {
      const order = await actions.placeOrder({
        address,
        payment: paymentLabel,
        shippingMethod,
        note,
      });
      toast('Order placed successfully');
      router.replace({ pathname: '/order-success', params: { id: order.id } });
    } catch (error) {
      toast(error.message || 'Could not place the order', 'error');
      setPlacing(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Checkout" subtitle={`${lines.length} items · secure payment`} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery address</Text>
            <TouchableOpacity onPress={() => router.push('/addresses')}>
              <Text style={styles.link}>Manage</Text>
            </TouchableOpacity>
          </View>

          {addresses.length === 0 ? (
            <TouchableOpacity style={styles.addAddress} onPress={() => router.push('/addresses')}>
              <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
              <Text style={styles.addAddressText}>Add a delivery address</Text>
            </TouchableOpacity>
          ) : (
            addresses.map((item) => {
              const active = item.id === (address?.id || addressId);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.optionCard, active && styles.optionCardActive]}
                  onPress={() => setAddressId(item.id)}
                >
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active ? <View style={styles.radioDot} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.optionTop}>
                      <Text style={styles.optionTitle}>{item.label}</Text>
                      {item.isDefault ? <Badge label="Default" /> : null}
                    </View>
                    <Text style={styles.optionText}>{item.name} · {item.phone}</Text>
                    <Text style={styles.optionText}>
                      {item.line1}{item.line2 ? `, ${item.line2}` : ''}, {item.city}, {item.state} {item.zip}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping method</Text>
          <View style={{ gap: SPACING.sm, marginTop: SPACING.md }}>
            {SHIPPING_OPTIONS.map((option) => {
              const active = shippingMethod === option.key;
              const isFree = totals.subtotal >= FREE_SHIPPING_THRESHOLD && option.key === 'standard';
              return (
                <TouchableOpacity
                  key={option.key}
                  style={[styles.optionCard, active && styles.optionCardActive]}
                  onPress={() => setShippingMethod(option.key)}
                >
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active ? <View style={styles.radioDot} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>{option.label}</Text>
                    <Text style={styles.optionText}>{option.sub}</Text>
                  </View>
                  <Text style={styles.optionPrice}>{isFree || option.price === 0 ? 'Free' : formatMoney(option.price)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Payment</Text>
            <TouchableOpacity onPress={() => router.push('/payment')}>
              <Text style={styles.link}>Manage</Text>
            </TouchableOpacity>
          </View>
          <View style={{ gap: SPACING.sm, marginTop: SPACING.md }}>
            {cards.map((item) => {
              const active = paymentId === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.optionCard, active && styles.optionCardActive]}
                  onPress={() => setPaymentId(item.id)}
                >
                  <View style={[styles.cardIcon, { backgroundColor: item.color }]}>
                    <Ionicons name="card" size={16} color={COLORS.textInverse} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>{item.brand} •••• {item.last4}</Text>
                    <Text style={styles.optionText}>Expires {item.expiry} · {item.holder}</Text>
                  </View>
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active ? <View style={styles.radioDot} /> : null}
                  </View>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={[styles.optionCard, paymentId === 'cod' && styles.optionCardActive]}
              onPress={() => setPaymentId('cod')}
            >
              <View style={[styles.cardIcon, { backgroundColor: COLORS.success }]}>
                <Ionicons name="cash-outline" size={16} color={COLORS.textInverse} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionTitle}>Cash on delivery</Text>
                <Text style={styles.optionText}>Pay the courier when it arrives</Text>
              </View>
              <View style={[styles.radio, paymentId === 'cod' && styles.radioActive]}>
                {paymentId === 'cod' ? <View style={styles.radioDot} /> : null}
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order note</Text>
          <TextInput
            style={styles.noteInput}
            value={note}
            onChangeText={setNote}
            placeholder="Delivery instructions, gift message..."
            placeholderTextColor={COLORS.textMuted}
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your items</Text>
          <View style={{ gap: SPACING.md, marginTop: SPACING.md }}>
            {lines.map((line) => (
              <View key={`${line.productId}-${line.skuId || 'default'}`} style={styles.itemRow}>
                <ProductImage product={line.product} size={52} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={1}>{line.product.name}</Text>
                  <Text style={styles.itemMeta}>Qty {line.quantity} · {line.sku || line.product.brand}</Text>
                </View>
                <Text style={styles.itemPrice}>{formatMoney(line.lineTotal)}</Text>
              </View>
            ))}
          </View>
        </View>

        <VoucherPicker style={{ marginBottom: SPACING.lg }} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment summary</Text>
          <SummaryRow label="Subtotal" value={formatMoney(totals.subtotal)} />
          {totals.discount > 0 ? (
            <SummaryRow label={`Discount (${coupon?.code})`} value={`-${formatMoney(totals.discount)}`} accent={COLORS.success} />
          ) : null}
          <SummaryRow label="Shipping" value={totals.shipping === 0 ? 'Free' : formatMoney(totals.shipping)} accent={totals.shipping === 0 ? COLORS.success : undefined} />
          <SummaryRow label="Tax" value={formatMoney(totals.tax)} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatMoney(totals.total)}</Text>
          </View>
        </View>

        <View style={styles.secureRow}>
          <Ionicons name="shield-checkmark-outline" size={15} color={COLORS.success} />
          <Text style={styles.secureText}>Order totals and payment method are saved by the store server.</Text>
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>Total</Text>
          <Text style={styles.bottomTotal}>{formatMoney(totals.total)}</Text>
        </View>
        <Button
          label={placing ? 'Placing order...' : 'Place order'}
          icon="lock-closed-outline"
          onPress={placeOrder}
          loading={placing}
          style={{ flex: 1, maxWidth: 230 }}
        />
      </View>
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
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOW.sm,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  link: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.sm,
  },
  optionCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  optionTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  optionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  optionText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2, lineHeight: 16 },
  optionPrice: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  cardIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addAddress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginTop: SPACING.md,
  },
  addAddressText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  noteInput: {
    marginTop: SPACING.md,
    minHeight: 70,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 12,
    color: COLORS.text,
    textAlignVertical: 'top',
  },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  itemName: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  itemMeta: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  itemPrice: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: SPACING.sm },
  summaryLabel: { fontSize: 12, color: COLORS.textSecondary },
  summaryValue: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  totalValue: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  secureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  secureText: { fontSize: 10, color: COLORS.textMuted },
  bottomBar: {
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
  bottomLabel: { fontSize: 11, color: COLORS.textMuted },
  bottomTotal: { fontSize: 18, fontWeight: '800', color: COLORS.text },
});
