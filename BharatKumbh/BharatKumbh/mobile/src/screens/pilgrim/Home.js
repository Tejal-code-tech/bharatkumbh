import React, { useEffect, useRef, useState } from 'react';
import { View, ScrollView, Dimensions, TouchableOpacity, Linking } from 'react-native';
import { Text } from '../../components/T';
import { useNavigation } from '@react-navigation/native';
import { Screen, AppHeader, Card, H2, Circle, Muted } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { SLIDES, ATTRACTIONS, DIGNITARIES, FOOD } from '../../data';
import { colors, shadow } from '../../theme';

const W = Dimensions.get('window').width;
function Carousel({ items, render, height, auto = true }) {
  const ref = useRef(null); const [i, setI] = useState(0);
  useEffect(() => {
    if (!auto || items.length < 2) return;
    const id = setInterval(() => setI((p) => { const n = (p + 1) % items.length; ref.current?.scrollTo({ x: n * W, animated: true }); return n; }), 3500);
    return () => clearInterval(id);
  }, [items.length]);
  return (
    <View>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ height }}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / W))}>
        {items.map((it, k) => <View key={k} style={{ width: W }}>{render(it)}</View>)}
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 6 }}>
        {items.map((_, k) => <View key={k} style={{ width: k === i ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? colors.orangeDark : colors.border }} />)}
      </View>
    </View>
  );
}
export default function Home() {
  const { t } = useApp(); const nav = useNavigation();
  const services = [
    { icon: '🧭', title: t('navigation'), sub: 'Sacred Routes', go: () => nav.navigate('Navigate') },
    { icon: '🚑', title: t('medicalTab'), sub: 'Health Support', go: () => nav.navigate('Medical') },
    { icon: '📱', title: t('qr'), sub: 'Group Registry', go: () => nav.navigate('QRCheckin') },
    { icon: '🔍', title: t('lostFound'), sub: 'Find & Report', go: () => nav.navigate('LostFoundForm') },
  ];
  const openPlace = (a) => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.map || a.name + ' Nashik')}`);
  return (
    <Screen header={<AppHeader title={t('home')} />} pad={false}>
      <Carousel items={SLIDES} height={260} render={(s) => (
        <View style={{ flex: 1, backgroundColor: colors[s.color], alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 90 }}>{s.emoji}</Text>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 6 }}>{s.title}</Text>
          <Text style={{ color: colors.soft2 }}>{s.sub}</Text>
        </View>)} />
      <View style={{ padding: 14 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.brown }}>{t('attractions')}</Text>
        <Muted style={{ marginBottom: 10 }}>Explore sacred places and holy sites</Muted>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 12 }}>
        {ATTRACTIONS.map((a) => (
          <TouchableOpacity
            key={a.name}
            activeOpacity={0.85}
            onPress={() => openPlace(a)}
            style={{ width: 170, height: 130, borderRadius: 16, backgroundColor: colors.soft2, justifyContent: 'flex-end', padding: 10, ...shadow }}>
            <View style={{ position: 'absolute', top: 8, right: 8, backgroundColor: colors.orange, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{a.tag}</Text></View>
            <Text style={{ fontSize: 40, position: 'absolute', top: 24, left: 12 }}>{a.emoji}</Text>
            <Text style={{ fontWeight: '800', color: colors.brown, fontSize: 15 }}>{a.name}</Text>
            <Text style={{ color: colors.orangeDark, fontSize: 11, fontWeight: '700' }}>📍 View on map</Text>
          </TouchableOpacity>))}
      </ScrollView>
      <View style={{ marginTop: 22 }}>
        <Carousel items={DIGNITARIES} height={190} render={(d) => (
          <View style={{ marginHorizontal: 14, backgroundColor: colors.card, borderRadius: 18, alignItems: 'center', paddingVertical: 20, ...shadow }}>
            <View style={{ width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: colors.orangeDark, backgroundColor: colors.soft2, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 40 }}>{d.emoji}</Text></View>
            <Text style={{ fontWeight: '800', color: colors.brown, fontSize: 16, marginTop: 10 }}>{d.name}</Text>
            <Muted>{d.role}</Muted>
          </View>)} />
      </View>
      <View style={{ padding: 14 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.brown }}>{t('taste')}</Text>
        <Muted>Discover local delicacies and street food</Muted>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 12 }}>
        {FOOD.map((f) => (
          <View key={f.name} style={{ width: 200, backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden', ...shadow }}>
            <View style={{ height: 120, backgroundColor: colors.soft2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 56 }}>{f.emoji}</Text></View>
            <View style={{ padding: 12 }}><Text style={{ fontWeight: '800', color: colors.brown, fontSize: 15 }}>{f.name}</Text><Muted>{f.desc}</Muted></View>
          </View>))}
      </ScrollView>
      <View style={{ padding: 14 }}>
        <View style={{ backgroundColor: '#FFF3C4', borderRadius: 12, padding: 12, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Text style={{ fontSize: 18 }}>⚠️</Text><Text style={{ color: colors.text, flex: 1 }}>Eat only at clean, authorized stalls near ghats</Text>
        </View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.brown, marginTop: 18, marginBottom: 10 }}>{t('sacredServices')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {services.map((s) => (
            <TouchableOpacity key={s.title} onPress={s.go} activeOpacity={0.8} style={{ width: '48%', backgroundColor: colors.card, borderRadius: 18, alignItems: 'center', paddingVertical: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.border, ...shadow }}>
              <Circle icon={s.icon} size={42} bg={colors.soft2} />
              <Text style={{ fontWeight: '800', color: colors.brown, marginTop: 6 }}>{s.title}</Text>
              <Muted>{s.sub}</Muted>
            </TouchableOpacity>))}
        </View>
      </View>
    </Screen>
  );
}