import { useEffect, useState } from 'react';
import { Dimensions, Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Button, Chip, EmptyState, Screen } from '../components/ui';
import ProductCard from '../components/ProductCard';

const { width } = Dimensions.get('window');

const PRICE_BANDS = [
  { key: 'any', label: 'Any price', min: 0, max: Infinity },
  { key: 'under2m', label: 'Under 2.000.000 ₫', min: 0, max: 2000000 },
  { key: '2mto10m', label: '2.000.000 – 10.000.000 ₫', min: 2000000, max: 10000000 },
  { key: '10mto30m', label: '10.000.000 – 30.000.000 ₫', min: 10000000, max: 30000000 },
  { key: 'over30m', label: '30.000.000 ₫+', min: 30000000, max: Infinity },
];

const SORTS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'priceAsc', label: 'Price ↑' },
  { key: 'priceDesc', label: 'Price ↓' },
  { key: 'rating', label: 'Rating' },
];

const TRENDING = ['smartphone', 'wireless earbuds', 'gaming laptop', 'mirrorless camera', 'smartwatch', 'tablet', 'mechanical keyboard', 'Bluetooth speaker'];

export default function SearchScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const state = useApp();

  const [query, setQuery] = useState(params.q ? String(params.q) : '');
  const [category, setCategory] = useState(params.category ? String(params.category) : 'All');
  const [priceBand, setPriceBand] = useState(params.deals ? 'any' : 'any');
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState(params.sort === 'featured' ? 'rating' : 'relevance');
  const [filtersOpen, setFiltersOpen] = useState(Boolean(params.category || params.deals));
  const [dealsOnly, setDealsOnly] = useState(Boolean(params.deals || params.flash));
  const [remoteProducts, setRemoteProducts] = useState(state.products);
  const band = PRICE_BANDS.find((b) => b.key === priceBand) || PRICE_BANDS[0];

  useEffect(() => {
    if (params.q) actions.addRecentSearch(String(params.q));
  }, [params.q]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      const selectedCategory = state.categories.find((item) => item.name === category);
      actions.searchProducts({
        q: query.trim() || undefined,
        category: selectedCategory?.id,
        min_price: band.min || undefined,
        max_price: Number.isFinite(band.max) ? band.max : undefined,
        min_rating: minRating || undefined,
        on_sale: dealsOnly ? 1 : undefined,
        sort: sort === 'priceAsc' ? 'price_asc' : sort === 'priceDesc' ? 'price_desc' : sort === 'rating' ? 'rating' : 'popular',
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
  }, [query, category, band, minRating, sort, dealsOnly, state.categories]);

  const results = remoteProducts;

  const isDiscovery = !query.trim() && category === 'All' && !dealsOnly && minRating === 0 && priceBand === 'any';
  const activeFilterCount =
    (category !== 'All' ? 1 : 0) + (priceBand !== 'any' ? 1 : 0) + (minRating > 0 ? 1 : 0) + (dealsOnly ? 1 : 0);

  const resetFilters = () => {
    setCategory('All');
    setPriceBand('any');
    setMinRating(0);
    setDealsOnly(false);
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={21} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.searchField}>
          <Ionicons name="search" size={17} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search products, brands..."
            placeholderTextColor={COLORS.textMuted}
            autoFocus={!isDiscovery}
            returnKeyType="search"
            onSubmitEditing={() => actions.addRecentSearch(query)}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setFiltersOpen(true)}>
          <Ionicons name="options-outline" size={18} color={COLORS.textInverse} />
          {activeFilterCount ? (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        <Chip label="All" active={category === 'All'} onPress={() => setCategory('All')} />
        {state.categories.map((cat) => (
          <Chip key={cat.slug} label={cat.name} active={category === cat.name} onPress={() => setCategory(cat.name)} />
        ))}
      </ScrollView>

      {isDiscovery ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.discovery}>
          {state.recentSearches.length ? (
            <>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Recent searches</Text>
                <TouchableOpacity onPress={() => actions.clearRecentSearches()}>
                  <Text style={styles.clearText}>Clear</Text>
                </TouchableOpacity>
              </View>
              {state.recentSearches.map((term) => (
                <TouchableOpacity key={term} style={styles.recentRow} onPress={() => setQuery(term)}>
                  <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
                  <Text style={styles.recentText}>{term}</Text>
                  <Ionicons name="arrow-up-outline" size={14} color={COLORS.textMuted} style={{ transform: [{ rotate: '45deg' }] }} />
                </TouchableOpacity>
              ))}
            </>
          ) : null}

          <Text style={[styles.sectionTitle, { marginTop: SPACING.xxl }]}>Trending now</Text>
          <View style={styles.trendingWrap}>
            {TRENDING.map((term) => (
              <TouchableOpacity key={term} style={styles.trendChip} onPress={() => setQuery(term)}>
                <Ionicons name="trending-up" size={13} color={COLORS.primary} />
                <Text style={styles.trendText}>{term}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { marginTop: SPACING.xxl }]}>Popular right now</Text>
          <View style={styles.grid}>
            {[...state.products].sort((a, b) => b.sold - a.sold).slice(0, 4).map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard product={product} onPress={() => router.push(`/product/${product.id}`)} />
              </View>
            ))}
          </View>
          <View style={{ height: SPACING.xxl }} />
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.resultsWrap}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>
              {results.length} result{results.length === 1 ? '' : 's'}
              {query ? ` for "${query}"` : ''}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: SPACING.sm }}>
              {SORTS.map((option) => (
                <Chip key={option.key} label={option.label} active={sort === option.key} onPress={() => setSort(option.key)} />
              ))}
            </ScrollView>
          </View>

          {results.length === 0 ? (
            <EmptyState
              icon="search-outline"
              title="No products found"
              message="Try a different keyword or loosen the filters."
              actionLabel="Reset filters"
              onAction={() => {
                resetFilters();
                setQuery('');
              }}
            />
          ) : (
            <View style={styles.grid}>
              {results.map((product) => (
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
          )}
          <View style={{ height: SPACING.xxl }} />
        </ScrollView>
      )}

      <Modal visible={filtersOpen} transparent animationType="slide" onRequestClose={() => setFiltersOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filters</Text>
              <TouchableOpacity onPress={resetFilters}>
                <Text style={styles.clearText}>Reset</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: SPACING.lg }}>
              <Text style={styles.filterLabel}>Category</Text>
              <View style={styles.wrapRow}>
                <Chip label="All" active={category === 'All'} onPress={() => setCategory('All')} />
                {state.categories.map((cat) => (
                  <Chip key={cat.slug} label={cat.name} active={category === cat.name} onPress={() => setCategory(cat.name)} />
                ))}
              </View>

              <Text style={styles.filterLabel}>Price</Text>
              <View style={styles.wrapRow}>
                {PRICE_BANDS.map((option) => (
                  <Chip key={option.key} label={option.label} active={priceBand === option.key} onPress={() => setPriceBand(option.key)} />
                ))}
              </View>

              <Text style={styles.filterLabel}>Minimum rating</Text>
              <View style={styles.wrapRow}>
                {[0, 4, 4.5].map((value) => (
                  <Chip
                    key={value}
                    label={value === 0 ? 'Any' : `${value}★ & up`}
                    icon={value ? 'star' : undefined}
                    active={minRating === value}
                    onPress={() => setMinRating(value)}
                  />
                ))}
              </View>

              <TouchableOpacity style={styles.dealToggle} onPress={() => setDealsOnly(!dealsOnly)}>
                <View style={styles.dealToggleLeft}>
                  <Ionicons name="pricetag-outline" size={17} color={COLORS.danger} />
                  <Text style={styles.dealToggleText}>Only show discounted items</Text>
                </View>
                <View style={[styles.checkbox, dealsOnly && styles.checkboxActive]}>
                  {dealsOnly ? <Ionicons name="checkmark" size={12} color={COLORS.textInverse} /> : null}
                </View>
              </TouchableOpacity>
            </ScrollView>

            <Button label={`Show ${results.length} results`} onPress={() => setFiltersOpen(false)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
  },
  searchField: {
    flex: 1,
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
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.surface,
  },
  filterBadgeText: { fontSize: 9, fontWeight: '700', color: COLORS.textInverse },
  chipRow: { paddingHorizontal: SPACING.xl, gap: SPACING.sm, paddingVertical: SPACING.md },
  discovery: { paddingHorizontal: SPACING.xl },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  clearText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  recentText: { flex: 1, fontSize: 13, color: COLORS.text },
  trendingWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  trendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
  },
  trendText: { fontSize: 11, fontWeight: '600', color: COLORS.primary },
  resultsWrap: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  resultsHeader: { gap: SPACING.md, marginBottom: SPACING.lg },
  resultsCount: { fontSize: 12, color: COLORS.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  gridItem: { width: (width - SPACING.xl * 2 - SPACING.md) / 2 },
  modalBackdrop: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, marginBottom: SPACING.lg },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  filterLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginTop: SPACING.lg, marginBottom: SPACING.sm },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  dealToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xl,
    padding: SPACING.md,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: RADIUS.md,
  },
  dealToggleLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  dealToggleText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: { backgroundColor: COLORS.danger },
});
