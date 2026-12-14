import React from 'react';
import { View, TouchableOpacity, Text as RNText } from 'react-native';
import { Text } from '../components/T';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { THEMES } from '../theme';
import { LANGS } from '../i18n';
import { Card, H2, KV, Circle, Btn, Screen, BackHeader } from '../components/ui';
import { colors } from '../theme';

const ROLE = {
  admin: { label: 'Admin', icon: '🔱', bg: colors.blue }, volunteer: { label: 'Volunteer', icon: '🤝', bg: colors.green },
  medical: { label: 'Medical Team', icon: '🚑', bg: '#F87171' }, pilgrim: { label: 'User', icon: '👤', bg: colors.gold },
};
export default function Profile() {
  const { user, signOut, t, lang, setLang, theme, setTheme } = useApp();
  const r = ROLE[user.role] || ROLE.pilgrim;
  return (
    <Screen header={<BackHeader title={t('profile')} icon="👤" />}>
      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Circle icon={r.icon} size={64} bg={r.bg} />
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.brown, marginTop: 12 }}>{user.name}</Text>
        <Text style={{ color: colors.text, marginTop: 8 }}>{r.label}</Text>
      </Card>
      <Card>
        <H2>Profile Details</H2>
        <KV k="Name:" v={user.name} />
        {user.role !== 'pilgrim' || !user.guest ? <KV k="Email/Phone:" v={user.email} /> : null}
        <KV k="Role:" v={r.label} />
      </Card>
      <Card>
        <H2>{t('Language')}</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {LANGS.map((l) => (
            <TouchableOpacity key={l.code} onPress={() => setLang(l.code)} style={{ backgroundColor: lang === l.code ? colors.orange : colors.chip, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text style={{ color: lang === l.code ? '#fff' : colors.brown, fontWeight: '700' }}>{l.native}</Text>
            </TouchableOpacity>))}
        </View>
      </Card>
      <Card>
        <H2>{t('Theme')}</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          {Object.entries(THEMES).map(([k, th]) => (
            <TouchableOpacity key={k} onPress={() => setTheme(k)} style={{ alignItems: 'center', width: 62 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: th.orange, alignItems: 'center', justifyContent: 'center', borderWidth: theme === k ? 3 : 0, borderColor: colors.brown }}>
                {theme === k ? <Text style={{ color: '#fff', fontWeight: '800' }}>✓</Text> : null}
              </View>
              <RNText style={{ fontSize: 10, color: colors.brown, marginTop: 4, textAlign: 'center' }}>{th.label}</RNText>
            </TouchableOpacity>))}
        </View>
      </Card>
      <Card>
        <H2>Profile Settings</H2>
        <Btn title={t('signOut')} color={colors.red} onPress={signOut} />
      </Card>
    </Screen>
  );
}
