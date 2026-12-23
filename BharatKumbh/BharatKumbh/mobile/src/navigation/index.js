import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { navRef } from './ref';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import TabBar from '../components/TabBar';

import IntroScreen from '../screens/auth/IntroScreen';
import LanguageScreen from '../screens/auth/LanguageScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import Profile from '../screens/Profile';
import Home from '../screens/pilgrim/Home';
import Navigate from '../screens/pilgrim/Navigate';
import MedicalRequest from '../screens/pilgrim/MedicalRequest';
import Assistant from '../screens/pilgrim/Assistant';
import QRCheckin from '../screens/pilgrim/QRCheckin';
import LostFoundForm from '../screens/pilgrim/LostFoundForm';
import About from '../screens/pilgrim/About';
import VolHome from '../screens/staff/VolHome';
import Tasks from '../screens/staff/Tasks';
import StaffLostFound from '../screens/staff/StaffLostFound';
import LostDetails from '../screens/staff/LostDetails';
import SosList from '../screens/staff/SosList';
import Chat from '../screens/staff/Chat';
import MedHome from '../screens/staff/MedHome';
import Cases from '../screens/staff/Cases';
import Camp from '../screens/staff/Camp';
import Inventory from '../screens/staff/Inventory';
import AdminHome from '../screens/staff/AdminHome';
import CrowdUpdate from '../screens/staff/CrowdUpdate';
import MissingPerson from '../screens/MissingPerson';
import Volunteers from '../screens/staff/Volunteers';
import Registrations from '../screens/staff/Registrations';
import RegistrationDetails from '../screens/staff/RegistrationDetails';
import Emergency from '../screens/staff/Emergency';
import EmergencyDetails from '../screens/staff/EmergencyDetails';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Blank = () => null;

const mkTabs = (config, accent, letters) => ({ screens }) => (
  <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(p) => <TabBar {...p} config={config} accent={accent} letters={letters} />}>
    {screens.map(([name, comp]) => <Tab.Screen key={name} name={name} component={comp} />)}
  </Tab.Navigator>
);

const PilgrimCfg = {
  Home: { label: 'home', icon: '🏠' }, Navigate: { label: 'navigate', icon: '🧭' }, SOS: { sos: true },
  Medical: { label: 'medicalTab', icon: '🚑' }, Assistant: { label: 'assistant', icon: '🪷' },
};
const VolCfg = {
  Home: { label: 'home', icon: '🏠', letter: 'H' }, Tasks: { label: 'tasks', icon: '📋', letter: 'T' }, Lost: { label: 'lost', icon: '🔎', letter: 'L' },
  SOS: { label: 'sos', icon: '🚨', letter: 'S' }, Chat: { label: 'chat', icon: '💬', letter: 'C' },
};
const MedCfg = {
  Home: { label: 'home', icon: '🏠' }, Cases: { label: 'cases', icon: '📋' }, Camp: { label: 'camp', icon: '🏥' }, Inventory: { label: 'inventory', icon: '💊' },
};
const AdminCfg = {
  Home: { label: 'home', icon: '🏠' }, Volunteers: { label: 'volunteers', icon: '🤝' }, Registrations: { label: 'registrations', icon: '📱' }, Emergency: { label: 'emergency', icon: '🚨' },
};
const PilgrimTabs = () => mkTabs(PilgrimCfg, colors.orange, false)({ screens: [['Home', Home], ['Navigate', Navigate], ['SOS', Blank], ['Medical', MedicalRequest], ['Assistant', Assistant]] });
const VolTabs = () => mkTabs(VolCfg, colors.green, true)({ screens: [['Home', VolHome], ['Tasks', Tasks], ['Lost', StaffLostFound], ['SOS', SosList], ['Chat', Chat]] });
const MedTabs = () => mkTabs(MedCfg, colors.red, false)({ screens: [['Home', MedHome], ['Cases', Cases], ['Camp', Camp], ['Inventory', Inventory]] });
const AdminTabs = () => mkTabs(AdminCfg, colors.blue, false)({ screens: [['Home', AdminHome], ['Volunteers', Volunteers], ['Registrations', Registrations], ['Emergency', Emergency]] });

export default function RootNavigator() {
  const { stage, user } = useApp();
  return (
    <NavigationContainer ref={navRef}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {stage === 'intro' ? <Stack.Screen name="Intro" component={IntroScreen} />
          : stage === 'lang' ? <Stack.Screen name="Language" component={LanguageScreen} />
          : !user ? <Stack.Screen name="Login" component={LoginScreen} />
          : user.role === 'pilgrim' ? (
            <>
              <Stack.Screen name="PilgrimTabs" component={PilgrimTabs} />
              <Stack.Screen name="MissingPerson" component={MissingPerson} />
              <Stack.Screen name="QRCheckin" component={QRCheckin} />
              <Stack.Screen name="LostFoundForm" component={LostFoundForm} />
              <Stack.Screen name="About" component={About} />
              <Stack.Screen name="Profile" component={Profile} />
            </>)
          : user.role === 'volunteer' ? (
            <>
              <Stack.Screen name="VolTabs" component={VolTabs} />
              <Stack.Screen name="MissingPerson" component={MissingPerson} />
              <Stack.Screen name="CrowdUpdate" component={CrowdUpdate} />
              <Stack.Screen name="RegistrationDetails" component={RegistrationDetails} />
              <Stack.Screen name="LostFoundForm" component={LostFoundForm} />
              <Stack.Screen name="LostDetails" component={LostDetails} />
              <Stack.Screen name="Profile" component={Profile} />
            </>)
          : user.role === 'medical' ? (
            <>
              <Stack.Screen name="MedTabs" component={MedTabs} />
              <Stack.Screen name="MissingPerson" component={MissingPerson} />
              <Stack.Screen name="Profile" component={Profile} />
            </>)
          : (
            <>
              <Stack.Screen name="AdminTabs" component={AdminTabs} />
              <Stack.Screen name="MissingPerson" component={MissingPerson} />
              <Stack.Screen name="CrowdUpdate" component={CrowdUpdate} />
              <Stack.Screen name="RegistrationDetails" component={RegistrationDetails} />
              <Stack.Screen name="EmergencyDetails" component={EmergencyDetails} />
              <Stack.Screen name="LostDetails" component={LostDetails} />
              <Stack.Screen name="AdminLostFound" component={StaffLostFound} />
              <Stack.Screen name="Profile" component={Profile} />
            </>)}
      </Stack.Navigator>
    </NavigationContainer>
  );
}