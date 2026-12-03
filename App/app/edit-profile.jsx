import { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Avatar, Button, EmptyState, Screen, ScreenHeader } from '../components/ui';

const COLORS_PICKER = ['#2563EB', '#7C3AED', '#EC4899', '#10B981', '#F59E0B', '#0EA5E9', '#EF4444', '#0F172A'];

export default function EditProfileScreen() {
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const user = selectors.user(state);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || COLORS.primary);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  if (!user) {
    return (
      <Screen>
        <ScreenHeader title="Edit profile" />
        <EmptyState icon="lock-closed-outline" title="Sign in first" message="Your profile lives in your account." actionLabel="Sign in" onAction={() => router.push('/login')} />
      </Screen>
    );
  }

  const save = async () => {
    if (!name.trim()) {
      toast('Name cannot be empty', 'error');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast('That email address looks invalid', 'error');
      return;
    }
    setSaving(true);
    try {
      await actions.updateProfile({ name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), avatarColor });
      toast('Profile updated');
      router.back();
    } catch (error) {
      toast(error.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (password !== passwordConfirmation) {
      toast('The new passwords do not match.', 'error');
      return;
    }
    setChangingPassword(true);
    try {
      const message = await actions.changePassword({ currentPassword, password, passwordConfirmation });
      setCurrentPassword('');
      setPassword('');
      setPasswordConfirmation('');
      toast(message || 'Password updated.');
    } catch (error) {
      toast(error.message || 'Could not update password.', 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  const mark = () => setDirty(true);

  return (
    <Screen>
      <ScreenHeader title="Edit profile" subtitle="This is what other shoppers see" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.avatarCard}>
          <Avatar name={name || user.name} color={avatarColor} size={84} />
          <Text style={styles.avatarName}>{name || user.name}</Text>
          <Text style={styles.avatarHint}>Pick an avatar colour</Text>
          <View style={styles.colorRow}>
            {COLORS_PICKER.map((color) => (
              <TouchableOpacity
                key={color}
                style={[styles.colorDot, { backgroundColor: color }, avatarColor === color && styles.colorDotActive]}
                onPress={() => {
                  setAvatarColor(color);
                  mark();
                }}
              >
                {avatarColor === color ? <Ionicons name="checkmark" size={14} color={COLORS.textInverse} /> : null}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.form}>
          <Field label="Full name" value={name} onChangeText={(value) => { setName(value); mark(); }} icon="person-outline" />
          <Field label="Email address" value={email} onChangeText={(value) => { setEmail(value); mark(); }} icon="mail-outline" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Phone number" value={phone} onChangeText={(value) => { setPhone(value); mark(); }} icon="call-outline" keyboardType="phone-pad" />
        </View>

        <View style={styles.readonlyCard}>
          <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.success} />
          <View style={{ flex: 1 }}>
            <Text style={styles.readonlyTitle}>Change password</Text>
            <Text style={styles.readonlyText}>Your password is updated through your account on the server.</Text>
          </View>
          <View style={{ width: '100%', gap: SPACING.md }}>
            <Field label="Current password" value={currentPassword} onChangeText={setCurrentPassword} icon="lock-closed-outline" secureTextEntry />
            <Field label="New password" value={password} onChangeText={setPassword} icon="key-outline" secureTextEntry />
            <Field label="Confirm new password" value={passwordConfirmation} onChangeText={setPasswordConfirmation} icon="shield-checkmark-outline" secureTextEntry />
            <Button label="Update password" onPress={changePassword} loading={changingPassword} disabled={!currentPassword || !password || !passwordConfirmation} />
          </View>
        </View>

        <Button label="Save changes" icon="checkmark" onPress={save} loading={saving} disabled={!dirty} />
        <Button label="Cancel" variant="outline" onPress={() => router.back()} style={{ marginTop: SPACING.sm }} />
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </Screen>
  );
}

function Field({ label, value, onChangeText, icon, ...rest }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputWrap}>
        <Ionicons name={icon} size={17} color={COLORS.textMuted} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          placeholderTextColor={COLORS.textMuted}
          {...rest}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  avatarCard: { alignItems: 'center', paddingVertical: SPACING.xl },
  avatarName: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: SPACING.md },
  avatarHint: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  colorRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  colorDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  colorDotActive: { borderWidth: 3, borderColor: COLORS.surface, ...SHADOW.md },
  form: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOW.sm,
  },
  field: {},
  fieldLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 5 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.background,
  },
  input: { flex: 1, fontSize: 13, color: COLORS.text, paddingVertical: 0 },
  readonlyCard: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
    padding: SPACING.md,
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.md,
  },
  readonlyTitle: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  readonlyText: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2, lineHeight: 15 },
});
