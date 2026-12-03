import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { selectors, useApp } from '../../lib/store';
import { languageCode, navLabel, useLanguage } from '../../lib/i18n';
import { COLORS } from '../../lib/theme';

export default function TabsLayout() {
  const state = useApp();
  const code = languageCode(useLanguage());
  const cartCount = selectors.cartCount(state);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 0.5,
          height: 84,
          paddingTop: 8,
          paddingBottom: 24,
          ...{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 8,
          },
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
        tabBarBadgeStyle: { fontSize: 9, minWidth: 16, height: 16, lineHeight: 15 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: navLabel(code, 'home', 'Home'),
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: navLabel(code, 'categories', 'Categories'),
          tabBarIcon: ({ color, size }) => <Ionicons name="grid" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: navLabel(code, 'products', 'Products'),
          tabBarIcon: ({ color, size }) => <Ionicons name="bag-handle" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: navLabel(code, 'cart', 'Cart'),
          tabBarBadge: cartCount || undefined,
          tabBarIcon: ({ color, size }) => <Ionicons name="cart" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: navLabel(code, 'profile', 'Profile'),
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{ href: null }}
      />
    </Tabs>
  );
}
