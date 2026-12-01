import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { C } from '../theme';
import { AppModal, Box, Btn, Empty, Grid, H4, Note, T, confirmAsync, showAlert, useLayout, useToast } from '../components/ui';
import Field, { st as fieldSt } from '../components/Field';
import { FilterChip } from '../components/Tabs';
import { api } from '../api';
import {
  PANELS, applyCatalogs, catalogKey, catalogList, checkFinal, currentDayRecords, currentTime, datefmt, dropdownOptions, duration, fmt, fmtT, monthFromDate, normSpaces,
  panelForRecord, panelPontoons, recordDateTime, sameItem, speciesFields, speciesLabel, speciesText, status, timefmt, total, validDropdowns,
} from '../logic';

const DROPDOWN_KEYS = [['controller', 'CONTROLADOR'], ['ponton', 'PONTÓN'], ['boat', 'LANCHA'], ['destination', 'DESTINO PESCA'], ['sernap', 'SERNAP']];
const FULL_KEYS = [
  ['controller', 'CONTROLADOR', 'list'], ['ponton', 'PONTÓN', 'list'], ['arrivalDate', 'FECHA RECALADA', 'date'], ['dischargeDate', 'FECHA DESCARGA', 'date'],
  ['boat', 'LANCHA', 'list'], ['destination', 'DESTINO PESCA', 'list'], ['eta', 'ETA', 'time'], ['announced', 'ANUNCIADO [TON]', 'number'],
  ['speciesAnnounced', 'ESPECIES ANUNCIADAS', 'textarea'], ['activation', 'NÚMERO DE ACTIVACIÓN', 'text'], ['sernap', 'SERNAP', 'list'],
  ['start', 'HORA INICIO DESCARGA', 'time'], ['end', 'HORA TÉRMINO DESCARGA', 'time'],
];
const CREATE_KEYS = [
  ['controller', 'CONTROLADOR', 'list'], ['ponton', 'PONTÓN', 'list'], ['arrivalDate', 'FECHA RECALADA', 'date'], ['dischargeDate', 'FECHA DESCARGA', 'date'],
  ['month', 'MES (automático)', 'readonly'], ['boat', 'LANCHA', 'list'], ['destination', 'DESTINO PESCA', 'list'], ['eta', 'ETA', 'time'],
  ['announced', 'ANUNCIADO [TON]', 'number'], ['speciesAnnounced', 'ESPECIES ANUNCIADAS', 'textarea'], ['activation', 'NÚMERO DE ACTIVACIÓN', 'text'], ['sernap', 'SERNAP', 'list'],
];

const Section = ({ children }) => (
  <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, paddingBottom: 4, marginTop: 5 }}>
    <T style={{ fontSize: 11, fontWeight: '800', letterSpacing: 0.66, textTransform: 'uppercase', color: '#1a5b83' }}>{children}</T>
  </View>
);
Section.fullWidth = true;

function optionsFor(k, panel) {
  return k === 'ponton' ? panelPontoons[panel] || [] : dropdownOptions[k] || [];
}

function Form({ keys, form, set, panel }) {
  return keys.map(([k, l, t]) => (
    <Field key={k} label={l} type={t} value={form[k]} onChange={(v) => set(k, v)} options={optionsFor(k, panel)} />
  ));
}

function useForm(initial) {
  const [form, setForm] = useState(initial);
  const set = (k, v) => setForm((f) => {
    const next = { ...f, [k]: v };
    if (k === 'dischargeDate') next.month = monthFromDate(v || next.arrivalDate);
    if (k === 'arrivalDate' && !next.dischargeDate) next.month = monthFromDate(v);
    return next;
  });
  return [form, set, setForm];
}

