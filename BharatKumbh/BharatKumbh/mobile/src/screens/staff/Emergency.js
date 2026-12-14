import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/T';
import { useNavigation } from '@react-navigation/native';
import { Screen, BackHeader, Card, H2, Chips, Circle, Muted, Badge, Loading, Empty, ErrorText, useFetch, fmtDate } from '../../components/ui';
import { colors } from '../../theme';

export default function Emergency() {
  const nav = useNavigation();
  const [f, setF] = useState('all');
  const params = f === 'pending' ? { status: 'pending' } : f === 'critical' || f === 'high' ? { priority: f } : {};
  const { data, loading, error, reload } = useFetch('/sos', params);
  return (
    <Screen header={<BackHeader title="Emergency" icon="🚨" />} onRefresh={reload}>
      <Card><H2>Filter Emergencies</H2>
        <Chips value={f} onChange={setF} options={[{ key: 'all', label: 'All' }, { key: 'pending', label: 'Pending' }, { key: 'critical', label: 'Critical' }, { key: 'high', label: 'High' }]} /></Card>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : !(data || []).length ? <Empty text="No emergencies" /> : data.map((s) => (
        <Card key={s._id} onPress={() => nav.navigate('EmergencyDetails', { id: s._id })} style={{ borderColor: s.status === 'resolved' ? '#86EFAC' : '#FCA5A5', borderWidth: 1.5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Circle icon="🚨" size={46} bg={colors.red} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontWeight: '800', color: colors.brown }}>{s.priority[0].toUpperCase() + s.priority.slice(1)} Priority Alert</Text>
                <Badge text={s.status[0].toUpperCase() + s.status.slice(1)} color={s.status === 'resolved' ? '#D1FAE5' : '#FEF3C7'} textColor={s.status === 'resolved' ? '#047857' : '#B45309'} />
              </View>
              <Muted>{s.message}</Muted>
              {s.location?.lat ? <Muted>📍 {s.location.lat.toFixed(4)}, {s.location.lng.toFixed(4)}</Muted> : null}
              <Muted>{fmtDate(s.createdAt)}</Muted>
            </View>
            <Text style={{ fontSize: 18 }}>➡️</Text>
          </View>
        </Card>))}
    </Screen>
  );
}
