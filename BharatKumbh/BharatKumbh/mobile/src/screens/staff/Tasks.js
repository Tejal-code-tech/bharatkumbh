import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, BackHeader, Card, H2, Chips, Btn, Loading, Empty, ErrorText, useFetch } from '../../components/ui';
import { TaskCard } from './VolHome';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

export default function Tasks() {
  const [f, setF] = useState('all');
  const { data, loading, error, reload } = useFetch('/sos', { mine: 'true' });
  const list = (data || []).filter((s) =>
    f === 'all' ? true : f === 'assigned' ? s.status === 'acknowledged' && !s.taskStarted : f === 'progress' ? s.status === 'acknowledged' && s.taskStarted : s.status === 'resolved');
  const act = async (id, a) => { try { await api.patch(`/sos/${id}/${a}`); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); } };
  return (
    <Screen header={<BackHeader title="Volunteer Tasks" icon="📋" />} onRefresh={reload}>
      <Card>
        <H2>Filter Tasks</H2>
        <Chips value={f} onChange={setF} options={[{ key: 'all', label: 'All' }, { key: 'assigned', label: 'Assigned' }, { key: 'progress', label: 'In Progress' }, { key: 'done', label: 'Completed' }]} />
      </Card>
      <ErrorText msg={error} onRetry={reload} />
      <Card>
        {loading ? <Loading /> : !list.length ? <Empty text="No tasks found" /> : list.map((s) => (
          <TaskCard key={s._id} s={s} right={s.status === 'resolved' ? null : (
            <>
              {!s.taskStarted ? <Btn small title="Start" color={colors.blue} onPress={() => act(s._id, 'start')} style={{ marginRight: 4 }} /> : null}
              <Btn small title="Resolve" color={colors.green} onPress={() => act(s._id, 'resolve')} />
            </>)} />))}
      </Card>
    </Screen>
  );
}