export default function Modals({ modal, setModal, records, upsert, removeLocal, activePanel, importRows, onConfirmImport, onCatalogsChanged, dataPanel, editable = false }) {
  const toast = useToast();
  const L = useLayout();
  const close = () => setModal(null);
  const rec = modal?.id ? records.find((r) => r.id === modal.id) : null;
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    if (busy) return;
    setBusy(true);
    try { await fn(); } catch (e) { showAlert(e.message); } finally { setBusy(false); }
  };

  if (!modal) return null;
  const common = { visible: true, onClose: close };

  // ---------- Nueva recalada ----------
  if (modal.kind === 'create') return <CreateModal {...common} run={run} busy={busy} activePanel={activePanel} upsert={upsert} toast={toast} close={close} />;

  // ---------- Ficha de recalada ----------
  if (modal.kind === 'detail' && rec) {
    const st = status(rec), started = st !== 'waiting', finished = st === 'done';
    const start = () => run(async () => {
      const r = await api.update(rec.id, { start: currentTime() }); upsert(r); toast('Inicio de descarga registrado');
    });
    const end = () => run(async () => {
      const r = await api.update(rec.id, { end: currentTime(), finalValidated: false }); upsert(r); setModal({ kind: 'final', id: rec.id });
    });
    const del = async () => {
      const ok = await confirmAsync(`¿Eliminar definitivamente el registro completo de ${rec.boat}? Esta acción no se puede deshacer.`);
      if (!ok) return;
      run(async () => { await api.remove(rec.id); removeLocal(rec.id); close(); toast('Registro eliminado definitivamente'); });
    };
    return (
      <AppModal {...common} title={`Ficha de recalada · ${rec.boat}`} footer={<>
        {editable && !started && <Btn kind="green" title="▶ Iniciar descarga" onPress={start} disabled={busy} />}
        {editable && started && !finished && <Btn kind="amber" title="■ Término de descarga" onPress={end} disabled={busy} />}
        {editable && finished && <Btn kind="primary" title="Editar datos finales" onPress={() => setModal({ kind: 'final', id: rec.id })} />}
        {editable && <Btn kind="light" title="Modificar" onPress={() => setModal({ kind: 'edit', id: rec.id })} />}
        {editable && <Btn kind="danger" title="Eliminar" onPress={del} disabled={busy} />}
        <Btn kind="white" title="Cerrar ficha" onPress={close} />
      </>}>
        <H4>Datos de recalada</H4>
        <Grid cols={L.detailCols} gap={9}>
          <Box label="Controlador" value={rec.controller} />
          <Box label="Pontón" value={rec.ponton} />
          <Box label="Lancha" value={rec.boat} />
          <Box label="Destino pesca" value={rec.destination} />
          <Box label="Fecha recalada" value={datefmt(rec.arrivalDate)} />
          <Box label="Fecha descarga" value={datefmt(rec.dischargeDate)} />
          <Box label="Mes" value={rec.month} />
          <Box label="ETA" value={rec.eta} />
          <Box label="Anunciado" value={`${rec.announced ?? ''} t`} />
          <Box label="Especies anunciadas" value={rec.speciesAnnounced} />
          <Box label="Activación" value={rec.activation} />
          <Box label="SERNAP" value={rec.sernap} />
        </Grid>
        <H4>Control de descarga</H4>
        <Grid cols={L.detailCols} gap={9}>
          <Box label="Inicio descarga" value={timefmt(rec.start)} />
          <Box label="Término descarga" value={timefmt(rec.end)} />
          <Box label="Tiempo descarga" value={duration(rec)} />
        </Grid>
        <H4>Datos finales {finished ? '(cerrados)' : '(pendientes)'}</H4>
        <Grid cols={L.detailCols} gap={9}>
          <Box label="Total final" value={finished ? fmtT(total(rec)) : 'Pendiente'} />
          <Box label="Nº Folio" value={rec.folio || 'Pendiente'} />
        </Grid>
        <H4>Especies descargadas (toneladas)</H4>
        <Grid cols={L.detailCols} gap={9}>
          {speciesFields.map(([k, l]) => <Box key={k} label={l} value={fmtT(rec[k] || 0)} />)}
        </Grid>
      </AppModal>
    );
  }

  // Un usuario de solo lectura nunca abre formularios de edición
  if (!editable && ['create', 'final', 'edit', 'import', 'catalogs'].includes(modal.kind)) return null;
  if (modal.kind === 'final' && rec) return <FinalModal {...common} rec={rec} run={run} busy={busy} upsert={upsert} toast={toast} setModal={setModal} />;
  if (modal.kind === 'edit' && rec) return <EditModal {...common} rec={rec} run={run} busy={busy} upsert={upsert} toast={toast} setModal={setModal} activePanel={activePanel} />;
  if (modal.kind === 'catalogs') return <CatalogModal {...common} run={run} busy={busy} toast={toast} dataPanel={dataPanel} onChanged={onCatalogsChanged} />;
  if (modal.kind === 'status') return <StatusListModal {...common} state={modal.state} records={records} activePanel={activePanel} />;
  if (modal.kind === 'totals') return <TotalsModal {...common} records={records} activePanel={activePanel} />;
  if (modal.kind === 'import') return <ImportModal {...common} info={modal.info} rows={importRows} busy={busy} onConfirm={() => run(onConfirmImport)} />;
  return null;
}

