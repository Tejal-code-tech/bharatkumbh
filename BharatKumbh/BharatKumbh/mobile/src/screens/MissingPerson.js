import React, { useState } from 'react';
import { View, Alert, Image } from 'react-native';
import { Text } from '../components/T';
import { Screen, BackHeader, Card, H2, Muted, Btn, Badge, Loading, ErrorText, useFetch, call, sms, fmtDate } from '../components/ui';
import { pickImage } from '../media';
import api, { errMsg } from '../api';
import { API_URL } from '../config';
import { colors } from '../theme';

// Missing person: photo + details. Anyone who finds the person uploads a photo; if the face matches,
// the app suggests the registered group's contact numbers.
export default function MissingPerson({ route }) {
  const { data: m, loading, error, reload } = useFetch(`/missing/${route.params.id}`);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);

  const check = async (camera) => {
    const img = await pickImage(camera, 0.6);
    if (!img) return;
    setBusy(true); setRes(null);
    try {
      const r = await api.post(`/missing/${m.id}/found`, { image: img }, { timeout: 180000 });
      setRes(r.data);
    } catch (e) { Alert.alert('Could not check the photo', errMsg(e)); }
    setBusy(false);
  };

  return (
    <Screen header={<BackHeader title="Missing Person" icon="🚨" />} onRefresh={reload}>
      <ErrorText msg={error} onRetry={reload} />
      {loading || !m ? <Loading /> : (
        <>
          <Card>
            <Image source={{ uri: `${API_URL}/missing/${m.id}/photo` }} style={{ width: '100%', height: 300, borderRadius: 12, backgroundColor: colors.soft }} resizeMode="contain" />
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.brown, marginTop: 10 }}>{m.name}</Text>
            {m.description ? <Text style={{ color: colors.text, marginTop: 4 }}>{m.description}</Text> : null}
            <Muted style={{ marginTop: 6 }}>Last seen: {m.address || '-'}</Muted>
            <Muted>{fmtDate(m.dateTime || m.createdAt)}</Muted>
          </Card>

          <Card>
            <H2>Did you find this person?</H2>
            <Muted style={{ marginBottom: 8 }}>Take a clear, front-facing photo of the person. If it matches, you will see who to contact.</Muted>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Btn title="📷 Take photo" disabled={busy} onPress={() => check(true)} /></View>
              <View style={{ flex: 1 }}><Btn title="🖼️ Choose photo" color={colors.orangeDark} disabled={busy} onPress={() => check(false)} /></View>
            </View>
            {busy ? <><Loading /><Muted style={{ textAlign: 'center' }}>Checking the photo...</Muted></> : null}
          </Card>

          {res ? (
            <Card>
              {res.faceFound === false ? (
                <Text style={{ color: colors.red }}>No face found in your photo. Take a clear, front-facing photo.</Text>
              ) : res.verified === false ? (
                <>
                  <Text style={{ color: colors.red, fontWeight: '800' }}>{res.percent != null ? 'This does not look like the missing person.' : res.message}</Text>
                  {res.percent != null ? <Muted style={{ marginTop: 4 }}>Similarity {res.percent}%. If you are sure, ask a volunteer or call 112.</Muted> : null}
                </>
              ) : (
                <>
                  <Text style={{ color: colors.green, fontWeight: '800', fontSize: 16 }}>✅ This looks like the missing person ({res.percent}% match)</Text>
                  <Muted style={{ marginTop: 4, marginBottom: 8 }}>Stay with the person until their family or a volunteer arrives.</Muted>
                  {res.groups && res.groups.length ? (
                    <>
                      <H2>Contact the group</H2>
                      {res.groups.map((g) => (
                        <View key={g.registrationId} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10, marginBottom: 10, backgroundColor: colors.card }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ fontWeight: '800', color: colors.brown, fontSize: 16 }}>{g.destination}</Text>
                            <Badge text={`${g.percent}% ${g.level === 'strong' ? 'Strong match' : 'Possible match'}`} color={g.level === 'strong' ? colors.green : colors.amber} />
                          </View>
                          <Muted>Group: {g.groupSize} • Entry: {g.entryPoint}</Muted>
                          <Text style={{ fontWeight: '800', color: colors.brown, marginTop: 4 }}>{g.contactName ? `${g.contactName} - ${g.contactPhone}` : g.contactPhone}</Text>
                          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                            <Btn small title="📞 Call" color={colors.green} onPress={() => call(g.contactPhone)} />
                            <Btn small title="💬 Send SMS" color={colors.blue} onPress={() => sms(g.contactPhone)} />
                          </View>
                        </View>))}
                    </>
                  ) : <Text style={{ color: colors.text }}>No registered group matched. Please tell a volunteer or call 112.</Text>}
                </>
              )}
            </Card>) : null}
          <Muted style={{ textAlign: 'center' }}>Emergency: call 112</Muted>
        </>)}
    </Screen>
  );
}