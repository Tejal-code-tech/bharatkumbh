import React, { useCallback, useState } from 'react';
import { View, TouchableOpacity, TextInput, ScrollView, StyleSheet, ActivityIndicator, RefreshControl, Linking, Image, Text as RNText } from 'react-native';
import { Text } from './T';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import api, { errMsg } from '../api';
import { colors, shadow, makeStyles } from '../theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { trText } from '../i18n';

export const fmtDate = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return x.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' +
    x.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase();
};
export const call = (p) => Linking.openURL(`tel:${p}`);
export const sms = (p) => Linking.openURL(`sms:${p}`);
export const openMaps = (lat, lng) => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);

// GET + refetch on focus + pull to refresh
export function useFetch(path, params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const key = JSON.stringify(params || {});
  const load = useCallback(async () => {
    try { setError(null); const r = await api.get(path, { params }); setData(r.data); }
    catch (e) { setError(errMsg(e)); }
    setLoading(false);
  }, [path, key]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  return { data, loading, error, reload: load };
}

export function Screen({ children, header, onRefresh, refreshing, pad = true }) {
  return (
    <LinearGradient colors={colors.bgGradient || [colors.bg, colors.bg]} style={{ flex: 1 }}>
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      {header}
      <ScrollView
        contentContainerStyle={{ padding: pad ? 14 : 0, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.orange} /> : undefined}>
        {children}
      </ScrollView>
    </SafeAreaView>
    </LinearGradient>
  );
}
export const Card = ({ children, style, onPress }) =>
  onPress ? <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[s.card, style]}>{children}</TouchableOpacity> : <View style={[s.card, style]}>{children}</View>;
export const H2 = ({ children, style }) => <Text style={[s.h2, style]}>{children}</Text>;
export const Txt = ({ children, style, ...p }) => <Text style={[{ color: colors.text, fontSize: 14 }, style]} {...p}>{children}</Text>;
export const Muted = ({ children, style }) => <Text style={[{ color: colors.muted, fontSize: 12 }, style]}>{children}</Text>;
export const Empty = ({ text = 'No items found' }) => <Card><Text style={{ textAlign: 'center', color: colors.text, padding: 6 }}>{text}</Text></Card>;
export const Loading = () => <ActivityIndicator color={colors.orange} style={{ marginVertical: 24 }} />;
export const ErrorText = ({ msg, onRetry }) => msg ? (
  <Card><Text style={{ color: colors.red, textAlign: 'center' }}>{msg}</Text>
    {onRetry ? <TouchableOpacity onPress={onRetry}><Text style={{ color: colors.blue, textAlign: 'center', marginTop: 8, fontWeight: '700' }}>Retry</Text></TouchableOpacity> : null}</Card>) : null;

export const Chips = ({ options, value, onChange, active = colors.orange }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
    {options.map((o) => {
      const k = typeof o === 'string' ? o : o.key; const label = typeof o === 'string' ? o : o.label; const on = value === k;
      // Emoji and name are drawn as two separate texts: an emoji + Hindi/Marathi letters in ONE text can get the name clipped on some Android phones
      const m = String(label).match(/^([^A-Za-z0-9\s]+)\s+(.*)$/);
      const icon = m ? m[1] : null; const name = m ? m[2] : label;
      return (
        <TouchableOpacity key={k} onPress={() => onChange(k)} style={[s.chip, { flexDirection: 'row', alignItems: 'center' }, on && { backgroundColor: active }]}>
          {icon ? <RNText style={[s.chipTxt, { marginRight: 5 }]}>{icon}</RNText> : null}
          <Text style={[s.chipTxt, on && { color: '#fff' }]}>{name}</Text>
        </TouchableOpacity>);
    })}
  </View>
);
export const Btn = ({ title, onPress, color, small, loading, disabled, style }) => {
  const grad = !color || color === colors.orange; // default (primary) buttons use the gradient
  const base = small ? s.btnSm : s.btn;
  const inner = loading ? <ActivityIndicator color="#fff" /> : <Text style={[s.btnTxt, small && { fontSize: 12 }]}>{title}</Text>;
  return (
    <TouchableOpacity disabled={disabled || loading} onPress={onPress} activeOpacity={0.85} style={[{ opacity: disabled ? 0.5 : 1 }, style]}>
      {grad ? (
        <LinearGradient colors={colors.btnGradient || [colors.orangeDark, colors.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={base}>{inner}</LinearGradient>
      ) : (
        <View style={[base, { backgroundColor: color }]}>{inner}</View>
      )}
    </TouchableOpacity>
  );
};
export const Field = ({ label, required, style, placeholder, ...p }) => {
  const { lang } = useApp();
  return (
    <View style={[s.field, style && style.flex ? { flex: style.flex } : null]}>
      {label ? <Text style={s.label}>{label}{required ? ' *' : ''}</Text> : null}
      <TextInput placeholderTextColor={colors.hint} placeholder={trText(lang, placeholder)} style={[s.input, style]} {...p} />
    </View>
  );
};
export const Badge = ({ text, color = colors.amber, textColor = '#fff' }) => (
  <View style={{ backgroundColor: color, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}>
    <Text style={{ color: textColor, fontSize: 11, fontWeight: '700' }}>{text}</Text>
  </View>
);
export const Circle = ({ icon, size = 44, bg = colors.gold, fs }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ fontSize: fs || size * 0.45 }}>{icon}</Text>
  </View>
);
export const KV = ({ k, v, vColor }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: 12 }}>
    <Text style={{ color: colors.text }}>{k}</Text>
    <Text style={{ color: vColor || colors.brown, fontWeight: '700', flexShrink: 1, textAlign: 'right' }}>{v}</Text>
  </View>
);
export const Photos = ({ list }) => (list && list.length ? (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
    {list.map((p, i) => <Image key={i} source={{ uri: p }} style={{ width: 110, height: 110, borderRadius: 10, backgroundColor: '#F3F4F6' }} />)}
  </View>) : <Muted>No photos</Muted>);