function CreateModal({ run, busy, activePanel, upsert, toast, close, ...common }) {
  const L = useLayout();
  const [form, set] = useForm({});
  const save = () => {
    const err = validDropdowns(form, DROPDOWN_KEYS, activePanel);
    if (err) { toast(err); return; }
    const r = {
      section: activePanel, sectionLocked: true,
      controller: (form.controller || '').trim(), ponton: (form.ponton || '').trim(), arrivalDate: form.arrivalDate || '', dischargeDate: form.dischargeDate || '',
      month: monthFromDate(form.dischargeDate || form.arrivalDate), boat: (form.boat || '').trim(), destination: (form.destination || '').trim(),
      eta: form.eta || '', announced: form.announced || '', speciesAnnounced: (form.speciesAnnounced || '').trim(), activation: (form.activation || '').trim(),
      sernap: (form.sernap || '').trim(), start: '', end: '', totalFinal: '', folio: '', status: 'waiting', created: new Date().toISOString(),
    };
    if (!r.boat) { toast('Ingresa el nombre de la lancha'); return; }
    run(async () => { const saved = await api.create(r); upsert(saved); close(); toast('Recalada registrada en ' + r.section); });
  };
  return (
    <AppModal {...common} title="Registrar nueva recalada" footer={<>
      <Btn kind="white" title="Cancelar" onPress={close} />
      <Btn kind="primary" title="Crear recalada" onPress={save} disabled={busy} />
    </>}>
      <Grid cols={L.fieldCols} gap={11} style={{ marginTop: 17 }}>
        <Section>Datos iniciales de recalada</Section>
        {Form({ keys: CREATE_KEYS, form, set, panel: activePanel })}
      </Grid>
      <Note>El mes se calculará automáticamente usando la fecha de descarga. Los datos finales se agregan después.</Note>
    </AppModal>
  );
}

function FinalModal({ rec, run, busy, upsert, toast, setModal, ...common }) {
  const L = useLayout();
  const init = { totalFinal: rec.totalFinal ?? '', folio: rec.folio ?? '' };
  speciesFields.forEach(([k]) => { init[k] = rec[k] || ''; });
  const [form, set] = useForm(init);
  const save = () => {
    const c = checkFinal(form);
    if (!c.ok) { showAlert('No se puede guardar ni cerrar la descarga. ' + c.error + ' Corrige los valores para continuar.'); return; }
    run(async () => {
      const r = await api.update(rec.id, { ...c.values, totalFinal: c.total, folio: String(form.folio || '').trim(), speciesSavedAt: new Date().toISOString(), finalValidated: true });
      upsert(r); setModal({ kind: 'detail', id: rec.id }); toast('Descarga cerrada: especies y total coinciden');
    });
  };
  return (
    <AppModal {...common} title={'Datos finales de descarga · ' + rec.boat} footer={<>
      <Btn kind="white" title="Volver" onPress={() => setModal({ kind: 'detail', id: rec.id })} />
      <Btn kind="primary" title="Guardar datos finales" onPress={save} disabled={busy} />
    </>}>
      <Grid cols={L.fieldCols} gap={11} style={{ marginTop: 17 }}>
        <Section>Toneladas finales y folio</Section>
        <Field label="TONELADAS TOTALES" type="number" value={form.totalFinal} onChange={(v) => set('totalFinal', v)} />
        <Field label="NÚMERO DE FOLIO" value={form.folio} onChange={(v) => set('folio', v)} />
        <Section>Toneladas por especie</Section>
        {speciesFields.map(([k, l]) => <Field key={k} label={l} type="number" value={form[k]} onChange={(v) => set(k, v)} />)}
      </Grid>
      <Note>La suma de todas las especies debe coincidir con el total, al milésimo (máximo tres decimales). No se aceptan valores negativos ni más de tres decimales. Si no coincide, no se guardará ningún cambio. Si dejas el total vacío, se calculará automáticamente desde las especies.</Note>
    </AppModal>
  );
}

