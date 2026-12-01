import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { C, STATUS } from '../theme';
import { T } from './ui';
import { datefmt, duration, fmt, status, statusLabel, speciesText, timefmt, total } from '../logic';

const Tag = ({ k, v }) => (
  <View style={st.tag}>
    <T style={st.tagText}><T style={[st.tagText, { fontWeight: '700', color: '#29465d' }]}>{k} </T>{v}</T>
  </View>
);

export default function RecordCard({ r, onPress }) {
  const s = status(r);
  const look = STATUS[s];
  const announced = r.announced !== '' && r.announced != null ? fmt(r.announced, 0, 0) + ' t' : '—';
  const species = s === 'done' ? speciesText(r) : '';
  return (
    <Pressable
      onPress={onPress}
      style={({ hovered, pressed }) => [st.card, { borderLeftColor: look.border }, (hovered || pressed) && st.cardHover]}
    >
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
          {r.speciesAnnounced ? <Tag k="Especies anunciadas:" v={r.speciesAnnounced} /> : null}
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
    backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderLeftWidth: 3, borderRadius: 8, overflow: 'hidden',
    shadowColor: '#102b46', shadowOpacity: 0.035, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  cardHover: { transform: [{ translateY: -2 }], shadowOpacity: 0.09, shadowRadius: 17, shadowOffset: { width: 0, height: 7 } },
  top: { paddingTop: 11, paddingHorizontal: 12, paddingBottom: 9, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, borderBottomWidth: 1, borderBottomColor: '#edf1f4' },
  boat: { fontSize: 14, fontWeight: '800', color: '#1c3c55' },
  meta: { fontSize: 10, color: '#7a8b99', marginTop: 5 },
  pill: { paddingVertical: 5, paddingHorizontal: 8, borderRadius: 5 },
  pillText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.4 },
  body: { paddingTop: 10, paddingHorizontal: 12, paddingBottom: 11 },
  line: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 1 },
  tag: { backgroundColor: '#f6f8fa', borderWidth: 1, borderColor: '#e5ebf0', borderRadius: 5, paddingVertical: 5, paddingHorizontal: 7 },
  tagText: { fontSize: 10, color: '#607487' },
  species: { fontSize: 10, color: '#61788a', lineHeight: 17, marginTop: 10 },
});
