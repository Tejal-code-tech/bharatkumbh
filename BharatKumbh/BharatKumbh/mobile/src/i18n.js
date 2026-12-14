// Marathi / Hindi / English. Missing keys fall back to English.
const en = {
  selectLanguage: 'Select Your Language', selectRole: 'Select your role', login: 'LOGIN', emailOrId: 'Email or User ID', password: 'Password',
  guest: 'Continue as Guest (Pilgrim)', signup: "Don't have an account? Sign up", haveAccount: 'Already have an account? Login', createAccount: 'CREATE ACCOUNT', fullName: 'Full name',
  welcome: 'Welcome to Bharat Kumbh App', welcomeText: 'Login or sign up to access your personalized dashboard, get real-time updates, and connect with the Kumbh community. Select your role above to continue.',
  admin: 'Admin', volunteer: 'Volunteer', medical: 'Medical Team', pilgrim: 'Pilgrim',
  home: 'Home', navigate: 'Navigate', assistant: 'Assistant', medicalTab: 'Medical', navigation: 'Navigation', profile: 'Profile', sos: 'SOS', qr: 'QR Check-in', lostFound: 'Lost & Found', about: 'About Us',
  sacredServices: 'Sacred Services', attractions: 'Attractions around Nashik', taste: 'Taste of Nashik', signOut: 'Sign Out', tasks: 'Tasks', lost: 'Lost', chat: 'Chat', cases: 'Cases', camp: 'Camp', inventory: 'Inventory',
  volunteers: 'Volunteers', registrations: 'Registrations', emergency: 'Emergency',
};
const hi = {
  selectLanguage: 'अपनी भाषा चुनें', selectRole: 'अपनी भूमिका चुनें', login: 'लॉगिन', emailOrId: 'ईमेल या यूज़र आईडी', password: 'पासवर्ड',
  guest: 'अतिथि (श्रद्धालु) के रूप में जारी रखें', signup: 'खाता नहीं है? साइन अप करें', haveAccount: 'पहले से खाता है? लॉगिन', createAccount: 'खाता बनाएँ', fullName: 'पूरा नाम',
  welcome: 'भारत कुंभ ऐप में आपका स्वागत है', welcomeText: 'अपना डैशबोर्ड देखने, रीयल-टाइम अपडेट पाने और कुंभ समुदाय से जुड़ने के लिए लॉगिन या साइन अप करें।',
  admin: 'एडमिन', volunteer: 'स्वयंसेवक', medical: 'मेडिकल टीम', pilgrim: 'श्रद्धालु',
  home: 'होम', navigate: 'नेविगेट', assistant: 'सहायक', medicalTab: 'मेडिकल', navigation: 'नेविगेशन', profile: 'प्रोफ़ाइल', sos: 'एसओएस', qr: 'क्यूआर चेक-इन', lostFound: 'खोया-पाया', about: 'हमारे बारे में',
  sacredServices: 'पवित्र सेवाएँ', attractions: 'नाशिक के आसपास आकर्षण', taste: 'नाशिक का स्वाद', signOut: 'साइन आउट', tasks: 'कार्य', lost: 'खोया', chat: 'चैट', cases: 'केस', camp: 'कैंप', inventory: 'सामग्री',
  volunteers: 'स्वयंसेवक', registrations: 'पंजीकरण', emergency: 'आपातकाल',
};
const mr = {
  selectLanguage: 'तुमची भाषा निवडा', selectRole: 'तुमची भूमिका निवडा', login: 'लॉगिन', emailOrId: 'ईमेल किंवा युजर आयडी', password: 'पासवर्ड',
  guest: 'पाहुणा (भाविक) म्हणून सुरू ठेवा', signup: 'खाते नाही? साइन अप करा', haveAccount: 'आधीच खाते आहे? लॉगिन', createAccount: 'खाते तयार करा', fullName: 'पूर्ण नाव',
  welcome: 'भारत कुंभ अ‍ॅपमध्ये आपले स्वागत आहे', welcomeText: 'तुमचा डॅशबोर्ड पाहण्यासाठी, रिअल-टाइम अपडेट्स मिळवण्यासाठी आणि कुंभ समुदायाशी जोडले जाण्यासाठी लॉगिन किंवा साइन अप करा.',
  admin: 'अ‍ॅडमिन', volunteer: 'स्वयंसेवक', medical: 'वैद्यकीय पथक', pilgrim: 'भाविक',
  home: 'होम', navigate: 'नेव्हिगेट', assistant: 'सहाय्यक', medicalTab: 'वैद्यकीय', navigation: 'नेव्हिगेशन', profile: 'प्रोफाइल', sos: 'एसओएस', qr: 'क्यूआर चेक-इन', lostFound: 'हरवले-सापडले', about: 'आमच्याबद्दल',
  sacredServices: 'पवित्र सेवा', attractions: 'नाशिकजवळील आकर्षणे', taste: 'नाशिकची चव', signOut: 'साइन आउट', tasks: 'कामे', lost: 'हरवले', chat: 'चॅट', cases: 'केसेस', camp: 'शिबिर', inventory: 'साठा',
  volunteers: 'स्वयंसेवक', registrations: 'नोंदणी', emergency: 'आणीबाणी',
};
export const LANGS = [
  { code: 'mr', native: 'मराठी', name: 'Marathi', sub: 'मराठी भाषा निवडा', flag: '🇮🇳' },
  { code: 'hi', native: 'हिंदी', name: 'Hindi', sub: 'हिंदी भाषा चुनें', flag: '🇮🇳' },
  { code: 'en', native: 'English', name: 'English', sub: 'Select English language', flag: '🇬🇧' },
];
const dict = { en, hi, mr };
import { PHRASES } from './phrases';
const IDX = { hi: {}, mr: {} };
PHRASES.forEach(([e, h, m]) => { IDX.hi[e.toLowerCase()] = h; IDX.mr[e.toLowerCase()] = m; });
const look = (lang, k) => (IDX[lang] || {})[k.trim().toLowerCase()];

// Translate any English UI text (exact phrase, "Label: value", "a • b", with numbers / emoji around it)
export function trText(lang, str) {
  if (!lang || lang === 'en' || typeof str !== 'string' || !str) return str;
  if (str.includes(' • ')) return str.split(' • ').map((x) => trText(lang, x)).join(' • ');
  const whole = look(lang, str);
  const lead = str.match(/^\s*/)[0], trail = str.match(/\s*$/)[0];
  if (whole) return lead + whole + trail;
  const m = str.match(/^([^A-Za-z]*)([A-Za-z][\s\S]*?)([^A-Za-z]*)$/);
  if (!m) return str;
  const [, pre, core, suf] = m;
  const hit = look(lang, core) || look(lang, core + suf);
  if (hit) return pre + hit + suf;
  const k = core.indexOf(': ');
  if (k > 0) {
    const a = look(lang, core.slice(0, k));
    if (a) return pre + a + ': ' + trText(lang, core.slice(k + 2)) + suf;
  }
  return str;
}
export const trNode = (lang, c) => (typeof c === 'string' ? trText(lang, c) : Array.isArray(c) ? c.map((x) => (typeof x === 'string' ? trText(lang, x) : x)) : c);
export const translate = (lang, key) => (dict[lang] && dict[lang][key]) || en[key] || trText(lang, key);
