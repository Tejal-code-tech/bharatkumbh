import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { Text } from '../../components/T';
import { Screen, BackHeader, Card, H2, Chips, Btn, Loading, Empty, ErrorText, Muted, Circle, useFetch, openMaps } from '../../components/ui';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

// Volunteer: SOS Alerts with Accept / Resolve
export default function SosList() {
  const [f, setF] = useState('all');
  const { data, loading, error, reload } = useFetch('/sos', f === 'all' ? {} : { status: f });
  const act = async (id, a) => { try { await api.patch(`/sos/${id}/${a}`); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); } };
  return (
    <Screen header={<BackHeader title="SOS Alerts" icon="🚨" />} onRefresh={reload}>
      <Card>
        <H2>Filter Alerts</H2>
        <Chips value={f} onChange={setF} options={[{ key: 'all', label: 'All' }, { key: 'pending', label: 'Pending' }, { key: 'acknowledged', label: 'Acknowledged' }, { key: 'resolved', label: 'Resolved' }]} />
      </Card>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : !(data || []).length ? <Empty text="No alerts found" /> : data.map((s) => (
        <Card key={s._id} onPress={() => s.location?.lat && openMaps(s.location.lat, s.location.lng)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Circle icon="🚨" size={46} bg={colors.red} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: colors.brown }}>SOS Alert</Text>
              <Muted>Priority: {s.priority} • Status: {s.status}</Muted>
              <Muted>{s.message}</Muted>
              {s.location?.lat ? <Muted>Location: {s.location.lat}, {s.location.lng}</Muted> : null}
            </View>
            {s.status === 'pending' ? <Btn small title="Accept" color={colors.blue} onPress={() => act(s._id, 'accept')} /> : null}
            {s.status === 'acknowledged' ? <Btn small title="Resolve" color={colors.green} onPress={() => act(s._id, 'resolve')} /> : null}
          </View>
        </Card>))}
    </Screen>
  );
}
