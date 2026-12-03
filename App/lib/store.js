import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { api } from './api';

// ---------------------------------------------------------------------------
// Tiny reactive store. Remote data comes from the Laravel API; AsyncStorage is
// used as an offline cache so the UI can paint instantly after a reload.
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'ccq_preferences_v1';
const LEGACY_STORAGE_KEY = 'ccq_store_v2';
const TAX_RATE = 0.08;
export const FREE_SHIPPING_THRESHOLD = 2000000;
export const STANDARD_SHIPPING_FEE = 30000;
export const EXPRESS_SHIPPING_FEE = 60000;

const listeners = new Set();

// Backend status keys -> app status keys.
const STATUS_FROM_API = {
  pending: 'placed',
  confirmed: 'processing',
  shipping: 'shipped',
  delivered: 'delivered',
  cancelled: 'cancelled',
};

const STATUS_TO_API = {
  placed: 'pending',
  processing: 'confirmed',
  shipped: 'shipping',
  delivered: 'delivered',
  cancelled: 'cancelled',
};

const num = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const listOf = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
};

const objectOf = (payload) => {
  if (!payload) return null;
  if (payload.data && !Array.isArray(payload.data)) return payload.data;
  return payload;
};

function normalizeCartLines(payload) {
  return (payload.items || []).map((item) => ({
    productId: Number(item.product.id),
    skuId: item.product.sku_id ? Number(item.product.sku_id) : null,
    sku: item.product.sku || null,
    variant: item.product.variant || {},
    skuOptionIds: item.product.sku_option_ids || [],
    selectedOptions: item.product.selected_options || [],
    baseUnitPrice: num(item.product.base_unit_price),
    extendPrice: num(item.product.extend_price),
    unitPrice: num(item.unit_price),
    stock: num(item.product.stock),
    quantity: num(item.quantity),
  }));
}

function mergeById(current, incoming) {
  const map = new Map(current.map((item) => [item.id, item]));
  for (const item of incoming) {
    if (!item) continue;
    map.set(item.id, { ...(map.get(item.id) || {}), ...item });
  }
  return [...map.values()];
}

// ---------------------------------------------------------------------------
// Normalizers (Laravel payloads -> the shapes screens already expect)
// ---------------------------------------------------------------------------

function normalizeCoupon(coupon, index = 0) {
  return {
    id: coupon.id || index + 1,
    code: String(coupon.code || '').trim().toUpperCase(),
    type: coupon.type || 'percent',
    value: num(coupon.value),
    minSpend: num(coupon.minSpend ?? coupon.min_spend),
    label: coupon.label || '',
    active: coupon.active !== false,
    usedCount: num(coupon.usedCount ?? coupon.used_count),
    usageLimit: (coupon.usageLimit ?? coupon.usage_limit) ? num(coupon.usageLimit ?? coupon.usage_limit) : null,
    expiresAt: coupon.expiresAt ?? coupon.expires_at ?? null,
  };
}

function normalizeCoupons(coupons = []) {
  return coupons.map((coupon, index) => normalizeCoupon(coupon, index));
}

export function couponStatus(coupon, now = Date.now()) {
  if (!coupon) return 'invalid';
  if (coupon.active === false) return 'paused';
  if (coupon.expiresAt) {
    const expires = new Date(coupon.expiresAt).getTime();
    if (!Number.isNaN(expires) && expires < now) return 'expired';
  }
  if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) return 'used';
  return 'active';
}

export function isCouponLive(coupon, now = Date.now()) {
  return couponStatus(coupon, now) === 'active';
}

function normalizeProduct(product) {
  if (!product) return null;

  const regular = num(product.price);
  const sale = product.sale_price !== null && product.sale_price !== undefined ? num(product.sale_price) : null;
  const hasSale = sale !== null && sale > 0;
  const effective = hasSale ? sale : regular;

  const specs =
    product.specs ||
    Object.entries(product.specifications || {}).map(([label, value]) => ({ label, value: String(value) }));

  return {
    id: Number(product.id),
    slug: product.slug || '',
    sku: product.sku || product.defaultSku?.sku || null,
    name: product.name || '',
    brand: product.brand?.name || product.brand || '',
    category: product.category?.name || product.category || '',
    brandId: product.brand_id || product.brand?.id || null,
    categoryId: product.category_id || product.category?.id || null,
    price: effective,
    originalPrice: hasSale && regular > effective ? regular : 0,
    stock: num(product.stock ?? product.defaultSku?.stock),
    rating: num(product.rating ?? product.reviews_avg_rating),
    reviews: num(product.reviews_count ?? product.reviews),
    sold: num(product.sold),
    tag: product.tag ?? null,
    featured: Boolean(product.featured),
    color: product.color || '#F1F5F9',
    icon: product.icon || 'cube-outline',
    description: product.description || '',
    highlights: Array.isArray(product.highlights) ? product.highlights : [],
    specs: Array.isArray(specs) ? specs : [],
    variants: Array.isArray(product.variants) ? product.variants.map((variant) => {
      const specifications = variant.specifications || {};
      const variantRegular = num(variant.price);
      const variantSale = variant.sale_price !== null && variant.sale_price !== undefined ? num(variant.sale_price) : null;
      return {
        id: Number(variant.id),
        sku: variant.sku || '',
        specifications,
        color: variant.color || findSpecification(specifications, ['color', 'colour', 'mau sac']),
        storage: variant.storage || findSpecification(specifications, ['storage', 'bo nho', 'dung luong', 'capacity']),
        price: variantSale !== null && variantSale > 0 ? variantSale : variantRegular,
        originalPrice: variantSale !== null && variantSale > 0 && variantSale < variantRegular ? variantRegular : 0,
        stock: num(variant.stock),
        isDefault: Boolean(variant.is_default),
        options: Array.isArray(variant.options) ? variant.options : [],
      };
    }).sort((left, right) => Number(right.isDefault) - Number(left.isDefault)) : [],
    images: Array.isArray(product.images) ? product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt_text: image.alt_text || product.name || 'Product',
      sort_order: num(image.sort_order),
    })) : [],
    image: product.image || product.images?.[0]?.url || null,
    isActive: product.is_active !== false,
  };
}

