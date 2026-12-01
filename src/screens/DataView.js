import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { C } from '../theme';
import { Btn, Note, T, panelStyle, useLayout, useToast } from '../components/ui';
import { LabeledBox, OperationTabs, SearchInput } from '../components/Tabs';
import DateTimeField from '../components/DateTimeField';
import StatsView from './StatsView';
import {
  DATA_PANELS, LEGACY_HEADERS, datefmt, duration, fmt, legacyExcelValue, monthFromDate, normalizeFilter,
  panelForRecord, speciesFields, speciesLabel, status, statusLabel, total,
} from '../logic';
import { saveCsv } from '../io';

const dash = (v) => (v === '' || v == null ? '—' : String(v));
const COLS = [
  ['Estado', (r) => statusLabel(r), 110],
  ['Fecha recalada', (r) => datefmt(r.arrivalDate), 110],
  ['ETA', (r) => dash(r.eta), 60],
  ['Mes', (r) => dash(r.month || monthFromDate(r.dischargeDate || r.arrivalDate)), 50],
  ['Lancha', (r) => dash(r.boat), 170],
  ['Destino pesca', (r) => dash(r.destination), 190],
  ['Pontón', (r) => dash(r.ponton), 160],
  ['Controlador', (r) => dash(r.controller), 160],
  ['Anunciado (t)', (r) => (r.announced !== '' && r.announced != null ? fmt(r.announced, 0, 0) : '—'), 110, 'right'],
  ['N° activación', (r) => dash(r.activation), 110],
  ['SERNAP', (r) => dash(r.sernap), 75],
  ['Fecha descarga', (r) => datefmt(r.dischargeDate), 110],
  ['Inicio', (r) => dash(r.start), 60],
  ['Término', (r) => dash(r.end), 70],
  ['Duración', (r) => duration(r), 95],
  ['Total final (t)', (r) => (status(r) === 'done' ? fmt(total(r)) : '—'), 105, 'right'],
  ['Folio', (r) => dash(r.folio), 90],
  ...speciesFields.map(([k, l]) => [speciesLabel(l), (r) => (status(r) === 'done' ? fmt(Number(r[k]) || 0) : '—'), 95]),
  ...LEGACY_HEADERS.map((h) => [h, (r) => dash(legacyExcelValue(r, h)), Math.max(110, h.length * 8.2)]),
];
const TH = { padding: 9, color: '#39566d', fontWeight: '700', fontSize: 10, letterSpacing: 0.35, textTransform: 'uppercase' };
const TABLE_W = COLS.reduce((a, c) => a + c[2], 0) + 90;

