import React, { useCallback, useEffect, useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '../../components/T';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, AppHeader, Card, H2, Chips, Badge, Circle, Muted, Loading, ErrorText, useFetch, openMaps, crowdColor } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { getPosition } from '../../location';
import { NASHIK } from '../../config';
import { colors } from '../../theme';

const TYPES = [
  { key: 'all', label: '📍 All' }, { key: 'ghat', label: '🌊 Ghats' }, { key: 'temple', label: '🛕 Temples' },
  { key: 'camp', label: '⛺ Camps' }, { key: 'medical', label: '🏥 Medical' }, { key: 'other', label: '🏢 Other Facilities' },
];
const TITLES = { all: 'All Locations', ghat: 'Ghats', temple: 'Temples', camp: 'Camps', medical: 'Medical', other: 'Other Facilities' };
const SRC = { staff: 'Staff update', checkins: 'Estimated from check-ins', none: 'No live data' };
const POLL_MS = 15000; // crowd refreshes every 15 seconds while this screen is open

const km = (a, b, c, d) => {
  const R = 6371, r = Math.PI / 180, dLa = (c - a) * r, dLo = (d - b) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
const ago = (d) => {
  if (!d) return '';
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  return m < 1 ? 'just now' : `${m} min ago`;
};

export default function Navigate() {
  const { t } = useApp();
  const [type, setType] = useState('all');
  const [pos, setPos] = useState({ lat: NASHIK.lat, lng: NASHIK.lng });
  const { data, loading, error, reload } = useFetch('/places');

  const locate = useCallback(async () => {
    const c = await getPosition();
    if (c) setPos({ lat: c.latitude, lng: c.longitude });
  }, []);
  useEffect(() => { locate(); }, []);
  // live refresh
  useFocusEffect(useCallback(() => { const id = setInterval(reload, POLL_MS); return () => clearInterval(id); }, [reload]));

  const list = (data || []).filter((p) => type === 'all' || p.type === type)
    .map((p) => ({ ...p, d: km(pos.lat, pos.lng, p.lat, p.lng) })).sort((a, b) => a.d - b.d);
  return (
    <Screen header={<AppHeader title={t('navigation')} />} onRefresh={reload}>
      <Card>
        <Text style={{ fontWeight: '800', color: colors.brown, fontSize: 15 }}>Current Location</Text>
        <Muted>Lat: {pos.lat.toFixed(4)}, Lng: {pos.lng.toFixed(4)}</Muted>
        <View style={{ alignItems: 'center', marginTop: 10 }}>
          <Circle icon="📍" size={60} bg={colors.orange} />
          <TouchableOpacity onPress={locate} style={{ marginTop: 8 }}><Text style={{ color: colors.brown }}>🔄 Refresh Location</Text></TouchableOpacity>
        </View>
      </Card>
      <Card>
        <H2>Filter Locations</H2>
        <Chips options={TYPES} value={type} onChange={setType} />
      </Card>
      <Card>
        <H2>{TITLES[type]} ({list.length})</H2>
        {loading ? <Loading /> : null}
        <ErrorText msg={error} onRetry={reload} />
        {list.map((p) => (
          <TouchableOpacity key={p._id} onPress={() => openMaps(p.lat, p.lng)} activeOpacity={0.8}
            style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 10, marginBottom: 10, backgroundColor: colors.card }}>
            <Circle icon={p.icon} size={46} bg={colors.soft} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ fontWeight: '800', color: colors.brown }}>{p.name}</Text>
              <Muted numberOfLines={1}>{p.description}</Muted>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <Muted>{p.d.toFixed(1)} km •</Muted>
                <Badge text={p.crowdPercent == null ? 'No data' : `${p.crowdLevel} (${p.crowdPercent}%)`} color={p.crowdPercent == null ? '#9CA3AF' : crowdColor(p.crowdPercent)} />
              </View>
              {p.liveCount != null && p.capacity > 0 ? (
                <Muted style={{ marginTop: 3 }}>👥 {p.liveCount} / {p.capacity} • {SRC[p.source]} • {ago(p.updatedAt)}</Muted>
              ) : (
                <Muted style={{ marginTop: 3 }}>{SRC[p.source] || SRC.none}</Muted>
              )}
            </View>
            <Text style={{ fontSize: 20 }}>➡️</Text>
          </TouchableOpacity>))}
        {!loading && !list.length && !error ? <Muted style={{ textAlign: 'center' }}>No locations</Muted> : null}
      </Card>
    </Screen>
  );
}