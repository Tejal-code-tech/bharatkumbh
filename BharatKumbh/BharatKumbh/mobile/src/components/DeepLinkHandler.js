import { useEffect, useState } from 'react';
import * as Linking from 'expo-linking';
import { useApp } from '../context/AppContext';
import { navRef } from '../navigation/ref';

// Opens QR Check-in when the app is started from a registration link (QR scanned with the phone camera).
export default function DeepLinkHandler() {
  const { ready, lang, stage, user, setStage, guest } = useApp();
  const [pending, setPending] = useState(null);

  useEffect(() => {
    const handle = (url) => {
      if (!url || !/checkin/i.test(url)) return;
      const m = /entry=([a-z_]+)/i.exec(url);
      setPending({ entry: m ? m[1].toLowerCase() : null });
    };
    Linking.getInitialURL().then(handle).catch(() => {});
    const sub = Linking.addEventListener('url', (e) => handle(e.url));
    return () => sub.remove();
  }, []);

  // nobody logged in: skip the intro video, ask for the language only the first time, then continue as guest
  useEffect(() => {
    if (!ready || !pending || user) return;
    if (!lang) { if (stage === 'intro') setStage('lang'); return; }
    if (stage !== 'ready') { setStage('ready'); return; }
    guest();
  }, [ready, pending, user, lang, stage]);

  // pilgrim / guest: go to QR Check-in (staff accounts ignore the link)
  useEffect(() => {
    if (!pending || !user) return;
    if (user.role !== 'pilgrim') { setPending(null); return; }
    const t = setInterval(() => {
      if (navRef.isReady()) { navRef.navigate('QRCheckin', { entry: pending.entry }); setPending(null); }
    }, 400);
    return () => clearInterval(t);
  }, [pending, user]);

  return null;
}