function normalizeUser(user) {
  if (!user) return null;
  return {
    id: Number(user.id),
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    avatarColor: user.avatar_color || user.avatarColor || '#2563EB',
    role: user.is_admin || user.role === 'admin' ? 'admin' : 'user',
    isAdmin: Boolean(user.is_admin || user.role === 'admin'),
    joinedAt: user.joined_at || user.created_at || new Date().toISOString(),
    orderCount: num(user.orders_count ?? user.orderCount),
    spend: num(user.orders_sum_total ?? user.spend),
  };
}

function normalizeAddress(address) {
  return {
    id: Number(address.id),
    userId: address.user_id ?? address.userId,
    label: address.label || 'Home',
    name: address.name || '',
    phone: address.phone || '',
    line1: address.line1 || '',
    line2: address.line2 || '',
    city: address.city || '',
    state: address.state || '',
    zip: address.zip || '',
    country: address.country || '',
    isDefault: Boolean(address.is_default ?? address.isDefault),
  };
}

function normalizeCard(card) {
  return {
    id: Number(card.id),
    userId: card.user_id ?? card.userId,
    brand: card.brand || 'Visa',
    last4: card.last4 || '',
    holder: card.holder || '',
    expiry: card.expiry || '',
    color: card.color || '#1D4ED8',
    isDefault: Boolean(card.is_default ?? card.isDefault),
  };
}

function normalizeSpecificationKey(key) {
  return String(key).trim().toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
}

function findSpecification(specifications, aliases) {
  const normalizedAliases = new Set(aliases.map(normalizeSpecificationKey));
  const entry = Object.entries(specifications || {}).find(([key]) => normalizedAliases.has(normalizeSpecificationKey(key)));
  return entry?.[1] ?? null;
}

function normalizeOrder(order) {
  const items = (order.items || []).map((item) => {
    const product = item.product || {};
    return {
      productId: Number(item.product_id ?? product.id),
      skuId: item.sku_id ? Number(item.sku_id) : null,
      sku: item.product_sku || null,
      skuOptionIds: item.sku_option_ids || [],
      selectedOptions: item.selected_options || [],
      name: item.product_name || product.name || 'Product',
      price: num(item.unit_price ?? item.price),
      color: product.color || '#F1F5F9',
      icon: product.icon || 'cube-outline',
      image: product.image || null,
      quantity: num(item.quantity) || 1,
    };
  });

  const snapshot = order.address_snapshot;
  const address = snapshot
    ? {
        id: snapshot.id,
        label: snapshot.label || 'Home',
        name: snapshot.name || order.customer_name,
        phone: snapshot.phone || order.customer_phone,
        line1: snapshot.line1 || order.shipping_address,
        line2: snapshot.line2 || '',
        city: snapshot.city || '',
        state: snapshot.state || '',
        zip: snapshot.zip || '',
        country: snapshot.country || '',
        isDefault: Boolean(snapshot.is_default),
      }
    : {
        id: undefined,
        label: 'Home',
        name: order.customer_name,
        phone: order.customer_phone,
        line1: order.shipping_address,
        line2: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        isDefault: true,
      };

  return {
    id: Number(order.id),
    code: order.code,
    userId: order.user?.id ?? order.user_id,
    user: order.user
      ? { id: order.user.id, name: order.user.name, email: order.user.email, avatarColor: order.user.avatar_color }
      : undefined,
    items,
    status: STATUS_FROM_API[order.status] || order.status,
    subtotal: num(order.subtotal),
    discount: num(order.discount),
    shipping: num(order.shipping ?? order.shipping_fee),
    tax: num(order.tax),
    total: num(order.total),
    createdAt: order.placed_at || order.created_at,
    address,
    payment: order.payment_label || '',
    note: order.note || '',
    shippingMethod: order.shipping_method || 'standard',
    timeline: (order.timeline || []).map((event) => ({
      status: STATUS_FROM_API[event.status] || event.status,
      at: event.at,
    })),
    canCancel: Boolean(order.can_cancel),
  };
}

function normalizeReview(review) {
  return {
    id: Number(review.id),
    productId: Number(review.product_id ?? review.productId),
    user: review.user?.name || review.user || 'You',
    rating: num(review.rating),
    text: review.text || '',
    date: review.date || review.created_at || new Date().toISOString(),
  };
}

function normalizeNotification(notification, userId) {
  return {
    id: Number(notification.id),
    userId,
    type: notification.type || 'system',
    title: notification.title || '',
    body: notification.body || '',
    href: notification.href || null,
    read: Boolean(notification.read),
    at: notification.at || notification.created_at || new Date().toISOString(),
  };
}

function specsToObject(specs) {
  if (!Array.isArray(specs)) return undefined;
  const result = {};
  for (const spec of specs) {
    if (spec?.label) result[spec.label] = String(spec.value ?? '');
  }
  return result;
}

function appendFormValue(formData, value, prefix) {
  if (value === undefined) return;
  if (Array.isArray(value)) {
    value.forEach((item, index) => appendFormValue(formData, item, `${prefix}[${index}]`));
    return;
  }
  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) => {
      appendFormValue(formData, item, prefix ? `${prefix}[${key}]` : key);
    });
    return;
  }
  formData.append(prefix, value == null ? '' : String(value));
}

// ---------------------------------------------------------------------------
// Base state
// ---------------------------------------------------------------------------

