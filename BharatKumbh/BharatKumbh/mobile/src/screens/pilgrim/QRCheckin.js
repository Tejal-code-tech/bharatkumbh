import React, { useEffect, useState } from 'react';
import { View, Alert, Modal, TouchableOpacity, Image } from 'react-native';
import { Text } from '../../components/T';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Screen, AppHeader, Card, H2, Field, Btn, Chips, Muted } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { pickImage } from '../../media';
import { DESTINATIONS, ENTRY_POINTS } from '../../data';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

const ENTRY_BY_CODE = { railway_station: 'Railway Station', bus_stand: 'Bus Stand', parking_area: 'Parking Area', other: 'Other' };

export default function QRCheckin() {
  const route = useRoute();
  const { t } = useApp(); const nav = useNavigation();
  const [perm, requestPerm] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [qr, setQr] = useState('');
  const [entryPoint, setEntryPoint] = useState('Railway Station');
  const [groupSize, setGroupSize] = useState('');
  const [luggage, setLuggage] = useState('');
  const [destination, setDestination] = useState('Ramkund');
  const [phone, setPhone] = useState('');
  const [cname, setCname] = useState('');
  const [selfie, setSelfie] = useState(null);
  const [busy, setBusy] = useState(false);

  const openScanner = async () => {
    if (!perm?.granted) { const r = await requestPerm(); if (!r.granted) return Alert.alert('Camera permission needed', 'Allow camera to scan the QR code.'); }
    setScanning(true);
  };
  // opened from a scanned registration link (bharatkumbh://checkin?entry=railway_station): fill in the entry point
  useEffect(() => {
    const label = ENTRY_BY_CODE[route.params && route.params.entry];
    if (label) { setEntryPoint(label); setQr(`Kumbhbharat Registration - ${label}`); }
  }, [route.params && route.params.entry]);

  const onScan = ({ data }) => {
    setScanning(false);
    const m = /entry=([a-z_]+)/i.exec(String(data));
    const label = m && ENTRY_BY_CODE[m[1].toLowerCase()];
    if (label) { setEntryPoint(label); setQr(`Kumbhbharat Registration - ${label}`); Alert.alert('QR scanned', label); return; }
    setQr(data);
    Alert.alert('QR scanned', `Code: ${String(data).slice(0, 60)}`);
  };
  const submit = async () => {
    const g = Number(groupSize), l = Number(luggage);
    if (!(g >= 1 && g <= 50)) return Alert.alert('Group size', 'Enter a group size between 1 and 50');
    if (!(l >= 1 && l <= 20) && luggage !== '0') return Alert.alert('Luggage', 'Enter bags between 1 and 20 (or 0)');
    if (!/^\d{10}$/.test(phone)) return Alert.alert('Phone number', 'Enter a valid 10-digit phone number');
    if (!selfie) return Alert.alert('Group selfie', 'Please take a group selfie for identification');
    setBusy(true);
    let location;
    try { const p = await Location.requestForegroundPermissionsAsync(); if (p.status === 'granted') { const x = await Location.getCurrentPositionAsync({}); location = { lat: x.coords.latitude, lng: x.coords.longitude }; } } catch {}
    try {
      await api.post('/registrations', { qrCodeId: qr || 'Kumbhbharat Registration', entryPoint, groupSize: g, luggageCount: l || 0, destination, contactPhone: phone, contactName: cname, groupSelfie: selfie, location });
      Alert.alert('Registered ✅', 'Your group has been registered. Have a safe and blessed Kumbh!', [{ text: 'OK', onPress: () => nav.navigate('PilgrimTabs', { screen: 'Home' }) }]);
    } catch (e) { Alert.alert('Registration failed', errMsg(e)); }
    setBusy(false);
  };
  return (
    <Screen header={<AppHeader title={t('qr')} />}>
      <Card>
        <H2>Scan QR Code</H2>
        <Muted style={{ textAlign: 'center', marginBottom: 10 }}>Scan Bharat Kumbh registration QR code only at entry points (Railway Station, Bus Stand, Parking Area)</Muted>
        <Btn title={qr ? '✅ QR Scanned - Scan Again' : 'Scan QR Code'} onPress={openScanner} />
      </Card>
      <Card>
        <H2>Entry Point</H2>
        <Chips options={ENTRY_POINTS} value={entryPoint} onChange={setEntryPoint} />
      </Card>
      <Card>
        <H2>Group Registration</H2>
        <Field label="Group Size" placeholder="Group Size (1-50)" keyboardType="number-pad" maxLength={2} value={groupSize} onChangeText={(v) => setGroupSize(v.replace(/\D/g, ''))} />
        <Field label="Luggage Count" placeholder="Bags Limit (1-20)" keyboardType="number-pad" maxLength={2} value={luggage} onChangeText={(v) => setLuggage(v.replace(/\D/g, ''))} />
        <Text style={{ color: colors.brown, fontWeight: '700', fontSize: 12, marginBottom: 6 }}>Intended Destination</Text>
        <Chips options={DESTINATIONS} value={destination} onChange={setDestination} />
      </Card>
      <Card>
        <H2>Contact Information</H2>
        <Field label="Phone Number" required placeholder="Enter 10-digit phone number" keyboardType="phone-pad" maxLength={10} value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, ''))} />
        <Field label="Contact Name (Optional)" placeholder="Enter contact name" value={cname} onChangeText={setCname} />
      </Card>
      <Card>
        <H2>Group Selfie</H2>
        <TouchableOpacity onPress={async () => { const p = await pickImage(true, 0.7); if (p) setSelfie(p); }} activeOpacity={0.8}
          style={{ height: 190, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.orange, borderRadius: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: colors.soft }}>
          {selfie ? <Image source={{ uri: selfie }} style={{ width: '100%', height: '100%' }} /> : <Text style={{ fontSize: 40 }}>📸</Text>}
        </TouchableOpacity>
        <Btn title="Take Group Selfie" onPress={async () => { const p = await pickImage(true, 0.7); if (p) setSelfie(p); }} />
        <Muted style={{ textAlign: 'center', marginTop: 6 }}>Capture group photo for identification</Muted>
      </Card>
      <Btn title="Complete Registration" onPress={submit} loading={busy} />

      <Modal visible={scanning} animationType="slide" onRequestClose={() => setScanning(false)}>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={scanning ? onScan : undefined} />
          <View style={{ position: 'absolute', top: 60, left: 0, right: 0, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Point camera at the Kumbh QR code</Text>
          </View>
          <View style={{ position: 'absolute', bottom: 50, left: 40, right: 40 }}><Btn title="Cancel" color={colors.red} onPress={() => setScanning(false)} /></View>
        </View>
      </Modal>
    </Screen>
  );
}