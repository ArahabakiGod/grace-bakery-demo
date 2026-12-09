import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import Backend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';
import { DEMO } from './demo/flag';
import { addExtra } from './demo/extraTranslations';

i18n
    .use(Backend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        fallbackLng: DEMO ? 'ru' : 'en',
        debug: !DEMO,
        ...(DEMO ? { lng: localStorage.getItem('i18nextLng') || 'de', backend: { loadPath: `${process.env.PUBLIC_URL || '.'}/locales/{{lng}}/translation.json` } } : {}),

        interpolation: {
            escapeValue: false, // not needed for react as it escapes by default
        }
    });


if (DEMO) {
    i18n.on('loaded', () => addExtra(i18n));
    i18n.on('languageChanged', () => addExtra(i18n));
}

export default i18n;