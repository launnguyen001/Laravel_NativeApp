import { ActivityIndicator, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useEffect, useState } from 'react';
import { Text, TextInput } from './Typography';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, RADIUS, SHADOW, SPACING } from '../lib/theme';
import { initials } from '../lib/format';
import { goBack } from '../lib/nav';

export function Screen({ children, style, edges = ['top'], padded = false }) {
  return (
    <SafeAreaView style={[styles.screen, style]} edges={edges}>
      <View style={[styles.screenInner, padded && { paddingHorizontal: SPACING.xl }]}>{children}</View>
    </SafeAreaView>
  );
}

export function ScreenHeader({ title, subtitle, right, onBack, fallback = '/', compact = false }) {
  const router = useRouter();
  return (
    <View style={[styles.header, compact && styles.headerCompact]}>
      {onBack !== false ? (
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => (onBack ? onBack() : goBack(router, fallback))}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
      ) : null}
      <View style={styles.headerText}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled = false,
  loading = false,
  style,
  textStyle,
}) {
  const palette = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;
  const height = size === 'sm' ? 38 : size === 'lg' ? 54 : 46;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        { height, backgroundColor: palette.bg, borderColor: palette.border },
        palette.border ? styles.buttonBordered : null,
        (disabled || loading) && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={size === 'sm' ? 15 : 17} color={palette.text} /> : null}
          <Text style={[styles.buttonText, { color: palette.text, fontSize: size === 'sm' ? 13 : 14 }, textStyle]}>
            {label}
          </Text>
          {iconRight ? <Ionicons name={iconRight} size={size === 'sm' ? 15 : 17} color={palette.text} /> : null}
        </>
      )}
    </TouchableOpacity>
  );
}

const BUTTON_VARIANTS = {
  primary: { bg: COLORS.primary, text: COLORS.textInverse, border: null },
  dark: { bg: COLORS.text, text: COLORS.textInverse, border: null },
  soft: { bg: COLORS.primarySoft, text: COLORS.primary, border: null },
  outline: { bg: 'transparent', text: COLORS.text, border: COLORS.border },
  ghost: { bg: 'transparent', text: COLORS.primary, border: null },
  danger: { bg: COLORS.danger, text: COLORS.textInverse, border: null },
  dangerSoft: { bg: COLORS.dangerSoft, text: COLORS.danger, border: null },
  success: { bg: COLORS.success, text: COLORS.textInverse, border: null },
};

export function IconButton({ icon, onPress, size = 40, iconSize = 20, color = COLORS.text, backgroundColor = COLORS.surface, badge, style, disabled }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.iconButton,
        { width: size, height: size, borderRadius: size / 2, backgroundColor },
        style,
      ]}
    >
      <Ionicons name={icon} size={iconSize} color={color} />
      {badge ? (
        <View style={styles.iconBadge}>
          <Text style={styles.iconBadgeText}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

export function Card({ children, style, onPress }) {
  const content = <View style={[styles.card, style]}>{children}</View>;
  if (!onPress) return content;
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      {content}
    </TouchableOpacity>
  );
}

export function Chip({ label, active = false, onPress, icon, tone = COLORS.primary, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.chip,
        active ? { backgroundColor: tone, borderColor: tone } : { backgroundColor: COLORS.surface, borderColor: COLORS.border },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={active ? COLORS.textInverse : COLORS.textSecondary} /> : null}
      <Text style={[styles.chipText, { color: active ? COLORS.textInverse : COLORS.textSecondary }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Badge({ label, color = COLORS.primary, bg = COLORS.primarySoft, icon, style }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      {icon ? <Ionicons name={icon} size={11} color={color} /> : null}
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function Rating({ value = 0, count, size = 13, showValue = true }) {
  return (
    <View style={styles.ratingRow}>
      <Ionicons name="star" size={size} color={COLORS.accent} />
      {showValue ? <Text style={[styles.ratingValue, { fontSize: size }]}>{Number(value).toFixed(1)}</Text> : null}
      {count !== undefined ? <Text style={[styles.ratingCount, { fontSize: size }]}>({count})</Text> : null}
    </View>
  );
}

export function Avatar({ name, color = COLORS.primary, size = 44 }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.36 }]}>{initials(name)}</Text>
    </View>
  );
}

export function SectionHeader({ title, subtitle, actionLabel, onAction, style }) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {actionLabel ? (
        <TouchableOpacity onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function SearchBar({ value, onChangeText, onSubmit, placeholder = 'Search products...', onFilter, autoFocus, onPress, editable = true }) {
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.9} style={styles.searchBar} onPress={onPress}>
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <Text style={styles.searchPlaceholder} numberOfLines={1}>
          {placeholder}
        </Text>
        {onFilter ? (
          <View style={styles.searchAction}>
            <Ionicons name="options-outline" size={17} color={COLORS.textInverse} />
          </View>
        ) : null}
      </TouchableOpacity>
    );
  }
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search" size={18} color={COLORS.textMuted} />
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        returnKeyType="search"
        autoFocus={autoFocus}
        editable={editable}
      />
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')} hitSlop={8}>
          <Ionicons name="close-circle" size={17} color={COLORS.textMuted} />
        </TouchableOpacity>
      ) : null}
      {onFilter ? (
        <TouchableOpacity style={styles.searchAction} onPress={onFilter}>
          <Ionicons name="options-outline" size={17} color={COLORS.textInverse} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function ProductImage({ product, size = 84, width = size, height = size, radius = RADIUS.md, iconSize }) {
  const imageUrl = product?.image || product?.images?.[0]?.url || null;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: product?.color || COLORS.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {imageUrl && !imageFailed ? (
        <Image
          source={{ uri: imageUrl }}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
          style={{ width: '100%', height: '100%' }}
          accessibilityLabel={product?.name || 'Product'}
        />
      ) : (
        <Ionicons name={product?.icon || 'cube-outline'} size={iconSize || size * 0.42} color={COLORS.primary} />
      )}
    </View>
  );
}

export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md' }) {
  const dim = size === 'sm' ? 28 : 34;
  return (
    <View style={styles.stepper}>
      <TouchableOpacity
        style={[styles.stepperBtn, { width: dim, height: dim }, value <= min && styles.stepperBtnDisabled]}
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
      >
        <Ionicons name="remove" size={16} color={value <= min ? COLORS.textMuted : COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.stepperValue}>{value}</Text>
      <TouchableOpacity
        style={[styles.stepperBtn, { width: dim, height: dim }, value >= max && styles.stepperBtnDisabled]}
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
      >
        <Ionicons name="add" size={16} color={value >= max ? COLORS.textMuted : COLORS.text} />
      </TouchableOpacity>
    </View>
  );
}

