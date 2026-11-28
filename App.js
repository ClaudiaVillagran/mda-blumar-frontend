import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, RefreshControl, ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from './src/theme';
import { Btn, T, ToastProvider, showAlert, useLayout, useToast } from './src/components/ui';
import Dashboard from './src/screens/Dashboard';
import DataView from './src/screens/DataView';
import Modals from './src/screens/Modals';
import Login from './src/screens/Login';
import { API_URL, api, setAuthToken, setUnauthorizedHandler } from './src/api';
import { CORONEL_IMPORT, REQUIRED_COLUMNS, buildImportedRecord, pickSpreadsheet, readMatrix } from './src/io';
import { importFingerprint, longDate, normExcelHeader, panelForRecord } from './src/logic';
import { ROLE_LABEL, canEdit, clearSession, loadSession, saveSession } from './src/session';

function Main({ user, onLogout }) {
  const editable = canEdit(user);
  const L = useLayout();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [view, setView] = useState('dashboard');
  const [activePanel, setActivePanel] = useState('TTP');
  const [dataPanel, setDataPanel] = useState('CORONEL');
  const [modal, setModal] = useState(null);
  const [importRows, setImportRows] = useState([]);

  const load = useCallback(async (silent) => {
    try {
      const list = await api.list();
      setRecords(list);
      setError('');
      if (!silent) {
        const unassigned = list.filter((r) => !panelForRecord(r)).length;
        if (unassigned) toast(`${unassigned} registro(s) tienen un pontón no reconocido y no se asignaron a ninguna sección.`);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);
  // Sincroniza cada 30 s para que varios controladores vean los mismos datos
  useEffect(() => {
    const t = setInterval(() => { if (!modal) load(true); }, 30000);
    return () => clearInterval(t);
  }, [load, modal]);

  const upsert = useCallback((r) => setRecords((list) => {
    const i = list.findIndex((x) => x.id === r.id);
    if (i === -1) return [r, ...list];
    const copy = list.slice(); copy[i] = r; return copy;
  }), []);
  const removeLocal = useCallback((id) => setRecords((list) => list.filter((x) => x.id !== id)), []);

  const startImport = async () => {
    try {
      const file = await pickSpreadsheet();
      if (!file) return;
      const matrix = readMatrix(file.buffer);
      if (matrix.length < 2) throw new Error('La planilla no contiene filas de datos.');
      const map = {};
      matrix[0].forEach((h, i) => { if (String(h ?? '').trim()) map[normExcelHeader(h)] = i; });
      const missing = REQUIRED_COLUMNS.filter((h) => map[normExcelHeader(h)] === undefined);
      if (missing.length) throw new Error('Faltan columnas obligatorias: ' + missing.join(', '));
      const imported = []; let skipped = 0;
      for (let i = 1; i < matrix.length; i++) {
        const row = matrix[i];
        if (!row.some((v) => v !== '' && v != null)) { skipped++; continue; }
        const r = buildImportedRecord(row, map, file.name);
        if (!r.boat || !r.ponton || !r.dischargeDate) { skipped++; continue; }
        if (!CORONEL_IMPORT.includes(r.ponton)) throw new Error(`Pontón no reconocido en fila ${i + 1}: ${r.ponton}`);
        imported.push(r);
      }
      const seen = new Set(records.map(importFingerprint)); const batch = new Set(); let duplicates = 0; const pending = [];
      for (const r of imported) {
        const key = importFingerprint(r);
        if (seen.has(key) || batch.has(key)) { duplicates++; continue; }
        batch.add(key); pending.push(r);
      }
      setImportRows(pending);
      setModal({ kind: 'import', info: { read: imported.length, duplicates, skipped } });
    } catch (e) {
      showAlert('No se pudo preparar la importación: ' + e.message);
    }
  };

  const confirmImport = async () => {
    if (!importRows.length) return;
    const res = await api.bulk(importRows);
    setImportRows([]);
    setModal(null);
    await load(true);
    setDataPanel('CORONEL');
    toast(`Importación completada: ${res.inserted} descargas incorporadas a CORONEL`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={Platform.OS !== 'web' ? <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} /> : undefined}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient colors={['#0c2e4d', '#17649d']} start={{ x: 0, y: 0.3 }} end={{ x: 1, y: 0.7 }}
          style={{ paddingTop: 20 + insets.top, paddingBottom: 20, paddingHorizontal: L.narrow ? 16 : 26, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <View style={{ flexShrink: 1 }}>
            <T style={{ fontSize: L.narrow ? 19 : 22, fontWeight: '700', color: '#fff' }}>⚓ Monitor de Recaladas y Descargas</T>
            <T style={{ marginTop: 5, color: '#d5e8f8' }}>Control operacional · Descarga artesanal</T>
          </View>
          <View style={{ alignItems: L.narrow ? 'flex-start' : 'flex-end', gap: 8 }}>
            <T style={{ color: '#fff' }}>{longDate()}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <T style={{ color: '#d5e8f8', fontSize: 12 }}>
                👤 {user.name || user.email} · {ROLE_LABEL[user.role] || user.role}
              </T>
              <Btn kind="white" small title="Cerrar sesión" onPress={onLogout} style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.35)' }} textStyle={{ color: '#fff' }} />
            </View>
          </View>
        </LinearGradient>

        <View style={{ width: '100%', maxWidth: 1500, alignSelf: 'center', padding: L.pad, paddingBottom: L.pad + insets.bottom + 30 }}>
          {view === 'dashboard' && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 17 }}>
              <View>
                <T style={{ fontSize: 21, fontWeight: '700' }}>Panel de operación</T>
                <T style={{ fontSize: 12, color: C.muted, marginTop: 5 }}>Monitor diario · Control de recaladas y descargas artesanales.</T>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Btn kind="light" title="▤ Datos" onPress={() => setView('data')} />
                {editable && <Btn kind="primary" title="＋ Nueva recalada" onPress={() => setModal({ kind: 'create' })} />}
              </View>
            </View>
          )}

          {error ? (
            <View style={{ backgroundColor: '#ffe6e6', borderRadius: 10, padding: 12, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <T style={{ color: '#9e2929', flex: 1 }}>{error}</T>
              <Btn kind="white" small title="Reintentar" onPress={() => load()} />
            </View>
          ) : null}

          {loading ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <ActivityIndicator color={C.blue} size="large" />
              <T style={{ color: C.muted, marginTop: 10 }}>Cargando registros desde {API_URL}…</T>
            </View>
          ) : view === 'dashboard' ? (
            <Dashboard records={records} activePanel={activePanel} setActivePanel={setActivePanel} openModal={setModal} />
          ) : (
            <DataView records={records} dataPanel={dataPanel} setDataPanel={setDataPanel} onBack={() => setView('dashboard')} openModal={setModal} onImport={editable ? startImport : null} />
          )}
        </View>
      </ScrollView>

      <Modals
        modal={modal}
        setModal={setModal}
        records={records}
        upsert={upsert}
        removeLocal={removeLocal}
        activePanel={modal?.id ? panelForRecord(records.find((r) => r.id === modal.id) || {}) || activePanel : activePanel}
        importRows={importRows}
        onConfirmImport={confirmImport}
        editable={editable}
      />
    </View>
  );
}

// Controla la sesión: muestra Login o el monitor
function AuthGate() {
  const [session, setSession] = useState(undefined); // undefined = cargando
  const [notice, setNotice] = useState('');

  const logout = useCallback(async (msg) => {
    setAuthToken(null);
    await clearSession();
    setNotice(typeof msg === 'string' ? msg : '');
    setSession(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((msg) => logout(msg || 'Tu sesión expiró. Ingresa nuevamente.'));
    (async () => {
      const saved = await loadSession();
      if (!saved?.token) { setSession(null); return; }
      setAuthToken(saved.token);
      try {
        const { user } = await api.me(); // valida el token y trae el rol actualizado
        setSession({ token: saved.token, user });
      } catch {
        // Sin conexión: se usa la sesión guardada; si el token era inválido, logout() ya la limpió
        setSession((s) => (s === null ? null : saved));
      }
    })();
  }, [logout]);

  const login = async (s) => {
    setAuthToken(s.token);
    await saveSession(s);
    setNotice('');
    setSession(s);
  };

  if (session === undefined) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
        <ActivityIndicator color={C.blue} size="large" />
      </View>
    );
  }
  if (!session) return <Login onLogin={login} notice={notice} />;
  return <Main key={session.user.id} user={session.user} onLogout={() => logout()} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ToastProvider>
        <StatusBar style="light" />
        <AuthGate />
      </ToastProvider>
    </SafeAreaProvider>
  );
}
