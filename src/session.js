// Guarda el token de sesión: SecureStore en móvil, localStorage en web/escritorio
import { Platform } from 'react-native';

const KEY = 'monitor_session';

export async function loadSession() {
  try {
    const raw = Platform.OS === 'web'
      ? window.localStorage.getItem(KEY)
      : await require('expo-secure-store').getItemAsync(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function saveSession(session) {
  const raw = JSON.stringify(session);
  if (Platform.OS === 'web') window.localStorage.setItem(KEY, raw);
  else await require('expo-secure-store').setItemAsync(KEY, raw);
}

export async function clearSession() {
  if (Platform.OS === 'web') window.localStorage.removeItem(KEY);
  else await require('expo-secure-store').deleteItemAsync(KEY);
}

export const canEdit = (user) => user?.role === 'admin' || user?.role === 'operador';
export const ROLE_LABEL = { admin: 'Administrador', operador: 'Operador', lector: 'Solo lectura' };
