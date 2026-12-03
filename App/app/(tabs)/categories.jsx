import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../../lib/store';
import { COLORS, RADIUS, SHADOW, SPACING, categoryMeta } from '../../lib/theme';
import { formatMoney } from '../../lib/format';
import { Badge, IconButton, Screen, SearchBar, SectionHeader } from '../../components/ui';

export default function CategoriesScreen() {
  const router = useRouter();
  const state = useApp();

  const dealCount = state.products.filter((p) => p.originalPrice > p.price).length;

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Browse</Text>
          <Text style={styles.subtitle}>{state.catalogTotal || state.products.length} products · {state.categories.length} categories</Text>
        </View>
        <IconButton icon="heart-outline" onPress={() => router.push('/(tabs)/wishlist')} />
      </View>

      <View style={styles.searchWrap}>
        <SearchBar onPress={() => router.push('/search')} placeholder="Search the whole catalogue" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.dealBanner} activeOpacity={0.9} onPress={() => router.push('/search?deals=1')}>
          <View style={styles.dealIcon}>
            <Ionicons name="pricetags-outline" size={22} color={COLORS.textInverse} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.dealTitle}>{dealCount} items on sale right now</Text>
            <Text style={styles.dealText}>Save up to 40% across every department</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
        </TouchableOpacity>

        <SectionHeader title="All categories" subtitle="Tap a department to start browsing" style={styles.section} />

        <View style={styles.grid}>
          {state.categories.map((category) => {
            const meta = categoryMeta(category.name);
            const items = state.products.filter((p) => p.category === category.name);
            const minPrice = items.length ? Math.min(...items.map((p) => p.price)) : 0;
            return (
              <TouchableOpacity
                key={category.slug}
                activeOpacity={0.9}
                style={styles.card}
                onPress={() => router.push(`/category/${category.slug}`)}
              >
                <View style={[styles.cardIcon, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={26} color={meta.color} />
                </View>
                <Text style={styles.cardTitle}>{category.name}</Text>
                <Text style={styles.cardCount}>{category.productsCount ?? items.length} products</Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.cardPrice}>from {formatMoney(minPrice)}</Text>
                  <View style={[styles.cardArrow, { backgroundColor: meta.bg }]}>
                    <Ionicons name="arrow-forward" size={13} color={meta.color} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionHeader title="Shop by brand" subtitle="Trusted names in the store" style={styles.section} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandList}>
          {state.brands.slice(0, 12).map((brand) => (
            <TouchableOpacity
              key={brand.id}
              style={styles.brandChip}
              onPress={() => router.push({ pathname: '/search', params: { q: brand.name } })}
            >
              <Text style={styles.brandChipText}>{brand.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.helpCard} activeOpacity={0.9} onPress={() => router.push('/support')}>
          <Ionicons name="chatbubbles-outline" size={26} color={COLORS.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.helpTitle}>Can't find something?</Text>
            <Text style={styles.helpText}>Our team replies in minutes, 7 days a week.</Text>
          </View>
          <Badge label="Chat" color={COLORS.primary} bg={COLORS.primarySoft} />
        </TouchableOpacity>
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
  content: { paddingBottom: SPACING.xxl },
  dealBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    padding: SPACING.lg,
    backgroundColor: COLORS.accentSoft,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  dealIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dealTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  dealText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  section: { marginTop: SPACING.xxl, paddingHorizontal: SPACING.xl },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  card: {
    width: '47.5%',
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  cardCount: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  cardPrice: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  cardArrow: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  brandList: { gap: SPACING.sm, paddingHorizontal: SPACING.xl },
  brandChip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  brandChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.xxl,
    marginHorizontal: SPACING.xl,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    ...SHADOW.sm,
  },
  helpTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  helpText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
});
