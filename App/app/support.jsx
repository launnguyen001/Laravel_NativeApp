import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { actions, useApp } from '../lib/store';
import { useToast } from '../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { formatTime } from '../lib/format';
import { Avatar, Badge, Screen, ScreenHeader } from '../components/ui';

const FAQS = [
  {
    q: 'How long does delivery take?',
    a: 'Standard delivery arrives in 2 – 4 business days and is free over 2.000.000 ₫. Express delivery lands the next working day before noon.',
  },
  {
    q: 'What is the return policy?',
    a: 'Contact support with your order number to ask about return eligibility and next steps.',
  },
  {
    q: 'Can I change my delivery address?',
    a: 'Send your order number and the requested change to support. Available options depend on the current order status.',
  },
  {
    q: 'How do promo codes work?',
    a: 'Enter a code at checkout. The server checks whether it is active and whether the order meets its requirements.',
  },
  {
    q: 'Is my payment information safe?',
    a: 'The available payment options are shown during checkout. Contact support if you need help with a payment.',
  },
];

const QUICK_REPLIES = ['Where is my order?', 'I want to return an item', 'Change my address', 'Promo code not working'];

export default function SupportScreen() {
  const toast = useToast();
  const state = useApp();
  const [openFaq, setOpenFaq] = useState(0);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);

  const send = async (text) => {
    const message = text ?? draft;
    if (!message.trim()) return;
    try {
      await actions.sendSupportMessage(message);
      setDraft('');
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    } catch (error) {
      toast(error.message || 'Could not send your message.', 'error');
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Help center" subtitle="Messages are sent to store support" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons name="headset-outline" size={28} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>Hi there 👋</Text>
              <Text style={styles.heroText}>Ask us anything about orders, returns or products.</Text>
              <View style={styles.onlineRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Support messages are available here</Text>
              </View>
            </View>
          </View>

          <View style={styles.quickRow}>
            {[
              { icon: 'chatbubble-outline', label: 'Support', hint: 'Send a message below' },
            ].map((channel) => (
              <TouchableOpacity
                key={channel.label}
                style={styles.quickCard}
                onPress={() => scrollRef.current?.scrollToEnd({ animated: true })}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name={channel.icon} size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.quickLabel}>{channel.label}</Text>
                <Text style={styles.quickHint} numberOfLines={1}>{channel.hint}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Popular questions</Text>
          <View style={styles.faqCard}>
            {FAQS.map((faq, index) => {
              const open = openFaq === index;
              return (
                <View key={faq.q} style={[styles.faqItem, index !== FAQS.length - 1 && styles.faqBorder]}>
                  <TouchableOpacity style={styles.faqHeader} onPress={() => setOpenFaq(open ? -1 : index)}>
                    <Text style={[styles.faqQuestion, open && { color: COLORS.primary }]}>{faq.q}</Text>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.textMuted} />
                  </TouchableOpacity>
                  {open ? <Text style={styles.faqAnswer}>{faq.a}</Text> : null}
                </View>
              );
            })}
          </View>

          <View style={styles.chatHeader}>
            <Text style={styles.sectionTitle}>Chat with us</Text>
            <Badge label="Store support" color={COLORS.textSecondary} bg={COLORS.surfaceAlt} />
          </View>

          <View style={styles.chatCard}>
            {state.supportMessages.map((message) => {
              const mine = message.from === 'user';
              return (
                <View key={message.id} style={[styles.messageRow, mine && { justifyContent: 'flex-end' }]}>
                  {!mine ? <Avatar name="Riley" color={COLORS.primary} size={28} /> : null}
                  <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                    <Text style={[styles.bubbleText, mine && { color: COLORS.textInverse }]}>{message.text}</Text>
                    <Text style={[styles.bubbleTime, mine && { color: 'rgba(255,255,255,0.7)' }]}>{formatTime(message.at)}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickReplies}>
            {QUICK_REPLIES.map((reply) => (
              <TouchableOpacity key={reply} style={styles.quickReply} onPress={() => send(reply)}>
                <Text style={styles.quickReplyText}>{reply}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={{ height: SPACING.xxl }} />
        </ScrollView>

        <View style={styles.composer}>
          <TextInput
            style={styles.composerInput}
            value={draft}
            onChangeText={setDraft}
            placeholder="Type your message..."
            placeholderTextColor={COLORS.textMuted}
            onSubmitEditing={() => send()}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => send()}>
            <Ionicons name="send" size={17} color={COLORS.textInverse} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xxl },
  hero: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  heroText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2, lineHeight: 16 },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.success },
  onlineText: { fontSize: 10, color: COLORS.success, fontWeight: '600' },
  quickRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  quickCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...SHADOW.sm,
  },
  quickIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  quickLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  quickHint: { fontSize: 9, color: COLORS.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: SPACING.xxl, marginBottom: SPACING.md },
  faqCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.sm },
  faqItem: { paddingHorizontal: SPACING.lg },
  faqBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  faqHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, paddingVertical: SPACING.md + 2 },
  faqQuestion: { flex: 1, fontSize: 12, fontWeight: '600', color: COLORS.text },
  faqAnswer: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 17,
    paddingBottom: SPACING.md,
  },
  chatHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chatCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
    ...SHADOW.sm,
  },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm },
  bubble: { maxWidth: '78%', borderRadius: RADIUS.md, padding: SPACING.md },
  bubbleTheirs: { backgroundColor: COLORS.surfaceAlt, borderBottomLeftRadius: 3 },
  bubbleMine: { backgroundColor: COLORS.primary, borderBottomRightRadius: 3 },
  bubbleText: { fontSize: 12, color: COLORS.text, lineHeight: 17 },
  bubbleTime: { fontSize: 8, color: COLORS.textMuted, marginTop: 4, alignSelf: 'flex-end' },
  quickReplies: { gap: SPACING.sm, paddingTop: SPACING.md },
  quickReply: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  quickReplyText: { fontSize: 10, fontWeight: '600', color: COLORS.primary },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    backgroundColor: COLORS.surface,
  },
  composerInput: {
    flex: 1,
    height: 44,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    fontSize: 13,
    color: COLORS.text,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
