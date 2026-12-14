import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { setToken } from '../api';
import { translate } from '../i18n';
import { applyTheme, themeName as initialTheme } from '../theme';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState(null);
  const [user, setUser] = useState(null); // {id,name,email,role}; guest => role 'pilgrim', guest:true
  const [menuOpen, setMenuOpen] = useState(false);
  const [stage, setStage] = useState('intro'); // intro -> lang -> ready
  const [theme, setThemeState] = useState(initialTheme);

  useEffect(() => {
    (async () => {
      try {
        const [l, a, th] = await Promise.all([AsyncStorage.getItem('kumbh_lang'), AsyncStorage.getItem('kumbh_auth'), AsyncStorage.getItem('kumbh_theme')]);
        if (th) setThemeState(applyTheme(th));
        if (l) setLangState(l);
        if (a) { const { token, user: u } = JSON.parse(a); setToken(token); setUser(u); }
        if (l && a) setStage('ready'); // returning, logged-in user goes straight to the app
      } catch {}
      setReady(true);
    })();
  }, []);

  const setLang = useCallback(async (l) => { setLangState(l); await AsyncStorage.setItem('kumbh_lang', l); }, []);
  const setTheme = useCallback(async (name) => { setThemeState(applyTheme(name)); await AsyncStorage.setItem('kumbh_theme', name); }, []);
  const signIn = useCallback(async (token, u) => {
    setToken(token); setUser(u);
    await AsyncStorage.setItem('kumbh_auth', JSON.stringify({ token, user: u }));
  }, []);
  const guest = useCallback(async () => {
    setToken(null);
    const u = { id: 'guest', name: 'User', email: 'User', role: 'pilgrim', guest: true };
    setUser(u);
    await AsyncStorage.setItem('kumbh_auth', JSON.stringify({ token: null, user: u }));
  }, []);
  const signOut = useCallback(async () => {
    setToken(null); setUser(null); setMenuOpen(false);
    await AsyncStorage.removeItem('kumbh_auth');
  }, []);
  const t = useCallback((k) => translate(lang || 'en', k), [lang]);

  return (
    <Ctx.Provider value={{ ready, lang, setLang, stage, setStage, theme, setTheme, user, signIn, guest, signOut, t, menuOpen, setMenuOpen, api }}>
      {children}
    </Ctx.Provider>
  );
}
