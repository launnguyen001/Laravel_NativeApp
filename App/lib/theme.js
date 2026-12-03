export const COLORS = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryDark: '#1D4ED8',
  primarySoft: '#EFF6FF',
  secondary: '#7C3AED',
  secondarySoft: '#F5F3FF',
  accent: '#F59E0B',
  accentSoft: '#FFFBEB',
  success: '#10B981',
  successSoft: '#ECFDF5',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',
  warning: '#F59E0B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.45)',
  shadow: 'rgba(0, 0, 0, 0.08)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 7,
  },
};

export const CATEGORY_META = {
  Electronics: { icon: 'laptop-outline', color: '#2563EB', bg: '#EEF2FF' },
  Audio: { icon: 'headset-outline', color: '#7C3AED', bg: '#FDF4FF' },
  Wearables: { icon: 'watch-outline', color: '#0EA5E9', bg: '#F0F9FF' },
  Smartphones: { icon: 'phone-portrait-outline', color: '#2563EB', bg: '#EEF2FF' },
  Computers: { icon: 'desktop-outline', color: '#7C3AED', bg: '#F5F3FF' },
  Cameras: { icon: 'camera-outline', color: '#0EA5E9', bg: '#F0F9FF' },
  Gaming: { icon: 'game-controller-outline', color: '#EF4444', bg: '#FEF2F2' },
};

export function categoryMeta(name) {
  return CATEGORY_META[name] || { icon: 'cube-outline', color: COLORS.primary, bg: COLORS.primarySoft };
}

export const ORDER_STATUS = {
  placed: { label: 'Placed', color: COLORS.primary, bg: COLORS.primarySoft, icon: 'receipt-outline' },
  processing: { label: 'Processing', color: COLORS.warning, bg: COLORS.accentSoft, icon: 'time-outline' },
  shipped: { label: 'Shipped', color: '#0EA5E9', bg: '#F0F9FF', icon: 'cube-outline' },
  delivered: { label: 'Delivered', color: COLORS.success, bg: COLORS.successSoft, icon: 'checkmark-circle-outline' },
  cancelled: { label: 'Cancelled', color: COLORS.danger, bg: COLORS.dangerSoft, icon: 'close-circle-outline' },
};
