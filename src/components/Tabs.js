import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { C } from '../theme';
import { T, webFont } from './ui';

export function OperationTabs({ panels, active, onChange }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18, marginBottom: 8 }}>
      {panels.map((p) => {
        const on = p === active;
        return (
          <Pressable
            key={p}
            onPress={() => onChange(p)}
            style={{
              borderWidth: 1, borderColor: on ? C.navy : C.border, borderRadius: 10, backgroundColor: on ? C.navy : '#fff',
              paddingVertical: 11, paddingHorizontal: 20,
              shadowColor: '#153a55', shadowOpacity: on ? 0.12 : 0, shadowRadius: 10, shadowOffset: { width: 0, height: 3 },
            }}
          >
            <T style={{ fontWeight: '800', color: on ? '#fff' : C.navy }}>{p}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FilterChip({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ borderWidth: 1, borderColor: active ? C.navy : C.border, borderRadius: 20, backgroundColor: active ? C.navy : '#fff', paddingVertical: 8, paddingHorizontal: 12 }}
    >
      <T style={{ color: active ? '#fff' : C.text }}>{label}</T>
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
      style={[{ padding: 10, borderWidth: 1, borderColor: C.border, borderRadius: 9, minWidth: 220, flexGrow: 1, backgroundColor: '#fff', color: C.text, fontSize: 14 }, webFont, style]}
    />
  );
}
