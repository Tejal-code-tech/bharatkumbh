import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, BackHeader, Card, H2, Chips, Btn, Loading, Empty, ErrorText, useFetch } from '../../components/ui';
import { CaseRow } from './MedHome';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

export default function Cases() {
  const [f, setF] = useState('all');
  const { data, loading, error, reload } = useFetch('/medical');
  const list = (data || []).filter((c) => f === 'all' || (f === 'in_progress' ? c.status === 'in_progress' : c.status === 'resolved'));
  const set = async (id, status) => { try { await api.patch(`/medical/${id}/status`, { status }); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); } };
  return (
    <Screen header={<BackHeader title="Medical Cases" icon="📋" />} onRefresh={reload}>
      <Card><H2>Filter Cases</H2>
        <Chips value={f} onChange={setF} options={[{ key: 'all', label: 'All' }, { key: 'in_progress', label: 'In Progress' }, { key: 'resolved', label: 'Resolved' }]} /></Card>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : !list.length ? <Empty text="No cases found" /> : <Card>{list.map((c) => (
        <CaseRow key={c._id} c={c} right={c.status === 'resolved' ? null : (
          <>
            {c.status === 'pending' ? <Btn small title="Start" color={colors.blue} onPress={() => set(c._id, 'in_progress')} style={{ marginRight: 4 }} /> : null}
            <Btn small title="Resolve" color={colors.green} onPress={() => set(c._id, 'resolved')} />
          </>)} />))}</Card>}
    </Screen>
  );
}
