import { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatMoney } from '../../lib/format';
import { Badge, Button, EmptyState, IconButton, ProductImage, Rating, Screen } from '../../components/ui';

const { width } = Dimensions.get('window');

export default function WishlistScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const items = selectors.wishlistProducts(state);
  const [view, setView] = useState('grid');

  const addAll = () => {
    if (!items.length) return;
    items.forEach((product) => actions.addToCart(product.id, 1));
    toast(`${items.length} item${items.length > 1 ? 's' : ''} added to cart`);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Wishlist</Text>
          <Text style={styles.subtitle}>{items.length} saved item{items.length === 1 ? '' : 's'}</Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon={view === 'grid' ? 'list-outline' : 'grid-outline'}
            onPress={() => setView(view === 'grid' ? 'list' : 'grid')}
          />
          <IconButton icon="cart-outline" onPress={() => router.push('/(tabs)/cart')} />
        </View>
      </View>

      {items.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No favorites yet"
          message="Tap the heart on any product to save it here for later."
          actionLabel="Discover products"
          onAction={() => router.push('/(tabs)/categories')}
        />
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>Total value</Text>
                <Text style={styles.summaryValue}>{formatMoney(items.reduce((sum, p) => sum + p.price, 0))}</Text>
              </View>
              <Button label="Add all to cart" size="sm" icon="cart-outline" onPress={addAll} />
            </View>

            {view === 'grid' ? (
              <View style={styles.grid}>
                {items.map((product) => (
                  <View key={product.id} style={styles.gridItem}>
                    <TouchableOpacity
                      activeOpacity={0.9}
                      style={styles.card}
                      onPress={() => router.push(`/product/${product.id}`)}
                    >
                      <View style={[styles.cardImage, { backgroundColor: product.color }]}> 
                        <ProductImage product={product} size={128} width="100%" height={128} radius={0} />
                        <TouchableOpacity style={styles.heart} onPress={() => actions.toggleWishlist(product.id)}>
                          <Ionicons name="heart" size={15} color={COLORS.danger} />
                        </TouchableOpacity>
                        {product.stock === 0 ? (
                          <View style={styles.soldOut}>
                            <Text style={styles.soldOutText}>Sold out</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.cardBrand}>{product.brand}</Text>
                      <Text style={styles.cardName} numberOfLines={2}>
                        {product.name}
                      </Text>
                      <Rating value={product.rating} size={11} />
                      <View style={styles.cardBottom}>
                        <Text style={styles.cardPrice}>{formatMoney(product.price)}</Text>
                        <TouchableOpacity
                          style={styles.cardAdd}
                          disabled={product.stock === 0}
                          onPress={() => {
                            actions.moveToCart(product.id);
                            toast('Moved to cart');
                          }}
                        >
                          <Ionicons name="cart-outline" size={15} color={COLORS.textInverse} />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.list}>
                {items.map((product) => (
                  <View key={product.id} style={styles.row}>
                    <ProductImage product={product} size={70} />
                    <TouchableOpacity style={styles.rowBody} onPress={() => router.push(`/product/${product.id}`)}>
                      <Text style={styles.rowName} numberOfLines={2}>
                        {product.name}
                      </Text>
                      <Text style={styles.rowPrice}>{formatMoney(product.price)}</Text>
                      {product.stock <= 5 ? (
                        <Badge
                          label={product.stock === 0 ? 'Sold out' : `Only ${product.stock} left`}
                          color={COLORS.danger}
                          bg={COLORS.dangerSoft}
                        />
                      ) : null}
                    </TouchableOpacity>
                    <View style={styles.rowActions}>
                      <TouchableOpacity
                        style={styles.rowBtn}
                        onPress={() => {
                          actions.moveToCart(product.id);
                          toast('Moved to cart');
                        }}
                      >
                        <Ionicons name="cart-outline" size={16} color={COLORS.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.rowBtn, { backgroundColor: COLORS.dangerSoft }]}
                        onPress={() => actions.toggleWishlist(product.id)}
                      >
                        <Ionicons name="heart-dislike-outline" size={16} color={COLORS.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
            <View style={{ height: SPACING.xxl }} />
          </ScrollView>
        </>
      )}
    </Screen>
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
  headerActions: { flexDirection: 'row', gap: SPACING.sm },
  content: { paddingHorizontal: SPACING.xl },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOW.sm,
  },
  summaryText: { flex: 1 },
  summaryTitle: { fontSize: 11, color: COLORS.textMuted },
  summaryValue: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  gridItem: { width: (width - SPACING.xl * 2 - SPACING.md) / 2 },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.sm, ...SHADOW.sm },
  cardImage: { height: 120, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  heart: {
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
  soldOut: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: 'rgba(15,23,42,0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  soldOutText: { fontSize: 9, fontWeight: '700', color: COLORS.textInverse },
  cardBrand: { fontSize: 9, fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', marginTop: SPACING.sm, letterSpacing: 0.4 },
  cardName: { fontSize: 12, fontWeight: '600', color: COLORS.text, lineHeight: 16, minHeight: 32, marginTop: 2 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.xs },
  cardPrice: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  cardAdd: { width: 28, height: 28, borderRadius: RADIUS.sm, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  list: { gap: SPACING.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOW.sm,
  },
  rowBody: { flex: 1, gap: 4 },
  rowName: { fontSize: 13, fontWeight: '600', color: COLORS.text, lineHeight: 17 },
  rowPrice: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  rowActions: { gap: SPACING.xs },
  rowBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
