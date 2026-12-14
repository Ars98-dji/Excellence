import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './fr';
import en from './en';

export const LOCALES = ['fr', 'en'] as const;
const STORAGE_KEY = 'lx_locale';

function initialLocale(): string {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && (LOCALES as readonly string[]).includes(saved)) return saved;
    return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'fr';
}

i18n.use(initReactI18next).init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    lng: initialLocale(),
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
    localStorage.setItem(STORAGE_KEY, lng);
    document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.language;

export default i18n;
