import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownToLine, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { CV_PDF_PATH, PERSONAL, UI_COPY, type Language } from '../data/portfolio';

interface NavbarProps {
  lang: Language;
  isDark: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

export function Navbar({ lang, isDark, onToggleLang, onToggleTheme }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const t = UI_COPY[lang];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navLinks = [
    { href: '#experiencia', label: t.nav.experience },
    { href: '#formacion', label: t.nav.education },
    { href: '#contacto', label: t.nav.contact },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#fafafa]/88 dark:bg-[#0b0d12]/88 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      {/* Strict 3-zone Top Bar Contract */}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-8">
        {/* Zone 1: Single-element wordmark */}
        <a
          href="#inicio"
          className="font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0"
        >
          {PERSONAL.shortName}
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 transition-colors duration-150 hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
            >
              {link.label}
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-amber-600 transition-transform duration-200 ease-out group-hover:scale-x-100 dark:bg-amber-400" />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (desktop) / menu button (mobile) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={CV_PDF_PATH}
            target="_blank"
            rel="noopener noreferrer"
            download={PERSONAL.cvFileName}
            className="hidden sm:inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-50 transition-colors duration-150 hover:bg-amber-600 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-amber-400 whitespace-nowrap shrink-0"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
            {t.nav.downloadCv}
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 md:hidden shrink-0"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-zinc-200 bg-[#fafafa] px-4 pb-5 pt-2 dark:border-zinc-800 dark:bg-[#09090b] md:hidden"
          >
            <nav className="flex flex-col divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-3.5 text-base font-medium text-zinc-800 dark:text-zinc-200"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/70 pt-4 dark:border-zinc-800/70">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md border border-zinc-200 px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono">{lang.toUpperCase()}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={isDark ? t.controls.lightMode : t.controls.darkMode}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>

              <a
                href={CV_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                download={PERSONAL.cvFileName}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-zinc-900 px-4 text-xs font-medium text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
                {t.nav.downloadCv}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
