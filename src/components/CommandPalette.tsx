import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownToLine,
  ArrowUpRight,
  Globe,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { CV_PDF_PATH, PERSONAL, UI_COPY, type Language } from '../data/portfolio';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  isDark: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

interface ActionEntry {
  id: string;
  group: string;
  label: string;
  hint?: string;
  onSelect: () => void;
}

export function CommandPalette({
  open,
  onClose,
  lang,
  isDark,
  onToggleLang,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const t = UI_COPY[lang];

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const actions = useMemo<ActionEntry[]>(() => {
    const navGroup = lang === 'es' ? 'Navegación' : 'Navigation';
    const prefGroup = lang === 'es' ? 'Acciones' : 'Actions';

    const scrollTo = (id: string) => {
      onClose();
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    };

    return [
      { id: 'nav-experience', group: navGroup, label: t.nav.experience, onSelect: () => scrollTo('experiencia') },
      { id: 'nav-education', group: navGroup, label: t.nav.education, onSelect: () => scrollTo('formacion') },
      { id: 'nav-contact', group: navGroup, label: t.nav.contact, onSelect: () => scrollTo('contacto') },
      {
        id: 'act-theme',
        group: prefGroup,
        label: isDark
          ? lang === 'es'
            ? 'Cambiar a modo claro'
            : 'Switch to light mode'
          : lang === 'es'
            ? 'Cambiar a modo oscuro'
            : 'Switch to dark mode',
        onSelect: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-lang',
        group: prefGroup,
        label:
          lang === 'es'
            ? 'Cambiar idioma a Inglés (EN)'
            : 'Switch language to Spanish (ES)',
        onSelect: () => {
          onToggleLang();
          onClose();
        },
      },
      {
        id: 'act-cv',
        group: prefGroup,
        label: lang === 'es' ? 'Descargar Currículum PDF' : 'Download Resume PDF',
        hint: PERSONAL.cvFileName,
        onSelect: () => {
          const link = document.createElement('a');
          link.href = CV_PDF_PATH;
          link.download = PERSONAL.cvFileName;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.click();
          onClose();
        },
      },
    ];
  }, [isDark, lang, onClose, onToggleLang, onToggleTheme, t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.hint?.toLowerCase().includes(q) ?? false),
    );
  }, [actions, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'es' ? 'Exploración rápida' : 'Quick jump menu'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#141923]"
          >
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'es'
                    ? 'Buscar sección o acción...'
                    : 'Search section or action...'
                }
                className="w-full bg-transparent text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none sm:text-sm dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
                className="inline-flex h-9 w-9 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 sm:h-7 sm:w-7 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  {lang === 'es' ? 'Sin resultados para tu búsqueda.' : 'No matching results.'}
                </p>
              ) : (
                <div className="space-y-1">
                  {filtered.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onSelect}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-amber-500/10 dark:hover:bg-amber-500/15"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {item.label}
                        </p>
                        <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.group}
                          {item.hint ? ` · ${item.hint}` : ''}
                        </p>
                      </div>

                      <span className="shrink-0 text-zinc-400">
                        {item.id === 'act-theme' ? (
                          isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />
                        ) : item.id === 'act-lang' ? (
                          <Globe className="h-3.5 w-3.5" />
                        ) : item.id === 'act-cv' ? (
                          <ArrowDownToLine className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
