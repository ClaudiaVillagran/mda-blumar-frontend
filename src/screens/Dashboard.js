import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { C } from '../theme';
import { Empty, Grid, T, panelStyle, useLayout } from '../components/ui';
import { FilterChip, OperationTabs, SearchInput } from '../components/Tabs';
import RecordCard from '../components/RecordCard';
import { PANELS, currentDayRecords, datefmt, fmt, panelForRecord, panelLabel, recordDateTime, status, todayKey, total } from '../logic';

function Stat({ label, value, color, onPress }) {
  const L = useLayout();
  return (
    <Pressable
      onPress={onPress}
      style={({ hovered, pressed }) => [
        panelStyle,
        { overflow: 'hidden', minHeight: L.narrow ? 86 : 100, paddingVertical: L.narrow ? 12 : 17, paddingHorizontal: L.narrow ? 12 : 18 },
        (hovered || pressed) && { transform: [{ translateY: -2 }], shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
      ]}
    >
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: color }} />
      <T style={{ color: '#718294', fontSize: L.narrow ? 9 : 10, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' }}>{label}</T>
      <T style={{ color: '#17364f', fontSize: L.narrow ? 21 : 27, fontWeight: '700', letterSpacing: -0.9, marginTop: 9, fontVariant: ['tabular-nums'] }}>{value}</T>
    </Pressable>
  );
}

// [estado, título, vacío en "Todas", vacío al filtrar]
const COLUMNS = [
  ['waiting', '🕒 En espera', 'No hay lanchas en espera.', 'No hay lanchas en espera para hoy.'],
  ['live', '⚓ En descarga', 'No hay lanchas en descarga.', 'No hay descargas en proceso para hoy.'],
  ['done', '✅ Finalizadas', 'No hay descargas finalizadas.', 'No hay descargas finalizadas para hoy.'],
];

export default function Dashboard({ records, activePanel, setActivePanel, openModal }) {
  const L = useLayout();
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');

  const panelRecords = useMemo(() => currentDayRecords(records.filter((r) => panelForRecord(r) === activePanel)), [records, activePanel]);
  const counts = useMemo(() => ({
    waiting: panelRecords.filter((r) => status(r) === 'waiting').length,
    live: panelRecords.filter((r) => status(r) === 'live').length,
    done: panelRecords.filter((r) => status(r) === 'done').length,
    tons: panelRecords.filter((r) => status(r) === 'done').reduce((s, r) => s + total(r), 0),
  }), [panelRecords]);
  const filtered = useMemo(() => {
    const ql = q.toLowerCase();
    return panelRecords.filter((r) => (filter === 'all' || status(r) === filter) && JSON.stringify(r).toLowerCase().includes(ql));
  }, [panelRecords, filter, q]);

  // Al filtrar se muestra una sola columna a todo el ancho, con tarjetas de 280 px o más
  const columns = filter === 'all' ? COLUMNS : COLUMNS.filter(([k]) => k === filter);
  const autoCols = Math.max(1, Math.floor((Math.min(L.width, 1680) - L.pad * 2 - 26 + 9) / 289));

  return (
    <View>
      <OperationTabs panels={PANELS} active={activePanel} onChange={(p) => { setActivePanel(p); setFilter('all'); }} />
      <T style={{ fontSize: 10, color: '#738496', marginTop: 9, marginBottom: 13, fontWeight: '800', letterSpacing: 0.9, textTransform: 'uppercase' }}>
        {panelLabel(activePanel)} · Monitor del día {datefmt(todayKey())}
      </T>

      <Grid cols={L.statCols} gap={L.narrow ? 8 : 12} style={{ marginBottom: 7 }}>
        <Stat color="#477da2" label="En espera · Ver lanchas ↗" value={counts.waiting} onPress={() => openModal({ kind: 'status', state: 'waiting' })} />
        <Stat color="#c18a36" label="En descarga · Ver lanchas ↗" value={counts.live} onPress={() => openModal({ kind: 'status', state: 'live' })} />
        <Stat color="#3c9870" label="Finalizadas · Ver lanchas ↗" value={counts.done} onPress={() => openModal({ kind: 'status', state: 'done' })} />
        <Stat color="#173e5d" label="Total finalizado (ton) · Ver detalle ↗" value={fmt(counts.tons, 2, 2) + ' t'} onPress={() => openModal({ kind: 'totals' })} />
      </Grid>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, marginTop: 12, marginBottom: 15 }}>
        {[['all', 'Todas'], ['waiting', 'En espera'], ['live', 'En descarga'], ['done', 'Finalizadas']].map(([k, l]) => (
          <FilterChip key={k} grow={L.narrow} label={l} active={filter === k} onPress={() => setFilter(k)} />
        ))}
        <SearchInput value={q} onChange={setQ} placeholder="Buscar lancha, folio, controlador…" style={L.narrow ? { minWidth: 0, width: '100%' } : { flexGrow: 0 }} />
      </View>

      <Grid cols={columns.length > 1 ? L.previewCols : 1} gap={13}>
        {columns.map(([st, title, empty, emptyToday]) => {
          const rows = filtered.filter((r) => status(r) === st).sort((x, y) => recordDateTime(x).localeCompare(recordDateTime(y)));
          return (
            <View key={st} style={{ backgroundColor: '#eaf0f5', borderWidth: 1, borderColor: C.line, borderRadius: 9, padding: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 1, marginHorizontal: 2, marginBottom: 11 }}>
                <T style={{ fontSize: 11, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase', color: '#29465d' }}>{title}</T>
                <T style={{ fontSize: 10, fontWeight: '700', color: C.muted }}>({rows.length})</T>
              </View>
              {rows.length ? (
                <Grid cols={filter === 'all' ? L.innerCardCols : autoCols} gap={9}>
                  {rows.map((r) => <RecordCard key={r.id} r={r} onPress={() => openModal({ kind: 'detail', id: r.id })} />)}
                </Grid>
              ) : <Empty>{filter === 'all' ? empty : emptyToday}</Empty>}
            </View>
          );
        })}
      </Grid>
    </View>
  );
}