function buildInitial() {
  return {
    users: [],
    products: [],
    catalogTotal: 0,
    reviews: [],
    addresses: [],
    cards: [],
    orders: [],
    notifications: [],
    coupons: [],
    categories: [],
    brands: [],
    cart: [],
    wishlist: [],
    recentSearches: [],
    supportMessages: [],
    settings: {
      onboarded: false,
      pushNotifications: true,
      emailReceipts: true,
      smsUpdates: false,
      biometric: false,
      language: 'English',
      currency: 'VND',
    },
    currentUserId: null,
    couponCode: null,
    apiError: null,
    hydrated: false,
  };
}

let state = buildInitial();

function emit() {
  for (const listener of listeners) listener();
}

let saveQueue = Promise.resolve();

function persist() {
  const payload = JSON.stringify({
    settings: state.settings,
    recentSearches: state.recentSearches,
  });
  saveQueue = saveQueue
    .then(() => AsyncStorage.setItem(STORAGE_KEY, payload))
    .catch(() => {});
}

function set(patch) {
  state = { ...state, ...patch };
  emit();
  persist();
}

function setWith(updater) {
  state = updater(state);
  emit();
  persist();
}

function reportError(error) {
  set({ apiError: error?.message || String(error) });
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

// ---------------------------------------------------------------------------
// Remote hydration
// ---------------------------------------------------------------------------

async function refreshCart() {
  const payload = await api('/cart');
  const cart = normalizeCartLines(payload);

  const cartProducts = (payload.items || []).map((item) =>
    normalizeProduct({
      id: item.product.id,
      name: item.product.name,
      slug: item.product.slug,
      sku: item.product.sku,
      brand: item.product.brand,
      price: item.unit_price,
      sku_id: item.product.sku_id,
      sale_price: null,
      stock: item.product.stock,
      image: item.product.image,
    })
  );

  setWith((s) => {
    // The cart endpoint only returns a lightweight product payload, so do not
    // overwrite richer product data (ratings, specs, images) already loaded.
    const knownIds = new Set(s.products.map((product) => product.id));
    const missingProducts = [...new Map(cartProducts.filter((product) => !knownIds.has(product.id)).map((product) => [product.id, product])).values()];

    return {
      ...s,
      products: [...s.products, ...missingProducts],
      cart,
    };
  });
}

async function searchProducts(filters = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, per_page: filters.per_page || 48 })) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  }

  const response = await api(`/storefront/home?${query.toString()}`, { auth: false });
  return (response.products?.data || []).map(normalizeProduct).filter(Boolean);
}

async function loadCategoryProducts(slug, filters = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, per_page: filters.per_page || 48 })) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  }

  const response = await api(`/storefront/categories/${encodeURIComponent(slug)}/products?${query.toString()}`, { auth: false });
  return {
    category: response.category,
    total: Number(response.total || 0),
    products: (response.products?.data || []).map(normalizeProduct).filter(Boolean),
  };
}

async function loadProduct(id) {
  const response = await api(`/storefront/products/id/${Number(id)}`, { auth: false });
  const product = normalizeProduct(objectOf(response));
  const related = (response.related || []).map(normalizeProduct).filter(Boolean);

  if (product) {
    setWith((s) => ({ ...s, products: mergeById(s.products, [product, ...related]) }));
  }

  return product;
}

function applyCatalog(payload) {
  set({
    products: (payload.products?.data || []).map(normalizeProduct).filter(Boolean),
    catalogTotal: Number(payload.products?.meta?.total || payload.products?.total || 0),
    categories: (payload.categories || []).map((category) => ({
      ...category,
      id: Number(category.id),
      productsCount: num(category.products_count),
    })),
    brands: (payload.brands || []).map((brand) => ({ ...brand, id: Number(brand.id) })),
    apiError: null,
  });
}

async function loadAdminData(user) {
  const results = await Promise.allSettled([
    api('/admin/users?per_page=100'),
    api('/admin/coupons?per_page=100'),
    api('/admin/products?per_page=50'),
    api('/admin/orders?per_page=50'),
  ]);

  setWith((s) => {
    const [usersResult, couponsResult, productsResult, ordersResult] = results;
    const users =
      usersResult.status === 'fulfilled'
        ? mergeById(s.users, listOf(usersResult.value).map(normalizeUser).filter(Boolean))
        : s.users;
    const coupons =
      couponsResult.status === 'fulfilled' ? normalizeCoupons(listOf(couponsResult.value)) : s.coupons;
    const products =
      productsResult.status === 'fulfilled'
        ? mergeById(s.products, listOf(productsResult.value).map(normalizeProduct).filter(Boolean))
        : s.products;
    const orders =
      ordersResult.status === 'fulfilled'
        ? mergeById(s.orders, listOf(ordersResult.value).map(normalizeOrder).filter(Boolean))
        : s.orders;

    return { ...s, users, coupons, products, orders };
  });

  if (!state.users.some((item) => item.id === user.id)) {
    setWith((s) => ({ ...s, users: mergeById(s.users, [user]) }));
  }
}

