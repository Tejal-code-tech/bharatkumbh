import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/T';
import { Screen, DashHeader, Card, H2, Chips, Circle, Muted, Badge, Loading, Empty, ErrorText, useFetch } from '../../components/ui';
import { colors } from '../../theme';

export const CaseRow = ({ c, right, showStatus }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10, marginBottom: 10, backgroundColor: '#fff' }}>
    <Circle icon="🚑" size={44} bg={colors.amber} />
    <View style={{ flex: 1 }}>
      <Text style={{ fontWeight: '800', color: colors.brown }}>{c.patientName}</Text>
      <Muted>{c.caseType} • {c.priority}{showStatus ? '' : ` • ${c.status.replace('_', ' ')}`}</Muted>
      <Muted>{c.issue}</Muted>
      {showStatus ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4, alignItems: 'center' }}>
          <Badge text={c.status.replace('_', ' ').toUpperCase()} color={c.status === 'resolved' ? '#D1FAE5' : '#FEF3C7'} textColor={c.status === 'resolved' ? '#047857' : '#B45309'} />
          <Muted>Age: {c.age}</Muted>
        </View>) : null}
    </View>
    {right}
  </View>
);
export default function MedHome() {
  const [f, setF] = useState('all');
  const { data, loading, error, reload } = useFetch('/medical');
  const all = data || [];
  const cnt = { all: all.length, pending: all.filter((c) => c.status === 'pending').length, active: all.filter((c) => c.status === 'in_progress').length, critical: all.filter((c) => c.priority === 'critical').length };
  const list = all.filter((c) => f === 'all' || (f === 'critical' ? c.priority === 'critical' : f === 'active' ? c.status === 'in_progress' : c.status === f));
  return (
    <Screen header={<DashHeader icon="🚑" title="Medical Dashboard" subtitle="Health & Care" bg="#F87171" />} onRefresh={reload}>
      <Card style={{ marginTop: 12 }}>
        <H2>Medical Cases</H2>
        <Chips value={f} onChange={setF} options={[{ key: 'all', label: `All (${cnt.all})` }, { key: 'pending', label: `Pending (${cnt.pending})` }, { key: 'active', label: `Active (${cnt.active})` }, { key: 'critical', label: `Critical (${cnt.critical})` }]} />
      </Card>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : !list.length ? <Empty text="No cases found" /> : <Card>{list.map((c) => <CaseRow key={c._id} c={c} showStatus />)}</Card>}
    </Screen>
  );
}
