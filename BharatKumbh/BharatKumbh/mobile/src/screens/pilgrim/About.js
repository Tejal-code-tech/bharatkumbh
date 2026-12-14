import React from 'react';
import { View, TouchableOpacity, Linking } from 'react-native';
import { Text } from '../../components/T';
import { Screen, AppHeader, Card, H2, Circle, Muted } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { TEAM } from '../../data';
import { colors } from '../../theme';

export default function About() {
  const { t } = useApp();
  return (
    <Screen header={<AppHeader title={t('about')} />}>
      <View style={{ alignItems: 'center', marginVertical: 8 }}>
        <Text style={{ fontSize: 30, fontWeight: '800', color: colors.orangeDark }}>BharatKumbh</Text>
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.brown, marginTop: 4 }}>About Us</Text>
        <Text style={{ textAlign: 'center', color: colors.brown, marginTop: 10, lineHeight: 21 }}>
          Welcome to BharatKumbh! This app is designed to help pilgrims, volunteers, and all visitors during the Maha Kumbh Nashik 2027. Here you can find information, navigation, emergency help, and more. Our mission is to make your Kumbh experience safe, informed, and memorable.
        </Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.orangeDark, marginTop: 18 }}>Our Team</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {TEAM.map((m) => (
          <Card key={m.name} style={{ width: '48%', alignItems: 'center' }}>
            <View style={{ width: 70, height: 70, borderRadius: 35, borderWidth: 2, borderColor: colors.orangeDark, backgroundColor: colors.soft2, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 30 }}>👤</Text></View>
            <Text style={{ fontWeight: '800', color: colors.brown, marginTop: 8, textAlign: 'center' }}>{m.name}</Text>
            <Muted>{m.role}</Muted>
            <TouchableOpacity onPress={() => Linking.openURL(m.linkedin)} style={{ marginTop: 8, backgroundColor: '#0A66C2', borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 }}>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>in</Text></TouchableOpacity>
          </Card>))}
      </View>
    </Screen>
  );
}
