import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { discountPercent, formatMoney, formatNumber, timeAgo } from '../../lib/format';
import {
  Badge,
  Button,
  Divider,
  EmptyState,
  IconButton,
  QuantityStepper,
  Rating,
  Screen,
  SectionHeader,
  ProductImage,
} from '../../components/ui';
import ProductCard from '../../components/ProductCard';

const { width } = Dimensions.get('window');

function formatSpecificationName(name) {
  const normalized = specificationKey(name);
  if (['color', 'colour', 'mausac'].includes(normalized)) return 'Color';
  if (['storage', 'bonho', 'dungluong', 'capacity'].includes(normalized)) return 'Storage';
  if (['memory', 'ram'].includes(normalized)) return 'Memory';
  return String(name).trim().replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function specificationKey(value) {
  return String(value).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
}

function specificationValue(variant, key) {
  const target = specificationKey(key);
  const entry = Object.entries(variant?.specifications || {}).find(([name]) => specificationKey(name) === target);
  return entry?.[1] == null ? '' : String(entry[1]);
}

function makeConfigurationGroups(variants) {
  if (variants.length < 2) return [];
  const keys = new Map();
  for (const variant of variants) {
    for (const key of Object.keys(variant.specifications || {})) {
      const normalized = specificationKey(key);
      if (normalized && !keys.has(normalized)) keys.set(normalized, key);
    }
  }

  const groups = [...keys.entries()].map(([key, label]) => {
    const values = [...new Set(variants.map((variant) => specificationValue(variant, label)).filter(Boolean))];
    return values.length > 1 ? { key, label: formatSpecificationName(label), values } : null;
  }).filter(Boolean);

  return groups.length ? groups : [{
    key: '__sku',
    label: 'Configuration',
    values: variants.map((variant) => variant.sku),
  }];
}

function configurationValue(variant, group) {
  return group.key === '__sku' ? variant.sku : specificationValue(variant, group.key);
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const product = selectors.product(state, id);
  const variants = product?.variants || [];
  const configurationGroups = useMemo(() => makeConfigurationGroups(variants), [variants]);
  const reviews = useMemo(() => selectors.reviewsFor(state, id), [state, id]);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedConfiguration, setSelectedConfiguration] = useState({});
  const [selectedOptions, setSelectedOptions] = useState({});
  const [loading, setLoading] = useState(!product);

  const configurationSignature = JSON.stringify(configurationGroups.map((group) => [group.key, group.values]));
  const selectedVariant = configurationGroups.length
    ? variants.find((variant) => configurationGroups.every((group) => configurationValue(variant, group) === selectedConfiguration[group.key])) || null
    : variants.find((variant) => variant.isDefault) || variants[0] || null;

  useEffect(() => {
    let cancelled = false;
    setActiveImageIndex(0);
    if (!id) return undefined;
    if (product) setLoading(false);
    if (!product || !product.variants?.length) {
      if (!product) setLoading(true);
      actions.loadProduct(id).catch(() => {}).finally(() => {
        if (!cancelled) setLoading(false);
      });
    }
    actions.loadReviews(id).catch(() => {});
    return () => { cancelled = true; };
  }, [id, product?.id]);

  useEffect(() => {
    const defaultSku = variants.find((variant) => variant.isDefault) || variants[0];
    if (!defaultSku || !configurationGroups.length) return;
    const initialConfiguration = Object.fromEntries(configurationGroups.map((group) => [group.key, configurationValue(defaultSku, group)]));
    setSelectedConfiguration((current) => variants.some((variant) => configurationGroups.every((group) => configurationValue(variant, group) === current[group.key])) ? current : initialConfiguration);
  }, [product?.id, configurationSignature]);

  useEffect(() => {
    if (!selectedVariant) return;
    const initial = {};
    for (const option of selectedVariant.options || []) {
      if (!initial[option.group_key]) initial[option.group_key] = option.id;
    }
    setSelectedOptions(initial);
  }, [selectedVariant?.id, JSON.stringify(selectedVariant?.options?.map((option) => option.id))]);

  if (!product) {
    if (loading) {
      return <Screen><ActivityIndicator style={{ flex: 1 }} color={COLORS.primary} /></Screen>;
    }
    return (
      <Screen>
        <EmptyState
          icon="alert-circle-outline"
          title="Product not found"
          message="It may have been removed from the catalogue."
          actionLabel="Back to store"
          onAction={() => router.replace('/(tabs)')}
        />
      </Screen>
    );
  }

  const wishlisted = selectors.isWishlisted(state, product.id);
  const currentStock = selectedVariant?.stock ?? 0;
  const optionGroups = Object.values((selectedVariant?.options || []).reduce((groups, option) => {
    const key = option.group_key || option.group_label;
    if (!groups[key]) groups[key] = { key, label: option.group_label || key, required: Boolean(option.is_required), options: [] };
    groups[key].options.push(option);
    return groups;
  }, {}));
  const selectedOptionRecords = optionGroups.map((group) => group.options.find((option) => option.id === selectedOptions[group.key])).filter(Boolean);
  const optionExtra = selectedOptionRecords.reduce((sum, option) => sum + Number(option.extend_price || 0), 0);
  const currentPrice = selectedVariant ? selectedVariant.price + optionExtra : null;
  const currentOriginalPrice = selectedVariant ? (selectedVariant.originalPrice || 0) + optionExtra : 0;
  const selectedSpecifications = Object.entries(selectedVariant?.specifications || {}).map(([label, value]) => ({ label: formatSpecificationName(label), value: String(value) }));
  const similar = state.products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 6);
  const discount = discountPercent(currentPrice, currentOriginalPrice);
  const productImages = product.images?.length
    ? product.images
    : product.image ? [{ url: product.image, alt_text: product.name }] : [];
  const activeImage = productImages[activeImageIndex] || productImages[0];
  const ratingBuckets = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const addToCart = () => {
    if (!selectedVariant || currentStock <= 0) return;
    actions.addToCart(product.id, quantity, selectedVariant?.id, selectedOptionRecords.map((option) => option.id));
    toast(`${quantity} × ${product.name} added to cart`);
  };

  const buyNow = () => {
    if (!selectedVariant || currentStock <= 0) return;
    actions.addToCart(product.id, quantity, selectedVariant?.id, selectedOptionRecords.map((option) => option.id));
    if (!selectors.user(state)) {
      toast('Sign in to complete your purchase', 'info');
      router.push('/login');
      return;
    }
    router.push('/checkout');
  };

  return (
    <Screen edges={['top']}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-back" onPress={() => router.back()} />
        <View style={{ flex: 1 }} />
        <IconButton
          icon={wishlisted ? 'heart' : 'heart-outline'}
          color={wishlisted ? COLORS.danger : COLORS.text}
          onPress={() => {
            const added = actions.toggleWishlist(product.id);
            toast(added ? 'Saved to wishlist' : 'Removed from wishlist', added ? 'success' : 'info');
          }}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: product.color }]}>
          <ProductImage
            product={{ ...product, image: activeImage?.url, images: [] }}
            size={300}
            width="100%"
            height={300}
            radius={0}
          />
          {product.tag ? (
            <View style={styles.heroTag}>
              <Text style={styles.heroTagText}>{product.tag}</Text>
            </View>
          ) : null}
          {discount > 0 ? (
            <View style={styles.heroDiscount}>
              <Text style={styles.heroDiscountText}>Save {discount}%</Text>
            </View>
          ) : null}
        </View>
        {productImages.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryThumbs}>
            {productImages.map((image, index) => (
              <TouchableOpacity
                key={image.id || `${image.url}-${index}`}
                accessibilityRole="button"
                accessibilityLabel={`Show product image ${index + 1}`}
                onPress={() => setActiveImageIndex(index)}
                style={[styles.galleryThumb, activeImageIndex === index && styles.galleryThumbActive]}
              >
                <ProductImage
                  product={{ ...product, image: image.url, images: [] }}
                  width={58}
                  height={58}
                  radius={RADIUS.sm}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.body}>
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.name}>{product.name}</Text>

          <TouchableOpacity style={styles.ratingRow} onPress={() => router.push(`/reviews/${product.id}`)}>
            <Rating value={product.rating} size={13} count={`${formatNumber(product.reviews)} reviews`} />
            <Ionicons name="chevron-forward" size={14} color={COLORS.textMuted} />
          </TouchableOpacity>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{currentPrice === null ? 'Unavailable combination' : formatMoney(currentPrice)}</Text>
            {currentOriginalPrice > currentPrice ? <Text style={styles.original}>{formatMoney(currentOriginalPrice)}</Text> : null}
            {discount > 0 ? <Badge label={`-${discount}%`} color={COLORS.danger} bg={COLORS.dangerSoft} /> : null}
          </View>
          <Text style={styles.sold}>{formatNumber(product.sold)} sold · {selectedVariant ? (currentStock > 0 ? `${currentStock} in stock` : 'Out of stock') : 'This combination is not available'}</Text>

          {configurationGroups.map((group) => (
            <View key={group.key} style={styles.optionBlock}>
              <Text style={styles.optionLabel}>{group.label}</Text>
              <View style={styles.variantList}>
                {group.values.map((value) => {
                  const active = selectedConfiguration[group.key] === value;
                  const candidates = variants.filter((variant) => configurationValue(variant, group) === value && variant.stock > 0);
                  const available = candidates.length > 0;
                  return <TouchableOpacity
                    key={`${group.key}-${value}`}
                    disabled={!available}
                    onPress={() => {
                      const closestVariant = candidates.sort((left, right) => {
                        const matchingLeft = configurationGroups.filter((other) => other.key !== group.key && configurationValue(left, other) === selectedConfiguration[other.key]).length;
                        const matchingRight = configurationGroups.filter((other) => other.key !== group.key && configurationValue(right, other) === selectedConfiguration[other.key]).length;
                        return matchingRight - matchingLeft;
                      })[0];
                      setSelectedConfiguration(Object.fromEntries(configurationGroups.map((other) => [other.key, configurationValue(closestVariant, other)])));
                      setQuantity(1);
                    }}
                    style={[styles.variantChip, active && styles.variantChipActive, !available && styles.variantChipDisabled]}
                  >
                    <Text style={[styles.variantName, active && styles.variantTextActive]}>{value}</Text>
                  </TouchableOpacity>;
                })}
              </View>
            </View>
          ))}

          {selectedVariant ? <Text style={styles.variantMeta}>SKU: {selectedVariant.sku}</Text> : null}

          {optionGroups.map((group) => (
            <View key={group.key} style={styles.optionBlock}>
              <Text style={styles.optionLabel}>{group.label}{group.required ? ' *' : ''}</Text>
              <View style={styles.variantList}>
                {group.options.map((option) => {
                  const active = selectedOptions[group.key] === option.id;
                  return <TouchableOpacity key={option.id} onPress={() => setSelectedOptions((current) => ({ ...current, [group.key]: option.id }))} style={[styles.variantChip, active && styles.variantChipActive]}>
                    <Text style={[styles.variantName, active && styles.variantTextActive]}>{option.value}</Text>
                    <Text style={[styles.variantPrice, active && styles.variantTextActive]}>{Number(option.extend_price) ? `+${formatMoney(option.extend_price)}` : 'Included'}</Text>
                  </TouchableOpacity>;
                })}
              </View>
            </View>
          ))}

          <View style={styles.quantityRow}>
            <Text style={styles.optionLabel}>Quantity</Text>
            <QuantityStepper value={quantity} max={currentStock} onChange={setQuantity} />
          </View>

          <View style={styles.deliveryCard}>
            <View style={styles.deliveryItem}>
              <Ionicons name="rocket-outline" size={18} color={COLORS.primary} />
              <View>
                <Text style={styles.deliveryTitle}>Free delivery over $75</Text>
                <Text style={styles.deliveryText}>Arrives in 2 – 4 business days</Text>
              </View>
            </View>
            <Divider style={{ marginVertical: SPACING.md }} />
            <View style={styles.deliveryItem}>
              <Ionicons name="refresh-outline" size={18} color={COLORS.success} />
              <View>
                <Text style={styles.deliveryTitle}>30-day free returns</Text>
                <Text style={styles.deliveryText}>No questions asked, free pickup</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          {product.highlights?.length ? (
            <View style={styles.highlights}>
              {product.highlights.map((highlight) => (
                <View key={highlight} style={styles.highlightRow}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                  <Text style={styles.highlightText}>{highlight}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {selectedSpecifications.length ? (
            <>
              <Text style={styles.sectionTitle}>Specifications</Text>
              <View style={styles.specCard}>
                {selectedSpecifications.map((spec, index) => (
                  <View
                    key={spec.label}
                    style={[styles.specRow, index !== selectedSpecifications.length - 1 && styles.specRowBorder]}
                  >
                    <Text style={styles.specLabel}>{spec.label}</Text>
                    <Text style={styles.specValue}>{spec.value}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          <View style={styles.reviewHeader}>
            <SectionHeader title="Reviews" subtitle={`${formatNumber(product.reviews)} verified buyers`} actionLabel="See all" onAction={() => router.push(`/reviews/${product.id}`)} style={{ flex: 1, marginBottom: 0 }} />
          </View>

          <View style={styles.ratingSummary}>
            <View style={styles.ratingBig}>
              <Text style={styles.ratingBigValue}>{Number(product.rating).toFixed(1)}</Text>
              <Rating value={product.rating} size={12} showValue={false} />
              <Text style={styles.ratingBigCount}>{formatNumber(product.reviews)} ratings</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              {ratingBuckets.map((bucket) => {
                const pct = reviews.length ? bucket.count / reviews.length : 0;
                return (
                  <View key={bucket.star} style={styles.bucketRow}>
                    <Text style={styles.bucketLabel}>{bucket.star}</Text>
                    <Ionicons name="star" size={10} color={COLORS.accent} />
                    <View style={styles.bucketTrack}>
                      <View style={[styles.bucketFill, { width: `${Math.max(4, pct * 100)}%` }]} />
                    </View>
                    <Text style={styles.bucketCount}>{bucket.count}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {reviews.slice(0, 2).map((review) => (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <Text style={styles.reviewUser}>{review.user}</Text>
                <Text style={styles.reviewDate}>{timeAgo(review.date)}</Text>
              </View>
              <Rating value={review.rating} size={11} showValue={false} />
              <Text style={styles.reviewText}>{review.text}</Text>
            </View>
          ))}

          <TouchableOpacity style={styles.allReviews} onPress={() => router.push(`/reviews/${product.id}`)}>
            <Text style={styles.allReviewsText}>Read all {formatNumber(product.reviews)} reviews</Text>
            <Ionicons name="arrow-forward" size={15} color={COLORS.primary} />
          </TouchableOpacity>

          {similar.length ? (
            <View style={{ marginTop: SPACING.xxl }}>
              <SectionHeader title="You may also like" subtitle={`More from ${product.category}`} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: SPACING.md }}>
                {similar.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    variant="compact"
                    onPress={() => router.push(`/product/${item.id}`)}
                    onWishlist={() => actions.toggleWishlist(item.id)}
                    wishlisted={selectors.isWishlisted(state, item.id)}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.cartBtn}
          onPress={() => router.push('/(tabs)/cart')}
        >
          <Ionicons name="cart-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <Button
          label={!selectedVariant ? 'Unavailable combination' : currentStock === 0 ? 'Sold out' : 'Add to cart'}
          variant="outline"
          onPress={addToCart}
          disabled={currentStock === 0}
          style={{ flex: 1 }}
        />
        <Button
          label="Buy now"
          onPress={buyNow}
          disabled={currentStock === 0}
          style={{ flex: 1 }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  content: { paddingBottom: SPACING.xxl },
  hero: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xs,
    height: 260,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTag: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  heroTagText: { fontSize: 10, fontWeight: '700', color: COLORS.textInverse },
  galleryThumbs: { gap: SPACING.sm, paddingHorizontal: SPACING.xl, paddingTop: SPACING.md },
  galleryThumb: { padding: 2, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  galleryThumbActive: { borderColor: COLORS.primary, borderWidth: 2 },
  heroDiscount: {
    position: 'absolute',
    bottom: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.danger,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  heroDiscountText: { fontSize: 11, fontWeight: '700', color: COLORS.textInverse },
  body: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg },
  brand: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 1 },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginTop: SPACING.xs, lineHeight: 28 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: SPACING.sm },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md },
  price: { fontSize: 28, fontWeight: '800', color: COLORS.primary },
  original: { fontSize: 15, color: COLORS.textMuted, textDecorationLine: 'line-through' },
  sold: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  optionBlock: { marginTop: SPACING.xl },
  optionLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  variantList: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  variantChip: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.full, backgroundColor: COLORS.surface },
  variantChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  variantChipDisabled: { opacity: 0.45 },
  variantChipText: { flex: 1, gap: 3 },
  variantName: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  variantMeta: { fontSize: 10, color: COLORS.textMuted },
  variantPrice: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  variantTextActive: { color: COLORS.primaryDark },
  colorChip: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  colorChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  colorChipText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  colorChipTextActive: { color: COLORS.primaryDark },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: COLORS.surface },
  swatchActive: { borderColor: COLORS.primary, transform: [{ scale: 1.08 }] },
  sizeChip: {
    minWidth: 44,
    height: 36,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeChipActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  sizeText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  sizeTextActive: { color: COLORS.textInverse },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xl,
  },
  deliveryCard: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  deliveryItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  deliveryTitle: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  deliveryText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: SPACING.xxl, marginBottom: SPACING.sm },
  description: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 21 },
  highlights: { marginTop: SPACING.md, gap: SPACING.sm },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  highlightText: { fontSize: 12, color: COLORS.text, flex: 1 },
  specCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    ...SHADOW.sm,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  specRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  specLabel: { fontSize: 12, color: COLORS.textSecondary },
  specValue: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.xxl },
  ratingSummary: {
    flexDirection: 'row',
    gap: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.md,
    ...SHADOW.sm,
  },
  ratingBig: { alignItems: 'center', justifyContent: 'center', width: 86 },
  ratingBigValue: { fontSize: 30, fontWeight: '800', color: COLORS.text },
  ratingBigCount: { fontSize: 10, color: COLORS.textMuted, marginTop: 3 },
  bucketRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bucketLabel: { fontSize: 10, color: COLORS.textSecondary, width: 8 },
  bucketTrack: { flex: 1, height: 5, borderRadius: 3, backgroundColor: COLORS.surfaceAlt, overflow: 'hidden' },
  bucketFill: { height: '100%', borderRadius: 3, backgroundColor: COLORS.accent },
  bucketCount: { fontSize: 10, color: COLORS.textMuted, width: 14, textAlign: 'right' },
  reviewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.md,
    ...SHADOW.sm,
  },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  reviewUser: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  reviewDate: { fontSize: 10, color: COLORS.textMuted },
  reviewText: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18, marginTop: 6 },
  allReviews: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: SPACING.md,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  allReviewsText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    ...SHADOW.lg,
  },
  cartBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
