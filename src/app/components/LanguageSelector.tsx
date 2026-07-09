import { useLanguage, Language } from '../contexts/LanguageContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Globe } from 'lucide-react';

const languageNames: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  hi: 'हिन्दी',
  fr: 'Français',
  de: 'Deutsch',
  pt: 'Português',
  zh: '中文',
  ar: 'العربية',
  ja: '日本語',
  ru: 'Русский',
  te: 'తెలుగు',
  ta: 'தமிழ்',
  ur: 'اردو',
  ml: 'മലയാളം',
};

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <Globe className="size-4 text-gray-600" />
      <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
        <SelectTrigger className="w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="en">{languageNames.en}</SelectItem>
          <SelectItem value="es">{languageNames.es}</SelectItem>
          <SelectItem value="hi">{languageNames.hi}</SelectItem>
          <SelectItem value="fr">{languageNames.fr}</SelectItem>
          <SelectItem value="de">{languageNames.de}</SelectItem>
          <SelectItem value="pt">{languageNames.pt}</SelectItem>
          <SelectItem value="zh">{languageNames.zh}</SelectItem>
          <SelectItem value="ar">{languageNames.ar}</SelectItem>
          <SelectItem value="ja">{languageNames.ja}</SelectItem>
          <SelectItem value="ru">{languageNames.ru}</SelectItem>
          <SelectItem value="te">{languageNames.te}</SelectItem>
          <SelectItem value="ta">{languageNames.ta}</SelectItem>
          <SelectItem value="ur">{languageNames.ur}</SelectItem>
          <SelectItem value="ml">{languageNames.ml}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
