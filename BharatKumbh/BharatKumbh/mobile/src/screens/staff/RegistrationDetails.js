import React from 'react';
import { View, Image } from 'react-native';
import { Screen, BackHeader, Card, H2, KV, Btn, Muted, Loading, ErrorText, useFetch, call, sms, fmtDate } from '../../components/ui';
import { Text } from 'react-native';
import { colors } from '../../theme';

export default function RegistrationDetails({ route }) {
  const { data: r, loading, error, reload } = useFetch(`/registrations/${route.params.id}`);
  return (
    <Screen header={<BackHeader title="Registration Details" icon="📱" />} onRefresh={reload}>
      <ErrorText msg={error} onRetry={reload} />
      {loading || !r ? <Loading /> : (
        <>
          <Card><H2>Group Selfie</H2>
            {r.groupSelfie ? <Image source={{ uri: r.groupSelfie }} style={{ width: '100%', height: 240, borderRadius: 12 }} resizeMode="cover" /> : <View style={{ height: 160, borderRadius: 12, backgroundColor: '#F3F4F6' }} />}</Card>
          <Card><H2>Registration Information</H2>
            <KV k="QR Code ID:" v={r.qrCodeId} /><KV k="Destination:" v={r.destination} /><KV k="Group Size:" v={`${r.groupSize} people`} />
            <KV k="Luggage Count:" v={`${r.luggageCount} items`} /><KV k="Entry Point:" v={r.entryPoint} /><KV k="Entry Point Code:" v={r.entryPointCode} /></Card>
          <Card><H2>Contact Information</H2>
            <KV k="Contact Name:" v={r.contactName || '-'} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <Text style={{ color: colors.text }}>Phone:</Text><Text style={{ fontWeight: '800', color: colors.brown }}>{r.contactPhone}</Text>
              <Btn small title="📞 Call" color={colors.green} onPress={() => call(r.contactPhone)} />
              <Btn small title="💬 Send SMS" color={colors.blue} onPress={() => sms(r.contactPhone)} />
            </View></Card>
          {r.location?.lat ? <Card><H2>Location Information</H2><KV k="Latitude:" v={r.location.lat} /><KV k="Longitude:" v={r.location.lng} /></Card> : null}
          <Card><H2>Timestamps</H2><KV k="Registered At:" v={fmtDate(r.createdAt)} /></Card>
        </>)}
    </Screen>
  );
}
