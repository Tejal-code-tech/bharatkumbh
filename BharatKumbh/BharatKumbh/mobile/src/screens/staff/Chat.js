import React, { useEffect, useState } from 'react';
import { View, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Text } from '../../components/T';
import { Screen, BackHeader, Card, H2, Muted, Loading, ErrorText, useFetch } from '../../components/ui';
import api, { errMsg } from '../../api';
import { useApp } from '../../context/AppContext';
import { trText } from '../../i18n';
import { colors } from '../../theme';

const hm = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
export default function Chat() {
  const { lang } = useApp();
  const { data, loading, error, reload } = useFetch('/messages');
  const [text, setText] = useState('');
  useEffect(() => { const id = setInterval(reload, 8000); return () => clearInterval(id); }, [reload]);
  const send = async () => {
    if (!text.trim()) return;
    try { await api.post('/messages', { text: text.trim() }); setText(''); reload(); } catch (e) { Alert.alert('Failed', errMsg(e)); }
  };
  return (
    <Screen header={<BackHeader title="Communication" icon="💬" />} onRefresh={reload}>
      <Card>
        <H2>Team Messages</H2>
        <ErrorText msg={error} onRetry={reload} />
        {loading ? <Loading /> : (data || []).map((m) => (
          <View key={m._id} style={{ flexDirection: 'row', gap: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10, marginBottom: 8, backgroundColor: '#fff' }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' }}><Text>📢</Text></View>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: colors.brown }}>{m.sender}</Text><Text style={{ color: colors.text }}>{m.text}</Text><Muted>{hm(m.createdAt)}</Muted></View>
          </View>))}
      </Card>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput value={text} onChangeText={setText} placeholder={trText(lang, 'Type a message...')} placeholderTextColor={colors.hint} style={{ flex: 1, color: colors.text, paddingVertical: 10 }} onSubmitEditing={send} />
        <TouchableOpacity onPress={send} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 18 }}>📤</Text></TouchableOpacity>
      </Card>
    </Screen>
  );
}
