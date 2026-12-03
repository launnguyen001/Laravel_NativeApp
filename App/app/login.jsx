import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Button, Screen } from '../components/ui';

export default function LoginScreen() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (loginEmail = email, loginPassword = password) => {
    setError('');
    setLoading(true);
    try {
      const user = await actions.login(loginEmail, loginPassword);
      toast(`Welcome back, ${user.name.split(' ')[0]}!`);
      router.replace(user.role === 'admin' ? '/(admin)/dashboard' : '/(tabs)');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.back} onPress={() => router.replace('/(tabs)')}>
            <Ionicons name="close" size={20} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.logo}>
            <Ionicons name="bag-handle" size={30} color={COLORS.textInverse} />
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to continue shopping, track orders and sync your wishlist.</Text>

          <View style={styles.form}>
            <Text style={styles.label}>Email address</Text>
            <View style={[styles.inputWrap, error && styles.inputError]}>
              <Ionicons name="mail-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputWrap, error && styles.inputError]}>
              <Ionicons name="lock-closed-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry={!visible}
                autoCapitalize="none"
                onSubmitEditing={submit}
              />
              <TouchableOpacity onPress={() => setVisible(!visible)} hitSlop={8}>
                <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={17} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            {error ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={14} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.rowBetween}>
              <TouchableOpacity style={styles.rememberRow} onPress={() => setRemember(!remember)}>
                <View style={[styles.checkbox, remember && styles.checkboxActive]}>
                  {remember ? <Ionicons name="checkmark" size={11} color={COLORS.textInverse} /> : null}
                </View>
                <Text style={styles.rememberText}>Remember me</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/forgot-password')}>
                <Text style={styles.link}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            <Button label="Sign in" onPress={submit} loading={loading} size="lg" style={{ marginTop: SPACING.lg }} />

            <View style={styles.quickLoginGroup}>
              <Text style={styles.quickLoginTitle}>Quick demo login</Text>
              <Button
                label="Shopper · test@example.com"
                variant="outline"
                icon="person-outline"
                disabled={loading}
                onPress={() => {
                  setEmail('test@example.com');
                  setPassword('password');
                  submit('test@example.com', 'password');
                }}
              />
              <Button
                label="Admin · admin@example.com"
                variant="outline"
                icon="shield-checkmark-outline"
                disabled={loading}
                onPress={() => {
                  setEmail('admin@example.com');
                  setPassword('password');
                  submit('admin@example.com', 'password');
                }}
              />
              <Text style={styles.quickLoginHint}>Demo password: password</Text>
            </View>

            <TouchableOpacity style={styles.guestBtn} onPress={() => router.replace('/(tabs)')}>
              <Text style={styles.guestText}>Continue as guest</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.signupRow} onPress={() => router.push('/register')}>
            <Text style={styles.signupText}>New to CCQ? <Text style={styles.link}>Create an account</Text></Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xxl },
  back: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  logo: {
    width: 62,
    height: 62,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: SPACING.lg,
  },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginTop: SPACING.lg },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  form: { marginTop: SPACING.xxl },
  quickLoginGroup: { gap: SPACING.sm, marginTop: SPACING.lg },
  quickLoginTitle: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textAlign: 'center' },
  quickLoginHint: { fontSize: 10, color: COLORS.textMuted, textAlign: 'center' },
  label: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6, marginTop: SPACING.md },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
  },
  inputError: { borderColor: COLORS.danger },
  input: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: SPACING.sm },
  errorText: { flex: 1, fontSize: 11, color: COLORS.danger },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.lg },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  rememberText: { fontSize: 11, color: COLORS.textSecondary },
  link: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  guestBtn: { alignItems: 'center', paddingVertical: SPACING.md },
  guestText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  signupRow: { alignItems: 'center', marginTop: SPACING.xl },
  signupText: { fontSize: 12, color: COLORS.textSecondary },
});
