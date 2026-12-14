import React from 'react';
import { View, Alert } from 'react-native';
import { Text } from '../../components/T';
import { useNavigation } from '@react-navigation/native';
import { Screen, BackHeader, Card, H2, KV, Circle, Muted, Btn, Loading, ErrorText, useFetch, openMaps, fmtDate } from '../../components/ui';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

export default function EmergencyDetails({ route }) {
  const nav = useNavigation();
  const { data: s, loading, error, reload } = useFetch(`/sos/${route.params.id}`);
  const resolve = async () => { try { await api.patch(`/sos/${s._id}/resolve`); reload(); Alert.alert('Resolved', 'Alert marked as resolved'); } catch (e) { Alert.alert('Failed', errMsg(e)); } };
  return (
    <Screen header={<BackHeader title="Emergency Details" icon="🚨" />} onRefresh={reload}>
      <ErrorText msg={error} onRetry={reload} />
      {loading || !s ? <Loading /> : (
        <>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Circle icon="🚨" size={56} bg={colors.red} />
            <View><Text style={{ fontSize: 18, fontWeight: '800', color: colors.brown }}>{s.priority[0].toUpperCase() + s.priority.slice(1)} Priority Alert</Text>
              <Text style={{ color: colors.amber, fontSize: 12 }}>Status: {s.status} • {fmtDate(s.createdAt)}</Text></View>
          </Card>
          <Card><H2>Message</H2><Text style={{ color: colors.text }}>{s.message}</Text></Card>
          {s.location?.lat ? (
            <Card><H2>Location</H2><KV k="Coordinates:" v={`${s.location.lat.toFixed(6)}, ${s.location.lng.toFixed(6)}`} />
              <Btn title="📍 Open in Maps" color={colors.blue} onPress={() => openMaps(s.location.lat, s.location.lng)} /></Card>) : null}
          <Card><H2>Alert Information</H2><KV k="Created On:" v={fmtDate(s.createdAt)} />
            <KV k="Priority:" v={s.priority[0].toUpperCase() + s.priority.slice(1)} vColor={colors.red} />
            <KV k="Status:" v={s.status[0].toUpperCase() + s.status.slice(1)} vColor={s.status === 'resolved' ? colors.green : colors.amber} /></Card>
          {s.status !== 'resolved' ? <Card><H2>Actions</H2><Btn title="✓ Resolve Alert" color={colors.green} onPress={resolve} /></Card> : null}
        </>)}
    </Screen>
  );
}