function EditModal({ rec, run, busy, upsert, toast, setModal, activePanel, ...common }) {
  const L = useLayout();
  const init = {}; FULL_KEYS.forEach(([k]) => { init[k] = rec[k] ?? ''; });
  init.month = rec.month || monthFromDate(rec.dischargeDate);
  const [form, set] = useForm(init);
  const panel = panelForRecord(rec) || activePanel;
  const save = () => {
    const err = validDropdowns(form, DROPDOWN_KEYS, panel);
    if (err) { toast(err); return; }
    const candidate = { ...rec };
    FULL_KEYS.forEach(([k]) => { candidate[k] = form[k]; });
    candidate.month = monthFromDate(candidate.dischargeDate || candidate.arrivalDate);
    const hasFinal = String(candidate.totalFinal ?? '').trim() !== '' || speciesFields.some(([k]) => String(candidate[k] ?? '').trim() !== '');
    const mustValidate = !!rec.finalValidated || (!!candidate.end && hasFinal);
    if (mustValidate) {
      const c = checkFinal(candidate);
      if (!c.ok) { showAlert('No se guardaron los cambios. ' + c.error); return; }
      Object.assign(candidate, c.values); candidate.totalFinal = c.total; candidate.finalValidated = true;
    } else if (candidate.end) candidate.finalValidated = false;
    const { id, createdAt, updatedAt, ...payload } = candidate;
    run(async () => {
      const r = await api.update(rec.id, payload); upsert(r); setModal({ kind: 'detail', id: rec.id });
      toast('Registro modificado' + (mustValidate ? ' · toneladas verificadas' : ''));
    });
  };
  return (
    <AppModal {...common} title={'Modificar datos operacionales · ' + rec.boat} footer={<>
      <Btn kind="white" title="Cancelar" onPress={() => setModal({ kind: 'detail', id: rec.id })} />
      <Btn kind="primary" title="Guardar modificaciones" onPress={save} disabled={busy} />
    </>}>
      <Grid cols={L.fieldCols} gap={11} style={{ marginTop: 17 }}>
        <Section>Datos operacionales y de recalada</Section>
        {Form({ keys: FULL_KEYS, form, set, panel })}
        <Field label="MES (automático según fecha descarga)" type="readonly" value={form.month} />
      </Grid>
    </AppModal>
  );
}

const SORTS = {
  waiting: (a, b) => { const key = (r) => (!r.arrivalDate ? Number.MAX_SAFE_INTEGER : new Date(`${r.arrivalDate}T${r.eta || '23:59'}:00`).getTime()); return key(a) - key(b); },
  live: (a, b) => recordDateTime(a).localeCompare(recordDateTime(b)),
  done: (a, b) => recordDateTime(a).localeCompare(recordDateTime(b)),
};
const STATUS_TEXT = {
  waiting: ['Lanchas en espera', 'No hay lanchas en espera.'],
  live: ['Lanchas en descarga', 'No hay lanchas con descarga en proceso.'],
  done: ['Descargas finalizadas', 'No hay descargas finalizadas.'],
};

