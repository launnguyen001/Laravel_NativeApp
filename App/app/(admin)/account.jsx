import { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { ConfirmDialog } from '../../components/Sheets';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatDate, formatNumber } from '../../lib/format';
import { Avatar, Badge, Button, ListRow, Screen } from '../../components/ui';

export default function AdminAccount() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const productCount = state.products.length;
  const orderCount = state.orders.length;
  const customerCount = state.users.filter((item) => item.role !== 'admin').length;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Account</Text>
            <Text style={styles.subtitle}>Signed in to the admin console</Text>
          </View>
          <TouchableOpacity style={styles.storeBtn} onPress={() => router.push('/(tabs)')}>
            <Ionicons name="storefront-outline" size={15} color={COLORS.primary} />
            <Text style={styles.storeBtnText}>Store</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.userCard}>
          <View style={styles.userRow}>
            <Avatar name={user?.name || 'Admin'} color={user?.avatarColor || COLORS.secondary} size={62} />
            <View style={{ flex: 1 }}>
              <Text style={styles.userName} numberOfLines={1}>{user?.name || 'Admin'}</Text>
              <Text style={styles.userEmail} numberOfLines={1}>{user?.email}</Text>
              <View style={styles.badges}>
                <Badge
                  label="Administrator"
                  color={COLORS.secondary}
                  bg={COLORS.secondarySoft}
                  icon="shield-checkmark-outline"
                />
                {user?.joinedAt ? (
                  <Text style={styles.memberSince}>Since {formatDate(user.joinedAt)}</Text>
                ) : null}
              </View>
            </View>
            <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/edit-profile')}>
              <Ionicons name="create-outline" size={17} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.stats}>
            <Stat label="Products" value={formatNumber(productCount)} />
            <View style={styles.statDivider} />
            <Stat label="Orders" value={formatNumber(orderCount)} />
            <View style={styles.statDivider} />
            <Stat label="Customers" value={formatNumber(customerCount)} />
          </View>
        </View>

        <View style={styles.group}>
          <ListRow
            icon="person-outline"
            title="Edit profile"
            subtitle="Update your name, email and phone"
            onPress={() => router.push('/edit-profile')}
          />
          <ListRow
            icon="settings-outline"
            iconColor={COLORS.textSecondary}
            iconBg={COLORS.surfaceAlt}
            title="Settings"
            subtitle="Preferences, privacy, data"
            onPress={() => router.push('/settings')}
          />
          <ListRow
            icon="notifications-outline"
            iconColor={COLORS.accent}
            iconBg={COLORS.accentSoft}
            title="Notifications"
            onPress={() => router.push('/notifications')}
            last
          />
        </View>

        <View style={styles.group}>
          <ListRow
            icon="storefront-outline"
            title="Storefront"
            subtitle="Browse the shop as a customer"
            onPress={() => router.push('/(tabs)')}
            last
          />
        </View>

        <View style={styles.group}>
          <ListRow
            icon="help-buoy-outline"
            title="Help center"
            onPress={() => router.push('/support')}
            last
          />
        </View>

        <Button
          label="Sign out"
          icon="log-out-outline"
          variant="dangerSoft"
          onPress={() => setLogoutOpen(true)}
          style={styles.signOut}
        />

        <Text style={styles.version}>CCQ Store · Admin console · v2.0.0</Text>
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <ConfirmDialog
        visible={logoutOpen}
        title="Sign out?"
        message="You will need to sign in again to access the admin console."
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

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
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
  signOut: { marginTop: SPACING.xl },
  version: { textAlign: 'center', fontSize: 10, color: COLORS.textMuted, marginTop: SPACING.xl },
});
