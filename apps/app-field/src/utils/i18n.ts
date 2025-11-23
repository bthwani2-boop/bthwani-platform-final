import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translations
import ar from '../locales/ar.json';
import en from '../locales/en.json';
import { colors } from '../../../lib/tokens';


i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  resources: {
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: 'ar',
  fallbackLng: 'ar',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export default i18n;
