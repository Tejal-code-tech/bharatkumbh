import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, BackHandler } from 'react-native';
import { Text } from '../../components/T';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import api, { errMsg } from '../../api';
import { useApp } from '../../context/AppContext';
import { Field, Btn } from '../../components/ui';
import { colors, shadow, makeStyles } from '../../theme';

const ROLES = [
  { key: 'admin', icon: '🛡️', label: 'admin' }, { key: 'volunteer', icon: '🤝', label: 'volunteer' },
  { key: 'medical', icon: '🏥', label: 'medical' }, { key: 'pilgrim', icon: '👤', label: 'pilgrim' },
];
export default function LoginScreen() {
  const { t, signIn, guest, setStage } = useApp();
  const [role, setRole] = useState('pilgrim');
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  // Back: sign-up -> login -> language screen (instead of closing the app)
  const goBack = () => { if (mode === 'signup') setMode('login'); else setStage('lang'); };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { goBack(); return true; });
    return () => sub.remove();
  }, [mode]);

  const submit = async () => {
    if (!email.trim() || !password) return Alert.alert('Missing details', 'Enter your email/user id and password');
    if (mode === 'signup' && !name.trim()) return Alert.alert('Missing details', 'Enter your name');
    setBusy(true);
    try {
      const r = mode === 'signup'
        ? await api.post('/auth/register', { name: name.trim(), email: email.trim(), password })
        : await api.post('/auth/login', { email: email.trim(), password, role });
      await signIn(r.data.token, r.data.user);
    } catch (e) { Alert.alert(mode === 'signup' ? 'Sign up failed' : 'Login failed', errMsg(e)); }
    setBusy(false);
  };
  const signup = mode === 'signup';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.orange }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={goBack} hitSlop={12} style={{ alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 6 }}>
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>←</Text>
          </TouchableOpacity>
          <Text style={st.title}>Bharat Kumbh</Text>
          <Text style={st.sub}>Mahakumbh Nashik 2027</Text>
          <Text style={st.sel}>{t('selectRole')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
            {ROLES.map((r) => {
              const on = role === r.key; const dis = signup && r.key !== 'pilgrim';
              return (
                <TouchableOpacity key={r.key} disabled={dis} onPress={() => setRole(r.key)} style={[st.role, on && { backgroundColor: colors.card }, dis && { opacity: 0.4 }]}>
                  <Text style={{ fontSize: 30 }}>{r.icon}</Text>
                  <Text style={[st.roleTxt, on && { color: colors.brown }]} numberOfLines={2}>{t(r.label)}</Text>
                </TouchableOpacity>);
            })}
          </View>
          <View style={st.card}>
            <Text style={st.cardTitle}>{signup ? t('createAccount') : 'Login'}</Text>
            {signup ? <Field label={t('fullName')} value={name} onChangeText={setName} placeholder={t('fullName')} /> : null}
            <Field label={t('emailOrId')} value={email} onChangeText={setEmail} placeholder="email or user id" autoCapitalize="none" keyboardType="email-address" />
            <View>
              <Field label={t('password')} value={password} onChangeText={setPassword} placeholder="Enter password" secureTextEntry={!show} autoCapitalize="none" />
              <TouchableOpacity onPress={() => setShow(!show)} style={{ position: 'absolute', right: 12, top: 28 }}><Text style={{ fontSize: 20 }}>{show ? '🙈' : '🦁'}</Text></TouchableOpacity>
            </View>
            <Btn title={signup ? t('createAccount') : t('login')} onPress={submit} loading={busy} color={colors.orangeDark} />
            {role === 'pilgrim' && !signup ? (
              <TouchableOpacity onPress={guest} style={{ marginTop: 14 }}><Text style={st.link}>{t('guest')}</Text></TouchableOpacity>) : null}
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />
            <TouchableOpacity onPress={() => { setMode(signup ? 'login' : 'signup'); setRole('pilgrim'); }}>
              <Text style={st.link}>{signup ? t('haveAccount') : t('signup')}</Text>
            </TouchableOpacity>
          </View>
          <Text style={st.wel}>{t('welcome')}</Text>
          <View style={st.note}><Text style={{ textAlign: 'center', color: '#222', fontSize: 13 }}>{t('welcomeText')}</Text></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const st = makeStyles(() => ({
  title: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 10 },
  sub: { color: colors.soft2, textAlign: 'center', fontSize: 12, marginBottom: 18 },
  sel: { color: '#fff', textAlign: 'center', marginBottom: 8, fontSize: 12 },
  role: { flex: 1, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 14, alignItems: 'center', paddingVertical: 12 },
  roleTxt: { color: '#fff', fontSize: 11, fontWeight: '700', marginTop: 4, textAlign: 'center' },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 18, ...shadow },
  cardTitle: { textAlign: 'center', fontSize: 18, fontWeight: '800', color: colors.brown, marginBottom: 12 },
  link: { textAlign: 'center', color: colors.brown, fontWeight: '700' },
  wel: { color: '#fff', textAlign: 'center', fontWeight: '800', fontSize: 16, marginTop: 20, marginBottom: 8 },
  note: { backgroundColor: colors.soft2, borderRadius: 10, padding: 12 },
}));