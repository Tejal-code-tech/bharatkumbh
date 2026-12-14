import React from 'react';
import { View, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { Text } from '../../components/T';
import { LinearGradient } from 'expo-linear-gradient';
import { VideoView, useVideoPlayer } from 'expo-video';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { colors, shadow } from '../../theme';

// To use your own video: replace  assets/intro.mp4  (same file name, portrait mp4 works best)
const INTRO = require('../../../assets/intro.mp4');

export default function IntroScreen() {
  const { setStage } = useApp();
  // Silent video: always muted, volume 0, and it never takes audio focus from the phone's music
  const player = useVideoPlayer(INTRO, (p) => { p.loop = true; p.muted = true; p.volume = 0; p.audioMixingMode = 'mixWithOthers'; p.play(); });
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={colors.gradient} style={StyleSheet.absoluteFill} />
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} allowsFullscreen={false} allowsPictureInPicture={false} />
      <LinearGradient colors={['rgba(0,0,0,0.35)', 'transparent', 'rgba(0,0,0,0.55)']} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <SafeAreaView style={{ flex: 1, justifyContent: 'space-between' }}>
        <View style={{ padding: 18 }}>
          <Text style={st.brand}>BharatKumbh</Text>
          <Text style={st.sub}>Maha Kumbh Nashik 2027</Text>
        </View>
        <View style={{ padding: 24, paddingBottom: 36, alignItems: 'center' }}>
          <TouchableOpacity activeOpacity={0.85} onPress={() => setStage('lang')} style={{ width: '88%' }}>
            <LinearGradient colors={[colors.orangeDark, colors.menu]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={st.btn}>
              <Text style={st.btnTxt}>Get Started for Bharatkumbh</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}
const st = StyleSheet.create({
  brand: { color: '#fff', fontSize: 26, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 6 },
  sub: { color: '#fff', fontSize: 13, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 6 },
  btn: { borderRadius: 30, paddingVertical: 16, alignItems: 'center', ...shadow },
  btnTxt: { color: '#fff', fontWeight: '800', fontSize: 17 },
});