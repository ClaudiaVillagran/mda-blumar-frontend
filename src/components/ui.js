import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BTN, C, FONT, SHADOW } from '../theme';

export const webFont = Platform.OS === 'web' ? { fontFamily: FONT } : null;

export function T({ style, ...p }) {
  return <Text {...p} style={[{ color: C.text, fontSize: 13 }, webFont, style]} />;
}

// Breakpoints idénticos a los @media del HTML (950 / 700 / 550)
export function useLayout() {
  const { width } = useWindowDimensions();
  return {
    width,
    wide: width > 950,
    mid: width > 550 && width <= 950,
    narrow: width <= 550,
    previewCols: width > 950 ? 3 : 1,
    innerCardCols: width > 950 ? 1 : width > 550 ? 2 : 1,
    statCols: width > 950 ? 4 : 2,
    fieldCols: width > 950 ? 3 : width > 550 ? 2 : 1,
    detailCols: width > 700 ? 3 : 2,
    small: width <= 700, // pestañas a todo el ancho
    pad: width <= 550 ? 11 : Math.min(34, Math.max(14, width * 0.022)),
    padTop: width <= 550 ? 14 : width <= 950 ? 20 : 27,
    padBottom: width <= 550 ? 28 : 42,
  };
}

export function Btn({ kind = 'white', title, onPress, small, disabled, style, textStyle }) {
  const k = BTN[kind] || BTN.white;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={({ pressed, hovered }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: (hovered || pressed) && k.hover ? k.hover : k.bg, borderWidth: k.border ? 1 : 0, borderColor: k.border },
        (pressed || hovered) && !disabled && s.btnHover,
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <T style={[s.btnText, small && { fontSize: 11 }, { color: k.fg }, textStyle]}>{title}</T>
    </Pressable>
  );
}

// Grid responsivo equivalente a CSS grid repeat(n,1fr)
// Se arma por filas (sin márgenes negativos) para que funcione igual en web y móvil.
export function Grid({ cols = 1, gap = 10, children, style }) {
  const items = React.Children.toArray(children).filter(Boolean);
  const rows = [];
  let row = [];
  const flush = () => { if (row.length) { rows.push({ items: row }); row = []; } };
  items.forEach((child) => {
    if (child.props?.full || child.type?.fullWidth) { flush(); rows.push({ items: [child], full: true }); return; }
    row.push(child);
    if (row.length === cols) flush();
  });
  flush();
  return (
    <View style={[{ gap }, style]}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap, alignItems: 'flex-start' }}>
          {r.items.map((child, j) => <View key={j} style={{ flex: 1, minWidth: 0 }}>{child}</View>)}
          {!r.full && Array.from({ length: cols - r.items.length }).map((_, j) => <View key={'pad' + j} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}

// Tarjeta blanca con borde y sombra
export const panelStyle = { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 9, ...SHADOW };

export function Box({ label, value, children, style }) {
  return (
    <View style={[s.detailbox, style]}>
      {label != null && <T style={{ color: '#718496', fontSize: 10, fontWeight: '700' }}>{label}</T>}
      {children ?? <T style={{ color: '#1e3d55', fontWeight: '700', marginTop: 5, fontVariant: ['tabular-nums'] }}>{value === '' || value == null ? '—' : String(value)}</T>}
    </View>
  );
}

export function H4({ children }) {
  return <T style={{ fontWeight: '700', fontSize: 13, marginTop: 16, marginBottom: 9 }}>{children}</T>;
}

export function Note({ children, style }) {
  return <T style={[{ color: '#788a99', fontSize: 11, lineHeight: 16.5, marginTop: 10 }, style]}>{children}</T>;
}

export function Empty({ children }) {
  return (
    <View style={s.empty}>
      <T style={{ color: '#8191a0', fontSize: 11, textAlign: 'center' }}>{children}</T>
    </View>
  );
}

export function AppModal({ visible, title, onClose, children, footer }) {
  const { height, width } = useWindowDimensions();
  const msg = useContext(ToastMsgCtx);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.modalbg}>
        <View style={[s.modal, { maxHeight: height * 0.92 }, width <= 550 && { padding: 15 }]}>
          <View style={s.modalhead}>
            <T style={{ fontSize: 17, fontWeight: '800', color: '#193a54', flex: 1 }}>{title}</T>
            <Btn title="✕" onPress={onClose} />
          </View>
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingVertical: 4, paddingBottom: 12 }} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
            {children}
          </ScrollView>
          {footer ? <View style={s.modalfoot}>{footer}</View> : null}
        </View>
        <ToastView msg={msg} />
      </View>
    </Modal>
  );
}

// Toast (también se dibuja dentro de los modales, que tapan el resto de la pantalla)
const ToastCtx = createContext(() => {});
const ToastMsgCtx = createContext('');
function ToastView({ msg }) {
  if (!msg) return null;
  return (
    <View style={s.toastWrap}>
      <View style={s.toast}><T style={{ color: '#fff', fontSize: 12 }}>{msg}</T></View>
    </View>
  );
}
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState('');
  const timer = useRef();
  const show = useCallback((t) => {
    setMsg(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 2300);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      <ToastMsgCtx.Provider value={msg}>{children}</ToastMsgCtx.Provider>
      <ToastView msg={msg} />
    </ToastCtx.Provider>
  );
}

export function showAlert(message, title = 'Aviso') {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert(title, message);
}

export function confirmAsync(message, title = 'Confirmar') {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(message));
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Eliminar', style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}

export const s = StyleSheet.create({
  btn: { minHeight: 36, borderRadius: 7, paddingVertical: 9, paddingHorizontal: 13, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { minHeight: 0, paddingVertical: 7, paddingHorizontal: 10 },
  btnHover: { transform: [{ translateY: -1 }], shadowColor: '#102b46', shadowOpacity: 0.1, shadowRadius: 9, shadowOffset: { width: 0, height: 3 } },
  btnText: { fontSize: 12, fontWeight: '700' },
  detailbox: { backgroundColor: '#f7f9fb', borderWidth: 1, borderColor: '#e1e8ee', borderRadius: 7, padding: 12 },
  empty: { backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderStyle: 'dashed', borderColor: '#cbd8e2', borderRadius: 7, paddingVertical: 27, paddingHorizontal: 14 },
  modalbg: { flex: 1, backgroundColor: 'rgba(10,29,45,0.62)', padding: 15, alignItems: 'center', justifyContent: 'center' },
  modal: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 11, padding: 21, width: '100%', maxWidth: 900 },
  modalhead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  modalfoot: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, paddingTop: 13, borderTopWidth: 1, borderTopColor: C.border, marginTop: 8 },
  toastWrap: { pointerEvents: 'none', position: 'absolute', bottom: 18, left: 0, right: 0, alignItems: 'center', zIndex: 20 },
  toast: { backgroundColor: C.tab, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, maxWidth: '90%' },
});
