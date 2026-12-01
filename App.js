import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, RefreshControl, ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, HEADER } from './src/theme';
import { Btn, T, ToastProvider, confirmAsync, showAlert, useLayout, useToast } from './src/components/ui';
import Dashboard from './src/screens/Dashboard';
import DataView from './src/screens/DataView';
import Modals from './src/screens/Modals';
import Login from './src/screens/Login';
import { API_URL, api, setAuthToken, setUnauthorizedHandler } from './src/api';
import { REQUIRED_GROUPS, buildImportedRecord, pickSpreadsheet, readMatrix } from './src/io';
import { applyCatalogs, importFingerprint, longDate, normExcelHeader, normSpaces, panelForRecord, panelPontoons } from './src/logic';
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

  const load = useCallback(async () => {
    try {
      // Primero las listas: definen a qué sección pertenece cada pontón
      applyCatalogs(await api.catalogs());
      setRecords(await api.list());
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  // Sincroniza cada 30 s para que varios controladores vean los mismos datos
  useEffect(() => {
    const t = setInterval(() => { if (!modal) load(); }, 30000);
    return () => clearInterval(t);
  }, [load, modal]);

  const upsert = useCallback((r) => setRecords((list) => {
    const i = list.findIndex((x) => x.id === r.id);
    if (i === -1) return [r, ...list];
    const copy = list.slice(); copy[i] = r; return copy;
  }), []);
  const removeLocal = useCallback((id) => setRecords((list) => list.filter((x) => x.id !== id)), []);

  const startImport = async () => {
    const panel = dataPanel; // todo el archivo se guarda en la sección abierta
    try {
      const file = await pickSpreadsheet();
      if (!file) return;
      const matrix = readMatrix(file.buffer);
      if (matrix.length < 2) throw new Error('La planilla no contiene filas de datos.');
      const map = {};
      matrix[0].forEach((h, i) => { if (String(h ?? '').trim()) map[normExcelHeader(h)] = i; });
      const missing = REQUIRED_GROUPS.filter((g) => !g.some((h) => map[normExcelHeader(h)] !== undefined)).map((g) => g[0]);
      if (missing.length) throw new Error('Faltan columnas obligatorias: ' + missing.join(', '));
      const allowed = panelPontoons[panel] || [];
      const imported = []; let skipped = 0;
      for (let i = 1; i < matrix.length; i++) {
        const row = matrix[i];
        if (!row.some((v) => v !== '' && v != null)) { skipped++; continue; }
        const r = buildImportedRecord(row, map, panel);
        if (!r.boat || !r.destination || !r.activation || r.announced === '' || (!r.eta && !r.isArrivalNotice)) { skipped++; continue; }
        if (r.ponton && !allowed.some((p) => normSpaces(p) === normSpaces(r.ponton))) {
          throw new Error(`Pontón no reconocido para ${panel} en fila ${i + 1}: ${r.ponton}. Pontones admitidos: ${allowed.join(', ')}`);
        }
        imported.push(r);
      }
      const seen = new Set(records.map(importFingerprint)); const batch = new Set(); let duplicates = 0; const pending = [];
      for (const r of imported) {
        const key = importFingerprint(r);
        if (seen.has(key) || batch.has(key)) { duplicates++; continue; }
        batch.add(key); pending.push(r);
      }
      setImportRows(pending);
      setModal({ kind: 'import', info: { panel, read: imported.length, duplicates, skipped } });
    } catch (e) {
      showAlert('No se pudo preparar la importación: ' + e.message);
    }
  };

  const confirmImport = async () => {
    if (!importRows.length) return;
    const { panel } = modal.info;
    const res = await api.bulk(importRows);
    setImportRows([]);
    setModal(null);
    await load();
    setActivePanel(panel);
    setDataPanel(panel);
    toast(`Importación completada: ${res.inserted} registros · ${panel}`);
  };

  // Solo admin: borra todos los registros (no los usuarios ni las listas)
  const clearAll = async () => {
    if (!(await confirmAsync('¿Eliminar TODOS los registros de la base de datos de Monitor Artesanal? Esta acción no se puede deshacer. Se borrarán los datos de TTP, SAN VICENTE y CORONEL, incluidos los registros históricos, para todos los usuarios.'))) return;
    if (!(await confirmAsync('Confirmación final: ¿estás seguro de borrar la base completa?'))) return;
    try {
      await api.clearAll();
      setRecords([]); setImportRows([]); setModal(null);
      toast('Base de datos completa eliminada. Puedes comenzar las pruebas de carga.');
    } catch (e) { showAlert('No se pudo eliminar la base de datos: ' + e.message); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={Platform.OS !== 'web' ? <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} /> : undefined}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient {...HEADER} start={{ x: 0, y: 0.3 }} end={{ x: 1, y: 0.7 }}
          style={{ minHeight: L.small ? undefined : 112, paddingTop: (L.small ? 18 : 22) + insets.top, paddingBottom: L.small ? 18 : 22, paddingHorizontal: L.small ? 18 : Math.min(42, Math.max(18, L.width * 0.03)), borderBottomWidth: 3, borderBottomColor: '#3b88b4', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <View style={{ flexShrink: 1 }}>
            <T style={{ color: '#a9c5d8', fontSize: 9, fontWeight: '800', letterSpacing: 1.7, marginBottom: 8 }}>SISTEMA DE CONTROL OPERACIONAL</T>
            <T style={{ fontSize: Math.min(25, Math.max(19, L.width * 0.02)), fontWeight: '700', letterSpacing: -0.5, color: '#fff' }}>Monitor de Recaladas y Descargas</T>
            <T style={{ marginTop: 7, fontSize: 12, letterSpacing: 0.3, color: '#c2d5e3' }}>Control operacional · Descarga artesanal</T>
          </View>
          <View style={{ alignItems: L.narrow ? 'flex-start' : 'flex-end', gap: 8 }}>
            <View style={{ paddingVertical: 9, paddingHorizontal: 13, borderWidth: 1, borderColor: 'rgba(220,237,249,0.2)', borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.08)' }}>
              <T style={{ color: '#e1edf5', fontSize: 11, fontWeight: '600', textTransform: 'capitalize' }}>{longDate()}</T>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <T style={{ color: '#d5e8f8', fontSize: 12 }}>
                👤 {user.name || user.email} · {ROLE_LABEL[user.role] || user.role}
              </T>
              <Btn kind="white" small title="Cerrar sesión" onPress={onLogout} style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.35)' }} textStyle={{ color: '#fff' }} />
            </View>
          </View>
        </LinearGradient>

        <View style={{ width: '100%', maxWidth: 1680, alignSelf: 'center', paddingHorizontal: L.pad, paddingTop: L.padTop, paddingBottom: L.padBottom + insets.bottom }}>
          {view === 'dashboard' && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 19 }}>
              <View>
                <T style={{ fontSize: 19, fontWeight: '700', letterSpacing: -0.4, color: '#18354e' }}>Panel de operación</T>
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
            <DataView records={records} dataPanel={dataPanel} setDataPanel={setDataPanel} onBack={() => setView('dashboard')} openModal={setModal} onImport={editable ? startImport : null}
              onCatalogs={editable ? () => setModal({ kind: 'catalogs' }) : null} onClearAll={user.role === 'admin' ? clearAll : null} />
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
        dataPanel={dataPanel}
        onCatalogsChanged={() => setRecords((list) => list.slice())}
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
