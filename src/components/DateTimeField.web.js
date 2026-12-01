import React from 'react';
import { C, FONT } from '../theme';

// En escritorio/web se usa el selector nativo del navegador, igual que el HTML original
export default function DateTimeField({ mode, value, onChange, compact }) {
  return React.createElement('input', {
    type: mode,
    value: value || '',
    onChange: (e) => onChange(e.target.value),
    style: {
      width: compact ? undefined : '100%',
      boxSizing: 'border-box',
      border: `1px solid ${compact ? C.border : '#d8e2e9'}`,
      borderRadius: 6,
      padding: compact ? 6 : 10,
      font: `12px ${FONT}`,
      color: compact ? C.text : '#203c52',
      background: '#fff',
      minHeight: compact ? undefined : 40,
    },
  });
}
