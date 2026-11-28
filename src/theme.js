// Paleta y medidas exactas del HTML original (variables :root)
export const C = {
  navy: '#0d3155',
  blue: '#1769a7',
  bg: '#f2f6fa',
  text: '#193650',
  muted: '#6a7f91',
  border: '#dbe5ef',
  green: '#168348',
  amber: '#b9770e',
  white: '#ffffff',
};

export const BTN = {
  primary: { bg: C.blue, fg: '#fff' },
  light: { bg: '#e5f1fb', fg: '#155b92' },
  danger: { bg: '#ffe6e6', fg: '#9e2929' },
  white: { bg: '#fff', fg: C.text, border: C.border },
  green: { bg: '#e1f4e9', fg: '#146a39' },
  amber: { bg: '#fff1d6', fg: '#8c5c09' },
};

export const STATUS = {
  waiting: { pill: '#fff1d5', pillFg: '#8b600c', border: '#2878b9', tint: '#f1f8ff' },
  live: { pill: '#e0f4e8', pillFg: '#156c39', border: '#d88a18', tint: '#fff8eb' },
  done: { pill: '#e8eef6', pillFg: '#44617c', border: '#23945b', tint: '#effaf3' },
};

export const FONT = 'Segoe UI, Arial, sans-serif';
