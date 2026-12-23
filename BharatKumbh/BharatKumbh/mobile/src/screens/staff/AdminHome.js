import React, { useCallback } from 'react';
import { View } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Screen, DashHeader, Stat, Btn, Card, H2, Muted, Loading, ErrorText, useFetch } from '../../components/ui';
import { RegRow } from './Registrations';
import { Text } from 'react-native';
import { colors } from '../../theme';
import MissingPersons from '../../components/MissingPersons';

const QS = ({ label, value, bg }) => (
  <View style={{ width: '48%', backgroundColor: bg, borderRadius: 12, padding: 12, marginBottom: 8 }}>
    <Muted>{label}</Muted><Text style={{ fontSize: 22, fontWeight: '800', color: colors.brown }}>{value}</Text></View>);
export default function AdminHome() {
  const nav = useNavigation();
  const { data: s, loading, error, reload } = useFetch('/stats');
  // auto-refresh the numbers every 15 seconds while this screen is open
  useFocusEffect(useCallback(() => { const id = setInterval(reload, 15000); return () => clearInterval(id); }, [reload]));
  return (
    <Screen header={<DashHeader icon="🔱" title="Admin Dashboard" subtitle="Administration Panel" bg={colors.blue} />} onRefresh={reload}>
      <ErrorText msg={error} onRetry={reload} />
      {loading || !s ? <Loading /> : (
        <>
          <H2 style={{ marginTop: 14 }}>Dashboard Overview</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <Stat icon="📱" value={s.registeredPilgrims} label="Registered Pilgrims" bg={colors.blue} onPress={() => nav.navigate('Registrations')} />
            <Stat icon="📊" value={s.totalRegistrations} label="Total Registrations" bg="#A855F7" onPress={() => nav.navigate('Registrations')} />
            <Stat icon="🔍" value={s.lostFound} label="Lost & Found" bg="#CA8A04" onPress={() => nav.navigate('AdminLostFound')} />
            <Stat icon="🏥" value={s.medicalEmergencies} label="Medical Emergencies" bg="#F87171" onPress={() => nav.navigate('Emergency')} />
          </View>
          <Btn title="👥 Crowd Update & Capacity" onPress={() => nav.navigate('CrowdUpdate')} style={{ marginBottom: 12 }} />
          <MissingPersons inset={0} />
          <Card>
            <H2>Recent Activity</H2>
            {(s.recentRegistrations || []).map((r) => <RegRow key={r._id} r={r} onPress={() => nav.navigate('RegistrationDetails', { id: r._id })} />)}
            {!(s.recentRegistrations || []).length ? <Muted>No recent activity</Muted> : null}
          </Card>
          <Card>
            <H2>Quick Statistics</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <QS label="Total Users" value={s.totalUsers} bg={colors.soft} /><QS label="Volunteer" value={s.volunteers} bg="#DCFCE7" />
              <QS label="Medical Staff" value={s.medicalStaff} bg="#FEE2E2" /><QS label="Resolved SOS" value={s.resolvedSOS} bg="#DCFCE7" />
            </View>
          </Card>
        </>)}
    </Screen>
  );
}