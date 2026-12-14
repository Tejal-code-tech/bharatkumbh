import { Alert } from 'react-native';
import * as Location from 'expo-location';
import api, { errMsg } from './api';
import { NASHIK } from './config';

// Sends an SOS with the phone's GPS position (works for guests too)
export async function sendSOS(t) {
  Alert.alert('🚨 Emergency SOS', 'Send an emergency alert with your current location to volunteers and control room?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'SEND SOS', style: 'destructive',
      onPress: async () => {
        let loc = { lat: NASHIK.lat, lng: NASHIK.lng };
        try {
          const p = await Location.requestForegroundPermissionsAsync();
          if (p.status === 'granted') {
            const pos = await Location.getCurrentPositionAsync({});
            loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          }
        } catch {}
        try {
          await api.post('/sos', { location: loc });
          Alert.alert('SOS Sent', 'Help is on the way. Stay where you are. For immediate danger also call 112.');
        } catch (e) { Alert.alert('Could not send SOS', errMsg(e) + '\n\nCall 112 / 100 directly.'); }
      },
    },
  ]);
}