export default function DataView({ records, dataPanel, setDataPanel, onBack, openModal, onImport, onCatalogs, onClearAll }) {
  const L = useLayout();
  const toast = useToast();
  const { height } = useWindowDimensions();
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [stats, setStats] = useState(false);

  const allRows = useMemo(
    () => records.filter((r) => panelForRecord(r) === dataPanel).sort((a, b) =>
      String(b.dischargeDate || b.arrivalDate || '').localeCompare(String(a.dischargeDate || a.arrivalDate || ''))
      || String(b.end || b.start || b.eta || '').localeCompare(String(a.end || a.start || a.eta || ''))),
    [records, dataPanel]
  );
  const rows = useMemo(() => {
    const qq = normalizeFilter(q);
    const day = (r) => String(r.dischargeDate || r.arrivalDate || '');
    return allRows.filter((r) => (!from || day(r) >= from) && (!to || day(r) <= to) && (!qq || [r.boat, r.destination, r.folio, r.ponton, r.controller, r.arrivalDate, r.dischargeDate, r.eta, r.start, r.end, r.month, r.announced, r.activation, r.sernap, statusLabel(r), ...speciesFields.map(([k]) => r[k])].some((v) => normalizeFilter(v).includes(qq))));
  }, [allRows, q, from, to]);
  const finalized = rows.filter((r) => status(r) === 'done');

  const exportSection = async () => {
    if (!allRows.length) { toast('No hay registros para exportar en esta sección'); return; }
    const keys = ['statusLabel', 'arrivalDate', 'eta', 'month', 'boat', 'destination', 'ponton', 'controller', 'announced', 'activation', 'sernap', 'dischargeDate', 'start', 'end', 'duration', 'totalFinal', 'folio', ...speciesFields.map((x) => x[0])];
    const headers = ['ESTADO', 'FECHA RECALADA', 'ETA', 'MES', 'LANCHA', 'DESTINO PESCA', 'PONTÓN', 'CONTROLADOR', 'ANUNCIADO [TON]', 'N° ACTIVACIÓN', 'SERNAP', 'FECHA DESCARGA', 'HORA INICIO', 'HORA TÉRMINO', 'DURACIÓN', 'TOTAL FINAL [TON]', 'FOLIO', ...speciesFields.map((x) => x[1]), ...LEGACY_HEADERS];
    const finalKeys = ['totalFinal', ...speciesFields.map((x) => x[0])];
    const body = allRows.map((r) => [
      ...keys.map((k) => (k === 'statusLabel' ? statusLabel(r) : k === 'duration' ? duration(r) : finalKeys.includes(k) && status(r) !== 'done' ? '' : r[k] ?? '')),
      ...LEGACY_HEADERS.map((h) => legacyExcelValue(r, h)),
    ]);
    try {
      await saveCsv(`Datos_recaladas_descargas_${dataPanel.replace(/\s/g, '_')}.csv`, [headers, ...body]);
      toast(`Exportación lista: ${allRows.length} registros`);
    } catch (e) { toast('No se pudo exportar: ' + e.message); }
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 8, marginBottom: 17 }}>
        <View style={{ flexShrink: 1 }}>
          <T style={{ fontSize: 19, fontWeight: '700', letterSpacing: -0.4, color: '#18354e' }}>Registro de datos · Recaladas y descargas</T>
          <T style={{ fontSize: 12, color: C.muted, marginTop: 5 }}>Registro continuo desde el aviso de recalada hasta el cierre de la descarga, separado por sección.</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Btn kind="white" title="← Volver al monitor" onPress={onBack} />
          <Btn kind="light" title="▥ Estadísticas" onPress={() => setStats(true)} />
          {onImport && <Btn kind="primary" title="↑ Importar Excel" onPress={onImport} />}
          <Btn kind="green" title="↓ Exportar sección" onPress={exportSection} />
          {onCatalogs && <Btn kind="white" title="⚙ Actualizar listas" onPress={onCatalogs} />}
          {onClearAll && <Btn kind="danger" title="⌫ Eliminar base completa" onPress={onClearAll} />}
        </View>
      </View>

      <OperationTabs panels={DATA_PANELS} active={dataPanel} onChange={setDataPanel} />

      {stats ? (
        <StatsView records={records} dataPanel={dataPanel} onBack={() => setStats(false)} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12, marginBottom: 15, alignItems: 'center', padding: 11, borderWidth: 1, borderColor: C.line, borderRadius: 8, backgroundColor: '#fff' }}>
            <SearchInput value={q} onChange={setQ} placeholder="Buscar lancha, destino, folio, pontón, controlador o estado…" />
            <LabeledBox label="Desde"><DateTimeField mode="date" value={from} onChange={setFrom} compact /></LabeledBox>
            <LabeledBox label="Hasta"><DateTimeField mode="date" value={to} onChange={setTo} compact /></LabeledBox>
            <Btn kind="white" title="Limpiar filtros" small onPress={() => { setQ(''); setFrom(''); setTo(''); }} />
            <Note style={{ marginTop: 0, flexBasis: L.wide ? 'auto' : '100%' }}>
              {`${rows.length} de ${allRows.length} registros · ${finalized.length} finalizados · ${fmt(finalized.reduce((a, r) => a + total(r), 0))} t finalizadas · Selecciona una fila para ${onImport ? 'editar o eliminar' : 'ver el detalle'}`}
            </Note>
          </View>

          <View style={[panelStyle, { overflow: 'hidden' }]}>
            <ScrollView horizontal nestedScrollEnabled>
              <View style={{ width: TABLE_W }}>
                <FlatList
                  data={rows}
                  keyExtractor={(r) => r.id}
                  style={{ maxHeight: Math.max(380, height * 0.68) }}
                  nestedScrollEnabled
                  stickyHeaderIndices={[0]}
                  initialNumToRender={30}
                  windowSize={10}
                  ListHeaderComponent={
                    <View style={{ flexDirection: 'row', backgroundColor: '#edf2f6', borderBottomWidth: 1, borderBottomColor: C.border }}>
                      {COLS.map(([h, , w, align]) => (
                        <T key={h} numberOfLines={1} style={[TH, { width: w, textAlign: align || 'left' }]}>{h}</T>
                      ))}
                      <T style={[TH, { width: 90, textAlign: 'center' }]}>Acciones</T>
                    </View>
                  }
                  ListEmptyComponent={
                    <View style={{ padding: 24, width: L.width - L.pad * 2 }}>
                      <T style={{ color: C.muted, textAlign: 'center' }}>
                        {allRows.length ? 'No hay resultados para la búsqueda.' : 'No hay avisos de recalada ni descargas registradas en esta sección.'}
                      </T>
                    </View>
                  }
                  renderItem={({ item: r }) => (
                    <Pressable
                      onPress={() => openModal({ kind: 'detail', id: r.id })}
                      style={({ hovered }) => [{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#edf1f5' }, hovered && { backgroundColor: '#f2f7fa' }]}
                    >
                      {COLS.map(([h, fn, w, align]) => (
                        <T key={h} numberOfLines={1} style={{ width: w, paddingVertical: 9, paddingHorizontal: 10, fontSize: 11, color: '#425c70', textAlign: align || 'left' }}>{fn(r)}</T>
                      ))}
                      <View style={{ width: 90, alignItems: 'center', paddingVertical: 7 }}>
                        <Btn kind="light" title={onImport ? '✎ Editar' : '👁 Ver'} small textStyle={{ fontSize: 11 }} style={{ paddingVertical: 6 }} onPress={() => openModal({ kind: 'detail', id: r.id })} />
                      </View>
                    </Pressable>
                  )}
                />
              </View>
            </ScrollView>
          </View>
        </>
      )}
    </View>
  );
}
