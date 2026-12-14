import React from 'react';
import { Text as RNText } from 'react-native';
import { useApp } from '../context/AppContext';
import { trNode } from '../i18n';

// Drop-in replacement for react-native <Text>: auto-translates string children to the chosen language
export function Text({ children, ...p }) {
  const { lang } = useApp();
  return <RNText {...p}>{trNode(lang, children)}</RNText>;
}
export default Text;
