import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const TOKEN_KEY = 'ccq2411d_token';
const USER_KEY = 'ccq2411d_user';
const DEFAULT_API_PORT = process.env.EXPO_PUBLIC_API_PORT || '8000';
const DEFAULT_DDEV_API_PORT = process.env.EXPO_PUBLIC_DDEV_API_PORT || '32768';

function resolveApiHost() {
  // Web: the API usually lives on the same machine as the browser.
  if (Platform.OS === 'web' && typeof location !== 'undefined' && location.hostname) {
    return location.hostname;
  }

  // Native: reuse the host that serves the Metro bundle (LAN IP, tunnel or emulator).
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  const host = hostUri ? hostUri.split(':')[0] : 'localhost';

  // Android emulators reach the host machine through 10.0.2.2, not localhost.
  if (Platform.OS === 'android' && (host === 'localhost' || host === '127.0.0.1')) {
    return '10.0.2.2';
  }

  return host;
}

export function resolveBaseUrl() {
  // Explicit override wins, e.g. EXPO_PUBLIC_API_URL=https://api.example.com
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  }

  if (Platform.OS === 'web' && typeof location !== 'undefined') {
    // Expo Web and DDEV both run on the host machine. localhost keeps session
    // cookies same-site when Expo runs on its own development port.
    if (['localhost', '127.0.0.1'].includes(location.hostname)) {
      return `http://localhost:${DEFAULT_DDEV_API_PORT}`;
    }

    return `${location.protocol}//${location.host}`;
  }

  // Android emulators reach the host machine through 10.0.2.2. Physical
  // devices can point at a LAN-accessible backend with EXPO_PUBLIC_API_URL.
  if (Platform.OS === 'android') {
    const port = process.env.EXPO_PUBLIC_API_PORT || DEFAULT_DDEV_API_PORT;
    return `http://10.0.2.2:${port}`;
  }

  if (Platform.OS === 'ios') {
    return `http://localhost:${DEFAULT_DDEV_API_PORT}`;
  }

  // `php artisan serve` listens on port 8000 by default. For a remote backend,
  // set EXPO_PUBLIC_API_URL instead of relying on this development default.
  return `http://${resolveApiHost()}:${DEFAULT_API_PORT}`;
}

export const API_URL = resolveBaseUrl();

const http = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
  withCredentials: true,
});

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setSession(token, user) {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  if (user) await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getStoredUser() {
  const raw = await AsyncStorage.getItem(USER_KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function clearSession() {
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}

export async function api(path, { method = 'GET', body, auth = true, timeout = 8000 } = {}) {
  const fullPath = path.startsWith('/api') ? path : `/api/v1${path}`;
  const headers = {};
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  try {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase()) && !path.endsWith('/csrf-token')) {
      const { data: csrfData } = await http.get('/api/v1/csrf-token', { timeout });
      headers['X-CSRF-TOKEN'] = csrfData.token;
    }

    const response = await http.request({
      url: fullPath,
      method,
      headers,
      data: body,
      timeout,
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      const err = new Error(error.response.data?.message || `Request failed (${error.response.status})`);
      err.status = error.response.status;
      err.data = error.response.data;
      throw err;
    }

    const err = new Error(`Cannot reach API server at ${API_URL}`);
    err.code = 'NETWORK';
    throw err;
  }
}

export async function checkHealth() {
  try {
    await api('/health', { auth: false, timeout: 6000 });
    return { ok: true, url: API_URL, error: null };
  } catch (e) {
    return { ok: false, url: API_URL, error: e?.message || String(e) };
  }
}

export function formatMoney(value) {
  const num = Math.round(Number(value) || 0);
  return `${num.toLocaleString('vi-VN')} ₫`;
}

export function formatNumber(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('vi-VN');
}
