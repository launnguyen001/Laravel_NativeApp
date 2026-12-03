import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { actions, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { ConfirmDialog } from '../../components/Sheets';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatMoney } from '../../lib/format';
import { Badge, Button, Screen, ScreenHeader } from '../../components/ui';

const TYPES = [
  { key: 'percent', label: 'Percentage', icon: 'percent-outline' },
  { key: 'fixed', label: 'Fixed amount', icon: 'cash-outline' },
  { key: 'shipping', label: 'Free shipping', icon: 'rocket-outline' },
];

export default function AdminVoucherForm() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const existing = id ? state.coupons.find((coupon) => String(coupon.id) === String(id)) : null;

  const [form, setForm] = useState(() => ({
    code: existing?.code || '',
    label: existing?.label || '',
    type: existing?.type || 'percent',
    value: existing ? String(existing.value) : '10',
    minSpend: existing ? String(existing.minSpend) : '0',
    expiresAt: dateInputValue(existing?.expiresAt),
    active: existing ? existing.active !== false : true,
  }));
  const [deleteOpen, setDeleteOpen] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = () => {
    const code = form.code.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
      toast('Code must be 3–20 letters, numbers, - or _', 'error');
      return;
    }
    if (state.coupons.some((coupon) => coupon.code === code && coupon.id !== existing?.id)) {
      toast('A voucher with this code already exists', 'error');
      return;
    }
    if (!form.label.trim()) {
      toast('Add a short description for this voucher', 'error');
      return;
    }

    const value = Number(form.value) || 0;
    if (form.type === 'percent' && (value <= 0 || value > 100)) {
      toast('Percentage must be between 1 and 100', 'error');
      return;
    }
    if (form.type === 'fixed' && value <= 0) {
      toast('Amount off must be greater than zero', 'error');
      return;
    }

    const minSpend = Number(form.minSpend) || 0;
    if (minSpend < 0) {
      toast('Minimum spend cannot be negative', 'error');
      return;
    }

    let expiresAt = null;
    if (form.expiresAt.trim()) {
      const parsed = new Date(`${form.expiresAt.trim()}T23:59:59`);
      if (Number.isNaN(parsed.getTime())) {
        toast('Expiry date must be in YYYY-MM-DD format', 'error');
        return;
      }
      expiresAt = parsed.toISOString();
    }

    const result = actions.saveCoupon({
      id: existing?.id,
      code,
      label: form.label.trim(),
      type: form.type,
      value: form.type === 'shipping' ? 0 : value,
      minSpend,
      expiresAt,
      active: form.active,
      usedCount: existing?.usedCount || 0,
      usageLimit: existing?.usageLimit || null,
    });
    if (!result.ok) {
      toast(result.message, 'error');
      return;
    }
    toast(existing ? 'Voucher updated' : 'Voucher created');
    router.back();
  };

  return (
    <Screen>
      <ScreenHeader
        title={existing ? 'Edit voucher' : 'New voucher'}
        subtitle={existing ? `Editing ${existing.code}` : 'Create a promotion code for customers'}
        onBack={() => router.back()}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.preview}>
          <View style={styles.previewIcon}>
            <Ionicons name="pricetag-outline" size={26} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.previewCode}>{form.code.trim().toUpperCase() || 'VOUCHERCODE'}</Text>
            <Text style={styles.previewLabel} numberOfLines={2}>
              {form.label.trim() || 'Short description shown to customers'}
            </Text>
            <View style={styles.previewBadges}>
              <Badge
                label={previewValue(form)}
                color={COLORS.success}
                bg={COLORS.successSoft}
              />
              <Badge
                label={form.active ? 'Active' : 'Paused'}
                color={form.active ? COLORS.primary : COLORS.textSecondary}
                bg={form.active ? COLORS.primarySoft : COLORS.surfaceAlt}
              />
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Field
            label="Voucher code"
            value={form.code}
            onChange={(value) => update('code', value.toUpperCase().replace(/\s+/g, ''))}
            placeholder="SUMMER20"
            autoCapitalize="characters"
          />
          <Field
            label="Description"
            value={form.label}
            onChange={(value) => update('label', value)}
            placeholder="20% off summer essentials"
          />

          <Text style={styles.label}>Discount type</Text>
          <View style={styles.typeRow}>
            {TYPES.map((type) => {
              const active = form.type === type.key;
              return (
                <TouchableOpacity
                  key={type.key}
                  style={[styles.typeCard, active && styles.typeCardActive]}
                  onPress={() => update('type', type.key)}
                >
                  <Ionicons
                    name={type.icon}
                    size={18}
                    color={active ? COLORS.textInverse : COLORS.textSecondary}
                  />
                  <Text style={[styles.typeText, active && styles.typeTextActive]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Text style={styles.groupLabel}>Discount value</Text>
        <View style={styles.card}>
          {form.type === 'shipping' ? (
            <View style={styles.hintRow}>
              <Ionicons name="rocket-outline" size={14} color={COLORS.primary} />
              <Text style={styles.hintText}>
                Shipping vouchers waive the delivery fee at checkout.
              </Text>
            </View>
          ) : (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Field
                  label={form.type === 'percent' ? 'Percentage off' : 'Amount off (VND)'}
                  value={form.value}
                  onChange={(value) => update('value', onlyNumbers(value))}
                  keyboardType="decimal-pad"
                  placeholder={form.type === 'percent' ? '10' : '500000'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Field
                  label="Minimum spend (VND)"
                  value={form.minSpend}
                  onChange={(value) => update('minSpend', onlyNumbers(value))}
                  keyboardType="decimal-pad"
                  placeholder="0"
                />
              </View>
            </View>
          )}

          {form.type === 'shipping' ? (
            <Field
              label="Minimum spend (VND)"
              value={form.minSpend}
              onChange={(value) => update('minSpend', onlyNumbers(value))}
              keyboardType="decimal-pad"
              placeholder="0"
            />
          ) : null}

          <View style={styles.hintRow}>
            <Ionicons name="information-circle-outline" size={14} color={COLORS.primary} />
            <Text style={styles.hintText}>
              Customers must reach the minimum spend before this voucher can be applied.
            </Text>
          </View>
        </View>

        <Text style={styles.groupLabel}>Availability</Text>
        <View style={styles.card}>
          <Field
            label="Expiry date (optional)"
            value={form.expiresAt}
            onChange={(value) => update('expiresAt', value.replace(/[^\d-]/g, ''))}
            placeholder="YYYY-MM-DD"
          />
          <Text style={styles.fieldHint}>Leave blank for no expiry. Expires at the end of the day.</Text>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Voucher is active</Text>
              <Text style={styles.switchHint}>Paused vouchers cannot be applied by customers.</Text>
            </View>
            <Switch
              value={form.active}
              onValueChange={(active) => update('active', active)}
              trackColor={{ true: COLORS.primary }}
            />
          </View>
        </View>

        <Button
          label={existing ? 'Save changes' : 'Create voucher'}
          icon="checkmark"
          onPress={save}
          style={{ marginTop: SPACING.xl }}
        />
        <Button
          label="Cancel"
          variant="outline"
          onPress={() => router.back()}
          style={{ marginTop: SPACING.sm }}
        />

        {existing ? (
          <Button
            label="Delete this voucher"
            variant="dangerSoft"
            icon="trash-outline"
            style={{ marginTop: SPACING.sm }}
            onPress={() => setDeleteOpen(true)}
          />
        ) : null}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <ConfirmDialog
        visible={deleteOpen}
        title="Delete voucher?"
        message={
          existing
            ? `${existing.code} will stop working immediately and be removed from the list.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          actions.deleteCoupon(existing.id);
          setDeleteOpen(false);
          toast(`${existing.code} deleted`, 'info');
          router.back();
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </Screen>
  );
}

function previewValue(form) {
  if (form.type === 'shipping') return 'Free shipping';
  const value = Number(form.value) || 0;
  if (form.type === 'fixed') return `${formatMoney(value)} off`;
  return `${value}% off`;
}

function dateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function onlyNumbers(value) {
  return String(value).replace(/[^\d.]/g, '');
}

function Field({ label, value, onChange, placeholder, keyboardType, autoCapitalize }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  preview: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  previewIcon: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCode: { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: 1 },
  previewLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 3, lineHeight: 16 },
  previewBadges: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm, flexWrap: 'wrap' },
  card: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: SPACING.xl,
  },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 5, marginTop: SPACING.sm },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 13,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  row: { flexDirection: 'row', gap: SPACING.sm },
  typeRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  typeCard: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  typeCardActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  typeText: { fontSize: 10, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'center' },
  typeTextActive: { color: COLORS.textInverse },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: SPACING.md,
    padding: SPACING.sm,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.sm,
  },
  hintText: { flex: 1, fontSize: 10, color: COLORS.primary, fontWeight: '600' },
  fieldHint: { fontSize: 10, color: COLORS.textMuted, marginTop: 4 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
  },
  switchLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  switchHint: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
});
