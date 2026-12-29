import type { TranslationDict } from './types';

// Existing locales
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { ro } from './locales/ro';
import { de } from './locales/de';
import { pt } from './locales/pt';
import { hi } from './locales/hi';
// import { bn } from './locales/bn';
// import { te } from './locales/te';
// import { mr } from './locales/mr';
// import { ta } from './locales/ta';
import { ur } from './locales/ur';
// import { gu } from './locales/gu';
// import { kn } from './locales/kn';
// import { ml } from './locales/ml';
// import { or } from './locales/or';
// import { pa } from './locales/pa';
// import { as } from './locales/as';
// import { sd } from './locales/sd';
// import { ks } from './locales/ks';
// import { ne } from './locales/ne';
// import { doi } from './locales/doi';
import { sa } from './locales/sa';
// import { mai } from './locales/mai';
// import { mni } from './locales/mni';

export { SUPPORTED_LOCALES, type SupportedLocale, type TranslationDict } from './types';

export const translations: Record<string, TranslationDict> = {
  en,
  es,
  fr,
  ro,
  de,
  pt,

  // // Indian locales
  hi,
  // bn,
  // te,
  // mr,
  // ta,
  ur,
  // gu,
  // kn,
  // ml,
  // or,
  // pa,
  // as,
  // sd,
  // ks,
  // ne,
  // doi,
  sa,
  // mai,
  // mni,
};
