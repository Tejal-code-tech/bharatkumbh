import React, { useCallback, useState } from 'react';
import { View, Alert } from 'react-native';
import { Text } from '../../components/T';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, BackHeader, Card, Field, Btn, Badge, Muted, Loading, ErrorText, useFetch, crowdColor } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

// Volunteers & admin: report how many people are at a place right now. Admin can also set capacity.
export default function CrowdUpdate() {
  const { user } = useApp();
  const admin = user.role === 'admin';
  const { data, loading, error, reload } = useFetch('/places');
  const [vals, setVals] = useState({});
  const set = (k, v) => setVals((p) => ({ ...p, [k]: v.replace(/\D/g, '') }));
  useFocusEffect(useCallback(() => { const id = setInterval(reload, 15000); return () => clearInterval(id); }, [reload]));

  const send = async (id, path, body) => {
    try { await api.patch(`/places/${id}/${path}`, body); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); }
  };
  return (
    <Screen header={<BackHeader title="Crowd Update" icon="👥" />} onRefresh={reload}>
      <Card><Muted>Enter the number of people at a place right now. Pilgrims see it in Navigation within seconds. A headcount stays valid for 2 hours.</Muted></Card>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : (data || []).map((p) => (
        <Card key={p._id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontWeight: '800', color: colors.brown, flex: 1 }}>{p.icon} {p.name}</Text>
            <Badge text={p.crowdPercent == null ? 'No data' : `${p.crowdLevel} (${p.crowdPercent}%)`} color={p.crowdPercent == null ? '#9CA3AF' : crowdColor(p.crowdPercent)} />
          </View>
          <Muted style={{ marginVertical: 4 }}>Current count: {p.liveCount == null ? '-' : p.liveCount} • Capacity: {p.capacity || '-'}</Muted>
          <View style={{ flexDirection: 'row', gap: 6, marginVertical: 6 }}>
            {[-100, -10, 10, 100].map((d) => (
              <Btn key={d} small title={d > 0 ? `+${d}` : `${d}`} color={d > 0 ? colors.green : colors.amber} onPress={() => send(p._id, 'count', { delta: d })} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <Field style={{ flex: 1 }} placeholder="Current count" keyboardType="number-pad" value={vals[p._id] || ''} onChangeText={(v) => set(p._id, v)} />
            <Btn small title="Set count" onPress={() => { if (!vals[p._id]) return Alert.alert('Enter a number'); send(p._id, 'count', { count: Number(vals[p._id]) }); set(p._id, ''); }} style={{ marginBottom: 10 }} />
          </View>
          {admin ? (
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
              <Field style={{ flex: 1 }} placeholder="Capacity (max people)" keyboardType="number-pad" value={vals['c' + p._id] || ''} onChangeText={(v) => set('c' + p._id, v)} />
              <Btn small title="Save capacity" color={colors.blue} onPress={() => { if (!vals['c' + p._id]) return Alert.alert('Enter a number'); send(p._id, 'capacity', { capacity: Number(vals['c' + p._id]) }); set('c' + p._id, ''); }} style={{ marginBottom: 10 }} />
            </View>
          ) : null}
        </Card>))}
    </Screen>
  );
}