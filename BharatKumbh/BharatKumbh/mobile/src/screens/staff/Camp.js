import React from 'react';
import { Screen, BackHeader, Card, H2, KV, Loading, ErrorText, useFetch } from '../../components/ui';

export default function Camp() {
  const { data: c, loading, error, reload } = useFetch('/camp');
  return (
    <Screen header={<BackHeader title="Medical Camp" icon="🏥" />} onRefresh={reload}>
      <ErrorText msg={error} onRetry={reload} />
      {loading ? <Loading /> : c ? (
        <Card><H2>Camp Information</H2>
          <KV k="Location:" v={c.location} /><KV k="Status:" v={c.status} /><KV k="Hours:" v={c.hours} /><KV k="Contact:" v={c.contact} /></Card>) : null}
    </Screen>
  );
}
