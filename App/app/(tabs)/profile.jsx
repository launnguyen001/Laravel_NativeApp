import { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { ConfirmDialog } from '../../components/Sheets';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatDate, formatMoney } from '../../lib/format';
import { Avatar, Badge, Button, ListRow, Screen } from '../../components/ui';

export default function ProfileScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const orders = selectors.orders(state);
  const wishlist = selectors.wishlistProducts(state);
  const unread = selectors.unreadCount(state);
  const addresses = selectors.addresses(state);
  const cards = selectors.cards(state);
  const spend = orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const logout = () => setLogoutOpen(true);

  if (!user) {
    return (
      <Screen>
        <View style={styles.guestHeader}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Your account, orders and settings</Text>
        </View>
        <ScrollView contentContainerStyle={styles.guestContent} showsVerticalScrollIndicator={false}>
          <View style={styles.guestCard}>
            <View style={styles.guestIcon}>
              <Ionicons name="person-circle-outline" size={54} color={COLORS.primary} />
            </View>
            <Text style={styles.guestTitle}>You are browsing as a guest</Text>
            <Text style={styles.guestText}>
              Sign in to track orders, save favorites across devices and unlock member pricing.
            </Text>
            <Button label="Sign in" icon="log-in-outline" onPress={() => router.push('/login')} style={{ alignSelf: 'stretch' }} />
            <Button
              label="Create an account"
              variant="outline"
              onPress={() => router.push('/register')}
              style={{ alignSelf: 'stretch', marginTop: SPACING.sm }}
            />
          </View>

          <View style={styles.group}>
            <ListRow icon="grid-outline" title="Browse categories" onPress={() => router.push('/(tabs)/categories')} />
            <ListRow icon="help-buoy-outline" title="Help center" iconBg={COLORS.accentSoft} iconColor={COLORS.accent} onPress={() => router.push('/support')} />
            <ListRow icon="settings-outline" title="Settings" iconBg={COLORS.surfaceAlt} iconColor={COLORS.textSecondary} onPress={() => router.push('/settings')} last />
          </View>
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity onPress={() => router.push('/settings')}>
            <Ionicons name="settings-outline" size={21} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.userCard}>
          <View style={styles.userRow}>
            <Avatar name={user.name} color={user.avatarColor} size={62} />
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <View style={styles.badges}>
                <Badge label={user.role === 'admin' ? 'Admin' : 'Gold member'} color={user.role === 'admin' ? COLORS.secondary : COLORS.accent} bg={user.role === 'admin' ? COLORS.secondarySoft : COLORS.accentSoft} />
                <Text style={styles.memberSince}>Since {formatDate(user.joinedAt)}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/edit-profile')}>
              <Ionicons name="create-outline" size={17} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.stats}>
            <Stat label="Orders" value={orders.length} onPress={() => router.push('/orders')} />
            <View style={styles.statDivider} />
            <Stat label="Wishlist" value={wishlist.length} onPress={() => router.push('/(tabs)/wishlist')} />
            <View style={styles.statDivider} />
            <Stat label="Lifetime" value={formatMoney(spend, { compact: true })} />
          </View>
        </View>

        <View style={styles.group}>
          <ListRow icon="receipt-outline" title="My orders" subtitle={`${orders.length} orders · ${orders.filter((o) => o.status === 'shipped').length} on the way`} onPress={() => router.push('/orders')} />
          <ListRow icon="heart-outline" iconColor={COLORS.danger} iconBg={COLORS.dangerSoft} title="Wishlist" subtitle={`${wishlist.length} saved products`} onPress={() => router.push('/(tabs)/wishlist')} />
          <ListRow icon="location-outline" iconColor={COLORS.success} iconBg={COLORS.successSoft} title="Addresses" subtitle={`${addresses.length} saved`} onPress={() => router.push('/addresses')} />
          <ListRow icon="card-outline" iconColor={COLORS.secondary} iconBg={COLORS.secondarySoft} title="Payment methods" subtitle={cards.length ? `${cards.length} cards` : 'Add a card'} onPress={() => router.push('/payment')} last />
        </View>

        <View style={styles.group}>
          <ListRow icon="person-outline" title="Edit profile" onPress={() => router.push('/edit-profile')} />
          <ListRow icon="notifications-outline" iconColor={COLORS.accent} iconBg={COLORS.accentSoft} title="Notifications" badge={unread ? `${unread}` : undefined} onPress={() => router.push('/notifications')} />
          <ListRow icon="settings-outline" iconColor={COLORS.textSecondary} iconBg={COLORS.surfaceAlt} title="Settings" subtitle="Preferences, privacy, data" onPress={() => router.push('/settings')} last />
        </View>

        <View style={styles.group}>
          <ListRow icon="help-buoy-outline" title="Help center" iconColor={COLORS.primary} iconBg={COLORS.primarySoft} onPress={() => router.push('/support')} />
          {user.role === 'admin' ? (
            <ListRow
              icon="shield-checkmark-outline"
              iconColor={COLORS.secondary}
              iconBg={COLORS.secondarySoft}
              title="Admin dashboard"
              subtitle="Manage products, orders and users"
              onPress={() => router.push('/(admin)/dashboard')}
            />
          ) : null}
          <ListRow icon="log-out-outline" iconColor={COLORS.danger} iconBg={COLORS.dangerSoft} title="Sign out" onPress={logout} last />
        </View>

        <Text style={styles.version}>CCQ Store · v2.0.0</Text>
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <ConfirmDialog
        visible={logoutOpen}
        title="Sign out?"
        message="You can sign in again with your account."
        confirmLabel="Sign out"
        destructive
        onConfirm={() => {
          setLogoutOpen(false);
          actions.logout();
          toast('Signed out', 'info');
        }}
        onCancel={() => setLogoutOpen(false)}
      />
    </Screen>
  );
}

function Stat({ label, value, onPress }) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper style={styles.stat} onPress={onPress}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  userCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOW.md,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  userName: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  userEmail: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badges: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.sm },
  memberSince: { fontSize: 10, color: COLORS.textMuted },
  editBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  statDivider: { width: 1, height: 26, backgroundColor: COLORS.borderLight },
  group: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  version: { textAlign: 'center', fontSize: 10, color: COLORS.textMuted, marginTop: SPACING.xl },
  guestHeader: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.md },
  guestContent: { padding: SPACING.xl },
  guestCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOW.md,
  },
  guestIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  guestTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  guestText: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18, marginTop: SPACING.sm, marginBottom: SPACING.lg },
});
