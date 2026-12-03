import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { ActionSheet } from '../../components/Sheets';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatDate, formatMoney, formatNumber } from '../../lib/format';
import { Avatar, Badge, Chip, EmptyState, Screen } from '../../components/ui';

const ROLE_FILTERS = [
  { key: 'all', label: 'Everyone' },
  { key: 'customer', label: 'Customers' },
  { key: 'admin', label: 'Admins' },
];

export default function AdminUsers() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const currentUser = selectors.user(state);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [editing, setEditing] = useState(null);

  const rows = useMemo(() => {
    return state.users.map((user) => {
      const orders = state.orders.filter((o) => o.userId === user.id);
      const paid = orders.filter((o) => o.status !== 'cancelled');
      return {
        ...user,
        orderCount: orders.length,
        spend: paid.reduce((sum, o) => sum + o.total, 0),
        lastOrder: orders.reduce((latest, o) => (!latest || new Date(o.createdAt) > new Date(latest.createdAt) ? o : latest), null),
      };
    });
  }, [state.users, state.orders]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      admin: rows.filter((u) => u.role === 'admin').length,
      customer: rows.filter((u) => u.role !== 'admin').length,
    }),
    [rows]
  );

  const totalSpend = rows.reduce((sum, user) => sum + user.spend, 0);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows
      .filter((user) => {
        const matchesRole = role === 'all' || (role === 'admin' ? user.role === 'admin' : user.role !== 'admin');
        if (!matchesRole) return false;
        if (!term) return true;
        return user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term);
      })
      .sort((a, b) => b.spend - a.spend || a.name.localeCompare(b.name));
  }, [rows, query, role]);

  const isSelf = editing && currentUser && editing.id === currentUser.id;

  const options = editing
    ? [
        {
          value: 'admin',
          label: 'Make administrator',
          icon: 'shield-checkmark-outline',
          color: COLORS.secondary,
          current: editing.role === 'admin',
        },
        {
          value: 'user',
          label: 'Make customer',
          icon: 'person-outline',
          color: COLORS.primary,
          current: editing.role !== 'admin',
        },
      ]
    : [];

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Users</Text>
          <Text style={styles.subtitle}>
            {formatNumber(counts.all)} accounts · {formatMoney(totalSpend, { compact: true })} lifetime spend
          </Text>
        </View>
        <TouchableOpacity style={styles.storeBtn} onPress={() => router.push('/(tabs)')}>
          <Ionicons name="storefront-outline" size={15} color={COLORS.primary} />
          <Text style={styles.storeBtnText}>Store</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={17} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or email..."
            placeholderTextColor={COLORS.textMuted}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.chips}>
        {ROLE_FILTERS.map((filter) => (
          <Chip
            key={filter.key}
            label={`${filter.label} ${counts[filter.key]}`}
            active={role === filter.key}
            onPress={() => setRole(filter.key)}
          />
        ))}
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No users found"
          message="Try a different name or switch the role filter."
          actionLabel="Clear filters"
          onAction={() => {
            setQuery('');
            setRole('all');
          }}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isAdmin = item.role === 'admin';
            const isMe = currentUser?.id === item.id;
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Avatar name={item.name} color={item.avatarColor || COLORS.primary} size={44} />
                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                      {isMe ? <Badge label="You" color={COLORS.primary} bg={COLORS.primarySoft} /> : null}
                    </View>
                    <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
                    <View style={styles.metaRow}>
                      <Badge
                        label={isAdmin ? 'Admin' : 'Customer'}
                        color={isAdmin ? COLORS.secondary : COLORS.textSecondary}
                        bg={isAdmin ? COLORS.secondarySoft : COLORS.surfaceAlt}
                        icon={isAdmin ? 'shield-checkmark-outline' : 'person-outline'}
                      />
                      <Text style={styles.meta}>Joined {formatDate(item.joinedAt)}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.stats}>
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{formatNumber(item.orderCount)}</Text>
                    <Text style={styles.statLabel}>Orders</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{formatMoney(item.spend, { compact: true })}</Text>
                    <Text style={styles.statLabel}>Spent</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{item.phone || '—'}</Text>
                    <Text style={styles.statLabel}>Phone</Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.lastOrder} numberOfLines={1}>
                    {item.lastOrder ? `Last order ${formatDate(item.lastOrder.createdAt)}` : 'No orders yet'}
                  </Text>
                  <TouchableOpacity
                    style={[styles.roleBtn, isMe && styles.roleBtnDisabled]}
                    onPress={() => {
                      if (isMe) {
                        toast('You cannot change your own role', 'info');
                        return;
                      }
                      setEditing(item);
                    }}
                  >
                    <Ionicons name="swap-horizontal" size={14} color={isMe ? COLORS.textMuted : COLORS.primary} />
                    <Text style={[styles.roleBtnText, isMe && { color: COLORS.textMuted }]}>Manage role</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          ListFooterComponent={<View style={{ height: SPACING.xxl }} />}
        />
      )}

      <ActionSheet
        visible={Boolean(editing)}
        title={editing ? `Change role for ${editing.name}` : ''}
        options={options}
        onCancel={() => setEditing(null)}
        onSelect={(option) => {
          if (editing && option.value !== editing.role) {
            actions.setUserRole(editing.id, option.value);
            toast(
              option.value === 'admin'
                ? `${editing.name} is now an administrator`
                : `${editing.name} is now a customer`,
              'success'
            );
          }
          setEditing(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  storeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
  },
  storeBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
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
  chips: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  list: { paddingHorizontal: SPACING.xl },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  email: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.xs, flexWrap: 'wrap' },
  meta: { fontSize: 10, color: COLORS.textMuted },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 9, color: COLORS.textMuted, marginTop: 2 },
  statDivider: { width: 1, height: 22, backgroundColor: COLORS.borderLight },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  lastOrder: { flex: 1, fontSize: 10, color: COLORS.textMuted },
  roleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
  },
  roleBtnDisabled: { backgroundColor: COLORS.surfaceAlt },
  roleBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
});
