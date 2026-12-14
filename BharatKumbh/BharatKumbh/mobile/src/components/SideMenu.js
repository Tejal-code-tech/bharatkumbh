import React, { useEffect, useRef } from 'react';
import { Modal, View, TouchableOpacity, Animated, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Text } from './T';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { navRef } from '../navigation/ref';
import { sendSOS } from '../sos';
import { colors, makeStyles } from '../theme';

const W = Math.min(Dimensions.get('window').width * 0.72, 300);
const ITEMS = [
  { key: 'home', icon: '🏠', go: 'Home', tab: true }, { key: 'navigation', icon: '🧭', go: 'Navigate', tab: true }, { key: 'medicalTab', icon: '🏥', go: 'Medical', tab: true },
  { key: 'profile', icon: '👤', go: 'Profile' }, { key: 'sos', icon: '❗', sos: true }, { key: 'assistant', icon: '💬', go: 'Assistant', tab: true },
  { key: 'qr', icon: '🔳', go: 'QRCheckin' }, { key: 'lostFound', icon: '🔎', go: 'LostFoundForm' }, { key: 'about', icon: 'ℹ️', go: 'About' },
];
export default function SideMenu() {
  const { menuOpen, setMenuOpen, t, user } = useApp();
  const x = useRef(new Animated.Value(-W)).current;
  useEffect(() => { Animated.timing(x, { toValue: menuOpen ? 0 : -W, duration: 220, useNativeDriver: true }).start(); }, [menuOpen]);
  if (!user || user.role !== 'pilgrim') return null;
  const go = (it) => {
    setMenuOpen(false);
    if (it.sos) return sendSOS(t);
    setTimeout(() => {
      if (!navRef.isReady()) return;
      it.tab ? navRef.navigate('PilgrimTabs', { screen: it.go }) : navRef.navigate(it.go);
    }, 150);
  };
  return (
    <Modal visible={menuOpen} transparent animationType="none" onRequestClose={() => setMenuOpen(false)}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <Animated.View style={[st.panel, { width: W, transform: [{ translateX: x }] }]}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={{ alignItems: 'center', paddingVertical: 20 }}>
              <View style={st.logo}><Text style={{ fontSize: 28 }}>🪷</Text></View>
              <Text style={{ fontSize: 24, fontWeight: '800', color: colors.brown, marginTop: 8 }}>BharatKumbh</Text>
              <Text style={{ color: colors.brown, fontSize: 12 }}>Maha Kumbh Nashik 2027</Text>
            </View>
            <View style={st.list}>
              {ITEMS.map((it) => (
                <TouchableOpacity key={it.key} style={st.row} onPress={() => go(it)}>
                  <Text style={{ fontSize: 20, width: 34 }}>{it.icon}</Text>
                  <Text style={{ color: colors.brown, fontWeight: '700', fontSize: 15 }}>{t(it.key)}</Text>
                </TouchableOpacity>))}
            </View>
            <Text style={{ textAlign: 'center', color: colors.brown, fontSize: 11, position: 'absolute', bottom: 20, alignSelf: 'center' }}>Safe • Informed • Memorable</Text>
          </SafeAreaView>
        </Animated.View>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={() => setMenuOpen(false)} />
      </View>
    </Modal>
  );
}
const st = makeStyles(() => ({
  panel: { backgroundColor: colors.menu, borderTopRightRadius: 28, borderBottomRightRadius: 28 },
  logo: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.soft2, alignItems: 'center', justifyContent: 'center' },
  list: { backgroundColor: 'rgba(255,255,255,0.35)', marginHorizontal: 10, borderRadius: 20, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14 },
}));
