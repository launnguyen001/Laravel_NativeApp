import { useRef, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { actions } from '../lib/store';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { Button, Screen } from '../components/ui';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    icon: 'bag-handle-outline',
    color: COLORS.primary,
    bg: COLORS.primarySoft,
    title: 'Everything you love,\nin one place',
    text: 'Discover smartphones, computers, audio gear, cameras and more — with free delivery over 2.000.000 ₫.',
  },
  {
    icon: 'flash-outline',
    color: COLORS.accent,
    bg: COLORS.accentSoft,
    title: 'Deals that move\nfast',
    text: 'Daily flash sales, price-drop alerts on your wishlist and member-only coupons.',
  },
  {
    icon: 'cube-outline',
    color: COLORS.success,
    bg: COLORS.successSoft,
    title: 'Track every\nparcel',
    text: 'Live order tracking, 30-day free returns and real humans on chat 7 days a week.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const scrollRef = useRef(null);

  const finish = () => {
    actions.completeOnboarding();
    router.replace('/login');
  };

  const next = () => {
    if (index === SLIDES.length - 1) {
      finish();
      return;
    }
    scrollRef.current?.scrollTo({ x: width * (index + 1), animated: true });
    setIndex(index + 1);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <View style={styles.logoRow}>
          <View style={styles.logo}>
            <Ionicons name="bag-handle" size={18} color={COLORS.textInverse} />
          </View>
          <Text style={styles.brand}>CCQ Store</Text>
        </View>
        <TouchableOpacity onPress={finish}>
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
        contentContainerStyle={{ alignItems: 'center' }}
      >
        {SLIDES.map((slide) => (
          <View key={slide.title} style={styles.slide}>
            <View style={[styles.illustration, { backgroundColor: slide.bg }]}>
              <View style={[styles.orbit, { borderColor: slide.color }]} />
              <View style={[styles.iconCircle, { backgroundColor: slide.color }]}>
                <Ionicons name={slide.icon} size={54} color={COLORS.textInverse} />
              </View>
              <View style={[styles.floatChip, { top: 34, left: 30 }]}>
                <Ionicons name="star" size={12} color={COLORS.accent} />
                <Text style={styles.floatText}>4.9 rating</Text>
              </View>
              <View style={[styles.floatChip, { bottom: 34, right: 24 }]}>
                <Ionicons name="rocket-outline" size={12} color={COLORS.primary} />
                <Text style={styles.floatText}>Free shipping</Text>
              </View>
            </View>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.text}>{slide.text}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, dotIndex) => (
            <View key={slide.title} style={[styles.dot, dotIndex === index && styles.dotActive]} />
          ))}
        </View>
        <Button
          label={index === SLIDES.length - 1 ? 'Get started' : 'Continue'}
          iconRight="arrow-forward"
          size="lg"
          onPress={next}
        />
        <TouchableOpacity style={styles.signInRow} onPress={finish}>
          <Text style={styles.signInText}>
            Already have an account? <Text style={styles.signInLink}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  logo: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  skip: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  slide: { width, paddingHorizontal: SPACING.xl, alignItems: 'center' },
  illustration: {
    width: width - SPACING.xl * 2,
    height: 300,
    borderRadius: RADIUS.xxl,
    marginTop: SPACING.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  orbit: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    opacity: 0.25,
  },
  iconCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.lg,
  },
  floatChip: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    ...SHADOW.md,
  },
  floatText: { fontSize: 10, fontWeight: '700', color: COLORS.text },
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginTop: SPACING.xxl + SPACING.sm,
    lineHeight: 34,
  },
  text: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.md,
    maxWidth: 320,
  },
  footer: { paddingHorizontal: SPACING.xl, paddingBottom: SPACING.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: SPACING.xl },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 22, backgroundColor: COLORS.primary },
  signInRow: { alignItems: 'center', marginTop: SPACING.lg },
  signInText: { fontSize: 12, color: COLORS.textSecondary },
  signInLink: { color: COLORS.primary, fontWeight: '700' },
});
