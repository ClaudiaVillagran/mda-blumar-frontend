import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { C } from '../theme';
import { T, webFont } from './ui';
import DateTimeField from './DateTimeField';

// Campo de formulario equivalente a field() del HTML.
// type: text | number | textarea | list | date | time | readonly
export default function Field({ label, type = 'text', value, onChange, options = [], placeholder }) {
  return (
    <View>
      <T style={st.label}>{label}</T>
      {type === 'list' ? (
        <SearchSelect value={value} onChange={onChange} options={options} />
      ) : type === 'date' || type === 'time' ? (
        <DateTimeField mode={type} value={value} onChange={onChange} />
      ) : (
        <TextInput
          style={[st.input, webFont, type === 'textarea' && st.textarea, type === 'readonly' && { backgroundColor: '#f5f8fb' }]}
          value={value == null ? '' : String(value)}
          onChangeText={onChange}
          editable={type !== 'readonly'}
          multiline={type === 'textarea'}
          keyboardType={type === 'number' ? 'decimal-pad' : 'default'}
          placeholder={placeholder}
          placeholderTextColor="#9aaabb"
        />
      )}
    </View>
  );
}

// Reemplazo de <input list> + <datalist>: escribe para buscar y selecciona
function SearchSelect({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const v = value == null ? '' : String(value);
  const matches = useMemo(() => {
    const q = v.trim().toLowerCase();
    if (options.includes(v.trim())) return [];
    const list = q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
    return list.slice(0, 60);
  }, [v, options]);
  return (
    <View>
      <TextInput
        style={[st.input, webFont]}
        value={v}
        onChangeText={(t) => { onChange(t); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        placeholder="Escribe para buscar y selecciona una opción"
        placeholderTextColor="#9aaabb"
        autoCorrect={false}
        autoCapitalize="characters"
      />
      {open && matches.length > 0 && (
        <ScrollView style={st.dropdown} nestedScrollEnabled keyboardShouldPersistTaps="handled">
          {matches.map((o) => (
            <Pressable key={o} onPress={() => { onChange(o); setOpen(false); }} style={({ hovered }) => [st.option, hovered && { backgroundColor: '#eef5fb' }, o === v && { backgroundColor: '#e5f1fb' }]}>
              <T style={{ fontSize: 13 }}>{o}</T>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

export const st = StyleSheet.create({
  label: { fontSize: 10, color: '#62788a', fontWeight: '700', letterSpacing: 0.25, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#d8e2e9', borderRadius: 6, padding: 10, fontSize: 12, color: '#203c52', backgroundColor: '#fff', minHeight: 40 },
  textarea: { minHeight: 70, textAlignVertical: 'top' },
  dropdown: { borderWidth: 1, borderColor: C.border, borderRadius: 8, marginTop: 3, maxHeight: 200, backgroundColor: '#fff' },
  option: { paddingVertical: 8, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: '#f0f4f8' },
});
