import React, { useCallback } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/T';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Screen, DashHeader, Stat, Btn, Card, H2, Circle, Muted, Badge, Loading, ErrorText, useFetch } from '../../components/ui';
import { colors } from '../../theme';
import MissingPersons from '../../components/MissingPersons';

export const TaskCard = ({ s, right }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10, marginBottom: 10, backgroundColor: '#fff', gap: 10 }}>
    <Circle icon="📋" size={44} bg={colors.red} />
    <View style={{ flex: 1 }}>
      <Text style={{ fontWeight: '800', color: colors.brown }}>Task</Text>
      <Muted>Priority: {s.priority} • Status: {s.status}</Muted>
      <Muted>{s.message}</Muted>
      {s.location?.lat ? <Muted>Location: {s.location.lat}, {s.location.lng}</Muted> : null}
    </View>
    {right}
  </View>
);
export default function VolHome() {
  const nav = useNavigation();
  const stats = useFetch('/stats'); const mine = useFetch('/sos', { mine: 'true' });
  useFocusEffect(useCallback(() => { const id = setInterval(() => { stats.reload(); mine.reload(); }, 15000); return () => clearInterval(id); }, [stats.reload, mine.reload]));
  const st = stats.data || {};
  const tasks = (mine.data || []).filter((x) => x.status !== 'resolved');
  return (
    <Screen header={<DashHeader icon="🤝" title="Volunteer Dashboard" subtitle="Service & Support" bg={colors.green} />}
      onRefresh={() => { stats.reload(); mine.reload(); }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 12 }}>
        <Stat icon="🚨" value={st.pendingSOS ?? '-'} label="Pending SOS" bg={colors.red} onPress={() => nav.navigate('SOS')} />
        <Stat icon="📋" value={st.myTasks ?? '-'} label="My Tasks" bg={colors.blue} onPress={() => nav.navigate('Tasks')} />
        <Stat icon="🔍" value={st.lostFound ?? '-'} label="Lost/Found" bg="#CA8A04" onPress={() => nav.navigate('Lost')} />
      </View>
      <ErrorText msg={stats.error} onRetry={stats.reload} />
      <Btn title="👥 Update Crowd Count" onPress={() => nav.navigate('CrowdUpdate')} style={{ marginBottom: 12 }} />
      <MissingPersons inset={0} />
      <Card>
        <H2>My Assigned Tasks</H2>
        {mine.loading ? <Loading /> : tasks.length ? tasks.map((s) => <TaskCard key={s._id} s={s} />) : <Muted style={{ textAlign: 'center' }}>No tasks assigned yet. Accept an SOS alert to get started.</Muted>}
      </Card>
    </Screen>
  );
}