import React, { useState } from 'react';
import { View, Alert, Image } from 'react-native';
import { Text } from '../../components/T';
import { useNavigation } from '@react-navigation/native';
import { Screen, BackHeader, Card, H2, KV, Circle, Muted, Btn, Badge, Loading, ErrorText, useFetch, call, sms, fmtDate } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

export default function LostDetails({ route }) {
  const nav = useNavigation();
  const { user } = useApp();
  const { data: r, loading, error, reload } = useFetch(`/lostfound/${route.params.id}`);
  const [busy, setBusy] = useState(null);   // index of the photo being matched
  const [result, setResult] = useState(null);

  const markFound = async () => {
    try { await api.patch(`/lostfound/${r._id}/match`); reload(); Alert.alert('Updated', 'Marked as found / matched.'); } catch (e) { Alert.alert('Failed', errMsg(e)); }
  };
  // OpenCV face match: compare this photo with all group selfies
  const findMatches = async (i) => {
    setBusy(i); setResult(null);
    try {
      const res = await api.post('/facematch', { lostId: r._id, photoIndex: i }, { timeout: 180000 });
      setResult(res.data);
    } catch (e) { Alert.alert('Face matching failed', errMsg(e)); }
    setBusy(null);
  };

  return (
    <Screen header={<BackHeader title="Report Details" icon="🔍" />} onRefresh={reload}>
      <ErrorText msg={error} onRetry={reload} />
      {loading || !r ? <Loading /> : (
        <>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Circle icon="👤" size={56} bg={colors.amber} />
            <View><Text style={{ fontSize: 18, fontWeight: '800', color: colors.brown }}>{r.type === 'found' ? 'Found' : 'Lost'} Item</Text>
              <Text style={{ color: colors.amber, fontSize: 12 }}>Status: {r.status} • {fmtDate(r.createdAt)}</Text></View>
          </Card>
          <Card><H2>Item Information</H2><KV k="Item Name:" v={r.itemName} /><KV k="Description:" v={r.description || '-'} /></Card>
          <Card><H2>Location</H2><KV k="Address:" v={r.address || '-'} />
            {r.coordinates?.lat ? <KV k="Coordinates:" v={`${r.coordinates.lat.toFixed(6)}, ${r.coordinates.lng.toFixed(6)}`} /> : null}</Card>
          <Card>
            <H2>Contact Information</H2>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ color: colors.text }}>Phone:</Text><Text style={{ fontWeight: '800', color: colors.brown }}>{r.contactPhone}</Text>
              <Btn small title="📞 Call" color={colors.green} onPress={() => call(r.contactPhone)} />
              <Btn small title="💬 Send SMS" color={colors.blue} onPress={() => sms(r.contactPhone)} />
            </View>
          </Card>

          <Card>
            <H2>Photos ({(r.photos || []).length})</H2>
            {(r.photos || []).length ? (r.photos || []).map((p, i) => (
              <View key={i} style={{ marginBottom: 14 }}>
                <Image source={{ uri: p }} style={{ width: '100%', height: 240, borderRadius: 12, backgroundColor: colors.soft }} resizeMode="contain" />
                <Btn title={busy === i ? 'Matching...' : '🔍 Match with group selfies'} loading={busy === i} disabled={busy !== null} onPress={() => findMatches(i)} />
              </View>
            )) : <Muted>No photos</Muted>}
          </Card>

          {r.sightings && r.sightings.length ? (
            <Card>
              <H2>Sightings ({r.sightings.length})</H2>
              <Muted style={{ marginBottom: 6 }}>Someone uploaded a photo that matched this person.</Muted>
              {r.sightings.map((s, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  {s.photo ? <Image source={{ uri: s.photo }} style={{ width: 60, height: 60, borderRadius: 8, backgroundColor: colors.soft }} /> : null}
                  <View><Text style={{ fontWeight: '800', color: colors.brown }}>{s.matchPercent}% match</Text><Muted>{fmtDate(s.at)}</Muted></View>
                </View>))}
            </Card>) : null}

          {result ? (
            <Card>
              <H2>Face Match Results</H2>
              {result.queryFaces === 0 ? (
                <Text style={{ color: colors.red }}>No face found in this photo. Use a clear, front-facing photo.</Text>
              ) : (
                <>
                  <Muted style={{ marginBottom: 8 }}>Checked {result.checked} group selfies{result.pending ? ` • ${result.pending} still to scan - search again` : ''}</Muted>
                  {result.matches.length === 0 ? <Text style={{ color: colors.text }}>No matching person found in the group selfies.</Text> : result.matches.map((m) => (
                    <View key={m.registrationId} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10, marginBottom: 10, backgroundColor: colors.card }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ fontWeight: '800', color: colors.brown, fontSize: 16 }}>{m.destination}</Text>
                        <Badge text={`${m.percent}% ${m.level === 'strong' ? 'Strong match' : 'Possible match'}`} color={m.level === 'strong' ? colors.green : colors.amber} />
                      </View>
                      <Muted>Group: {m.groupSize} • Entry: {m.entryPoint}</Muted>
                      <Muted>Contact: {m.contactName ? `${m.contactName} (${m.contactPhone})` : m.contactPhone}</Muted>
                      <Muted>{fmtDate(m.createdAt)}</Muted>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                        <Btn small title="📞 Call" color={colors.green} onPress={() => call(m.contactPhone)} />
                        <Btn small title="💬 Send SMS" color={colors.blue} onPress={() => sms(m.contactPhone)} />
                        <Btn small title="View selfie" color={colors.orangeDark} onPress={() => nav.navigate('RegistrationDetails', { id: m.registrationId })} />
                      </View>
                    </View>))}
                </>)}
              <Muted style={{ marginTop: 6 }}>Matches are suggestions only. Always verify in person before taking action.</Muted>
            </Card>) : null}

          <Card><H2>Report Information</H2><KV k="Reported On:" v={fmtDate(r.dateTime || r.createdAt)} /><KV k="Reported By:" v={r.reportedBy} />
            <KV k="Status:" v={r.status[0].toUpperCase() + r.status.slice(1)} vColor={r.status === 'open' ? colors.amber : colors.green} /></Card>
          {r.status === 'open' ? <Btn title="✅ Mark as Found" color={colors.green} onPress={markFound} /> : <Card><Text style={{ color: colors.green, fontWeight: '800', textAlign: 'center' }}>✅ Found / Matched</Text></Card>}
        </>)}
    </Screen>
  );
}