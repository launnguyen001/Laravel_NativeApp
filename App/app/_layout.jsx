import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from '../components/Typography';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../components/Toast';
import { hydrateStore, useApp } from '../lib/store';
import { COLORS, RADIUS, SPACING } from '../lib/theme';

export default function RootLayout() {
  const state = useApp();

  useEffect(() => {
    hydrateStore();
  }, []);

  if (!state.hydrated) {
    return (
      <View style={styles.splash}>
        <View style={styles.logo}>
          <Ionicons name="bag-handle" size={34} color={COLORS.textInverse} />
        </View>
        <Text style={styles.brand}>CCQ Store</Text>
        <Text style={styles.tagline}>Shop smart. Live better.</Text>
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: SPACING.xxl }} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AuthProvider>
          <ToastProvider>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: COLORS.background },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
              <Stack.Screen name="login" />
              <Stack.Screen name="register" />
              <Stack.Screen name="forgot-password" />
              <Stack.Screen name="product/[id]" />
              <Stack.Screen name="category/[slug]" />
              <Stack.Screen name="search" options={{ animation: 'fade' }} />
              <Stack.Screen name="reviews/[id]" />
              <Stack.Screen name="checkout" />
              <Stack.Screen name="order-success" options={{ animation: 'fade', gestureEnabled: false }} />
              <Stack.Screen name="orders/index" />
              <Stack.Screen name="orders/[id]" />
              <Stack.Screen name="addresses" />
              <Stack.Screen name="payment" />
              <Stack.Screen name="notifications" />
              <Stack.Screen name="settings" />
              <Stack.Screen name="edit-profile" />
              <Stack.Screen name="support" />
              <Stack.Screen name="(admin)" />
            </Stack>
          </ToastProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  splash: {
    flex: 1,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.xxl,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  brand: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  tagline: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
});
