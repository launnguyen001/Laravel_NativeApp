import { useMemo, useState } from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING, categoryMeta } from '../../lib/theme';
import { formatMoney } from '../../lib/format';
import { Avatar, Badge, IconButton, ProductImage, Rating, Screen, SectionHeader } from '../../components/ui';
import ProductCard from '../../components/ProductCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = SPACING.md;
export default function HomeScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const cartCount = selectors.cartCount(state);
  const unread = selectors.unreadCount(state);
  const [refreshing, setRefreshing] = useState(false);

  const featured = state.products.filter((p) => p.featured).slice(0, 6);
  const flash = useMemo(
    () =>
      [...state.products]
        .filter((p) => p.originalPrice > p.price)
        .sort((a, b) => b.originalPrice / b.price - a.originalPrice / a.price)
        .slice(0, 8),
    [state.products]
  );
  const topRated = useMemo(() => [...state.products].sort((a, b) => b.rating - a.rating).slice(0, 8), [state.products]);

  if (!state.settings.onboarded) return <Redirect href="/onboarding" />;

  const addToCart = (product) => {
    actions.addToCart(product.id, 1);
    toast(`${product.name} added to cart`);
  };

  const toggleWishlist = (product) => {
    const added = actions.toggleWishlist(product.id);
    toast(added ? 'Saved to wishlist' : 'Removed from wishlist', added ? 'success' : 'info');
  };

  return (
    <Screen padded={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              actions.refreshStore().catch(() => {}).finally(() => setRefreshing(false));
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
              <Avatar name={user?.name || 'Guest Shopper'} color={user?.avatarColor || COLORS.primary} size={44} />
            </TouchableOpacity>
            <View>
              <Text style={styles.greeting}>
                {user ? `Hi, ${user.name.split(' ')[0]}` : 'Welcome to CCQ'}
              </Text>
              <Text style={styles.greetingSub}>
                {user ? 'What are you shopping today?' : 'Sign in for a better experience'}
              </Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <IconButton icon="notifications-outline" badge={unread} onPress={() => router.push('/notifications')} />
            <IconButton icon="cart-outline" badge={cartCount} onPress={() => router.push('/(tabs)/cart')} />
          </View>
        </View>

        <TouchableOpacity activeOpacity={0.9} style={styles.searchBar} onPress={() => router.push('/search')}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <Text style={styles.searchText}>Search products, brands and more</Text>
          <View style={styles.searchFilter}>
            <Ionicons name="options-outline" size={17} color={COLORS.textInverse} />
          </View>
        </TouchableOpacity>

        {featured[0] ? (
          <View style={styles.promoSection}>
            <TouchableOpacity
              activeOpacity={0.95}
              onPress={() => router.push(`/product/${featured[0].id}`)}
              style={styles.promo}
            >
              <Text style={styles.promoTag}>{featured[0].tag || featured[0].brand}</Text>
              <Text style={styles.promoTitle} numberOfLines={1}>{featured[0].name}</Text>
              <Text style={styles.promoSubtitle} numberOfLines={2}>{featured[0].description || featured[0].brand}</Text>
              <View style={styles.promoBtn}>
                <Text style={styles.promoBtnText}>View product</Text>
                <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
              </View>
              <View style={styles.promoCircleLarge} />
              <View style={styles.promoCircleSmall} />
            </TouchableOpacity>
          </View>
        ) : null}

        {state.apiError && !state.products.length ? (
          <View style={styles.catalogMessage}>
            <Text style={styles.catalogMessageTitle}>Store data is unavailable</Text>
            <Text style={styles.catalogMessageText}>{state.apiError}</Text>
            <TouchableOpacity onPress={() => actions.refreshStore().catch(() => {})}>
              <Text style={styles.catalogRetry}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : null}
        {!state.apiError && !state.products.length ? (
          <View style={styles.catalogMessage}>
            <Text style={styles.catalogMessageTitle}>No products available</Text>
            <Text style={styles.catalogMessageText}>The server has not published any products yet.</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <SectionHeader
            title="Categories"
            actionLabel="See all"
            onAction={() => router.push('/(tabs)/categories')}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            {state.categories.map((category) => {
              const meta = categoryMeta(category.name);
              const count = state.products.filter((p) => p.category === category.name).length;
              return (
                <TouchableOpacity
                  key={category.slug}
                  style={styles.categoryItem}
                  onPress={() => router.push(`/category/${category.slug}`)}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: meta.bg }]}>
                    <Ionicons name={meta.icon} size={22} color={meta.color} />
                  </View>
                  <Text style={styles.categoryName} numberOfLines={1}>
                    {category.name}
                  </Text>
                  <Text style={styles.categoryCount}>{count} items</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.flashCard}>
          <View style={styles.flashHeader}>
            <View style={styles.flashTitleWrap}>
              <Ionicons name="flash" size={18} color={COLORS.accent} />
              <Text style={styles.flashTitle}>Flash sale</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/search?flash=1')}>
              <Text style={styles.flashLink}>View all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flashList}>
            {flash.map((product) => (
              <View key={product.id} style={styles.flashItem}>
                <ProductImage product={product} size={64} radius={RADIUS.md} />
                <View style={styles.flashItemBody}>
                  <Text style={styles.flashName} numberOfLines={2}>
                    {product.name}
                  </Text>
                  <Text style={styles.flashPrice}>{formatMoney(product.price)}</Text>
                  <Text style={styles.flashOriginal}>{formatMoney(product.originalPrice)}</Text>
                </View>
                <TouchableOpacity style={styles.flashAdd} onPress={() => addToCart(product)}>
                  <Ionicons name="add" size={16} color={COLORS.textInverse} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="Featured for you"
            subtitle="Handpicked by our curators"
            actionLabel="See all"
            onAction={() => router.push('/search?sort=featured')}
          />
          <View style={styles.grid}>
            {featured.map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard
                  product={product}
                  wishlisted={selectors.isWishlisted(state, product.id)}
                  onWishlist={() => toggleWishlist(product)}
                  onAdd={() => addToCart(product)}
                  onPress={() => router.push(`/product/${product.id}`)}
                />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Top rated" subtitle="Highest rated products in the catalogue" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ratedList}>
            {topRated.map((product) => (
              <View key={product.id} style={styles.ratedItem}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={styles.ratedCard}
                  onPress={() => router.push(`/product/${product.id}`)}
                >
                  <View style={[styles.ratedImage, { backgroundColor: product.color }]}>
                    <ProductImage product={product} size={92} width="100%" height={92} radius={0} />
                  </View>
                  <Text style={styles.ratedName} numberOfLines={2}>
                    {product.name}
                  </Text>
                  <Rating value={product.rating} size={11} />
                  <Text style={styles.ratedPrice}>{formatMoney(product.price)}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.brandCard}>
          <View style={{ flex: 1 }}>
            <Badge label="Need help?" />
            <Text style={styles.brandTitle}>Questions about an order?</Text>
            <Text style={styles.brandText}>
              Contact support for help with products, orders or your account.
            </Text>
            <TouchableOpacity style={styles.brandBtn} onPress={() => router.push('/support')}>
              <Text style={styles.brandBtnText}>Learn more</Text>
            </TouchableOpacity>
          </View>
          <Ionicons name="shield-checkmark-outline" size={64} color={COLORS.primary} style={{ opacity: 0.25 }} />
        </View>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: SPACING.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, flex: 1 },
  greeting: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  greetingSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: SPACING.sm },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 50,
    marginHorizontal: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    ...SHADOW.sm,
  },
  searchText: { flex: 1, fontSize: 13, color: COLORS.textMuted },
  searchFilter: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoSection: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl },
  promo: {
    flex: 1,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  promoTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: COLORS.accentSoft,
  },
  promoTitle: { fontSize: 26, fontWeight: '800', color: COLORS.textInverse, marginTop: SPACING.sm },
  promoSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 3, maxWidth: '75%' },
  promoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginTop: SPACING.lg,
  },
  promoBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  promoCircleLarge: {
    position: 'absolute',
    right: -30,
    top: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  promoCircleSmall: {
    position: 'absolute',
    right: 40,
    bottom: -50,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  catalogMessage: { marginHorizontal: SPACING.xl, marginTop: SPACING.xl, padding: SPACING.lg, borderRadius: RADIUS.lg, backgroundColor: COLORS.surface },
  catalogMessageTitle: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
  catalogMessageText: { color: COLORS.textSecondary, fontSize: 12, marginTop: SPACING.xs },
  catalogRetry: { color: COLORS.primary, fontSize: 12, fontWeight: '700', marginTop: SPACING.md },
  section: { marginTop: SPACING.xxl, paddingHorizontal: SPACING.xl },
  categoryList: { gap: SPACING.lg, paddingRight: SPACING.xl },
  categoryItem: { width: 68, alignItems: 'center', gap: 3 },
  categoryIcon: { width: 56, height: 56, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  categoryName: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'center' },
  categoryCount: { fontSize: 9, color: COLORS.textMuted },
  flashCard: {
    marginTop: SPACING.xxl,
    marginHorizontal: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    ...SHADOW.sm,
  },
  flashHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  flashTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  flashTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  flashLink: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  flashList: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, gap: SPACING.md },
  flashItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    width: 210,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  flashItemBody: { flex: 1 },
  flashName: { fontSize: 11, fontWeight: '600', color: COLORS.text, lineHeight: 15 },
  flashPrice: { fontSize: 13, fontWeight: '800', color: COLORS.danger, marginTop: 2 },
  flashOriginal: { fontSize: 10, color: COLORS.textMuted, textDecorationLine: 'line-through' },
  flashAdd: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP },
  gridItem: { width: (SCREEN_WIDTH - SPACING.xl * 2 - CARD_GAP) / 2 },
  ratedList: { gap: SPACING.md, paddingRight: SPACING.xl },
  ratedItem: { width: 130 },
  ratedCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    gap: 3,
    ...SHADOW.sm,
  },
  ratedImage: { height: 90, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  ratedName: { fontSize: 12, fontWeight: '600', color: COLORS.text, lineHeight: 16, minHeight: 32, marginTop: 4 },
  ratedPrice: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  brandCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.xxl,
    marginHorizontal: SPACING.xl,
    padding: SPACING.xl,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.lg,
  },
  brandTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: SPACING.sm },
  brandText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 17 },
  brandBtn: {
    alignSelf: 'flex-start',
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
  },
  brandBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.textInverse },
});
