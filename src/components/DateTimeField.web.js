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
      border: `1px solid ${C.border}`,
      borderRadius: compact ? 6 : 8,
      padding: compact ? 6 : 9,
      font: `14px ${FONT}`,
      color: C.text,
      background: '#fff',
      minHeight: compact ? undefined : 40,
    },
  });
}