function StatusListModal({ state, records, activePanel, ...common }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState([]);
  const pontons = panelPontoons[activePanel] || [];
  const rows = useMemo(
    () => currentDayRecords(records.filter((r) => panelForRecord(r) === activePanel)).filter((r) => status(r) === state && (!selected.length || selected.includes(r.ponton || ''))).sort(SORTS[state]),
    [records, activePanel, state, selected]
  );
  const toggle = (p) => setSelected((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  return (
    <AppModal {...common} title={STATUS_TEXT[state][0]} footer={<Btn kind="white" title="Cerrar" onPress={common.onClose} />}>
      <View style={{ marginVertical: 12 }}>
        <T style={{ fontSize: 12, fontWeight: '700', color: C.muted, marginBottom: 5 }}>FILTRAR POR PONTÓN</T>
        <View style={{ maxWidth: 360, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 9 }}>
          <Pressable onPress={() => setOpen((o) => !o)} style={{ paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: open ? 1 : 0, borderBottomColor: C.border }}>
            <T style={{ fontWeight: '600' }}>{selected.length ? `Pontones seleccionados: ${selected.length}` : 'Seleccionar pontones (todos)'}</T>
            <T style={{ color: C.muted }}>▾</T>
          </Pressable>
          {open && (
            <View style={{ padding: 11, gap: 8 }}>
              {pontons.map((p) => {
                const on = selected.includes(p);
                return (
                  <Pressable key={p} onPress={() => toggle(p)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 16, height: 16, borderRadius: 3, borderWidth: 1.5, borderColor: on ? C.blue : '#8a9aaa', backgroundColor: on ? C.blue : '#fff', alignItems: 'center', justifyContent: 'center' }}>
                      {on && <T style={{ color: '#fff', fontSize: 11, fontWeight: '800', lineHeight: 13 }}>✓</T>}
                    </View>
                    <T>{p}</T>
                  </Pressable>
                );
              })}
              <Btn kind="white" small title="Limpiar selección" onPress={() => setSelected([])} style={{ alignSelf: 'flex-start' }} />
            </View>
          )}
        </View>
        <Note style={{ marginTop: 5 }}>Puedes marcar uno o varios pontones. Si no marcas ninguno, se muestran todos.</Note>
      </View>
      {rows.length ? (
        <>
          <Note>{`${rows.length} ${rows.length === 1 ? 'registro' : 'registros'} · ${state === 'done' ? 'Se muestra el tiempo de descarga y las toneladas finales.' : 'Toneladas anunciadas incluidas.'}`}</Note>
          <View style={{ gap: 8, marginTop: 10 }}>
            {rows.map((r, i) => {
              const amount = state === 'done' ? total(r) : Number(r.announced) || 0;
              const detail = state === 'waiting' ? `Recalada: ${datefmt(r.arrivalDate)} · ETA: ${r.eta || 'Sin hora'}`
                : state === 'live' ? `Inicio: ${r.start || 'Sin hora'} · Recalada: ${datefmt(r.arrivalDate)}`
                  : `Término: ${r.end || 'Sin hora'} · Tiempo descarga: ${duration(r)} · Especies: ${speciesText(r) || 'Sin desglose'}`;
              return (
                <Box key={r.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <T style={{ fontWeight: '700' }}>{i + 1}. {r.boat || 'Lancha sin nombre'}</T>
                    <T style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>{r.controller || 'Controlador pendiente'} · {r.ponton || 'Pontón pendiente'}</T>
                    <T style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{detail}</T>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <T style={{ fontWeight: '700' }}>{fmtT(amount)}</T>
                    <T style={{ color: C.muted, fontSize: 12, marginTop: 3 }}>{state === 'done' ? 'Total final' : 'Anunciadas'}</T>
                  </View>
                </Box>
              );
            })}
          </View>
        </>
      ) : <Empty>{STATUS_TEXT[state][1]}</Empty>}
    </AppModal>
  );
}

function TotalsModal({ records, activePanel, ...common }) {
  const L = useLayout();
  const done = currentDayRecords(records.filter((r) => panelForRecord(r) === activePanel)).filter((r) => status(r) === 'done');
  const grand = done.reduce((s, r) => s + total(r), 0);
  const sp = speciesFields.map(([k, l]) => ({ label: speciesLabel(l), value: done.reduce((s, r) => s + (Number(r[k]) || 0), 0) })).filter((x) => x.value > 0);
  const cell = { paddingVertical: 9, paddingHorizontal: 9, borderBottomWidth: 1, borderBottomColor: '#edf1f5' };
  return (
    <AppModal {...common} title="Detalle del total finalizado" footer={<Btn kind="white" title="Cerrar" onPress={common.onClose} />}>
      <Grid cols={L.detailCols} gap={9} style={{ marginTop: 8 }}>
        <Box label="Descargas finalizadas" value={done.length} />
        <Box label="Toneladas acumuladas" value={fmtT(grand)} />
        <Box label="Promedio por descarga" value={done.length ? fmtT(grand / done.length) : '—'} />
      </Grid>
      <H4>Acumulado por especie</H4>
      {sp.length ? (
        <Grid cols={L.detailCols} gap={9}>{sp.map((x) => <Box key={x.label} label={x.label} value={fmtT(x.value)} />)}</Grid>
      ) : <Note>Aún no hay toneladas por especie registradas.</Note>}
      <H4>Detalle por lancha</H4>
      {done.length ? (
        <View style={{ marginTop: 4 }}>
          <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border }}>
            <T style={[cell, { flex: 2, fontWeight: '700', borderBottomWidth: 0 }]}>Lancha</T>
            <T style={[cell, { flex: 1, fontWeight: '700', textAlign: 'right', borderBottomWidth: 0 }]}>Total (t)</T>
            <T style={[cell, { flex: 1, fontWeight: '700', borderBottomWidth: 0 }]}>Folio</T>
          </View>
          {done.map((r) => (
            <View key={r.id} style={{ flexDirection: 'row' }}>
              <T style={[cell, { flex: 2, fontSize: 13 }]}>{r.boat || '—'}</T>
              <T style={[cell, { flex: 1, fontSize: 13, textAlign: 'right' }]}>{fmt(total(r))}</T>
              <T style={[cell, { flex: 1, fontSize: 13 }]}>{r.folio || '—'}</T>
            </View>
          ))}
        </View>
      ) : <Note>No hay descargas finalizadas.</Note>}
      <Note>El acumulado considera únicamente recaladas con descarga finalizada y usa el total final registrado en cada ficha.</Note>
    </AppModal>
  );
}

