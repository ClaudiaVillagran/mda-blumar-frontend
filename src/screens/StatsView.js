import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { C } from '../theme';
import { Box, Btn, Grid, Note, T, panelStyle, useLayout } from '../components/ui';
import DateTimeField from '../components/DateTimeField';
import { DailyStackChart, PlantsBarChart, SpeciesPieChart } from '../components/Charts';
import { chartPalette, fmt, fmtT, panelForRecord, speciesFields, speciesLabel, status, total } from '../logic';

const Card = ({ title, note, children }) => (
  <View style={[panelStyle, { padding: 17 }]}>
    <T style={{ fontSize: 13, fontWeight: '800', color: '#24445c' }}>{title}</T>
    <Note style={{ marginTop: 5, marginBottom: 10 }}>{note}</Note>
    {children}
  </View>
);

const Legend = ({ items }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 13, rowGap: 7, marginTop: 9 }}>
    {items.length ? items.map((x) => (
      <View key={x.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: chartPalette[x.index % chartPalette.length] }} />
        <T style={{ fontSize: 11, color: C.muted }}>{x.text || x.label}</T>
      </View>
    )) : <Note style={{ marginTop: 0 }}>Sin especies registradas.</Note>}
  </View>
);

export default function StatsView({ records, dataPanel, onBack }) {
  const L = useLayout();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const data = useMemo(() => {
    const done = records
      .filter((r) => panelForRecord(r) === dataPanel && status(r) === 'done' && r.dischargeDate && (!from || r.dischargeDate >= from) && (!to || r.dischargeDate <= to))
      .sort((a, b) => String(a.dischargeDate).localeCompare(String(b.dischargeDate)));
    const sum = done.reduce((a, r) => a + total(r), 0);
    const days = [...new Set(done.map((r) => r.dischargeDate))].sort();
    const daily = days.map((d) => ({ date: d, vals: speciesFields.map(([k]) => done.filter((r) => r.dischargeDate === d).reduce((a, r) => a + (Number(r[k]) || 0), 0)) }));
    const sp = speciesFields.map(([k, l], i) => ({ label: speciesLabel(l), value: done.reduce((a, r) => a + (Number(r[k]) || 0), 0), index: i })).filter((x) => x.value > 0);
    const spTotal = sp.reduce((a, x) => a + x.value, 0);
    const plants = {};
    done.forEach((r) => { const n = String(r.destination || 'Destino no informado').trim() || 'Destino no informado'; plants[n] = (plants[n] || 0) + total(r); });
    const entries = Object.entries(plants).sort((a, b) => b[1] - a[1]);
    return { done, sum, days, daily, sp, spTotal, entries };
  }, [records, dataPanel, from, to]);

  return (
    <View style={{ marginTop: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 17 }}>
        <View style={{ flexShrink: 1 }}>
          <T style={{ fontSize: 19, fontWeight: '700', letterSpacing: -0.4, color: '#18354e' }}>Estadísticas de descargas · {dataPanel}</T>
          <T style={{ fontSize: 12, color: C.muted, marginTop: 5 }}>Indicadores calculados directamente desde las descargas finalizadas de esta sección.</T>
        </View>
        <Btn kind="white" title="← Volver a Datos" onPress={onBack} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 11, padding: 12 }}>
        <T style={{ color: C.muted, fontSize: 12, fontWeight: '700' }}>FILTRAR PERÍODO</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <T style={{ fontSize: 12, fontWeight: '700', color: C.muted }}>Desde</T>
          <DateTimeField mode="date" value={from} onChange={setFrom} compact />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <T style={{ fontSize: 12, fontWeight: '700', color: C.muted }}>Hasta</T>
          <DateTimeField mode="date" value={to} onChange={setTo} compact />
        </View>
        <Btn kind="white" title="Limpiar fechas" onPress={() => { setFrom(''); setTo(''); }} />
        <Note style={{ marginTop: 0 }}>{`${data.done.length} descargas · ${data.days.length} días · ${from || 'Inicio'} a ${to || 'Hoy'}`}</Note>
      </View>

      <Grid cols={L.detailCols} gap={9} style={{ marginVertical: 12 }}>
        <Box label="Descargas consideradas" value={data.done.length} />
        <Box label="Toneladas descargadas" value={fmtT(data.sum)} />
        <Box label="Promedio diario" value={fmtT(data.days.length ? data.sum / data.days.length : 0)} />
      </Grid>

      <Grid cols={L.width > 700 ? 2 : 1} gap={13} style={{ marginTop: 13 }}>
        <Card title="Toneladas por día y especie" note="Columnas apiladas: cada color representa una especie descargada.">
          <DailyStackChart daily={data.daily} />
          <Legend items={data.sp} />
        </Card>
        <Card title="Participación por especie" note="Porcentaje y toneladas acumuladas en el período.">
          <SpeciesPieChart sp={data.sp} />
          <Legend items={data.sp.map((x) => ({ ...x, text: `${x.label}: ${fmtT(x.value)} (${fmt((x.value / data.spTotal) * 100, 0, 1)}%)` }))} />
        </Card>
        <View full>
          <Card title="Abastecimiento de plantas" note="Toneladas entregadas a cada planta según el destino registrado en cada descarga.">
            <PlantsBarChart entries={data.entries} />
          </Card>
        </View>
      </Grid>
    </View>
  );
}
