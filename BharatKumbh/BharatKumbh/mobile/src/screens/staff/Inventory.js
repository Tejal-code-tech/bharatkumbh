import React from 'react';
import { View, Alert, TouchableOpacity } from 'react-native';
import { Text } from '../../components/T';
import { Screen, BackHeader, Card, H2, Circle, Muted, Loading, ErrorText, useFetch } from '../../components/ui';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

export default function Inventory() {
  const { data, loading, error, reload } = useFetch('/inventory');
  const adj = async (it, d) => { try { await api.patch(`/inventory/${it._id}`, { quantity: Math.max(0, it.quantity + d) }); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); } };
  return (
    <Screen header={<BackHeader title="Medical Inventory" icon="💊" />} onRefresh={reload}>
      <Card>
        <H2>Inventory Items</H2>
        <ErrorText msg={error} onRetry={reload} />
        {loading ? <Loading /> : (data || []).map((it) => (
          <View key={it._id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10, marginBottom: 10, backgroundColor: '#fff' }}>
            <Circle icon="💊" size={44} bg="#EF4444" />
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: colors.brown }}>{it.name}</Text><Muted>Quantity: {it.quantity} {it.unit}</Muted></View>
            <TouchableOpacity onPress={() => adj(it, -5)} style={{ padding: 8 }}><Text style={{ fontSize: 18 }}>➖</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => adj(it, 5)} style={{ padding: 8 }}><Text style={{ fontSize: 18 }}>➕</Text></TouchableOpacity>
            <Circle icon={it.low ? '⚠️' : '✓'} size={34} bg={it.low ? colors.red : colors.green} />
          </View>))}
      </Card>
    </Screen>
  );
}
