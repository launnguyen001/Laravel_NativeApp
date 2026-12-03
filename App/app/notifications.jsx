import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { timeAgo } from '../lib/format';
import { Badge, EmptyState, Screen, ScreenHeader } from '../components/ui';

const TYPE_META = {
  order: { icon: 'cube-outline', color: COLORS.primary, bg: COLORS.primarySoft },
  promo: { icon: 'pricetag-outline', color: COLORS.danger, bg: COLORS.dangerSoft },
  price: { icon: 'trending-down-outline', color: COLORS.success, bg: COLORS.successSoft },
  system: { icon: 'shield-checkmark-outline', color: COLORS.secondary, bg: COLORS.secondarySoft },
};

export default function NotificationsScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const notifications = selectors.notifications(state);
  const unread = notifications.filter((n) => !n.read).length;

  if (!user) {
    return (
      <Screen>
        <ScreenHeader title="Notifications" />
        <EmptyState
          icon="notifications-off-outline"
          title="Sign in to see updates"
          message="Order updates and offers live in your account."
          actionLabel="Sign in"
          onAction={() => router.push('/login')}
        />
      </Screen>
    );
  }

  const open = (notification) => {
    actions.markNotificationRead(notification.id);
    if (notification.href) {
      try {
        router.push(notification.href);
      } catch {
        router.push('/notifications');
      }
    }
  };

  return (
    <Screen>
      <ScreenHeader
        title="Notifications"
        subtitle={unread ? `${unread} unread` : 'You are all caught up'}
        right={
          unread ? (
            <TouchableOpacity onPress={() => { actions.markAllNotificationsRead(); toast('All marked as read', 'info'); }}>
              <Text style={styles.markAll}>Mark all read</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      {notifications.length === 0 ? (
        <EmptyState icon="notifications-outline" title="Nothing new" message="We will let you know when something happens." />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {notifications.map((notification) => {
            const meta = TYPE_META[notification.type] || TYPE_META.system;
            return (
              <TouchableOpacity
                key={notification.id}
                activeOpacity={0.9}
                style={[styles.item, !notification.read && styles.itemUnread]}
                onPress={() => open(notification)}
              >
                <View style={[styles.icon, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={19} color={meta.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.title, !notification.read && styles.titleUnread]} numberOfLines={1}>
                      {notification.title}
                    </Text>
                    {!notification.read ? <View style={styles.dot} /> : null}
                  </View>
                  <Text style={styles.body} numberOfLines={2}>
                    {notification.body}
                  </Text>
                  <Text style={styles.time}>{timeAgo(notification.at)}</Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <View style={styles.prefsCard}>
            <Ionicons name="options-outline" size={18} color={COLORS.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.prefsTitle}>Tune what you receive</Text>
              <Text style={styles.prefsText}>Choose push, email and SMS alerts in settings.</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/settings')}>
              <Badge label="Settings" color={COLORS.primary} bg={COLORS.primarySoft} />
            </TouchableOpacity>
          </View>
          <View style={{ height: SPACING.xxl }} />
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  markAll: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  content: { paddingHorizontal: SPACING.xl },
  item: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
    ...SHADOW.sm,
  },
  itemUnread: { borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  icon: { width: 38, height: 38, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  title: { flex: 1, fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  titleUnread: { fontWeight: '800', color: COLORS.text },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.primary },
  body: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 16, marginTop: 3 },
  time: { fontSize: 10, color: COLORS.textMuted, marginTop: 6 },
  prefsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.md,
    padding: SPACING.lg,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.lg,
  },
  prefsTitle: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  prefsText: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2 },
});
