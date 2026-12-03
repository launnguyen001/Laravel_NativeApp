import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { Text } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import { ConfirmDialog } from '../components/Sheets';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { ListRow, Screen, ScreenHeader } from '../components/ui';

const LANGUAGES = ['English', 'Tiếng Việt', 'Deutsch', 'Français'];

export default function SettingsScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);
  const settings = state.settings;
  const [languageOpen, setLanguageOpen] = useState(false);
  const [dialog, setDialog] = useState(null);

  return (
    <Screen>
      <ScreenHeader title="Settings" subtitle="Preferences, privacy and local data" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {user ? (
          <View style={styles.group}>
            <ListRow icon="person-outline" title="Edit profile" subtitle={user.email} onPress={() => router.push('/edit-profile')} />
            <ListRow icon="location-outline" iconColor={COLORS.success} iconBg={COLORS.successSoft} title="Addresses" onPress={() => router.push('/addresses')} />
            <ListRow icon="card-outline" iconColor={COLORS.secondary} iconBg={COLORS.secondarySoft} title="Payment methods" onPress={() => router.push('/payment')} last />
          </View>
        ) : null}

        <Text style={styles.groupLabel}>Notifications</Text>
        <View style={styles.group}>
          <SwitchRow
            icon="notifications-outline"
            title="Push notifications"
            hint="Order updates and delivery alerts"
            value={settings.pushNotifications}
            onChange={(pushNotifications) => actions.updateSettings({ pushNotifications })}
          />
          <SwitchRow
            icon="mail-outline"
            title="Email receipts"
            hint="Send invoices to your inbox"
            value={settings.emailReceipts}
            onChange={(emailReceipts) => actions.updateSettings({ emailReceipts })}
          />
          <SwitchRow
            icon="chatbubble-outline"
            title="SMS updates"
            hint="Only for delivery day reminders"
            value={settings.smsUpdates}
            onChange={(smsUpdates) => actions.updateSettings({ smsUpdates })}
            last
          />
        </View>

        <Text style={styles.groupLabel}>Security</Text>
        <View style={styles.group}>
          <SwitchRow
            icon="finger-print-outline"
            title="Biometric unlock"
            hint="Face ID / fingerprint on this device"
            value={settings.biometric}
            onChange={(biometric) => actions.updateSettings({ biometric })}
          />
          <ListRow
            icon="key-outline"
            iconColor={COLORS.textSecondary}
            iconBg={COLORS.surfaceAlt}
            title="Password recovery"
            onPress={() => router.push('/forgot-password')}
            last
          />
        </View>

        <Text style={styles.groupLabel}>Preferences</Text>
        <View style={styles.group}>
          <ListRow
            icon="language-outline"
            title="Language"
            subtitle={settings.language}
            onPress={() => setLanguageOpen(!languageOpen)}
          />
          {languageOpen
            ? LANGUAGES.map((language) => (
                <TouchableOpacity
                  key={language}
                  style={styles.languageRow}
                  onPress={() => {
                    actions.updateSettings({ language });
                    setLanguageOpen(false);
                    toast(`Language set to ${language}`);
                  }}
                >
                  <Text style={[styles.languageText, settings.language === language && styles.languageActive]}>{language}</Text>
                  {settings.language === language ? (
                    <Ionicons name="checkmark" size={16} color={COLORS.primary} />
                  ) : null}
                </TouchableOpacity>
              ))
            : null}
          <ListRow icon="cash-outline" iconColor={COLORS.accent} iconBg={COLORS.accentSoft} title="Currency" subtitle={settings.currency} />
          <ListRow
            icon="color-palette-outline"
            iconColor={COLORS.secondary}
            iconBg={COLORS.secondarySoft}
            title="Appearance"
            subtitle="Light theme"
            onPress={() => toast('Dark mode is coming soon', 'info')}
            last
          />
        </View>

        <Text style={styles.groupLabel}>Data</Text>
        <View style={styles.group}>
          <ListRow
            icon="refresh-outline"
            title="Refresh store data"
            subtitle="Reload products and categories from the server"
            onPress={() => actions.refreshStore().then(() => toast('Store data refreshed')).catch((error) => toast(error.message, 'error'))}
          />
          <ListRow
            icon="trash-outline"
            iconColor={COLORS.danger}
            iconBg={COLORS.dangerSoft}
            title="Clear local data"
            subtitle="Signs you out and clears saved preferences"
            onPress={() => setDialog('clear')}
            last
          />
        </View>

        <Text style={styles.groupLabel}>About</Text>
        <View style={styles.group}>
          <ListRow icon="help-buoy-outline" title="Help center" onPress={() => router.push('/support')} />
          <ListRow icon="information-circle-outline" title="About CCQ Store" subtitle="Version 2.0.0" onPress={() => toast('CCQ Store', 'info')} />
          <ListRow icon="document-text-outline" title="Terms & privacy" onPress={() => toast('Contact support for terms and privacy information.', 'info')} last />
        </View>

        {user ? (
          <TouchableOpacity
            style={styles.logout}
            onPress={() => setDialog('signout')}
          >
            <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
            <Text style={styles.logoutText}>Sign out</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.login} onPress={() => router.push('/login')}>
            <Text style={styles.loginText}>Sign in to your account</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <ConfirmDialog
        visible={Boolean(dialog)}
        title={dialog === 'clear' ? 'Clear local data?' : 'Sign out?'}
        message={
          dialog === 'clear'
            ? 'This clears saved preferences on this device and signs you out.'
            : 'You can sign in again with your account.'
        }
        confirmLabel={dialog === 'clear' ? 'Clear' : 'Sign out'}
        destructive
        onConfirm={() => {
          if (dialog === 'clear') {
            actions.clearLocalData();
            toast('Local data cleared', 'info');
            router.replace('/login');
          } else if (dialog === 'signout') {
            actions.logout();
            toast('Signed out', 'info');
          }
          setDialog(null);
        }}
        onCancel={() => setDialog(null)}
      />
    </Screen>
  );
}

function SwitchRow({ icon, title, hint, value, onChange, last }) {
  return (
    <View style={[styles.switchRow, !last && styles.rowBorder]}>
      <View style={styles.switchIcon}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.switchTitle}>{title}</Text>
        <Text style={styles.switchHint}>{hint}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: COLORS.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: SPACING.xxl },
  groupLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
    marginHorizontal: SPACING.xl,
  },
  group: {
    marginHorizontal: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.lg },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  switchIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  switchHint: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surfaceAlt,
  },
  languageText: { fontSize: 13, color: COLORS.textSecondary },
  languageActive: { color: COLORS.primary, fontWeight: '700' },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.dangerSoft,
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: COLORS.danger },
  login: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: { fontSize: 14, fontWeight: '700', color: COLORS.textInverse },
});
