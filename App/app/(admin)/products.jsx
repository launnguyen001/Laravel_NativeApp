import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { ConfirmDialog } from '../../components/Sheets';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatMoney, formatNumber } from '../../lib/format';
import { Badge, Button, Chip, EmptyState, ProductImage, Screen } from '../../components/ui';

const SORTS = [
  { key: 'name', label: 'Name' },
  { key: 'stock', label: 'Stock' },
  { key: 'price', label: 'Price' },
  { key: 'sold', label: 'Best selling' },
];

export default function AdminProducts() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('name');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const products = useMemo(() => {
    const term = query.trim().toLowerCase();
    let items = state.products.filter((product) => {
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.brand.toLowerCase().includes(term);
      const matchesCategory = category === 'All' || product.category === category;
      const matchesStock = !lowStockOnly || product.stock <= 10;
      return matchesTerm && matchesCategory && matchesStock;
    });
    items = [...items].sort((a, b) => {
      if (sort === 'stock') return a.stock - b.stock;
      if (sort === 'price') return b.price - a.price;
      if (sort === 'sold') return b.sold - a.sold;
      return a.name.localeCompare(b.name);
    });
    return items;
  }, [state.products, query, category, sort, lowStockOnly]);

  const totalValue = state.products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const lowCount = state.products.filter((p) => p.stock <= 10).length;

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Products</Text>
          <Text style={styles.subtitle}>
            {state.products.length} listed · {formatMoney(totalValue, { compact: true })} inventory value
          </Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/(admin)/product-form')}>
          <Ionicons name="add" size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={17} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search by product or brand..."
            placeholderTextColor={COLORS.textMuted}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.chipBlock}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {['All', ...state.categories.map((c) => c.name)].map((item) => (
            <Chip key={item} label={item} active={category === item} onPress={() => setCategory(item)} />
          ))}
        </ScrollView>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {SORTS.map((item) => (
            <Chip
              key={item.key}
              label={item.label}
              active={sort === item.key}
              onPress={() => setSort(item.key)}
              tone={COLORS.text}
            />
          ))}
          <Chip
            label={`Low stock ${lowCount}`}
            icon="alert-circle-outline"
            active={lowStockOnly}
            tone={COLORS.danger}
            onPress={() => setLowStockOnly(!lowStockOnly)}
          />
        </ScrollView>
      </View>

      {products.length === 0 ? (
        <EmptyState
          icon="cube-outline"
          title="No products match"
          message="Try clearing the search or the low-stock filter."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery('');
            setCategory('All');
            setLowStockOnly(false);
          }}
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={[styles.thumb, { backgroundColor: item.color }]}> 
                <ProductImage product={item} size={44} width={44} height={44} radius={8} />
              </View>
              <TouchableOpacity
                style={styles.rowBody}
                onPress={() => router.push({ pathname: '/(admin)/product-form', params: { id: item.id } })}
              >
                <Text style={styles.brand}>{item.brand}</Text>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.price}>{formatMoney(item.price)}</Text>
                  <Text style={styles.meta}>·</Text>
                  <Text style={styles.meta}>{item.category}</Text>
                  <Text style={styles.meta}>·</Text>
                  <Text style={styles.meta}>{formatNumber(item.sold)} sold</Text>
                </View>
                <View style={styles.badgeRow}>
                  <Badge
                    label={item.stock === 0 ? 'Sold out' : `${item.stock} in stock`}
                    color={item.stock <= 10 ? COLORS.danger : COLORS.success}
                    bg={item.stock <= 10 ? COLORS.dangerSoft : COLORS.successSoft}
                  />
                  {item.featured ? <Badge label="Featured" color={COLORS.secondary} bg={COLORS.secondarySoft} /> : null}
                  {item.tag ? <Badge label={item.tag} color={COLORS.textSecondary} bg={COLORS.surfaceAlt} /> : null}
                </View>
              </TouchableOpacity>
              <View style={styles.rowActions}>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => router.push({ pathname: '/(admin)/product-form', params: { id: item.id } })}
                >
                  <Ionicons name="create-outline" size={16} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iconBtn, { backgroundColor: COLORS.dangerSoft }]}
                  onPress={() => setPendingDelete(item)}
                >
                  <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListFooterComponent={
            <View style={{ paddingTop: SPACING.lg }}>
              <Button
                label="Add a product"
                variant="outline"
                icon="add"
                onPress={() => router.push('/(admin)/product-form')}
              />
            </View>
          }
        />
      )}

      <ConfirmDialog
        visible={Boolean(pendingDelete)}
        title="Delete product?"
        message={
          pendingDelete
            ? `${pendingDelete.name} will be removed from the catalogue, cart and wishlists.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          actions.deleteProduct(pendingDelete.id);
          toast(`${pendingDelete.name} deleted`, 'info');
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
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
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  searchWrap: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 46,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    ...SHADOW.sm,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text, paddingVertical: 0 },
  chipBlock: { gap: SPACING.sm, paddingVertical: SPACING.md },
  chipRow: { paddingHorizontal: SPACING.xl, gap: SPACING.sm },
  list: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOW.sm,
  },
  thumb: { width: 56, height: 56, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  rowBody: { flex: 1 },
  brand: { fontSize: 9, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  price: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  meta: { fontSize: 10, color: COLORS.textMuted },
  badgeRow: { flexDirection: 'row', gap: SPACING.xs, marginTop: SPACING.xs, flexWrap: 'wrap' },
  rowActions: { gap: SPACING.xs },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
