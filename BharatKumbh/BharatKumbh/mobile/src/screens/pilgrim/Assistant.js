import React, { useRef, useState } from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import { Text } from '../../components/T';
import { Screen, AppHeader, Card, H2, Circle } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { QUICK_QUESTIONS } from '../../data';
import api from '../../api';
import { trText } from '../../i18n';
import { colors } from '../../theme';

export default function Assistant() {
  const { t, lang } = useApp();
  const [msgs, setMsgs] = useState([{ from: 'bot', text: "Namaste! I'm your divine assistant. Select a question below:" }]);
  const scroller = useRef(null);

  const answer = async (a) => {
    try {
      if (a === '@medical') {
        const r = await api.get('/places', { params: { type: 'medical' } });
        return 'Nearest medical help:\n' + r.data.map((p) => `• ${p.name}`).join('\n') + '\n\nAmbulance: 108  |  Emergency: 112\nYou can also use the Medical tab to request assistance.';
      }
      if (a === '@crowd') {
        const r = await api.get('/places');
        return 'Current crowd levels:\n' + r.data.filter((p) => ['ghat', 'temple'].includes(p.type)).sort((x, y) => (y.crowdPercent || 0) - (x.crowdPercent || 0))
          .map((p) => `• ${p.name}: ${p.crowdLevel}${p.crowdPercent != null ? ` (${p.crowdPercent}%)` : ''}`).join('\n');
      }
    } catch { return 'Could not fetch live data right now. Please check your connection.'; }
    return a;
  };
  const ask = async ([q, a]) => {
    setMsgs((m) => [...m, { from: 'me', text: q }]);
    const text = (await answer(a)).split('\n').map((l) => trText(lang, l)).join('\n');
    setMsgs((m) => [...m, { from: 'bot', text }]);
    setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 100);
  };
  return (
    <Screen header={<AppHeader title={t('assistant')} />}>
      <Card style={{ height: 320, padding: 8 }}>
        <ScrollView ref={scroller} onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })} nestedScrollEnabled>
          {msgs.map((m, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: m.from === 'me' ? 'flex-end' : 'flex-start', marginVertical: 5, gap: 8 }}>
              {m.from === 'bot' ? <Circle icon="🪷" size={34} bg={colors.soft2} /> : null}
              <View style={{ maxWidth: '78%', backgroundColor: m.from === 'me' ? colors.orange : '#F3F4F6', borderRadius: 14, padding: 10 }}>
                <Text style={{ color: m.from === 'me' ? '#fff' : colors.text }}>{m.text}</Text>
              </View>
            </View>))}
        </ScrollView>
      </Card>
      <Card>
        <H2>💡 Quick Questions:</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {QUICK_QUESTIONS.map((q) => (
            <TouchableOpacity key={q[0]} onPress={() => ask(q)} activeOpacity={0.8}
              style={{ width: '48.5%', backgroundColor: colors.soft, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingVertical: 12, paddingHorizontal: 6, marginBottom: 8, alignItems: 'center' }}>
              <Text style={{ color: colors.brown, fontWeight: '700', textAlign: 'center', fontSize: 13 }}>{q[0]}</Text>
            </TouchableOpacity>))}
        </View>
      </Card>
    </Screen>
  );
}