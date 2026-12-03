import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from './Typography';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { discountPercent, formatMoney, formatNumber } from '../lib/format';
import { Badge, ProductImage, Rating } from './ui';

export default function ProductCard({
  product,
  variant = 'grid',
  onPress,
  onAdd,
  onWishlist,
  wishlisted = false,
  style,
}) {
  if (variant === 'compact') {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.compact, style]}>
        <ProductImage product={product} size={108} radius={RADIUS.md} />
        <TouchableOpacity style={styles.compactHeart} onPress={onWishlist} hitSlop={8}>
          <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={16} color={wishlisted ? COLORS.danger : COLORS.textMuted} />
        </TouchableOpacity>
        <Text style={styles.compactName} numberOfLines={2}>
          {product.name}
        </Text>
        <View style={styles.compactBottom}>
          <Text style={styles.compactPrice}>{formatMoney(product.price)}</Text>
          <Rating value={product.rating} size={11} count={undefined} />
        </View>
      </TouchableOpacity>
    );
  }

  if (variant === 'row') {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.row, style]}>
        <ProductImage product={product} size={72} radius={RADIUS.md} />
        <View style={styles.rowBody}>
          <Text style={styles.rowBrand}>{product.brand}</Text>
          <Text style={styles.rowName} numberOfLines={2}>
            {product.name}
          </Text>
          <View style={styles.rowBottom}>
            <Text style={styles.rowPrice}>{formatMoney(product.price)}</Text>
            <Rating value={product.rating} size={11} count={product.reviews} />
          </View>
        </View>
        {product.stock === 0 ? <Badge label="Sold out" color={COLORS.danger} bg={COLORS.dangerSoft} /> : null}
      </TouchableOpacity>
    );
  }

  const discount = discountPercent(product.price, product.originalPrice);

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={[styles.grid, style]}>
      <View style={[styles.gridImageWrap, { backgroundColor: product.color || COLORS.surfaceAlt }]}>
        <ProductImage product={product} size={128} width="100%" height={128} radius={0} />
        {product.tag ? (
          <View style={styles.gridTag}>
            <Text style={styles.gridTagText}>{product.tag}</Text>
          </View>
        ) : null}
        {discount > 0 ? (
          <View style={styles.gridDiscount}>
            <Text style={styles.gridDiscountText}>-{discount}%</Text>
          </View>
        ) : null}
        {onWishlist ? (
          <TouchableOpacity style={styles.gridHeart} onPress={onWishlist} hitSlop={8}>
            <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={16} color={wishlisted ? COLORS.danger : COLORS.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>
      <View style={styles.gridBody}>
        <Text style={styles.gridBrand} numberOfLines={1}>
          {product.brand}
        </Text>
        <Text style={styles.gridName} numberOfLines={2}>
          {product.name}
        </Text>
        <View style={styles.gridRating}>
          <Rating value={product.rating} size={11} count={`${formatNumber(product.reviews)}`} />
        </View>
        <View style={styles.gridFooter}>
          <View style={styles.gridPrices}>
            <Text style={styles.gridPrice}>{formatMoney(product.price)}</Text>
            {product.originalPrice ? (
              <Text style={styles.gridOriginal}>{formatMoney(product.originalPrice)}</Text>
            ) : null}
          </View>
          {onAdd ? (
            <TouchableOpacity style={styles.gridAdd} onPress={onAdd} disabled={product.stock === 0}>
              <Ionicons
                name={product.stock === 0 ? 'close' : 'add'}
                size={18}
                color={product.stock === 0 ? COLORS.textMuted : COLORS.textInverse}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  grid: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  gridImageWrap: {
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridTag: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  gridTagText: { fontSize: 9, fontWeight: '700', color: COLORS.textInverse },
  gridDiscount: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.dangerSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  gridDiscountText: { fontSize: 10, fontWeight: '700', color: COLORS.danger },
  gridHeart: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridBody: { padding: SPACING.md, gap: 3 },
  gridBrand: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  gridName: { fontSize: 13, fontWeight: '600', color: COLORS.text, lineHeight: 17, minHeight: 34 },
  gridRating: { marginTop: 1 },
  gridFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xs },
  gridPrices: { flex: 1 },
  gridPrice: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  gridOriginal: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: 'line-through' },
  gridAdd: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.sm,
  },
  rowBody: { flex: 1 },
  rowBrand: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  rowName: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginTop: 2, lineHeight: 17 },
  rowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 },
  rowPrice: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  compact: {
    width: 140,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    ...SHADOW.sm,
  },
  compactHeart: { position: 'absolute', top: SPACING.md, right: SPACING.md, zIndex: 2 },
  compactName: { fontSize: 12, fontWeight: '600', color: COLORS.text, marginTop: SPACING.sm, lineHeight: 16, minHeight: 32 },
  compactBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xs },
  compactPrice: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
});
