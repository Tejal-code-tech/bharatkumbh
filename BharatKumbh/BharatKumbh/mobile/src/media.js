import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

// Returns a base64 data-uri (small, compressed) or null
export async function pickImage(fromCamera, quality = 0.35) {
  try {
    const perm = fromCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission needed', fromCamera ? 'Camera permission is required.' : 'Photo permission is required.'); return null; }
    const opts = { mediaTypes: ['images'], quality, base64: true, allowsEditing: false };
    const r = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled || !r.assets?.[0]?.base64) return null;
    return `data:image/jpeg;base64,${r.assets[0].base64}`;
  } catch (e) { Alert.alert('Could not open picker', e.message); return null; }
}