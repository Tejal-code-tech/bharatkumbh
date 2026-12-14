import React, { useState } from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import { Text } from '../../components/T';
import { useNavigation } from '@react-navigation/native';
import { Screen, BackHeader, Card, H2, Chips, Circle, Muted, Loading, Empty, ErrorText, useFetch, fmtDate } from '../../components/ui';
import { DESTINATIONS } from '../../data';
import { colors } from '../../theme';

export const RegRow = ({ r, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10, marginBottom: 10, backgroundColor: '#fff' }}>
    <Circle icon="📱" size={42} bg={colors.blue} />
    <View style={{ flex: 1 }}>
      <Text style={{ fontWeight: '800', color: colors.brown }}>{r.destination}</Text>
      <Muted>Group: {r.groupSize} • Entry: {r.entryPoint}</Muted>
      {onPress && r.contactPhone ? <Muted>Contact: {r.contactName ? `${r.contactName} (${r.contactPhone})` : r.contactPhone}</Muted> : null}
      <Muted>{fmtDate(r.createdAt)}</Muted>
    </View>
  </TouchableOpacity>
);
export default function Registrations() {
  const nav = useNavigation();
  const [dest, setDest] = useState('All');
  const all = useFetch('/registrations');
  const list = (all.data || []).filter((r) => dest === 'All' || r.destination === dest);
  const count = (d) => (all.data || []).filter((r) => r.destination === d).length;
  return (
    <Screen header={<BackHeader title="QR Registrations" icon="📱" />} onRefresh={all.reload}>
      <Card>
        <H2>Filter by Destination</H2>
        <Chips value={dest} onChange={setDest} options={[{ key: 'All', label: `All (${(all.data || []).length})` }, ...DESTINATIONS.map((d) => ({ key: d, label: `${d} (${count(d)})` }))]} />
      </Card>
      <ErrorText msg={all.error} onRetry={all.reload} />
      {all.loading ? <Loading /> : !list.length ? <Empty text="No registrations found" /> : (
        <Card>{list.map((r) => <RegRow key={r._id} r={r} onPress={() => nav.navigate('RegistrationDetails', { id: r._id })} />)}</Card>)}
    </Screen>
  );
}
