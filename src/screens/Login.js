import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, HEADER } from '../theme';
import { Btn, T, useLayout, webFont } from '../components/ui';
import { st as fieldSt } from '../components/Field';
import { api } from '../api';

export default function Login({ onLogin, notice }) {
  const L = useLayout();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    setError('');
    if (!email.trim() || !password) { setError('Ingresa correo y contraseña.'); return; }
    setBusy(true);
    try {
      const { token, user } = await api.login(email.trim(), password);
      await onLogin({ token, user });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <LinearGradient {...HEADER} start={{ x: 0, y: 0.3 }} end={{ x: 1, y: 0.7 }}
          style={{ paddingTop: 60, paddingBottom: 90, paddingHorizontal: 26, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: '#3b88b4' }}>
          <T style={{ color: '#a9c5d8', fontSize: 9, fontWeight: '800', letterSpacing: 1.7, marginBottom: 8, textAlign: 'center' }}>SISTEMA DE CONTROL OPERACIONAL</T>
          <T style={{ fontSize: L.narrow ? 22 : 26, fontWeight: '700', color: '#fff', textAlign: 'center' }}>Monitor de Recaladas y Descargas</T>
          <T style={{ marginTop: 7, fontSize: 12, color: '#c2d5e3', textAlign: 'center' }}>Control operacional · Descarga artesanal</T>
        </LinearGradient>

        <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', paddingHorizontal: 16, marginTop: -56 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 11, borderWidth: 1, borderColor: C.border, padding: 22, shadowColor: '#153a55', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 4 }}>
            <T style={{ fontSize: 19, fontWeight: '700' }}>Iniciar sesión</T>
            <T style={{ color: C.muted, fontSize: 12, marginTop: 5, marginBottom: 16 }}>Ingresa con tu correo corporativo.</T>

            <T style={fieldSt.label}>CORREO</T>
            <TextInput
              style={[fieldSt.input, webFont]}
              value={email}
              onChangeText={setEmail}
              placeholder="usuario@blumar.cl"
              placeholderTextColor="#9aaabb"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="username"
              returnKeyType="next"
            />
            <T style={[fieldSt.label, { marginTop: 12 }]}>CONTRASEÑA</T>
            <TextInput
              style={[fieldSt.input, webFont]}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#9aaabb"
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
            />

            {error || notice ? (
              <View style={{ backgroundColor: '#ffe6e6', borderRadius: 9, padding: 10, marginTop: 14 }}>
                <T style={{ color: '#9e2929', fontSize: 13 }}>{error || notice}</T>
              </View>
            ) : null}

            <View style={{ marginTop: 18 }}>
              {busy ? (
                <View style={{ paddingVertical: 10, alignItems: 'center' }}><ActivityIndicator color={C.blue} /></View>
              ) : (
                <Btn kind="primary" title="Ingresar" onPress={submit} />
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
