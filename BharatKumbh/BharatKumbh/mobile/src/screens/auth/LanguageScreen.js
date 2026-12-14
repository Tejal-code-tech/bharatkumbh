import React, { useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, ScrollView, BackHandler } from 'react-native';
import { Text } from '../../components/T';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LANGS } from '../../i18n';
import { useApp } from '../../context/AppContext';
import { colors, shadow } from '../../theme';

// Shown after "Get Started". Picking a language switches the whole app to it and continues to login.
export default function LanguageScreen() {
  const { setLang, setStage } = useApp();
  const pick = async (code) => { await setLang(code); setStage('ready'); };
  // Back: language screen -> intro video screen
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setStage('intro'); return true; });
    return () => sub.remove();
  }, []);
  return (
    <LinearGradient colors={colors.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <TouchableOpacity onPress={() => setStage('intro')} hitSlop={12} style={{ position: 'absolute', top: 14, left: 16, zIndex: 5, paddingHorizontal: 6 }}>
          <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>←</Text>
        </TouchableOpacity>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}>
          <View style={{ alignItems: 'center', marginBottom: 28 }}>
            <View style={st.logo}><Text style={{ fontSize: 40 }}>🔱</Text></View>
            <Text style={st.title}>Select Your Language</Text>
            <Text style={{ color: '#fff', fontSize: 13 }}>भाषा चुनें / भाषा निवडा</Text>
          </View>
          {LANGS.map((l) => (
            <TouchableOpacity key={l.code} style={st.opt} onPress={() => pick(l.code)} activeOpacity={0.85}>
              <Text style={{ fontSize: 30 }}>{l.flag}</Text>
              <View style={{ marginLeft: 14 }}>
                <Text style={{ color: colors.orangeDark, fontWeight: '800', fontSize: 18 }}>{l.native}</Text>
                <Text style={{ color: colors.brown, fontWeight: '600' }}>{l.name}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{l.sub}</Text>
              </View>
            </TouchableOpacity>))}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
const st = StyleSheet.create({
  logo: { width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 16, textShadowColor: 'rgba(0,0,0,0.25)', textShadowRadius: 4 },
  opt: { backgroundColor: 'rgba(255,252,248,0.97)', borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 14, ...shadow },
});