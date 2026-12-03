import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Button, EmptyState, Screen, ScreenHeader } from '../components/ui';

const WALLET = [
  { brand: 'Visa', color: '#1D4ED8' },
  { brand: 'Mastercard', color: '#0F172A' },
  { brand: 'Amex', color: '#0EA5E9' },
];

export default function PaymentScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const cards = selectors.cards(state);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ number: '', holder: '', expiry: '', brand: 'Visa', isDefault: false });

  const addCard = () => {
    const digits = form.number.replace(/\s/g, '');
    if (digits.length < 12) {
      toast('Enter a valid card number', 'error');
      return;
    }
    if (!form.holder.trim() || !/^\d{2}\/\d{2}$/.test(form.expiry)) {
      toast('Enter the cardholder name and expiry as MM/YY', 'error');
      return;
    }
    actions.addCard({
      brand: form.brand,
      last4: digits.slice(-4),
      holder: form.holder.toUpperCase(),
      expiry: form.expiry,
      color: WALLET.find((w) => w.brand === form.brand)?.color || COLORS.primary,
      isDefault: form.isDefault,
    });
    toast('Payment method added');
    setForm({ number: '', holder: '', expiry: '', brand: 'Visa', isDefault: false });
    setOpen(false);
  };

  if (!user) {
    return (
      <Screen>
        <ScreenHeader title="Payment methods" />
        <EmptyState icon="lock-closed-outline" title="Sign in first" message="Cards are stored on your account." actionLabel="Sign in" onAction={() => router.push('/login')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader
        title="Payment methods"
        subtitle={`${cards.length} saved card${cards.length === 1 ? '' : 's'}`}
        right={
          <TouchableOpacity style={styles.addBtn} onPress={() => setOpen(true)}>
            <Ionicons name="add" size={18} color={COLORS.textInverse} />
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {cards.length === 0 ? (
          <EmptyState
            icon="card-outline"
            title="No cards saved"
            message="Add a card summary to your account for checkout."
            actionLabel="Add a card"
            onAction={() => setOpen(true)}
          />
        ) : (
          cards.map((card) => (
            <View key={card.id} style={[styles.card, { backgroundColor: card.color }]}>
              <View style={styles.cardTop}>
                <Ionicons name="wifi" size={20} color="rgba(255,255,255,0.8)" style={{ transform: [{ rotate: '90deg' }] }} />
                {card.isDefault ? (
                  <View style={styles.defaultTag}>
                    <Text style={styles.defaultText}>Default</Text>
                  </View>
                ) : (
                  <TouchableOpacity onPress={() => { actions.setDefaultCard(card.id); toast('Default card updated'); }}>
                    <Text style={styles.setDefault}>Set default</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.number}>•••• •••• •••• {card.last4}</Text>
              <View style={styles.cardBottom}>
                <View>
                  <Text style={styles.cardLabel}>CARDHOLDER</Text>
                  <Text style={styles.cardValue}>{card.holder}</Text>
                </View>
                <View>
                  <Text style={styles.cardLabel}>EXPIRES</Text>
                  <Text style={styles.cardValue}>{card.expiry}</Text>
                </View>
                <Text style={styles.brand}>{card.brand}</Text>
              </View>
            </View>
          ))
        )}

        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.success} />
          <Text style={styles.infoText}>
            Your account stores the card brand, last four digits, cardholder name and expiry. The checkout currently records the selected payment method with the order.
          </Text>
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Add a card</Text>

            <Text style={styles.fieldLabel}>Card number</Text>
            <TextInput
              style={styles.input}
              value={form.number}
              onChangeText={(number) =>
                setForm({
                  ...form,
                  number: number.replace(/[^\d]/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '),
                })
              }
              placeholder="4242 4242 4242 4242"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              maxLength={19}
            />

            <Text style={styles.fieldLabel}>Cardholder name</Text>
            <TextInput
              style={styles.input}
              value={form.holder}
              onChangeText={(holder) => setForm({ ...form, holder })}
              placeholder="NOAH BENNETT"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="characters"
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Expiry (MM/YY)</Text>
                <TextInput
                  style={styles.input}
                  value={form.expiry}
                  onChangeText={(expiry) => {
                    const digits = expiry.replace(/[^\d]/g, '').slice(0, 4);
                    setForm({ ...form, expiry: digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits });
                  }}
                  placeholder="09/28"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Brand</Text>
                <View style={styles.brandRow}>
                  {WALLET.map((wallet) => (
                    <TouchableOpacity
                      key={wallet.brand}
                      style={[styles.brandChip, form.brand === wallet.brand && { borderColor: COLORS.primary }]}
                      onPress={() => setForm({ ...form, brand: wallet.brand })}
                    >
                      <Text style={styles.brandChipText}>{wallet.brand.slice(0, 4)}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Use as default payment method</Text>
              <Switch
                value={form.isDefault}
                onValueChange={(isDefault) => setForm({ ...form, isDefault })}
                trackColor={{ true: COLORS.primary }}
              />
            </View>

            <View style={styles.sheetActions}>
              <Button label="Cancel" variant="outline" onPress={() => setOpen(false)} style={{ flex: 1 }} />
              <Button label="Add card" onPress={addCard} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { paddingHorizontal: SPACING.xl },
  card: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.md,
    ...SHADOW.md,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  defaultTag: { backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.sm },
  defaultText: { fontSize: 9, fontWeight: '700', color: COLORS.textInverse },
  setDefault: { fontSize: 10, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  number: { fontSize: 18, fontWeight: '700', color: COLORS.textInverse, letterSpacing: 2, marginVertical: SPACING.xl },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardLabel: { fontSize: 8, color: 'rgba(255,255,255,0.6)', letterSpacing: 1 },
  cardValue: { fontSize: 11, fontWeight: '700', color: COLORS.textInverse, marginTop: 2 },
  brand: { fontSize: 14, fontWeight: '800', color: COLORS.textInverse, fontStyle: 'italic' },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.sm,
  },
  infoText: { flex: 1, fontSize: 10, color: COLORS.textSecondary, lineHeight: 15 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: SPACING.xxl, marginBottom: SPACING.md },
  methods: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.sm },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  methodIcon: { width: 34, height: 34, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  methodText: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.text },
  backdrop: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, marginBottom: SPACING.lg },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  fieldLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginTop: SPACING.md, marginBottom: 5 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 13,
    color: COLORS.text,
  },
  row: { flexDirection: 'row', gap: SPACING.sm },
  brandRow: { flexDirection: 'row', gap: 5 },
  brandChip: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandChipText: { fontSize: 10, fontWeight: '700', color: COLORS.text },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
  },
  switchLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text, flex: 1 },
  sheetActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
});