function ImportModal({ info, rows, busy, onConfirm, ...common }) {
  const L = useLayout();
  const sum = rows.reduce((a, r) => a + (Number(r.totalFinal) || 0), 0);
  const count = (st) => rows.filter((r) => status(r) === st).length;
  return (
    <AppModal {...common} title="Vista previa de importación Excel" footer={<>
      <Btn kind="white" title="Cancelar" onPress={common.onClose} />
      <Btn kind="primary" title={busy ? 'Importando…' : `Importar ${rows.length} registros`} onPress={onConfirm} disabled={!rows.length || busy} />
    </>}>
      <Grid cols={L.detailCols} gap={9} style={{ marginTop: 8 }}>
        <Box label="Filas leídas" value={info.read} />
        <Box label="Nuevas para importar" value={rows.length} />
        <Box label="Duplicadas omitidas" value={info.duplicates} />
        <Box label="En espera" value={count('waiting')} />
        <Box label="En descarga" value={count('live')} />
        <Box label="Finalizadas" value={count('done')} />
      </Grid>
      <H4>Destino de importación · {info.panel}</H4>
      <Note style={{ marginTop: 0 }}>{`Todos los registros de este archivo se guardarán exclusivamente en ${info.panel}. La columna destino del Excel no cambiará el punto de descarga seleccionado.`}</Note>
      <H4>Distribución por pontón · {info.panel}</H4>
      <Grid cols={L.detailCols} gap={9}>
        {(panelPontoons[info.panel] || []).map((p) => <Box key={p} label={p} value={`${rows.filter((r) => normSpaces(r.ponton) === normSpaces(p)).length} registros`} />)}
      </Grid>
      <Note>{`Se conservarán todas las columnas originales del Excel dentro de cada registro, además de los campos operacionales utilizados por Datos y Estadísticas. Los avisos de recalada sin fecha ni datos de descarga se incorporan como EN ESPERA; en esos avisos la ETA puede quedar vacía si Excel no la entrega como hora reconocible, y se conservan vacíos los campos que aún no están informados. Toneladas totales previstas: ${fmtT(sum)}. Filas vacías o incompletas omitidas: ${info.skipped}.`}</Note>
      <Note><T style={{ fontWeight: '700', fontSize: 12, color: C.muted }}>Importante: </T>no se modificarán ni borrarán los registros existentes. La detección de duplicados compara N.º de activación, lancha, fecha, pontón, ETA, destino y toneladas anunciadas, para no confundir avisos de recalada sin pontón o fecha de descarga. Si falta el N.º de activación, usa folio y pontón o una combinación de fecha, lancha y datos de descarga.</Note>
    </AppModal>
  );
}