async function loadUserData(user) {
  const results = await Promise.allSettled([
    api('/addresses'),
    api('/payment-cards'),
    api('/wishlist'),
    api('/orders?per_page=50'),
    api('/notifications'),
    api('/support'),
  ]);

  const [addressesResult, cardsResult, wishlistResult, ordersResult, notificationsResult, supportResult] = results;

  setWith((s) => {
    const patch = {};

    if (addressesResult.status === 'fulfilled') {
      patch.addresses = listOf(addressesResult.value).map(normalizeAddress);
    }

    if (cardsResult.status === 'fulfilled') {
      patch.cards = listOf(cardsResult.value).map(normalizeCard);
    }

    if (wishlistResult.status === 'fulfilled') {
      const wishlistProducts = listOf(wishlistResult.value)
        .map((item) => normalizeProduct(item.product))
        .filter(Boolean);
      patch.wishlist = wishlistProducts.map((product) => product.id);
      patch.products = mergeById(s.products, wishlistProducts);
    }

    if (ordersResult.status === 'fulfilled') {
      patch.orders = listOf(ordersResult.value).map(normalizeOrder);
    }

    if (notificationsResult.status === 'fulfilled') {
      patch.notifications = listOf(notificationsResult.value).map((item) =>
        normalizeNotification(item, user.id)
      );
    }

    if (supportResult.status === 'fulfilled') {
      patch.supportMessages = listOf(supportResult.value);
    }

    return { ...s, ...patch, users: mergeById(s.users, [user]) };
  });

  if (user.role === 'admin') {
    await loadAdminData(user);
  }
}

export async function hydrateStore() {
  let preferences = {};
  try {
    await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      preferences = JSON.parse(raw);
    }
  } catch {
    preferences = {};
  }

  state = {
    ...buildInitial(),
    settings: { ...buildInitial().settings, ...(preferences.settings || {}), currency: 'VND' },
    recentSearches: Array.isArray(preferences.recentSearches) ? preferences.recentSearches : [],
  };
  emit();

  try {
    applyCatalog(await api('/storefront/home?per_page=48', { auth: false }));
  } catch (error) {
    set({ products: [], categories: [], apiError: error?.message || 'Could not load products.' });
  }

  const [couponsResult, supportResult, cartResult, authResult] = await Promise.allSettled([
    api('/coupons', { auth: false }),
    api('/support', { auth: false }),
    refreshCart(),
    api('/auth/me'),
  ]);

  if (couponsResult.status === 'fulfilled') {
    set({ coupons: normalizeCoupons(listOf(couponsResult.value)) });
  } else {
    set({ coupons: [] });
  }

  if (supportResult.status === 'fulfilled') {
    set({ supportMessages: listOf(supportResult.value) });
  } else {
    set({ supportMessages: [] });
  }

  if (cartResult.status === 'rejected') {
    set({ cart: [] });
    reportError(cartResult.reason);
  }

  if (authResult.status === 'fulfilled') {
    const user = normalizeUser(objectOf(authResult.value));
    if (user) {
      set({ users: mergeById(state.users, [user]), currentUserId: user.id });
      await loadUserData(user);
    }
  } else if (authResult.reason?.status === 401) {
    set({ currentUserId: null });
    set({ users: [], addresses: [], cards: [], wishlist: [], orders: [], notifications: [] });
  } else if (authResult.status === 'rejected') {
    set({ currentUserId: null, users: [], addresses: [], cards: [], wishlist: [], orders: [], notifications: [] });
    reportError(authResult.reason);
  }

  state = { ...state, hydrated: true };
  emit();
}

export async function refreshStore() {
  try {
    applyCatalog(await api('/storefront/home?per_page=48', { auth: false }));
  } catch (error) {
    set({ apiError: error?.message || 'Could not load products.' });
    throw error;
  }
}

export function useApp() {
  return useSyncExternalStore(subscribe, getState, getState);
}

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------

export const selectors = {
  user: (s) => s.users.find((u) => u.id === s.currentUserId) || null,
  product: (s, id) => s.products.find((p) => p.id === Number(id)) || null,
  isWishlisted: (s, id) => s.wishlist.includes(Number(id)),
  cartCount: (s) => s.cart.reduce((sum, item) => sum + item.quantity, 0),
  cartLines: (s) =>
    s.cart
      .map((item) => {
        const product = s.products.find((p) => p.id === item.productId);
        if (!product) return null;
        const variant = product.variants?.find((sku) => sku.id === item.skuId);
        const unitPrice = item.unitPrice || variant?.price || product.price;
        return { ...item, product, variant: item.variant || variant?.specifications || {}, unitPrice, lineTotal: unitPrice * item.quantity };
      })
      .filter(Boolean),
  cartSubtotal: (s) =>
    s.cart.reduce((sum, item) => {
      const product = s.products.find((p) => p.id === item.productId);
      if (!product) return sum;
      const variant = product.variants?.find((sku) => sku.id === item.skuId);
      return sum + (item.unitPrice || variant?.price || product.price) * item.quantity;
    }, 0),
  wishlistProducts: (s) => s.wishlist.map((id) => s.products.find((p) => p.id === id)).filter(Boolean),
  addresses: (s) => s.addresses.filter((a) => a.userId === s.currentUserId),
  cards: (s) => s.cards.filter((c) => c.userId === s.currentUserId),
  orders: (s) => s.orders.filter((o) => o.userId === s.currentUserId).sort(sortByNewest),
  order: (s, id) => s.orders.find((o) => o.id === Number(id)) || null,
  notifications: (s) => s.notifications.filter((n) => n.userId === s.currentUserId).sort(sortByNewest),
  unreadCount: (s) => s.notifications.filter((n) => n.userId === s.currentUserId && !n.read).length,
  reviewsFor: (s, productId) =>
    s.reviews.filter((r) => r.productId === Number(productId)).sort(sortByNewest),
  activeCoupon: (s) =>
    s.coupons.find(
      (c) =>
        c.code === s.couponCode &&
        isCouponLive(c) &&
        selectors.cartSubtotal(s) >= c.minSpend
    ) || null,
  availableCoupons: (s) => s.coupons.filter((c) => isCouponLive(c)),
  defaultAddress: (s) => s.addresses.find((a) => a.userId === s.currentUserId && a.isDefault) || null,
  defaultCard: (s) => s.cards.find((c) => c.userId === s.currentUserId && c.isDefault) || null,
};

