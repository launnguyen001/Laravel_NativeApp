import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Text } from './Typography';
import { Ionicons } from '@expo/vector-icons';

const ToastContext = createContext(() => {});

const TOAST_STYLES = {
  success: { icon: 'checkmark-circle', bg: '#065F46', tint: '#A7F3D0' },
  error: { icon: 'alert-circle', bg: '#991B1B', tint: '#FCA5A5' },
  info: { icon: 'information-circle', bg: '#1E3A8A', tint: '#BFDBFE' },
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message: String(message || ''), type });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <ToastView toast={toast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

function ToastView({ toast }) {
  const anim = useRef(new Animated.Value(0)).current;
  const lastId = useRef(null);

  useEffect(() => {
    if (!toast) {
      lastId.current = null;
      Animated.spring(anim, { toValue: 0, damping: 18, stiffness: 220, useNativeDriver: true }).start();
      return;
    }
    if (lastId.current === toast.id) return;
    lastId.current = toast.id;
    Animated.spring(anim, { toValue: 1, damping: 18, stiffness: 220, useNativeDriver: true }).start();
  }, [toast, anim]);

  if (!toast) return null;

  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;

  return (
    <View pointerEvents="none" style={styles.overlay}>
      <Animated.View
        style={[
          styles.toast,
          { backgroundColor: style.bg },
          {
            opacity: anim,
            transform: [
              { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
              { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
            ],
          },
        ]}
      >
        <Ionicons name={style.icon} size={20} color={style.tint} />
        <Text style={styles.text} numberOfLines={2}>{toast.message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 120,
    paddingHorizontal: 24,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 999,
    maxWidth: 420,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
});