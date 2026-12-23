import React, { useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Text } from './T';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useFetch, Muted } from './ui';
import { API_URL } from '../config';
import { colors, shadow } from '../theme';

// "Missing persons" strip shown on every dashboard (pilgrim, volunteer, medical, admin). Hidden when there are none.
export default function MissingPersons({ inset = 14 }) {
  const nav = useNavigation();
  const { data, reload } = useFetch('/missing');
  useFocusEffect(useCallback(() => { const id = setInterval(reload, 30000); return () => clearInterval(id); }, [reload]));
  if (!data || !data.length) return null;
  return (
    <View style={{ marginVertical: 10 }}>
      <View style={{ paddingHorizontal: inset, paddingBottom: 8 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.red }}>🚨 Missing persons</Text>
        <Muted>Have you seen them? Tap to help</Muted>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: inset, gap: 10 }}>
        {data.map((m) => (
          <TouchableOpacity key={m.id} activeOpacity={0.85} onPress={() => nav.navigate('MissingPerson', { id: m.id })}
            style={{ width: 130, backgroundColor: colors.card, borderRadius: 14, overflow: 'hidden', borderWidth: 1.5, borderColor: colors.red, ...shadow }}>
            <Image source={{ uri: `${API_URL}/missing/${m.id}/photo` }} style={{ width: '100%', height: 130, backgroundColor: colors.soft }} resizeMode="cover" />
            <View style={{ padding: 8 }}>
              <Text style={{ fontWeight: '800', color: colors.brown }} numberOfLines={1}>{m.name}</Text>
              <Muted numberOfLines={1}>📍 {m.address || '-'}</Muted>
            </View>
          </TouchableOpacity>))}
      </ScrollView>
    </View>
  );
}