function sortByNewest(a, b) {
  return new Date(b.createdAt || b.at || b.date).getTime() - new Date(a.createdAt || a.at || a.date).getTime();
}

export function computeTotals(s, { shippingMethod = 'standard' } = {}) {
  const subtotal = selectors.cartSubtotal(s);
  const coupon = selectors.activeCoupon(s);
  const couponApplies = Boolean(coupon) && subtotal >= coupon.minSpend;
  let discount = 0;
  if (couponApplies) {
    if (coupon.type === 'percent') discount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.type === 'fixed') discount = Math.min(coupon.value, subtotal);
  }
  let shipping;
  if (shippingMethod === 'express') shipping = EXPRESS_SHIPPING_FEE;
  else if (shippingMethod === 'pickup') shipping = 0;
  else shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  if (couponApplies && coupon.type === 'shipping') shipping = 0;
  const tax = Math.max(0, Math.round((subtotal - discount) * TAX_RATE));
  const total = Math.max(0, Math.round(subtotal - discount + shipping + tax));
  return { subtotal, discount, shipping, tax, total };
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

const isAuthed = () => Boolean(state.currentUserId);
const currentUser = () => selectors.user(state);

export const actions = {
  refreshStore,
  searchProducts,
  loadCategoryProducts,
  loadProduct,

  // --- auth ---------------------------------------------------------------
  async login(email, password) {
    const response = await api('/auth/login', {
      method: 'POST',
      body: { email, password, remember: true },
      auth: false,
    });
    const user = normalizeUser(objectOf(response));
    set({ users: mergeById(state.users, [user]), currentUserId: user.id });
    await loadUserData(user);
    return user;
  },

  async register({ name, email, password }) {
    const response = await api('/auth/register', {
      method: 'POST',
      body: { name, email, password },
      auth: false,
    });
    const user = normalizeUser(objectOf(response));
    set({ users: mergeById(state.users, [user]), currentUserId: user.id });
    await loadUserData(user);
    return user;
  },

  async logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local account state even if the session has already expired.
    }
    set({
      currentUserId: null,
      users: [],
      cart: [],
      couponCode: null,
      addresses: [],
      cards: [],
      wishlist: [],
      orders: [],
      notifications: [],
      supportMessages: [],
    });
  },

  async updateProfile(patch) {
    const user = currentUser();
    if (!user) throw new Error('Sign in to update your profile.');

    const payload = {
      name: patch.name ?? user.name,
      email: patch.email ?? user.email,
      phone: patch.phone ?? user.phone,
      avatar_color: patch.avatarColor ?? patch.avatar_color ?? user.avatarColor,
    };

    const response = await api('/profile', { method: 'PATCH', body: payload });
    const updated = normalizeUser(objectOf(response));
    setWith((s) => ({ ...s, users: mergeById(s.users, [updated]) }));
    return updated;
  },

  async changePassword({ currentPassword, password, passwordConfirmation }) {
    const response = await api('/profile/password', {
      method: 'PUT',
      body: {
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      },
    });
    return response.message;
  },

  // --- cart ---------------------------------------------------------------
  addToCart(productId, quantity = 1, skuId = null, skuOptionIds = []) {
    api('/cart', { method: 'POST', body: { product_id: Number(productId), sku_id: skuId, sku_option_ids: skuOptionIds, quantity } })
      .then((payload) => {
        setWith((s) => ({
          ...s,
          cart: normalizeCartLines(payload),
        }));
      })
      .catch(reportError);
  },

  setQuantity(productId, quantity, skuId = null, skuOptionIds = []) {
    if (quantity <= 0) return actions.removeFromCart(productId, skuId, skuOptionIds);
    api(`/cart/${productId}`, { method: 'PATCH', body: { sku_id: skuId, sku_option_ids: skuOptionIds, quantity } })
      .then((payload) =>
        setWith((s) => ({
          ...s,
          cart: normalizeCartLines(payload),
        }))
      )
      .catch(reportError);
  },

  removeFromCart(productId, skuId = null, skuOptionIds = []) {
    api(`/cart/${productId}`, { method: 'DELETE', body: { sku_id: skuId, sku_option_ids: skuOptionIds } })
      .then((payload) =>
        setWith((s) => ({
          ...s,
          cart: normalizeCartLines(payload),
        }))
      )
      .catch(reportError);
  },

  clearCart() {
    Promise.all(state.cart.map((item) => api(`/cart/${item.productId}`, { method: 'DELETE', body: { sku_id: item.skuId, sku_option_ids: item.skuOptionIds || [] } })))
      .then(() => set({ cart: [], couponCode: null }))
      .catch(reportError);
  },

  // --- wishlist -----------------------------------------------------------
  toggleWishlist(productId) {
    const id = Number(productId);
    const exists = state.wishlist.includes(id);

    setWith((s) => ({
      ...s,
      wishlist: exists ? s.wishlist.filter((w) => w !== id) : [id, ...s.wishlist],
    }));

    if (isAuthed()) {
      const request = exists
        ? api(`/wishlist/${id}`, { method: 'DELETE' })
        : api('/wishlist', { method: 'POST', body: { product_id: id } });

      request.catch((error) => {
        setWith((s) => ({
          ...s,
          wishlist: exists
            ? [id, ...s.wishlist.filter((w) => w !== id)]
            : s.wishlist.filter((w) => w !== id),
        }));
        reportError(error);
      });
    }

    return !exists;
  },

  moveToCart(productId) {
    actions.addToCart(productId, 1);
    setWith((s) => ({ ...s, wishlist: s.wishlist.filter((w) => w !== Number(productId)) }));
    if (isAuthed()) api(`/wishlist/${Number(productId)}`, { method: 'DELETE' }).catch(reportError);
  },

  // --- coupons ------------------------------------------------------------
  async applyCoupon(code) {
    const normalized = String(code || '').trim().toUpperCase();
    try {
      const response = await api('/coupons/validate', {
        method: 'POST',
        auth: false,
        body: { code: normalized, subtotal: selectors.cartSubtotal(state) },
      });
      const coupon = normalizeCoupon(objectOf(response));
      setWith((s) => ({
        ...s,
        coupons: mergeById(s.coupons, [coupon]),
        couponCode: coupon.code,
      }));
      return { ok: true, message: response.message || `${coupon.code} applied.` };
    } catch (error) {
      return { ok: false, message: error.message || 'Could not validate this code.' };
    }
  },

  clearCoupon() {
    set({ couponCode: null });
  },

  saveCoupon(coupon) {
    const normalized = String(coupon.code || '').trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Enter a voucher code.' };
    const duplicate = state.coupons.find((c) => c.code === normalized && c.id !== coupon.id);
    if (duplicate) return { ok: false, message: 'A voucher with this code already exists.' };

    const payload = {
      code: normalized,
      type: coupon.type || 'percent',
      value: coupon.type === 'shipping' ? 0 : num(coupon.value),
      min_spend: num(coupon.minSpend),
      label: coupon.label || '',
      active: coupon.active !== false,
      usage_limit: coupon.usageLimit ? num(coupon.usageLimit) : null,
      expires_at: coupon.expiresAt || null,
    };

    if (coupon.id) {
      setWith((s) => ({
        ...s,
        coupons: s.coupons.map((c) =>
          c.id === coupon.id ? normalizeCoupon({ ...c, ...payload, id: c.id }) : c
        ),
        couponCode:
          s.couponCode === state.coupons.find((c) => c.id === coupon.id)?.code && normalized !== s.couponCode
            ? normalized
            : s.couponCode,
      }));

      api(`/admin/coupons/${coupon.id}`, { method: 'PUT', body: payload })
        .then((response) => {
          const saved = normalizeCoupon(objectOf(response));
          setWith((s) => ({ ...s, coupons: s.coupons.map((c) => (c.id === saved.id ? saved : c)) }));
        })
        .catch(reportError);

      return { ok: true };
    }

    const tempId = -Date.now();
    setWith((s) => ({
      ...s,
      coupons: [normalizeCoupon({ ...payload, id: tempId }), ...s.coupons],
    }));

    api('/admin/coupons', { method: 'POST', body: payload })
      .then((response) => {
        const saved = normalizeCoupon(objectOf(response));
        setWith((s) => ({ ...s, coupons: s.coupons.map((c) => (c.id === tempId ? saved : c)) }));
      })
      .catch((error) => {
        setWith((s) => ({ ...s, coupons: s.coupons.filter((c) => c.id !== tempId) }));
        reportError(error);
      });

    return { ok: true };
  },

  toggleCoupon(id) {
    const target = state.coupons.find((c) => c.id === id);
    if (!target) return;
    const active = !target.active;

    setWith((s) => ({
      ...s,
      coupons: s.coupons.map((c) => (c.id === id ? { ...c, active } : c)),
      couponCode: active || s.couponCode !== target.code ? s.couponCode : null,
    }));

    if (id > 0) {
      api(`/admin/coupons/${id}/toggle`, { method: 'PATCH' })
        .then((response) => {
          const saved = normalizeCoupon(objectOf(response));
          setWith((s) => ({ ...s, coupons: s.coupons.map((c) => (c.id === saved.id ? saved : c)) }));
        })
        .catch(reportError);
    }
  },

  deleteCoupon(id) {
    const removed = state.coupons.find((c) => c.id === id);
    setWith((s) => ({
      ...s,
      coupons: s.coupons.filter((c) => c.id !== id),
      couponCode: removed && s.couponCode === removed.code ? null : s.couponCode,
    }));

    if (id > 0) api(`/admin/coupons/${id}`, { method: 'DELETE' }).catch(reportError);
  },

  // --- addresses ----------------------------------------------------------
  saveAddress(address) {
    const user = currentUser();
    if (!user) return;

    const userId = user.id;
    const isFirst = !state.addresses.some((a) => a.userId === userId);
    const record = {
      ...address,
      userId,
      isDefault: Boolean(address.isDefault) || isFirst,
    };

    const tempId = address.id || -Date.now();

    setWith((s) => {
      let addresses;
      if (address.id) {
        addresses = s.addresses.map((a) => (a.id === address.id ? { ...a, ...record, id: address.id } : a));
      } else {
        addresses = [...s.addresses, { ...record, id: tempId }];
      }
      if (record.isDefault) {
        addresses = addresses.map((a) =>
          a.userId === userId ? { ...a, isDefault: a.id === tempId || a.id === address.id } : a
        );
      }
      return { ...s, addresses };
    });

    const payload = {
      label: record.label || 'Home',
      name: record.name,
      phone: record.phone || null,
      line1: record.line1,
      line2: record.line2 || null,
      city: record.city,
      state: record.state || null,
      zip: record.zip,
      is_default: record.isDefault,
    };

    const request = address.id
      ? api(`/addresses/${address.id}`, { method: 'PATCH', body: payload })
      : api('/addresses', { method: 'POST', body: payload });

    request
      .then((response) => {
        const saved = normalizeAddress(objectOf(response));
        setWith((s) => ({
          ...s,
          addresses: s.addresses.map((a) => (a.id === tempId ? saved : a)),
        }));
      })
      .catch(reportError);
  },

  removeAddress(id) {
    setWith((s) => {
      const remaining = s.addresses.filter((a) => a.id !== id);
      if (!remaining.some((a) => a.userId === s.currentUserId && a.isDefault)) {
        const first = remaining.find((a) => a.userId === s.currentUserId);
        if (first) {
          return {
            ...s,
            addresses: remaining.map((a) => (a.id === first.id ? { ...a, isDefault: true } : a)),
          };
        }
      }
      return { ...s, addresses: remaining };
    });

    if (id > 0) api(`/addresses/${id}`, { method: 'DELETE' }).catch(reportError);
  },

  setDefaultAddress(id) {
    setWith((s) => ({
      ...s,
      addresses: s.addresses.map((a) => (a.userId === s.currentUserId ? { ...a, isDefault: a.id === id } : a)),
    }));

    if (id > 0) api(`/addresses/${id}/default`, { method: 'PATCH' }).catch(reportError);
  },

  // --- payment methods ----------------------------------------------------
  addCard(card) {
    const user = currentUser();
    if (!user) return;

    const userId = user.id;
    const isFirst = !state.cards.some((c) => c.userId === userId);
    const record = {
      ...card,
      userId,
      isDefault: isFirst || Boolean(card.isDefault),
    };
    const tempId = -Date.now();

    setWith((s) => {
      let cards = [...s.cards, { ...record, id: tempId }];
      if (record.isDefault) {
        cards = cards.map((c) => (c.userId === userId ? { ...c, isDefault: c.id === tempId } : c));
      }
      return { ...s, cards };
    });

    api('/payment-cards', {
      method: 'POST',
      body: {
        brand: record.brand,
        last4: record.last4,
        holder: record.holder,
        expiry: record.expiry,
        color: record.color,
        is_default: record.isDefault,
      },
    })
      .then((response) => {
        const saved = normalizeCard(objectOf(response));
        setWith((s) => ({ ...s, cards: s.cards.map((c) => (c.id === tempId ? saved : c)) }));
      })
      .catch((error) => {
        setWith((s) => ({ ...s, cards: s.cards.filter((c) => c.id !== tempId) }));
        reportError(error);
      });
  },

  removeCard(id) {
    setWith((s) => {
      const remaining = s.cards.filter((c) => c.id !== id);
      const first = remaining.find((c) => c.userId === s.currentUserId);
      const ownsDefault = remaining.some((c) => c.userId === s.currentUserId && c.isDefault);
      if (!ownsDefault && first) {
        return { ...s, cards: remaining.map((c) => (c.id === first.id ? { ...c, isDefault: true } : c)) };
      }
      return { ...s, cards: remaining };
    });

    if (id > 0) api(`/payment-cards/${id}`, { method: 'DELETE' }).catch(reportError);
  },

  setDefaultCard(id) {
    setWith((s) => ({
      ...s,
      cards: s.cards.map((c) => (c.userId === s.currentUserId ? { ...c, isDefault: c.id === id } : c)),
    }));

    if (id > 0) api(`/payment-cards/${id}/default`, { method: 'PATCH' }).catch(reportError);
  },

  // --- orders -------------------------------------------------------------
  async placeOrder({ address, payment, shippingMethod = 'standard', note = '' } = {}) {
    if (!state.currentUserId) {
      const err = new Error('Please sign in to place an order.');
      err.code = 'AUTH';
      throw err;
    }

    const user = currentUser();
    const fullAddress = [address?.line1, address?.line2, address?.city, address?.state, address?.zip, address?.country]
      .filter(Boolean)
      .join(', ');

    const response = await api('/checkout', {
      method: 'POST',
      body: {
        customer_name: address?.name || user.name,
        customer_email: user.email,
        customer_phone: address?.phone || user.phone,
        shipping_address: fullAddress,
        note,
        shipping_method: shippingMethod,
        payment_label: payment || '',
        coupon_code: state.couponCode || null,
        address: address
          ? {
              label: address.label,
              name: address.name,
              phone: address.phone,
              line1: address.line1,
              line2: address.line2,
              city: address.city,
              state: address.state,
              zip: address.zip,
              country: address.country,
            }
          : null,
      },
    });

    const order = normalizeOrder(objectOf(response));
    setWith((s) => ({
      ...s,
      orders: [order, ...s.orders.filter((item) => item.id !== order.id)],
      cart: [],
      couponCode: null,
    }));
    refreshCart().catch(() => {});
    return order;
  },

  cancelOrder(orderId) {
    api(`/orders/${orderId}/cancel`, { method: 'PATCH' })
      .then((response) => {
        const order = normalizeOrder(objectOf(response));
        setWith((s) => ({ ...s, orders: s.orders.map((item) => (item.id === order.id ? order : item)) }));
      })
      .catch(reportError);
  },

  reorder(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    for (const item of order.items) actions.addToCart(item.productId, item.quantity, item.skuId, item.skuOptionIds || []);
  },

  addReview({ productId, rating, text }) {
    const user = currentUser();
    if (!user) return;

    const id = Number(productId);
    const tempId = -Date.now();
    const review = {
      id: tempId,
      productId: id,
      user: user.name,
      rating,
      text,
      date: new Date().toISOString(),
    };

    setWith((s) => {
      const reviews = [review, ...s.reviews];
      const productReviews = reviews.filter((r) => r.productId === id);
      const avg = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
      return {
        ...s,
        reviews,
        products: s.products.map((p) =>
          p.id === id
            ? { ...p, rating: Math.round(avg * 10) / 10, reviews: p.reviews + 1 }
            : p
        ),
      };
    });

    api(`/products/${id}/reviews`, { method: 'POST', body: { rating, text } })
      .then((response) => {
        const saved = normalizeReview(objectOf(response));
        setWith((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === tempId ? saved : r)) }));
      })
      .catch((error) => {
        setWith((s) => ({ ...s, reviews: s.reviews.filter((r) => r.id !== tempId) }));
        reportError(error);
      });
  },

  async loadReviews(productId) {
    const response = await api(`/products/${Number(productId)}/reviews`, { auth: false });
    const reviews = listOf(response).map(normalizeReview);
    setWith((s) => ({
      ...s,
      reviews: [...s.reviews.filter((review) => review.productId !== Number(productId)), ...reviews],
    }));
    return reviews;
  },

  // --- notifications & search --------------------------------------------
  markNotificationRead(id) {
    setWith((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));

    if (id > 0) api(`/notifications/${id}/read`, { method: 'PATCH' }).catch(reportError);
  },

  markAllNotificationsRead() {
    setWith((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.userId === s.currentUserId ? { ...n, read: true } : n)),
    }));

    api('/notifications/read-all', { method: 'PATCH' }).catch(reportError);
  },

  addRecentSearch(term) {
    const trimmed = String(term || '').trim();
    if (!trimmed) return;
    setWith((s) => ({
      ...s,
      recentSearches: [trimmed, ...s.recentSearches.filter((t) => t.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8),
    }));
  },

  clearRecentSearches() {
    set({ recentSearches: [] });
  },

  updateSettings(patch) {
    setWith((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  },

  completeOnboarding() {
    setWith((s) => ({ ...s, settings: { ...s.settings, onboarded: true } }));
  },

  sendSupportMessage(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return Promise.resolve();

    return api('/support', { method: 'POST', body: { text: trimmed } })
      .then((response) => {
        set({ supportMessages: listOf(response) });
      })
      .catch((error) => {
        reportError(error);
        throw error;
      });
  },

  // --- admin --------------------------------------------------------------
  saveProduct(product) {
    const isUpdate = Boolean(product.id);
    const price = num(product.price);
    const original = num(product.originalPrice);
    const regular = original > price ? original : price;
    const sale = original > price ? price : null;

    const payload = {
      name: product.name,
      description: product.description || null,
      brand: product.brand || null,
      category: product.category || null,
      price: regular,
      sale_price: sale,
      stock: num(product.stock),
      sku: product.sku || `CCQ-${Date.now()}`,
      tag: product.tag || null,
      featured: Boolean(product.featured),
      highlights: product.highlights || [],
      sold: num(product.sold),
      specifications: specsToObject(product.specs),
      is_active: true,
    };

    const local = normalizeProduct({
      ...product,
      id: product.id || -Date.now(),
      price: regular,
      sale_price: sale,
      brand: product.brand,
      category: product.category,
      specifications: payload.specifications,
      specs: product.specs,
      is_active: true,
    });

    setWith((s) => ({
      ...s,
      products: isUpdate
        ? s.products.map((p) => (p.id === product.id ? { ...p, ...local } : p))
        : [local, ...s.products],
    }));

    const hasImageChanges = Boolean(product.images?.length || product.removeImageIds?.length);
    let requestBody = payload;
    let requestMethod = isUpdate ? 'PUT' : 'POST';
    if (hasImageChanges) {
      requestBody = new FormData();
      appendFormValue(requestBody, payload);
      product.images?.forEach((image, index) => {
        const filename = image.fileName || image.uri.split('/').pop() || `product-${index + 1}.jpg`;
        if (image.file && typeof File !== 'undefined') {
          requestBody.append(`images[${index}]`, image.file, filename);
        } else {
          requestBody.append(`images[${index}]`, {
            uri: image.uri,
            name: filename,
            type: image.mimeType || 'image/jpeg',
          });
        }
      });
      product.removeImageIds?.forEach((imageId, index) => {
        requestBody.append(`remove_image_ids[${index}]`, String(imageId));
      });
      if (isUpdate) {
        requestBody.append('_method', 'PUT');
        requestMethod = 'POST';
      }
    }

    const request = api(isUpdate ? `/admin/products/${product.id}` : '/admin/products', {
      method: requestMethod,
      body: requestBody,
    });

    return request
      .then((response) => {
        const saved = normalizeProduct(objectOf(response));
        setWith((s) => ({
          ...s,
          products: isUpdate
            ? s.products.map((p) => (p.id === saved.id || p.id === local.id ? saved : p))
            : s.products.map((p) => (p.id === local.id ? saved : p)),
        }));
        return saved;
      })
      .catch((error) => {
        reportError(error);
        throw error;
      });
  },

  deleteProduct(id) {
    setWith((s) => ({
      ...s,
      products: s.products.filter((p) => p.id !== id),
      cart: s.cart.filter((i) => i.productId !== id),
      wishlist: s.wishlist.filter((w) => w !== id),
    }));

    if (id > 0) api(`/admin/products/${id}`, { method: 'DELETE' }).catch(reportError);
  },

  setOrderStatus(orderId, status) {
    const apiStatus = STATUS_TO_API[status] || status;

    setWith((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId
          ? { ...o, status, timeline: [...o.timeline, { status, at: new Date().toISOString() }] }
          : o
      ),
    }));

    api(`/admin/orders/${orderId}/status`, { method: 'PATCH', body: { status: apiStatus } })
      .then((response) => {
        const saved = normalizeOrder(objectOf(response));
        setWith((s) => ({ ...s, orders: mergeById(s.orders, [saved]) }));
      })
      .catch(reportError);
  },

  setUserRole(userId, role) {
    setWith((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === userId ? { ...u, role, isAdmin: role === 'admin' } : u
      ),
    }));

    api(`/admin/users/${userId}/role`, { method: 'PATCH', body: { role } })
      .then((response) => {
        const saved = normalizeUser(objectOf(response));
        setWith((s) => ({ ...s, users: mergeById(s.users, [saved]) }));
      })
      .catch(reportError);
  },

  async clearLocalData() {
    await actions.logout();
    await AsyncStorage.removeItem(STORAGE_KEY);
    state = {
      ...buildInitial(),
      settings: { ...buildInitial().settings, onboarded: true },
      hydrated: true,
    };
    emit();
  },
};
