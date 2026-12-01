import { Platform } from 'react-native';
import Constants from 'expo-constants';

// URL de la API:
// 1) EXPO_PUBLIC_API_URL si está definida (producción / servidor propio)
// 2) En desarrollo móvil, la IP del PC que corre Expo (hostUri) en el puerto 4000
// 3) En web/escritorio, localhost:4000
function resolveBaseUrl() {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env.replace(/\/$/, '');
  if (Platform.OS === 'web') {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    return `http://${host}:4000`;
  }
  const hostUri = Constants.expoConfig?.hostUri || '';
  const ip = hostUri.split(':')[0];
  return ip ? `http://${ip}:4000` : 'http://localhost:4000';
}

export const API_URL = resolveBaseUrl();

// Token JWT de la sesión y aviso cuando expira (lo configura App.js)
let authToken = null;
let onUnauthorized = () => {};
export function setAuthToken(t) { authToken = t; }
export function setUnauthorizedHandler(fn) { onUnauthorized = fn; }

async function req(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });
  } catch (e) {
    throw new Error(`No se pudo conectar con el servidor (${API_URL}). Revisa que el backend esté encendido.`);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && authToken) onUnauthorized(data.error);
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export const api = {
  login: (email, password) => req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => req('/auth/me'),
  list: () => req('/records'),
  create: (r) => req('/records', { method: 'POST', body: JSON.stringify(r) }),
  update: (id, r) => req(`/records/${id}`, { method: 'PUT', body: JSON.stringify(r) }),
  remove: (id) => req(`/records/${id}`, { method: 'DELETE' }),
  clearAll: () => req('/records', { method: 'DELETE', body: JSON.stringify({ confirm: 'ELIMINAR' }) }),
  catalogs: () => req('/catalogs'),
  addCatalog: (key, value) => req('/catalogs', { method: 'POST', body: JSON.stringify({ key, value }) }),
  removeCatalog: (key, value) => req('/catalogs', { method: 'DELETE', body: JSON.stringify({ key, value }) }),
  bulk: (records) => req('/records/bulk', { method: 'POST', body: JSON.stringify({ records }) }),
};
