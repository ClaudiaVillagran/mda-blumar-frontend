import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { C } from '../theme';
import { Empty, Grid, T, useLayout } from '../components/ui';
import { FilterChip, OperationTabs, SearchInput } from '../components/Tabs';
import RecordCard from '../components/RecordCard';
import { PANELS, currentDayRecords, datefmt, fmtT, panelForRecord, panelLabel, recordDateTime, status, todayKey, total } from '../logic';

function Stat({ label, value, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ hovered, pressed }) => [
        { backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 13, padding: 15 },
        (hovered || pressed) && { transform: [{ translateY: -2 }], shadowColor: '#153a55', shadowOpacity: 0.12, shadowRadius: 13, shadowOffset: { width: 0, height: 4 } },
      ]}
    >
      <T style={{ color: C.muted, fontSize: 12 }}>{label}</T>
      <T style={{ fontSize: 24, fontWeight: '700', marginTop: 5 }}>{value}</T>
    </Pressable>
  );
}

const COLUMNS = [
  ['waiting', '🔵 En espera', 'No hay lanchas en espera para hoy.'],
  ['live', '🟠 En descarga', 'No hay descargas en proceso para hoy.'],
  ['done', '🟢 Finalizadas', 'No hay descargas finalizadas para hoy.'],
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

  return (
    <View>
      <OperationTabs panels={PANELS} active={activePanel} onChange={(p) => { setActivePanel(p); setFilter('all'); }} />
      <T style={{ fontSize: 12, color: C.muted, marginBottom: 12, fontWeight: '600' }}>
        {panelLabel(activePanel)} · Monitor del día {datefmt(todayKey())}
      </T>

      <Grid cols={L.statCols} gap={L.narrow ? 7 : 10} style={{ marginBottom: 6 }}>
        <Stat label="En espera · Ver lanchas ↗" value={counts.waiting} onPress={() => openModal({ kind: 'status', state: 'waiting' })} />
        <Stat label="En descarga · Ver lanchas ↗" value={counts.live} onPress={() => openModal({ kind: 'status', state: 'live' })} />
        <Stat label="Finalizadas · Ver lanchas ↗" value={counts.done} onPress={() => openModal({ kind: 'status', state: 'done' })} />
        <Stat label="Total finalizado (ton) · Ver detalle ↗" value={fmtT(counts.tons)} onPress={() => openModal({ kind: 'totals' })} />
      </Grid>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginVertical: 12 }}>
        {[['all', 'Todas'], ['waiting', 'En espera'], ['live', 'En descarga'], ['done', 'Finalizadas']].map(([k, l]) => (
          <FilterChip key={k} label={l} active={filter === k} onPress={() => setFilter(k)} />
        ))}
        <SearchInput value={q} onChange={setQ} placeholder="Buscar lancha, folio, controlador…" style={{ flexGrow: L.narrow ? 1 : 0 }} />
      </View>

      <Grid cols={L.previewCols} gap={13}>
        {COLUMNS.map(([st, title, empty]) => {
          const rows = filtered.filter((r) => status(r) === st).sort((a, b) => recordDateTime(b).localeCompare(recordDateTime(a)));
          return (
            <View key={st} style={{ backgroundColor: '#eaf0f6', borderWidth: 1, borderColor: C.border, borderRadius: 13, padding: 10 }}>
              <T style={{ fontSize: 14, fontWeight: '700', marginTop: 2, marginHorizontal: 2, marginBottom: 10 }}>{title}</T>
              {rows.length ? (
                <Grid cols={L.innerCardCols} gap={10}>
                  {rows.map((r) => <RecordCard key={r.id} r={r} onPress={() => openModal({ kind: 'detail', id: r.id })} />)}
                </Grid>
              ) : <Empty>{empty}</Empty>}
            </View>
          );
        })}
      </Grid>
    </View>
  );
}
