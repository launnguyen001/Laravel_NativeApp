import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatMoney } from '../../lib/format';
import { Button, ProductImage, Screen, ScreenHeader } from '../../components/ui';
import * as ImagePicker from 'expo-image-picker';

export default function AdminProductForm() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const existing = id ? selectors.product(state, id) : null;

  const [form, setForm] = useState(() => ({
    name: existing?.name || '',
    brand: existing?.brand || '',
    category: existing?.category || state.categories[0]?.name || 'Electronics',
    price: existing ? String(existing.price) : '',
    originalPrice: existing?.originalPrice ? String(existing.originalPrice) : '',
    stock: existing ? String(existing.stock) : '0',
    tag: existing?.tag || '',
    description: existing?.description || '',
    featured: Boolean(existing?.featured),
  }));
  const [newImages, setNewImages] = useState([]);
  const [removedImageIds, setRemovedImageIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const savedImages = (existing?.images || []).filter((image) => !removedImageIds.includes(image.id));

  const pickImages = async () => {
    const remaining = 10 - savedImages.length - newImages.length;
    if (remaining <= 0) {
      toast('A product can have up to 10 images', 'error');
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.9,
      });
      if (!result.canceled) setNewImages((images) => [...images, ...result.assets].slice(0, remaining));
    } catch {
      toast('Could not open the photo library', 'error');
    }
  };

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const price = Number(form.price) || 0;
  const original = Number(form.originalPrice) || 0;
  const stock = Number(form.stock) || 0;
  const margin = price ? Math.round(((price - price * 0.62) / price) * 100) : 0;

  const save = async () => {
    if (saving) return;
    if (!form.name.trim() || !form.brand.trim()) {
      toast('Name and brand are required', 'error');
      return;
    }
    if (price <= 0) {
      toast('Set a price greater than zero', 'error');
      return;
    }
    if (original && original <= price) {
      toast('Original price should be higher than the sale price', 'error');
      return;
    }
    setSaving(true);
    try {
      await actions.saveProduct({
        ...(existing || {}),
        id: existing?.id,
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        price,
        originalPrice: original,
        stock,
        tag: form.tag.trim() || null,
        description: form.description.trim(),
        featured: form.featured,
        images: newImages,
        removeImageIds: removedImageIds,
      });
      toast(existing ? 'Product updated' : 'Product created');
      router.back();
    } catch (error) {
      toast(error.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader
        title={existing ? 'Edit product' : 'New product'}
        subtitle={existing ? `Editing #${existing.id}` : 'Add an electronic product'}
        onBack={() => router.back()}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.preview}>
          <ProductImage product={existing || { name: form.name }} width={64} height={64} radius={RADIUS.md} />
          <View style={{ flex: 1 }}>
            <Text style={styles.previewBrand}>{form.brand || 'Brand'}</Text>
            <Text style={styles.previewName} numberOfLines={1}>{form.name || 'Product name'}</Text>
            <View style={styles.previewPrices}>
              <Text style={styles.previewPrice}>{formatMoney(price)}</Text>
              {original > price ? <Text style={styles.previewOriginal}>{formatMoney(original)}</Text> : null}
            </View>
          </View>
          {form.featured ? (
            <View style={styles.previewBadge}>
              <Ionicons name="star" size={11} color={COLORS.textInverse} />
              <Text style={styles.previewBadgeText}>Featured</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Field label="Product name" value={form.name} onChange={(value) => update('name', value)} placeholder="Aurora Laptop Pro 14&quot;" />
          <Field label="Brand" value={form.brand} onChange={(value) => update('brand', value)} placeholder="Aurora" />

          <Text style={styles.label}>Category</Text>
          <View style={styles.wrapRow}>
            {state.categories.map((category) => {
              const active = form.category === category.name;
              return (
                <TouchableOpacity
                  key={category.slug}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => update('category', category.name)}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{category.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Text style={styles.groupLabel}>Pricing & stock</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label="Price (VND)" value={form.price} onChange={(value) => update('price', onlyNumbers(value))} keyboardType="number-pad" placeholder="27490000" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Compare at (VND)" value={form.originalPrice} onChange={(value) => update('originalPrice', onlyNumbers(value))} keyboardType="number-pad" placeholder="28990000" />
            </View>
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field label="Stock" value={form.stock} onChange={(value) => update('stock', onlyNumbers(value))} keyboardType="number-pad" placeholder="0" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Badge (optional)" value={form.tag} onChange={(value) => update('tag', value)} placeholder="New, Deal..." />
            </View>
          </View>
          <View style={styles.hintRow}>
            <Ionicons name="information-circle-outline" size={14} color={COLORS.primary} />
            <Text style={styles.hintText}>
              Estimated gross margin {margin}% · inventory value {formatMoney(price * stock)}
            </Text>
          </View>
        </View>

        <Text style={styles.groupLabel}>Appearance</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Product photos ({savedImages.length + newImages.length}/10)</Text>
          <View style={styles.photoGrid}>
            {savedImages.map((image) => (
              <View key={image.id} style={styles.photoCell}>
                <ProductImage product={{ ...existing, image: image.url, images: [] }} width={72} height={72} radius={RADIUS.sm} />
                <TouchableOpacity
                  style={styles.removePhoto}
                  accessibilityLabel="Remove product photo"
                  onPress={() => setRemovedImageIds((ids) => [...ids, image.id])}
                >
                  <Ionicons name="close" size={14} color={COLORS.textInverse} />
                </TouchableOpacity>
              </View>
            ))}
            {newImages.map((image, index) => (
              <View key={`${image.uri}-${index}`} style={styles.photoCell}>
                <ProductImage product={{ image: image.uri, name: form.name }} width={72} height={72} radius={RADIUS.sm} />
                <TouchableOpacity
                  style={styles.removePhoto}
                  accessibilityLabel="Remove selected product photo"
                  onPress={() => setNewImages((items) => items.filter((_, itemIndex) => itemIndex !== index))}
                >
                  <Ionicons name="close" size={14} color={COLORS.textInverse} />
                </TouchableOpacity>
              </View>
            ))}
            {savedImages.length + newImages.length < 10 ? (
              <TouchableOpacity style={styles.addPhoto} onPress={pickImages} accessibilityRole="button">
                <Ionicons name="images-outline" size={21} color={COLORS.primary} />
                <Text style={styles.addPhotoText}>Add photos</Text>
              </TouchableOpacity>
            ) : null}
          </View>
          <Text style={styles.photoHint}>JPG, PNG or WebP · up to 5 MB each · maximum 10 photos</Text>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Feature on the home screen</Text>
              <Text style={styles.switchHint}>Shown in the “Featured for you” grid</Text>
            </View>
            <Switch value={form.featured} onValueChange={(featured) => update('featured', featured)} trackColor={{ true: COLORS.primary }} />
          </View>
        </View>

        <Text style={styles.groupLabel}>Description</Text>
        <View style={styles.card}>
          <TextInput
            style={styles.textArea}
            value={form.description}
            onChangeText={(value) => update('description', value)}
            placeholder="Tell shoppers what makes this product great..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            textAlignVertical="top"
          />
        </View>

        <Button label={existing ? 'Save changes' : 'Create product'} icon="checkmark" onPress={save} loading={saving} />
        <Button label="Cancel" variant="outline" onPress={() => router.back()} style={{ marginTop: SPACING.sm }} />

        {existing ? (
          <Button
            label="Delete this product"
            variant="dangerSoft"
            icon="trash-outline"
            style={{ marginTop: SPACING.sm }}
            onPress={() => {
              actions.deleteProduct(existing.id);
              toast('Product deleted', 'info');
              router.back();
            }}
          />
        ) : null}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </Screen>
  );
}

function onlyNumbers(value) {
  return String(value).replace(/[^\d.]/g, '');
}

function Field({ label, value, onChange, placeholder, keyboardType }) {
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
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  previewThumb: { width: 64, height: 64, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  previewBrand: { fontSize: 9, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  previewName: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  previewPrices: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 3 },
  previewPrice: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  previewOriginal: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: 'line-through' },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
  },
  previewBadgeText: { fontSize: 9, fontWeight: '700', color: COLORS.textInverse },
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
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  pill: {
    paddingHorizontal: SPACING.md,
    height: 32,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  pillText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  pillTextActive: { color: COLORS.textInverse },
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
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
  photoCell: { width: 72, height: 72 },
  removePhoto: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhoto: {
    width: 72,
    height: 72,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  addPhotoText: { fontSize: 9, color: COLORS.primary, fontWeight: '700' },
  photoHint: { color: COLORS.textMuted, fontSize: 10, marginTop: SPACING.sm },
  iconCell: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCellActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tintRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  tint: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  tintActive: { borderColor: COLORS.primary },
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
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 12,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
});
