import { Globe } from 'lucide-react';
import { brawlerAudio } from '../game/brawlerAudio';
import { Language, LANGUAGE_OPTIONS } from '../i18n';
import { useI18n } from '../I18nContext';

interface LanguageSwitcherProps {
  compact?: boolean;
  fullWidth?: boolean;
}

export function LanguageSwitcher({ compact = false, fullWidth = false }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useI18n();

  const handleSelect = (next: Language) => {
    if (next === lang) return;
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setLang(next);
  };

  return (
    <div
      role="radiogroup"
      aria-label={t.common.language}
      className={`inline-flex items-center gap-0.5 rounded-lg border border-stone-500/25 bg-[#0c0f14]/88 p-0.5 ${
        fullWidth ? 'w-full justify-between' : ''
      }`}
    >
      {!compact ? (
        <span className="px-1.5 text-stone-400" aria-hidden="true">
          <Globe className="h-3.5 w-3.5" />
        </span>
      ) : null}
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.label}
            title={opt.label}
            onClick={() => handleSelect(opt.id)}
            className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-300 ${
              fullWidth ? 'flex-1 py-1.5' : ''
            } ${
              active
                ? 'bg-[#7f1d1d] text-stone-100 shadow-sm'
                : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'
            }`}
          >
            {opt.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
