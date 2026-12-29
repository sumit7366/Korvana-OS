export interface TranslationDict {
  [key: string]: string | TranslationDict;
}

export const SUPPORTED_LOCALES = [
  { locale: 'en-US', label: 'English' },
  { locale: 'es-ES', label: 'Español' },
  { locale: 'fr-FR', label: 'Français' },
  { locale: 'ro-RO', label: 'Română' },
  { locale: 'de-DE', label: 'Deutsch' },
  { locale: 'pt-BR', label: 'Português (Brasil)' },

  // // Indian languages
  { locale: 'hi-IN', label: 'हिंदी' },          // Hindi
  // { locale: 'bn-IN', label: 'বাংলা' },         // Bengali
  // { locale: 'te-IN', label: 'తెలుగు' },       // Telugu
  // { locale: 'mr-IN', label: 'मराठी' },         // Marathi
  // { locale: 'ta-IN', label: 'தமிழ்' },         // Tamil
  { locale: 'ur-IN', label: 'اردو' },         // Urdu
  // { locale: 'gu-IN', label: 'ગુજરાતી' },       // Gujarati
  // { locale: 'kn-IN', label: 'ಕನ್ನಡ' },         // Kannada
  // { locale: 'ml-IN', label: 'മലയാളം' },       // Malayalam
  // { locale: 'or-IN', label: 'ଓଡ଼ିଆ' },        // Odia
  // { locale: 'pa-IN', label: 'ਪੰਜਾਬੀ' },       // Punjabi
  // { locale: 'as-IN', label: 'অসমীয়া' },        // Assamese
  // { locale: 'sd-IN', label: 'سنڌي' },         // Sindhi
  // { locale: 'ks-IN', label: 'کٲشُر' },         // Kashmiri
  // { locale: 'ne-IN', label: 'नेपाली' },        // Nepali
  // { locale: 'bn-IN', label: 'বিষ্ণু' },       // Bodo (alternate script sometimes Bengali)
  // { locale: 'doi-IN', label: 'ਦੋਗਰੀ' },       // Dogri
  // { locale: 'km-IN', label: 'ខ្មែរ' },         // Konkani (some representations use "gomantak")
  { locale: 'sa-IN', label: 'संस्कृतम्' },     // Sanskrit
  // { locale: 'ma-IN', label: 'माईथिली' },      // Maithili
  // { locale: 'mni-IN', label: 'মণিপুরী' },      // Manipuri
  // { locale: 'bpy-IN', label: 'বিষ্ণুপ্রিয়' },  // Bishnupriya (optional, less common)
] as const;


export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]['locale'];
