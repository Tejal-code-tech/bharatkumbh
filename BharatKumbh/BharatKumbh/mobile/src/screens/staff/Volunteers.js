import React from 'react';
import { View, Alert } from 'react-native';
import { Text } from '../../components/T';
import { Screen, BackHeader, Card, H2, Circle, Muted, Btn, Loading, Empty, ErrorText, useFetch } from '../../components/ui';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

export default function Volunteers() {
  const { data, loading, error, reload } = useFetch('/volunteers');
  const toggle = async (v) => { try { await api.patch(`/volunteers/${v._id}/active`, { active: !v.active }); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); } };
  return (
    <Screen header={<BackHeader title="Volunteers" icon="🤝" />} onRefresh={reload}>
      <Card><H2>Volunteer Management</H2><Muted>Total Volunteers: {(data || []).length}</Muted></Card>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : !(data || []).length ? <Empty text="No volunteers" /> : data.map((v) => (
        <Card key={v._id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Circle icon="🤝" size={46} bg={colors.green} />
          <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: colors.brown }}>{v.name}</Text><Muted>{v.email}</Muted><Muted>Status: {v.active ? 'Active' : 'Inactive'}</Muted></View>
          <Btn small title={v.active ? 'Deactivate' : 'Activate'} color={v.active ? colors.red : colors.green} onPress={() => toggle(v)} />
        </Card>))}
    </Screen>
  );
}