// ---------- Actualizar listas ----------
const CATALOG_TYPES = [['boat', 'Lanchas'], ['ponton', 'Pontones'], ['controller', 'Controladores'], ['destination', 'Destinos'], ['sernap', 'SERNAP']];

function Choice({ options, value, onChange }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map(([k, l]) => <FilterChip key={k} label={l} active={k === value} onPress={() => onChange(k)} />)}
    </View>
  );
}

function CatalogModal({ run, busy, toast, dataPanel, onChanged, ...common }) {
  const [type, setType] = useState('boat');
  const [panel, setPanel] = useState(dataPanel);
  const [value, setValue] = useState('');
  const list = catalogList(type, panel);
  const key = catalogKey(type, panel);

  const add = () => {
    const v = value.trim().replace(/\s+/g, ' ');
    if (!v) { toast('Escribe un nombre antes de agregar'); return; }
    if (list.some((x) => sameItem(x, v))) { toast('Ese elemento ya está en la lista'); return; }
    run(async () => { applyCatalogs(await api.addCatalog(key, v)); onChanged(); setValue(''); toast('Lista actualizada: ' + v); });
  };
  const remove = async (v) => {
    const ok = await confirmAsync(`¿Eliminar "${v}" de esta lista? Los registros históricos que ya lo usan no se borrarán.`);
    if (!ok) return;
    run(async () => { applyCatalogs(await api.removeCatalog(key, v)); onChanged(); toast('Elemento eliminado de la lista: ' + v); });
  };

  return (
    <AppModal {...common} title="Actualizar listas de datos" footer={<Btn kind="white" title="Cerrar" onPress={common.onClose} />}>
      <Note>Agrega nuevos elementos para que aparezcan en los campos de selección al registrar o modificar descargas. Los cambios quedan guardados para todos los usuarios.</Note>
      <View style={{ gap: 13, marginTop: 10 }}>
        <View>
          <T style={fieldSt.label}>TIPO DE DATO</T>
          <Choice options={CATALOG_TYPES} value={type} onChange={setType} />
        </View>
        {type === 'ponton' && (
          <View>
            <T style={fieldSt.label}>PUNTO DE DESCARGA</T>
            <Choice options={PANELS.map((p) => [p, p])} value={panel} onChange={setPanel} />
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 7 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Field label="NUEVO ELEMENTO" value={value} onChange={setValue} placeholder="Escribe el nombre nuevo" />
          </View>
          <Btn kind="primary" title="＋ Agregar" onPress={add} disabled={busy} style={{ minHeight: 40 }} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 14, marginBottom: 7 }}>
        <T style={{ fontSize: 12, fontWeight: '700' }}>Elementos disponibles ({list.length})</T>
        <Note style={{ marginTop: 0 }}>Puedes quitar elementos que ya no uses</Note>
      </View>
      <View style={{ gap: 6 }}>
        {list.length ? list.map((v) => (
          <View key={v} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, backgroundColor: '#edf4fa', borderWidth: 1, borderColor: C.border, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8 }}>
            <T style={{ fontSize: 12, flexShrink: 1 }}>{v}</T>
            <Btn kind="danger" small title="Eliminar" onPress={() => remove(v)} disabled={busy} style={{ paddingVertical: 5, paddingHorizontal: 8 }} />
          </View>
        )) : <Note>No hay elementos en esta lista.</Note>}
      </View>
    </AppModal>
  );
}
