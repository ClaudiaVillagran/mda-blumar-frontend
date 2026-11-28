import React, { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { C } from '../theme';
import { T } from './ui';
import { datefmt, pad } from '../logic';

// En móvil (Android/iOS) se usa el selector nativo del sistema
export default function DateTimeField({ mode, value, onChange, compact }) {
  const [show, setShow] = useState(false);
  const current = (() => {
    if (!value) return new Date();
    if (mode === 'date') return new Date(value + 'T12:00:00');
    const [h, m] = value.split(':').map(Number);
    const d = new Date(); d.setHours(h || 0, m || 0, 0, 0); return d;
  })();
  const onPick = (event, date) => {
    if (Platform.OS === 'android') setShow(false);
    if (event.type === 'dismissed' || !date) return;
    onChange(mode === 'date'
      ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
      : `${pad(date.getHours())}:${pad(date.getMinutes())}`);
  };
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Pressable
          onPress={() => setShow((x) => !x)}
          style={{ flex: compact ? 0 : 1, borderWidth: 1, borderColor: C.border, borderRadius: compact ? 6 : 8, padding: compact ? 6 : 9, backgroundColor: '#fff', minHeight: compact ? undefined : 40, justifyContent: 'center' }}
        >
          <T style={{ color: value ? C.text : '#9aaabb' }}>
            {value ? (mode === 'date' ? datefmt(value) : value) : mode === 'date' ? 'dd-mm-aaaa' : '--:--'}
          </T>
        </Pressable>
        {value ? (
          <Pressable onPress={() => onChange('')} style={{ justifyContent: 'center', paddingHorizontal: 6 }}>
            <T style={{ color: C.muted }}>✕</T>
          </Pressable>
        ) : null}
      </View>
      {show && (
        <DateTimePicker value={current} mode={mode} is24Hour display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onPick} />
      )}
    </View>
  );
}
