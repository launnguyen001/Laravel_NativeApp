import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Button, Screen } from '../components/ui';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter the email address linked to your account.');
      return;
    }
    setLoading(true);
    try {
      await actions.sendSupportMessage(`I need help accessing my account. Account email: ${email.trim()}`);
      setLoading(false);
      setSent(true);
      toast('Support request sent', 'success');
    } catch (requestError) {
      setLoading(false);
      setError(requestError.message || 'Could not send your request. Please try again.');
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.back} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          </TouchableOpacity>

          {sent ? (
            <View style={styles.successWrap}>
              <View style={styles.successIcon}>
                <Ionicons name="mail-unread-outline" size={40} color={COLORS.primary} />
              </View>
              <Text style={styles.title}>Support request sent</Text>
              <Text style={styles.subtitle}>
                Our support team received your account access request for <Text style={styles.bold}>{email.trim()}</Text>.
              </Text>

              <View style={styles.hintCard}>
                <Ionicons name="information-circle-outline" size={17} color={COLORS.primary} />
                <Text style={styles.hintText}>
                  The request is saved with your store session. Continue the conversation from Help Center.
                </Text>
              </View>

              <Button label="Back to sign in" onPress={() => router.replace('/login')} style={{ marginTop: SPACING.xl }} />
              <TouchableOpacity
                style={styles.resend}
                onPress={() => {
                  setSent(false);
                  toast('You can request another link', 'info');
                }}
              >
                <Text style={styles.resendText}>Didn&apos;t get it? Try another email</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.icon}>
                <Ionicons name="key-outline" size={30} color={COLORS.textInverse} />
              </View>
              <Text style={styles.title}>Forgot password?</Text>
              <Text style={styles.subtitle}>
                Enter the account email and send a message to our support team.
              </Text>

              <View style={styles.card}>
                <Text style={styles.label}>Email address</Text>
                <View style={[styles.inputWrap, error && styles.inputError]}>
                  <Ionicons name="mail-outline" size={17} color={COLORS.textMuted} />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={(value) => {
                      setEmail(value);
                      setError('');
                    }}
                    placeholder="you@example.com"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    onSubmitEditing={submit}
                  />
                </View>

                {error ? (
                  <View style={styles.errorRow}>
                    <Ionicons name="alert-circle" size={14} color={COLORS.danger} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                <Button label="Contact support" onPress={submit} loading={loading} size="lg" style={{ marginTop: SPACING.lg }} />
              </View>

              <TouchableOpacity style={styles.help} onPress={() => router.push('/support')}>
                <Ionicons name="chatbubble-ellipses-outline" size={16} color={COLORS.primary} />
                <Text style={styles.helpText}>Still stuck? Chat with support</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingTop: SPACING.lg, paddingBottom: SPACING.xxl, flexGrow: 1 },
  back: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  icon: {
    width: 62,
    height: 62,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: SPACING.xxl,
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
  bold: { fontWeight: '700', color: COLORS.text },
  card: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  label: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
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
  inputError: { borderColor: COLORS.danger },
  input: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: SPACING.sm },
  errorText: { flex: 1, fontSize: 11, color: COLORS.danger },
  help: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: SPACING.xxl },
  helpText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  successWrap: { marginTop: SPACING.xxl },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  hintCard: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
    padding: SPACING.md,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
  },
  hintText: { flex: 1, fontSize: 10, color: COLORS.textSecondary, lineHeight: 15 },
  resend: { alignItems: 'center', marginTop: SPACING.xl },
  resendText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
});
