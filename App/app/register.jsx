import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Button, Screen } from '../components/ui';

export default function RegisterScreen() {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(true);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(password);

  const submit = async () => {
    setError('');
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    if (!terms) {
      setError('Please accept the terms to create an account.');
      return;
    }
    setLoading(true);
    try {
      const user = await actions.register({ name, email, password });
      toast(`Welcome to CCQ, ${user.name.split(' ')[0]}!`);
      router.replace('/(tabs)');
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
            <Ionicons name="person-add" size={28} color={COLORS.textInverse} />
          </View>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Join in seconds. Save favourites, track orders and get member-only deals.</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Full name</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Avery Stone"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="words"
              />
            </View>

            <Text style={styles.label}>Email address</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="At least 6 characters"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry={!visible}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setVisible(!visible)} hitSlop={8}>
                <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={17} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            {password ? (
              <View style={styles.strengthRow}>
                {[0, 1, 2].map((index) => (
                  <View
                    key={index}
                    style={[
                      styles.strengthBar,
                      { backgroundColor: index < strength.score ? strength.color : COLORS.borderLight },
                    ]}
                  />
                ))}
                <Text style={[styles.strengthText, { color: strength.color }]}>{strength.label}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>Confirm password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="shield-checkmark-outline" size={17} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                value={confirm}
                onChangeText={setConfirm}
                placeholder="Repeat your password"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry={!visible}
                autoCapitalize="none"
                onSubmitEditing={submit}
              />
            </View>

            {error ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={14} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TouchableOpacity style={styles.termsRow} onPress={() => setTerms(!terms)}>
              <View style={[styles.checkbox, terms && styles.checkboxActive]}>
                {terms ? <Ionicons name="checkmark" size={11} color={COLORS.textInverse} /> : null}
              </View>
              <Text style={styles.termsText}>
                I agree to the <Text style={styles.link}>Terms of Service</Text> and{' '}
                <Text style={styles.link}>Privacy Policy</Text>.
              </Text>
            </TouchableOpacity>

            <Button label="Create account" onPress={submit} loading={loading} size="lg" style={{ marginTop: SPACING.lg }} />

            <View style={styles.perks}>
              <Perk icon="heart-outline" text="Save favourites" />
              <Perk icon="cube-outline" text="Track deliveries" />
              <Perk icon="pricetag-outline" text="Member deals" />
            </View>
          </View>

          <TouchableOpacity style={styles.signinRow} onPress={() => router.push('/login')}>
            <Text style={styles.signinText}>
              Already have an account? <Text style={styles.link}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Perk({ icon, text }) {
  return (
    <View style={styles.perk}>
      <Ionicons name={icon} size={13} color={COLORS.primary} />
      <Text style={styles.perkText}>{text}</Text>
    </View>
  );
}

function passwordStrength(password) {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10 || /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  if (!password) return { score: 0, label: '', color: COLORS.textMuted };
  if (score <= 1) return { score: 1, label: 'Weak', color: COLORS.danger };
  if (score === 2) return { score: 2, label: 'Good', color: COLORS.accent };
  return { score: 3, label: 'Strong', color: COLORS.success };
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
    width: 58,
    height: 58,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: SPACING.md,
  },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginTop: SPACING.lg },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  card: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  label: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6, marginTop: SPACING.md },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: SPACING.sm },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthText: { fontSize: 10, fontWeight: '700', marginLeft: 4 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: SPACING.md },
  errorText: { flex: 1, fontSize: 11, color: COLORS.danger },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm, marginTop: SPACING.lg },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  termsText: { flex: 1, fontSize: 11, color: COLORS.textSecondary, lineHeight: 17 },
  link: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  perks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  perkText: { fontSize: 9, fontWeight: '600', color: COLORS.textSecondary },
  signinRow: { alignItems: 'center', marginTop: SPACING.xl },
  signinText: { fontSize: 12, color: COLORS.textSecondary },
});
