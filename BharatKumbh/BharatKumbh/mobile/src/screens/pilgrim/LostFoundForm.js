import React, { useEffect, useState } from 'react';
import { View, Alert, TouchableOpacity, Image } from 'react-native';
import { Text } from '../../components/T';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { Screen, AppHeader, BackHeader, Card, H2, Field, Btn, Chips, Muted, Circle, Badge, Empty, useFetch, fmtDate } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { pickImage } from '../../media';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

const pad = (n) => String(n).padStart(2, '0');
const nowDate = () => { const d = new Date(); return `${pad(d.getDate())} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`; };
const nowTime = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

export default function LostFoundForm() {
  const { t, user } = useApp(); const nav = useNavigation();
  const staff = user.role !== 'pilgrim';
  const [type, setType] = useState('lost');
  const [search, setSearch] = useState('');
  const [f, setF] = useState({ itemName: '', description: '', address: '', contactPhone: '' });
  const [date, setDate] = useState(nowDate()); const [time, setTime] = useState(nowTime());
  const [photos, setPhotos] = useState([]);
  const [isPerson, setIsPerson] = useState(false); // lost = missing person (shown to everyone)
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const { data, reload } = useFetch('/lostfound', { type, search: search || undefined });

  const addPhoto = (cam) => async () => { const p = await pickImage(cam, 0.6); if (p) setPhotos((x) => [...x, p].slice(0, 4)); };
  const L = type === 'lost';
  const submit = async () => {
    if (!f.itemName.trim()) return Alert.alert('Required', type === 'lost' ? 'What is lost?' : 'What was found?');
    if (L && isPerson && photos.length === 0) return Alert.alert('Photo needed', 'Add a clear face photo so others can recognise the person.');
    if (!/^\d{10}$/.test(f.contactPhone)) return Alert.alert('Required', 'Enter a valid 10-digit contact phone');
    setBusy(true);
    let coordinates;
    try { const p = await Location.requestForegroundPermissionsAsync(); if (p.status === 'granted') { const x = await Location.getCurrentPositionAsync({}); coordinates = { lat: x.coords.latitude, lng: x.coords.longitude }; } } catch {}
    const dt = new Date(`${date} ${time}`); 
    try {
      await api.post('/lostfound', { ...f, type, isPerson: L && isPerson, photos, coordinates, dateTime: isNaN(dt) ? new Date() : dt });
      Alert.alert('Submitted ✅', type === 'lost' ? (isPerson ? 'Shown to everyone as a missing person alert.' : 'Your lost report has been submitted.') : 'Found report submitted. Thank you!');
      setF({ itemName: '', description: '', address: '', contactPhone: '' }); setPhotos([]); reload();
      if (staff) nav.goBack();
    } catch (e) { Alert.alert('Failed', errMsg(e)); }
    setBusy(false);
  };
  const markFound = async (id) => {
    try { await api.patch(`/lostfound/${id}/match`); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); }
  };
  return (
    <Screen header={staff ? <BackHeader title={t('lostFound')} icon="🔍" /> : <AppHeader title={t('lostFound')} />}>
      <Card>
        <H2>Choose an option</H2>
        <Chips options={[{ key: 'lost', label: 'Lost' }, { key: 'found', label: 'Found' }]} value={type} onChange={setType} />
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontSize: 20 }}>🪔</Text>
          <Field style={{ flex: 1 }} placeholder={`Search ${type} reports...`} value={search} onChangeText={setSearch} />
        </View>
      </Card>
      <Card>
        <H2>{L ? 'Add Lost Details' : 'Add Found Details'}</H2>
        {L ? (
          <View style={{ marginBottom: 10 }}>
            <Chips options={[{ key: 'item', label: 'Item' }, { key: 'person', label: 'Missing person' }]} value={isPerson ? 'person' : 'item'} onChange={(k) => setIsPerson(k === 'person')} />
          </View>) : null}
        <Field label={L ? (isPerson ? 'Person name' : 'What is lost?') : 'What was found?'} placeholder="E.g., Wallet, Person name" value={f.itemName} onChangeText={set('itemName')} />
        <Field label="Description" placeholder="Short description" value={f.description} onChangeText={set('description')} />
        <Field label={L ? 'Where lost' : 'Where found'} placeholder="Location or landmark" value={f.address} onChangeText={set('address')} />
        <Text style={{ color: colors.brown, fontWeight: '700', fontSize: 12, marginBottom: 4 }}>Date & time</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field style={{ flex: 1 }} value={date} onChangeText={setDate} />
          <Field style={{ flex: 1 }} value={time} onChangeText={setTime} />
        </View>
        <Field label="Contact Phone" required placeholder="Your contact phone number" keyboardType="phone-pad" maxLength={10} value={f.contactPhone} onChangeText={(v) => set('contactPhone')(v.replace(/\D/g, ''))} />
        <Text style={{ color: colors.brown, fontWeight: '700', fontSize: 12, marginBottom: 6 }}>Photos</Text>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <TouchableOpacity onPress={addPhoto(true)}><Circle icon="📷" size={54} bg={colors.soft2} /></TouchableOpacity>
          <TouchableOpacity onPress={addPhoto(false)}><Circle icon="🖼️" size={54} bg={colors.soft2} /></TouchableOpacity>
          {photos.map((p, i) => (
            <TouchableOpacity key={i} onPress={() => setPhotos(photos.filter((_, k) => k !== i))}><Image source={{ uri: p }} style={{ width: 54, height: 54, borderRadius: 10 }} /></TouchableOpacity>))}
        </View>
        {photos.length ? <Muted>Tap a photo to remove it</Muted> : null}
        <Btn title={L ? 'Submit Lost Report' : 'Submit Found Report'} onPress={submit} loading={busy} />
      </Card>
      <Card>
        <H2>{L ? 'Recent Lost Reports' : 'Recent Found Reports'}</H2>
        {!data || !data.length ? (
          <View style={{ alignItems: 'center' }}><Muted>No {type} reports yet.</Muted><Muted>Be the first to submit one!</Muted></View>
        ) : data.slice(0, 15).map((r) => (
          <View key={r._id} style={{ borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '800', color: colors.brown }}>{r.itemName}</Text>
              <Badge text={r.status === 'matched' ? 'Found / Matched' : r.status} color={r.status === 'matched' ? colors.green : colors.amber} />
            </View>
            <Muted>{r.description} • {r.address}</Muted>
            <Muted>{fmtDate(r.createdAt)}</Muted>
            {r.status === 'open' && user.id && r.reportedById === user.id ? <Btn small title="✅ Mark as Found" color={colors.green} onPress={() => markFound(r._id)} style={{ alignSelf: 'flex-start', marginTop: 6 }} /> : null}
          </View>))}
      </Card>
    </Screen>
  );
}