// Orange top bar with hamburger (pilgrim screens)
export function AppHeader({ title }) {
  const { setMenuOpen } = useApp();
  return (
    <LinearGradient colors={colors.headerGradient || [colors.orange, colors.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.appHeader}>
      <TouchableOpacity onPress={() => setMenuOpen(true)} hitSlop={12}><Text style={{ color: '#fff', fontSize: 24 }}>☰</Text></TouchableOpacity>
      <Text style={s.appHeaderTitle}>{title}</Text>
    </LinearGradient>
  );
}
// "<- Title [icon]" card used by staff sub-screens
export function BackHeader({ title, icon = '📋' }) {
  const nav = useNavigation();
  return (
    <View style={[s.card, s.headerCard, { margin: 12, marginBottom: 0 }]}>
      <TouchableOpacity onPress={() => (nav.canGoBack() ? nav.goBack() : nav.navigate('Home'))} style={s.backBtn}><Text style={{ fontSize: 18, color: colors.brown }}>←</Text></TouchableOpacity>
      <Text style={s.headerTitle}>{title}</Text>
      <Circle icon={icon} size={38} />
    </View>
  );
}
// Dashboard header with big round icon and profile button
export function DashHeader({ icon, title, subtitle, bg }) {
  const nav = useNavigation();
  return (
    <View style={[s.card, { margin: 12, marginBottom: 0, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
      <Circle icon={icon} size={54} bg={bg} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.brown }}>{title}</Text>
        <Muted>{subtitle}</Muted>
      </View>
      <TouchableOpacity onPress={() => nav.navigate('Profile')} style={s.backBtn}><Text style={{ fontSize: 18 }}>👤</Text></TouchableOpacity>
    </View>
  );
}
export const Stat = ({ icon, value, label, bg, onPress, width = '48%' }) => (
  <TouchableOpacity activeOpacity={onPress ? 0.8 : 1} onPress={onPress} style={[s.card, { width, alignItems: 'center', paddingVertical: 14, marginBottom: 10, borderColor: colors.amber, borderWidth: 1 }]}>
    <Circle icon={icon} size={42} bg={bg} />
    <Text style={{ fontSize: 24, fontWeight: '800', color: colors.brown, marginTop: 6 }}>{value}</Text>
    <Muted style={{ textAlign: 'center' }}>{label}</Muted>
  </TouchableOpacity>
);
export const crowdColor = (p) => (p >= 80 ? colors.red : p >= 70 ? '#EF4444' : p >= 50 ? colors.amber : '#EAB308');

const s = makeStyles(() => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: { backgroundColor: colors.card, borderRadius: 18, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border, ...shadow },
  h2: { fontSize: 17, fontWeight: '800', color: colors.brown, marginBottom: 10 },
  chip: { backgroundColor: colors.chip, borderRadius: 18, paddingHorizontal: 13, paddingVertical: 7 },
  chipTxt: { color: colors.brown, fontSize: 12, fontWeight: '600' },
  btn: { borderRadius: 25, paddingVertical: 14, alignItems: 'center', marginTop: 8, ...shadow },
  btnSm: { borderRadius: 16, paddingVertical: 7, paddingHorizontal: 14, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
  field: { marginBottom: 10 },
  label: { color: colors.brown, fontWeight: '700', fontSize: 12, marginBottom: 4 },
  input: { backgroundColor: colors.soft, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, fontSize: 14 },
  appHeader: { backgroundColor: colors.orange, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 28 },
  appHeaderTitle: { color: '#fff', fontWeight: '800', fontSize: 17 },
  headerCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: colors.brown },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
}));