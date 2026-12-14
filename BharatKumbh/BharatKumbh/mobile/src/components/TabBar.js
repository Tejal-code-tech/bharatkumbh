import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from './T';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadow, makeStyles } from '../theme';
import { useApp } from '../context/AppContext';
import { sendSOS } from '../sos';

// config: { RouteName: { label: 'labelKey|text', icon: '🏠', letter?: 'H', sos?: true } }
export default function TabBar({ state, navigation, config, accent = colors.orange, letters }) {
  const insets = useSafeAreaInsets();
  const { t } = useApp();
  return (
    <View style={[st.wrap, { bottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((r, i) => {
        const c = config[r.name] || { label: r.name, icon: '•' };
        const on = state.index === i;
        const label = t(c.label) === c.label ? c.label : t(c.label);
        if (c.sos) {
          return (
            <TouchableOpacity key={r.key} onPress={() => sendSOS(t)} style={st.sosWrap} activeOpacity={0.8}>
              <View style={st.sos}><Text style={{ fontSize: 26 }}>🚨</Text></View>
            </TouchableOpacity>);
        }
        return (
          <TouchableOpacity key={r.key} onPress={() => navigation.navigate(r.name)} style={st.item}>
            <View style={[st.ico, on && { backgroundColor: accent }]}>
              <Text style={[{ fontSize: 17 }, on && letters && { color: '#fff', fontWeight: '800' }]}>{on && letters ? c.letter : c.icon}</Text>
            </View>
            <Text style={[st.lbl, on && { color: accent, fontWeight: '800' }]} numberOfLines={1}>{label}</Text>
          </TouchableOpacity>);
      })}
    </View>
  );
}
const st = makeStyles(() => ({
  wrap: { position: 'absolute', left: 10, right: 10, backgroundColor: colors.card, borderRadius: 22, flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderWidth: 1, borderColor: colors.border, ...shadow },
  item: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  ico: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  lbl: { fontSize: 10, color: colors.brown, marginTop: 1 },
  sosWrap: { flex: 1, alignItems: 'center', marginTop: -26 },
  sos: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.soft2, ...shadow },
}));