export function ListRow({ icon, iconColor = COLORS.primary, iconBg = COLORS.primarySoft, title, subtitle, right, onPress, last = false, badge }) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper activeOpacity={0.8} onPress={onPress} style={[styles.listRow, !last && styles.listRowBorder]}>
      {icon ? (
        <View style={[styles.listRowIcon, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
      ) : null}
      <View style={styles.listRowText}>
        <Text style={styles.listRowTitle}>{title}</Text>
        {subtitle ? (
          <Text style={styles.listRowSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {badge ? <Badge label={badge} /> : null}
      {right !== undefined ? (
        right
      ) : (
        <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
      )}
    </Wrapper>
  );
}

export function EmptyState({ icon = 'cube-outline', title, message, actionLabel, onAction }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={COLORS.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
      {actionLabel ? <Button label={actionLabel} onPress={onAction} style={{ marginTop: SPACING.lg, minWidth: 180 }} /> : null}
    </View>
  );
}

export function Divider({ style }) {
  return <View style={[styles.divider, style]} />;
}

export function ProgressBar({ value = 0, color = COLORS.primary, height = 6, track = COLORS.surfaceAlt }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function Loading({ label = 'Loading...' }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={COLORS.primary} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  screenInner: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  headerCompact: { paddingTop: SPACING.sm, paddingBottom: SPACING.sm },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.sm,
  },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  headerSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.md,
  },
  buttonBordered: { borderWidth: 1 },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { fontWeight: '700' },
  iconButton: { alignItems: 'center', justifyContent: 'center', ...SHADOW.sm },
  iconBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.surface,
  },
  iconBadgeText: { fontSize: 9, fontWeight: '700', color: COLORS.textInverse },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOW.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingValue: { fontWeight: '700', color: COLORS.text },
  ratingCount: { color: COLORS.textMuted, fontSize: 11 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.textInverse, fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  sectionSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  sectionAction: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 50,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    ...SHADOW.sm,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  searchPlaceholder: { flex: 1, fontSize: 14, color: COLORS.textMuted },
  searchAction: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: 3,
    gap: SPACING.sm,
  },
  stepperBtn: {
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnDisabled: { backgroundColor: COLORS.surfaceAlt },
  stepperValue: { minWidth: 18, textAlign: 'center', fontSize: 13, fontWeight: '700', color: COLORS.text },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
  },
  listRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  listRowIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listRowText: { flex: 1 },
  listRowTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  listRowSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: SPACING.xxxl * 2, paddingHorizontal: SPACING.xl },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  emptyMessage: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm, lineHeight: 19 },
  divider: { height: 1, backgroundColor: COLORS.borderLight },
  loading: { paddingVertical: SPACING.xxxl, alignItems: 'center', gap: SPACING.md },
  loadingText: { fontSize: 12, color: COLORS.textMuted },
});
