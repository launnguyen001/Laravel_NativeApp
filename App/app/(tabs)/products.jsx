import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Text, TextInput } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { Chip, EmptyState, IconButton, Screen } from '../../components/ui';
import ProductCard from '../../components/ProductCard';

const SORTS = [
  { key: 'featured', label: 'Featured' },
  { key: 'priceAsc', label: 'Price ↑' },
  { key: 'priceDesc', label: 'Price ↓' },
  { key: 'rating', label: 'Rating' },
  { key: 'newest', label: 'Newest' },
];

export default function ProductsScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const { width } = useWindowDimensions();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [remoteProducts, setRemoteProducts] = useState(state.products);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      const selectedCategory = state.categories.find((item) => item.name === category);
      actions.searchProducts({
        q: query.trim() || undefined,
        category: selectedCategory?.id,
        on_sale: dealsOnly ? 1 : undefined,
        sort: sort === 'featured' ? 'popular' : sort === 'priceAsc' ? 'price_asc' : sort === 'priceDesc' ? 'price_desc' : sort === 'newest' ? 'latest' : 'rating',
      }).then((items) => {
        if (!cancelled) setRemoteProducts(items);
      }).catch(() => {
        if (!cancelled) setRemoteProducts([]);
      });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, category, dealsOnly, sort, state.categories]);

  const results = remoteProducts;

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setSort('featured');
    setDealsOnly(false);
  };

  const hasFilters = Boolean(query.trim()) || category !== 'All' || dealsOnly;
  const cardWidth = (width - SPACING.xl * 2 - SPACING.md) / 2;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Products</Text>
          <Text style={styles.subtitle}>
            {state.catalogTotal || state.products.length} products · {state.categories.length} categories
          </Text>
        </View>
        <IconButton icon="heart-outline" onPress={() => router.push('/(tabs)/wishlist')} />
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchField}>
          <Ionicons name="search" size={17} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search products, brands..."
            placeholderTextColor={COLORS.textMuted}
            returnKeyType="search"
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        horizontal
        style={styles.filterRow}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chipRow}
      >
        <Chip label="All" active={category === 'All'} onPress={() => setCategory('All')} />
        {state.categories.map((cat) => (
          <Chip
            key={cat.slug}
            label={cat.name}
            active={category === cat.name}
            onPress={() => setCategory(cat.name)}
          />
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        style={styles.filterRow}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chipRow}
      >
        {SORTS.map((option) => (
          <Chip
            key={option.key}
            label={option.label}
            active={sort === option.key}
            onPress={() => setSort(option.key)}
          />
        ))}
        <Chip
          label="On sale"
          icon="pricetag-outline"
          tone={COLORS.danger}
          active={dealsOnly}
          onPress={() => setDealsOnly(!dealsOnly)}
        />
      </ScrollView>

      <ScrollView
        style={styles.resultsScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsCount}>
            {results.length} product{results.length === 1 ? '' : 's'}
            {query.trim() ? ` for "${query.trim()}"` : ''}
          </Text>
          {hasFilters ? (
            <TouchableOpacity onPress={resetFilters} hitSlop={8}>
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {results.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No products found"
            message="Try a different keyword or loosen the filters."
            actionLabel="Reset filters"
            onAction={resetFilters}
          />
        ) : (
          <View style={styles.grid}>
            {results.map((product) => (
              <View key={product.id} style={{ width: cardWidth }}>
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
        )}
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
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
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  searchWrap: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 46,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    ...SHADOW.sm,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  filterRow: { flexGrow: 0, flexShrink: 0 },
  chipRow: { paddingHorizontal: SPACING.xl, gap: SPACING.sm, paddingTop: SPACING.md },
  resultsScroll: { flex: 1 },
  content: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  resultsCount: { fontSize: 12, color: COLORS.textSecondary },
  clearText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
});
