import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { Text } from '../../components/T';
import { Screen, AppHeader, Card, H2, Field, Btn, Muted, Circle } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import api, { errMsg } from '../../api';
import { colors } from '../../theme';

export default function MedicalRequest() {
  const { t } = useApp();
  const empty = { patientName: '', age: '', issue: '', allergies: '', emergencyContact: '' };
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    if (!f.patientName.trim()) return Alert.alert('Required', 'Enter full name');
    if (!f.age) return Alert.alert('Required', 'Enter age');
    if (!f.issue.trim()) return Alert.alert('Required', 'Describe the medical concern');
    setBusy(true);
    try {
      await api.post('/medical', { ...f, patientName: f.patientName.trim(), age: Number(f.age) });
      Alert.alert('Request sent', 'The medical team has been notified. For life-threatening emergencies call 108 / 112.');
      setF(empty);
    } catch (e) { Alert.alert('Failed', errMsg(e)); }
    setBusy(false);
  };
  return (
    <Screen header={<AppHeader title={t('medicalTab')} />}>
      <Card style={{ alignItems: 'center', paddingVertical: 22 }}>
        <Circle icon="🚨" size={130} bg={colors.red} fs={56} />
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.brown, marginTop: 12 }}>Emergency Medical</Text>
        <Muted style={{ textAlign: 'center', marginTop: 4 }}>Fill in the details below to request medical assistance</Muted>
      </Card>
      <Card>
        <H2>Patient Information</H2>
        <Field label="👤 Full Name" required placeholder="Enter your full name (letters only)" value={f.patientName} onChangeText={(v) => set('patientName')(v.replace(/[^A-Za-z\s.]/g, ''))} />
        <Field label="🎂 Age" required placeholder="Enter age (2 digits)" keyboardType="number-pad" maxLength={2} value={f.age} onChangeText={(v) => set('age')(v.replace(/\D/g, ''))} />
        <Field label="🏥 Medical Issue" required placeholder="Describe your medical concern (text only)" multiline style={{ height: 100, textAlignVertical: 'top' }} value={f.issue} onChangeText={(v) => set('issue')(v.replace(/[<>]/g, ''))} />
        <Field label="⚠️ Known Allergies" placeholder="List any allergies (if any)" value={f.allergies} onChangeText={set('allergies')} />
        <Field label="📞 Emergency Contact" placeholder="Emergency contact phone number" keyboardType="phone-pad" maxLength={10} value={f.emergencyContact} onChangeText={(v) => set('emergencyContact')(v.replace(/\D/g, ''))} />
      </Card>
      <Btn title="🏥 Submit Medical Request" onPress={submit} loading={busy} />
    </Screen>
  );
}
