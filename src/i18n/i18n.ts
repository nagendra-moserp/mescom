// Enable fallbacks if you want `en-US` and `en-GB` to fallback to `en`
// i18n.fallbacks = true;

import {I18n} from 'i18n-js';
import {Alert} from 'react-native';

// Add different defaultLocale here (default is 'en'). It will be used as a fallback when device locale isn't found in translations
// i18n.defaultLocale = 'en';

// Add translations here

import en from './languages/en.json';
import kan from './languages/kan.json';

// i18n.locale = 'en';

// i18n.store(en);
// i18n.store(kan);

export function UpdateLanguage(language: 'en' | 'kan') {
  if (language === 'en' || language === 'kan') {
    i18n.locale = language;
    // i18n.locale = 'language';

    // console.log(i18n.locale);
  }
}

const i18n = new I18n({
  en: en,
  kan: kan,
});

export function Geti18Name(name: string) {
  return i18n.t(name);
}
