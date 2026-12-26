import { ArrowUp, Globe, Moon, Sun } from 'lucide-react';
import { PERSONAL, UI_COPY, type Language } from '../data/portfolio';

interface FooterProps {
  lang: Language;
  isDark: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

export function Footer({ lang, isDark, onToggleLang, onToggleTheme }: FooterProps) {
  const t = UI_COPY[lang];
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200/80 bg-[#fafafa] py-10 dark:border-zinc-800/80 dark:bg-[#0b0d12]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {PERSONAL.fullName}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">© {currentYear}</span> · {t.footer.rights}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-zinc-200 px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 sm:h-8 sm:px-2.5 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono">{lang.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.controls.lightMode : t.controls.darkMode}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 sm:h-8 sm:w-8 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            {isDark ? <Sun className="h-4 w-4 sm:h-3.5 sm:w-3.5" /> : <Moon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
          </button>

          <a
            href="#inicio"
            className="inline-flex h-10 items-center gap-1.5 pl-1 text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-900 sm:h-8 sm:pl-2 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            {t.footer.backToTop}
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
