import { useI18n } from '../i18n';

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <button 
      className="language-switcher"
      onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
      title={locale === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
    >
      <span className="language-icon">🌐</span>
      <span className="language-text">{t('nav.language')}</span>
    </button>
  );
}
