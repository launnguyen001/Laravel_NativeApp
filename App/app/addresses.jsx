import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Badge, Button, EmptyState, Screen, ScreenHeader } from '../components/ui';

const EMPTY = { label: 'Home', name: '', phone: '', line1: '', line2: '', city: '', state: '', zip: '', isDefault: false };

export default function AddressesScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const addresses = selectors.addresses(state);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const openNew = () => {
    setForm({ ...EMPTY, name: user?.name || '', phone: user?.phone || '' });
    setEditing('new');
  };

  const openEdit = (address) => {
    setForm(address);
    setEditing(address.id);
  };

  const save = () => {
    if (!form.name.trim() || !form.line1.trim() || !form.city.trim() || !form.zip.trim()) {
      toast('Name, street, city and ZIP are required', 'error');
      return;
    }
    actions.saveAddress(editing === 'new' ? { ...form, id: undefined } : form);
    toast(editing === 'new' ? 'Address added' : 'Address updated');
    setEditing(null);
  };

  if (!user) {
    return (
      <Screen>
        <ScreenHeader title="Addresses" />
        <EmptyState icon="lock-closed-outline" title="Sign in first" message="Addresses are linked to your account." actionLabel="Sign in" onAction={() => router.push('/login')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Addresses" subtitle={`${addresses.length} saved locations`} />

      {addresses.length === 0 ? (
        <EmptyState
          icon="location-outline"
          title="No addresses yet"
          message="Add a delivery address to speed up checkout."
          actionLabel="Add address"
          onAction={openNew}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {addresses.map((address) => (
            <View key={address.id} style={[styles.card, address.isDefault && styles.cardActive]}>
              <View style={styles.cardHeader}>
                <View style={styles.labelRow}>
                  <Ionicons name={address.label === 'Home' ? 'home-outline' : 'business-outline'} size={16} color={COLORS.primary} />
                  <Text style={styles.label}>{address.label}</Text>
                  {address.isDefault ? <Badge label="Default" /> : null}
                </View>
                <TouchableOpacity onPress={() => openEdit(address)}>
                  <Ionicons name="create-outline" size={17} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.name}>{address.name} · {address.phone}</Text>
              <Text style={styles.line}>
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ''}
              </Text>
              <Text style={styles.line}>{address.city}, {address.state} {address.zip}</Text>

              <View style={styles.actions}>
                {!address.isDefault ? (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => {
                      actions.setDefaultAddress(address.id);
                      toast('Default address updated');
                    }}
                  >
                    <Ionicons name="checkmark-circle-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.actionText}>Set as default</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.actionBtn}>
                    <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                    <Text style={[styles.actionText, { color: COLORS.success }]}>Default address</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: COLORS.dangerSoft }]}
                  onPress={() => {
                    actions.removeAddress(address.id);
                    toast('Address removed', 'info');
                  }}
                >
                  <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
                  <Text style={[styles.actionText, { color: COLORS.danger }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <Button label="Add another address" variant="outline" icon="add" onPress={openNew} style={{ marginTop: SPACING.sm }} />
          <View style={{ height: SPACING.xxl }} />
        </ScrollView>
      )}

      <Modal visible={editing !== null} transparent animationType="slide" onRequestClose={() => setEditing(null)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{editing === 'new' ? 'New address' : 'Edit address'}</Text>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <Field label="Label" value={form.label} onChange={(label) => setForm({ ...form, label })} placeholder="Home, Office..." />
              <Field label="Full name" value={form.name} onChange={(name) => setForm({ ...form, name })} />
              <Field label="Phone" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} keyboardType="phone-pad" />
              <Field label="Street address" value={form.line1} onChange={(line1) => setForm({ ...form, line1 })} />
              <Field label="Apartment, floor (optional)" value={form.line2} onChange={(line2) => setForm({ ...form, line2 })} />
              <View style={styles.row}>
                <View style={{ flex: 2 }}>
                  <Field label="City" value={form.city} onChange={(city) => setForm({ ...form, city })} />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="State" value={form.state} onChange={(stateValue) => setForm({ ...form, state: stateValue })} />
                </View>
              </View>
              <Field label="ZIP code" value={form.zip} onChange={(zip) => setForm({ ...form, zip })} keyboardType="number-pad" />

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchLabel}>Use as default address</Text>
                  <Text style={styles.switchHint}>Pre-selected at checkout</Text>
                </View>
                <Switch
                  value={Boolean(form.isDefault)}
                  onValueChange={(isDefault) => setForm({ ...form, isDefault })}
                  trackColor={{ true: COLORS.primary }}
                />
              </View>
            </ScrollView>

            <View style={styles.sheetActions}>
              <Button label="Cancel" variant="outline" onPress={() => setEditing(null)} style={{ flex: 1 }} />
              <Button label="Save address" onPress={save} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

function Field({ label, value, onChange, placeholder, keyboardType }) {
  return (
    <View style={{ marginTop: SPACING.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder || label}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.sm,
  },
  cardActive: { borderColor: COLORS.primary },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  name: { fontSize: 12, fontWeight: '600', color: COLORS.text, marginBottom: 3 },
  line: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 17 },
  actions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
  },
  actionText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },
  backdrop: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, marginBottom: SPACING.lg },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: SPACING.sm },
  fieldLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 5 },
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
  },
  switchLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  switchHint: { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },
  sheetActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
});
