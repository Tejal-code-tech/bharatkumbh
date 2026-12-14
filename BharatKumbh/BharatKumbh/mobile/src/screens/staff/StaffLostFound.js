import React, { useState } from 'react';
import { View, Alert, TouchableOpacity } from 'react-native';
import { Text } from '../../components/T';
import { useNavigation } from '@react-navigation/native';
import { Screen, BackHeader, Card, H2, Chips, Btn, Field, Loading, Empty, ErrorText, Muted, Circle, Badge, useFetch, fmtDate } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

// Used by volunteers (Lost tab: Add Entry + Match) and by admin (search + details)
export default function StaffLostFound() {
  const { user } = useApp(); const nav = useNavigation();
  const vol = user.role === 'volunteer';
  const [f, setF] = useState('all'); const [q, setQ] = useState('');
  const params = {};
  if (['lost', 'found'].includes(f)) params.type = f;
  if (['open', 'matched'].includes(f)) params.status = f;
  if (q) params.search = q;
  const { data, loading, error, reload } = useFetch('/lostfound', params);
  const match = async (id) => { try { await api.patch(`/lostfound/${id}/match`); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); } };
  const opts = vol ? ['all', 'lost', 'found'] : ['all', 'lost', 'found', 'open', 'matched'];
  return (
    <Screen header={<BackHeader title="Lost & Found" icon="🔍" />} onRefresh={reload}>
      {vol ? (
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H2 style={{ marginBottom: 0 }}>Lost & Found Items</H2>
          <Btn small title="+ Add Entry" color={colors.blue} onPress={() => nav.navigate('LostFoundForm')} />
        </Card>) : (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 18 }}>🔍</Text>
          <Field style={{ flex: 1 }} placeholder="Search lost & found items..." value={q} onChangeText={setQ} />
        </Card>)}
      <Card>
        <H2>Filter Items</H2>
        <Chips value={f} onChange={setF} options={opts.map((k) => ({ key: k, label: k[0].toUpperCase() + k.slice(1) }))} />
      </Card>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : !(data || []).length ? <Empty text="No items found" /> : data.map((r) => (
        <Card key={r._id} onPress={() => nav.navigate('LostDetails', { id: r._id })} style={{ borderColor: r.type === 'found' ? '#86EFAC' : colors.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Circle icon={r.type === 'found' ? '👁️' : '🪔'} size={46} bg={r.type === 'found' ? colors.green : colors.amber} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: colors.brown }}>{r.itemName}</Text>
              <Muted>{r.description} • Status: {r.status}</Muted>
              <Muted>📍 {r.address}</Muted>
              <Muted>Reported by: {r.reportedBy} • {fmtDate(r.createdAt)}</Muted>
            </View>
            {r.status === 'open' ? <Btn small title="Mark Found" color={colors.green} onPress={() => match(r._id)} /> : <Badge text="Found / Matched" color={colors.green} />}
          </View>
        </Card>))}
    </Screen>
  );
}