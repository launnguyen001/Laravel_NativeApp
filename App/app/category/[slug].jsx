import { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING, categoryMeta } from '../../lib/theme';
import { formatNumber } from '../../lib/format';
import { EmptyState, Screen, ScreenHeader } from '../../components/ui';
import ProductCard from '../../components/ProductCard';

const { width } = Dimensions.get('window');

const SORTS = [
  { key: 'popular', label: 'Popular' },
  { key: 'priceAsc', label: 'Price: low to high' },
  { key: 'priceDesc', label: 'Price: high to low' },
  { key: 'rating', label: 'Top rated' },
  { key: 'discount', label: 'Biggest discount' },
];

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const [sort, setSort] = useState('popular');
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [remoteCategory, setRemoteCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const category = state.categories.find((c) => c.slug === slug) || remoteCategory;
  const meta = categoryMeta(category?.name);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    actions.loadCategoryProducts(String(slug), {
      sort: sort === 'priceAsc' ? 'price_asc' : sort === 'priceDesc' ? 'price_desc' : sort,
      on_sale: onSaleOnly ? 1 : undefined,
    }).then((result) => {
      if (!cancelled) {
        setRemoteCategory(result.category);
        setProducts(result.products);
        setTotal(result.total);
      }
    }).catch(() => {
      if (!cancelled) setProducts([]);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [slug, sort, onSaleOnly]);

  if (!category && loading) {
    return <Screen><ScreenHeader title="Loading category" /></Screen>;
  }

  if (!category) {
    return (
      <Screen>
        <ScreenHeader title="Category" />
        <EmptyState icon="alert-circle-outline" title="Category not found" actionLabel="Browse all" onAction={() => router.replace('/(tabs)/categories')} />
      </Screen>
    );
  }

  const avgRating = products.length ? products.reduce((sum, p) => sum + p.rating, 0) / products.length : 0;

  return (
    <Screen>
      <ScreenHeader
        title={category.name}
        subtitle={`${total} products · avg ${avgRating.toFixed(1)}★`}
        right={
          <TouchableOpacity style={styles.searchBtn} onPress={() => router.push({ pathname: '/search', params: { category: category.name } })}>
            <Ionicons name="search" size={18} color={COLORS.text} />
          </TouchableOpacity>
        }
      />

      <View style={styles.heroRow}>
        <View style={[styles.heroIcon, { backgroundColor: meta.bg }]}>
          <Ionicons name={meta.icon} size={30} color={meta.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroTitle}>{category.name}</Text>
          <Text style={styles.heroText}>
            {formatNumber(products.reduce((sum, p) => sum + p.sold, 0))} sold by {formatNumber(products.length)} listings
          </Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortRow}>
        {SORTS.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[styles.sortChip, sort === option.key && styles.sortChipActive]}
            onPress={() => setSort(option.key)}
          >
            <Text style={[styles.sortText, sort === option.key && styles.sortTextActive]}>{option.label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.sortChip, onSaleOnly && styles.sortChipActive]}
          onPress={() => setOnSaleOnly(!onSaleOnly)}
        >
          <Ionicons name="pricetag-outline" size={12} color={onSaleOnly ? COLORS.textInverse : COLORS.textSecondary} />
          <Text style={[styles.sortText, onSaleOnly && styles.sortTextActive]}>On sale</Text>
        </TouchableOpacity>
      </ScrollView>

      {products.length === 0 ? (
        <EmptyState
          icon="cube-outline"
          title="Nothing matches those filters"
          message="Try turning off the sale filter or browse another category."
          actionLabel="Clear filters"
          onAction={() => setOnSaleOnly(false)}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.gridWrap}>
          <View style={styles.grid}>
            {products.map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard
                  product={product}
                  wishlisted={selectors.isWishlisted(state, product.id)}
                  onWishlist={() => {
                    const added = actions.toggleWishlist(product.id);
                    toast(added ? 'Saved to wishlist' : 'Removed from wishlist', added ? 'success' : 'info');
                  }}
                  onAdd={() => {
                    actions.addToCart(product.id, 1);
                    toast('Added to cart');
                  }}
                  onPress={() => router.push(`/product/${product.id}`)}
                />
              </View>
            ))}
          </View>
          <View style={{ height: SPACING.xxl }} />
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  heroIcon: { width: 56, height: 56, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  heroText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  sortRow: { paddingHorizontal: SPACING.xl, gap: SPACING.sm, paddingBottom: SPACING.md },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortChipActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  sortText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  sortTextActive: { color: COLORS.textInverse },
  gridWrap: { paddingHorizontal: SPACING.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  gridItem: { width: (width - SPACING.xl * 2 - SPACING.md) / 2 },
});
