import { useEffect, useState } from 'react';
import type { Lang } from '../types/domain';
export function useLanguage() {
  const [lang, setLang] = useState<Lang>(() => { try { return localStorage.getItem('geoassets.language') === 'en' ? 'en' : 'ar'; } catch { return 'ar'; } });
  useEffect(() => {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('geoassets.language', lang); } catch { /* Preference persistence is optional. */ }
  }, [lang]);
  return [lang, setLang] as const;
}
