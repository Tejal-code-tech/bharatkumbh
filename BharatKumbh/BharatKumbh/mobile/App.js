import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import RootNavigator from './src/navigation';
import SideMenu from './src/components/SideMenu';
import DeepLinkHandler from './src/components/DeepLinkHandler';

function Gate() {
  const { ready, theme } = useApp();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FF9933' }}><ActivityIndicator color="#fff" size="large" /></View>;
  return (
    <>
      <React.Fragment key={theme}><RootNavigator /><SideMenu /></React.Fragment>
      <DeepLinkHandler />
    </>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Gate />
      </AppProvider>
    </SafeAreaProvider>
  );
}