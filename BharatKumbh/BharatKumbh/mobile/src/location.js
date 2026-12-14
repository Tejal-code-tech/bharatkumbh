import * as Location from 'expo-location';

// Returns { latitude, longitude } or null (never throws)
export async function getPosition() {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') return null;
    try {
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      return p.coords;
    } catch {
      const last = await Location.getLastKnownPositionAsync();
      return last ? last.coords : null;
    }
  } catch {
    return null;
  }
}