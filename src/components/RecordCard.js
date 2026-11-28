import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, STATUS } from '../theme';
import { T } from './ui';
import { datefmt, duration, fmt, status, statusLabel, speciesText, timefmt, total } from '../logic';

const Tag = ({ k, v }) => (
  <View style={st.tag}>
    <T style={st.tagText}><T style={[st.tagText, { fontWeight: '700', color: C.text }]}>{k} </T>{v}</T>
  </View>
);

export default function RecordCard({ r, onPress }) {
  const s = status(r);
  const look = STATUS[s];
  const announced = r.announced !== '' && r.announced != null ? fmt(r.announced) + ' t' : '—';
  const species = s === 'done' ? speciesText(r) : '';
  return (
    <Pressable
      onPress={onPress}
      style={({ hovered, pressed }) => [st.card, { borderLeftColor: look.border }, (hovered || pressed) && st.cardHover]}
    >
      <LinearGradient colors={[look.tint, '#ffffff']} locations={[0, 0.38]} start={{ x: 0, y: 0.3 }} end={{ x: 1, y: 0.7 }} style={StyleSheet.absoluteFill} />
      <View style={st.top}>
        <View style={{ flex: 1 }}>
          <T style={st.boat}>⚓ {r.boat || 'Lancha sin nombre'}</T>
          <T style={st.meta}>{r.controller || 'Controlador pendiente'} · {r.ponton || 'Pontón pendiente'}</T>
        </View>
        <View style={[st.pill, { backgroundColor: look.pill }]}>
          <T style={[st.pillText, { color: look.pillFg }]}>{statusLabel(r)}</T>
        </View>
      </View>
      <View style={st.body}>
        <View style={st.line}>
          <Tag k="Recalada:" v={datefmt(r.arrivalDate)} />
          <Tag k="ETA:" v={r.eta || '—'} />
          {s === 'live' && <Tag k="Hora de inicio:" v={timefmt(r.start)} />}
          {s === 'done' && <Tag k="Hora de término:" v={timefmt(r.end)} />}
          {s === 'done' && <Tag k="Duración:" v={duration(r)} />}
          <Tag k="Anunciado:" v={announced} />
          {s === 'done' && <Tag k="Total:" v={fmt(total(r)) + ' t'} />}
        </View>
        {species ? (
          <T style={st.species}><T style={[st.species, { fontWeight: '700' }]}>Especies descargadas: </T>{species}</T>
        ) : null}
        <T style={[st.meta, { marginTop: 9 }]}>Seleccionar para ver detalles y opciones ↗</T>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderLeftWidth: 6, borderRadius: 14, overflow: 'hidden',
    shadowColor: '#153a55', shadowOpacity: 0.06, shadowRadius: 9, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardHover: { transform: [{ translateY: -2 }], shadowOpacity: 0.13, shadowRadius: 16 },
  top: { paddingVertical: 11, paddingHorizontal: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, borderBottomWidth: 1, borderBottomColor: '#edf1f5' },
  boat: { fontSize: 15, fontWeight: '800' },
  meta: { fontSize: 11, color: C.muted, marginTop: 5 },
  pill: { paddingVertical: 5, paddingHorizontal: 8, borderRadius: 20 },
  pillText: { fontSize: 11, fontWeight: '800' },
  body: { paddingTop: 10, paddingHorizontal: 13, paddingBottom: 12 },
  line: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 8 },
  tag: { backgroundColor: '#f2f6fa', borderWidth: 1, borderColor: '#e3ebf2', borderRadius: 7, paddingVertical: 5, paddingHorizontal: 8 },
  tagText: { fontSize: 11, color: '#49647d' },
  species: { fontSize: 12, color: '#49647d', lineHeight: 20, marginTop: 10 },
});
