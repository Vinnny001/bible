// Translations available in the app.
// `size` is the approximate download size of the full offline package.
export const TRANSLATIONS = [
  {
    id: 'SUV',
    lang: 'sw',
    short: 'SUV',
    name: 'Swahili Union Version',
    nativeName: 'Biblia Takatifu — Union Version',
    size: '2.1 MB',
  },
  {
    id: 'KJV',
    lang: 'en',
    short: 'KJV',
    name: 'King James Version',
    nativeName: 'King James Version (1769)',
    size: '2.6 MB',
  },
  {
    id: 'BSB',
    lang: 'en',
    short: 'BSB',
    name: 'Berean Standard Bible',
    nativeName: 'Berean Standard Bible',
    size: '1.6 MB',
  },
]

export const LANGUAGES = [
  { id: 'sw', label: 'Kiswahili', sub: 'Swahili' },
  { id: 'en', label: 'English', sub: 'Kiingereza' },
]

export const DEFAULT_TRANSLATION = { sw: 'SUV', en: 'KJV' }

export function getTranslation(id) {
  return TRANSLATIONS.find((t) => t.id === id) || TRANSLATIONS[0]
}
