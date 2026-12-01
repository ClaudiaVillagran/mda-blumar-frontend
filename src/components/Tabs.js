import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { C } from '../theme';
import { T, useLayout, webFont } from './ui';

export function OperationTabs({ panels, active, onChange }) {
  const L = useLayout();
  return (
    <View style={{
      flexDirection: 'row', gap: 7, marginTop: 18, marginBottom: 8, padding: 5, alignSelf: L.small ? 'stretch' : 'flex-start',
      borderWidth: 1, borderColor: C.line, borderRadius: 9, backgroundColor: '#e9eff4',
    }}>
      {panels.map((p) => {
        const on = p === active;
        return (
          <Pressable
            key={p}
            onPress={() => onChange(p)}
            style={({ hovered }) => [
              { borderRadius: 6, paddingVertical: 10, paddingHorizontal: L.small ? 6 : 17, alignItems: 'center', justifyContent: 'center' },
              L.small ? { flex: 1 } : { minWidth: 116 },
              hovered && !on && { backgroundColor: '#fff' },
              on && { backgroundColor: C.tab, shadowColor: '#102b46', shadowOpacity: 0.16, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
            ]}
          >
            <T numberOfLines={1} style={{ fontSize: L.small ? 10 : 11, fontWeight: '800', letterSpacing: 0.6, color: on ? '#fff' : '#526b7e' }}>{p}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FilterChip({ label, active, onPress, grow }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ hovered }) => ({
        borderWidth: 1, borderColor: active ? '#b9cddd' : hovered ? '#9bb6c9' : '#dbe4eb', borderRadius: 6, backgroundColor: active ? '#e8f0f6' : '#fff',
        paddingVertical: 8, paddingHorizontal: 13, alignItems: 'center', flexGrow: grow ? 1 : 0,
      })}
    >
      <T style={{ fontSize: 11, fontWeight: '700', color: active ? '#174e73' : '#536b7d' }}>{label}</T>
    </Pressable>
  );
}

export function SearchInput({ value, onChange, placeholder, style }) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#8a9aaa"
      style={[{ minHeight: 35, paddingVertical: 8, paddingHorizontal: 11, borderWidth: 1, borderColor: '#d7e1e9', borderRadius: 6, minWidth: 220, flexGrow: 1, backgroundColor: '#fff', color: '#203c52', fontSize: 12 }, webFont, style]}
    />
  );
}

// Filtro de fecha con etiqueta (Desde / Hasta)
export function LabeledBox({ label, children }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 9, paddingVertical: 7, paddingHorizontal: 10 }}>
      <T style={{ fontSize: 12, fontWeight: '700', color: C.muted }}>{label}</T>
      {children}
    </View>
  );
}
