import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Command, Globe, Moon, Sun } from 'lucide-react';
import { CV_PDF_PATH, PERSONAL, UI_COPY, type Language } from '../data/portfolio';
import { InteractiveLab } from './InteractiveLab';

interface HeroProps {
  lang: Language;
  isDark: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenCommand: () => void;
}

export function Hero({
  lang,
  isDark,
  onToggleLang,
  onToggleTheme,
  onOpenCommand,
}: HeroProps) {
  const t = UI_COPY[lang];

  return (
    <section
      id="inicio"
      className="relative overflow-hidden pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-24"
    >

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8">
        {/* Quiet utility bar: identity + quick palette + language + theme */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/90 pb-4 sm:mb-10 sm:gap-4 dark:border-zinc-800/90">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {PERSONAL.fullName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{PERSONAL.location}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCommand}
              className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white/90 px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:border-amber-500/60 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/90 dark:text-zinc-400 dark:hover:border-amber-500/60 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
            >
              <Command className="h-3 w-3" aria-hidden="true" />
              <span>{lang === 'es' ? 'Explorar rápido' : 'Quick jump'}</span>
              <kbd className="ml-1 rounded bg-zinc-100 px-1 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                ⌘K
              </kbd>
            </button>

            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-md border border-zinc-200 bg-white/90 p-0.5 dark:border-zinc-800 dark:bg-zinc-950/90"
            >
              {(['es', 'en'] as Language[]).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      if (!active) onToggleLang();
                    }}
                    aria-pressed={active}
                    className={`relative rounded px-3 py-1.5 font-mono text-xs font-medium transition-colors sm:px-2.5 sm:py-1 sm:text-[11px] whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lang-indicator"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded bg-amber-500/15 dark:bg-amber-500/20"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      {code === 'es' && <Globe className="h-3 w-3 opacity-70" aria-hidden="true" />}
                      {code.toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.controls.lightMode : t.controls.darkMode}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-zinc-200 bg-white/90 px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-amber-500/60 hover:bg-zinc-50 sm:h-8 sm:px-2.5 dark:border-zinc-800 dark:bg-zinc-950/90 dark:text-zinc-300 dark:hover:border-amber-500/60 dark:hover:bg-zinc-900 whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span className="hidden sm:inline">{lang === 'es' ? 'Claro' : 'Light'}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-zinc-600" aria-hidden="true" />
                  <span className="hidden sm:inline">{lang === 'es' ? 'Oscuro' : 'Dark'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main split-screen hero */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-5"
          >
            <p className="mb-4 text-sm font-semibold text-amber-700 dark:text-amber-400">
              {lang === 'es' ? 'TSU en Electrónica' : 'Electronics Technician (TSU)'}{' '}
              <span aria-hidden="true" className="mx-1.5 text-zinc-400">
                ·
              </span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">
                {lang === 'es' ? 'Operador de Turbina III' : 'Turbine III Operator'}
              </span>
            </p>

            <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-zinc-900 dark:text-zinc-50">
              {lang === 'es' ? (
                <>
                  Electrónica aplicada,{' '}
                  <span className="text-amber-600 dark:text-amber-400">operación industrial</span>{' '}
                  y soluciones precisas.
                </>
              ) : (
                <>
                  Applied electronics,{' '}
                  <span className="text-amber-600 dark:text-amber-400">industrial operations</span>,
                  and reliable solutions.
                </>
              )}
            </h2>

            <p className="mt-6 max-w-[54ch] text-[15px] leading-[1.7] text-zinc-600 dark:text-zinc-300/90">
              {t.hero.lead}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <motion.a
                href="#experiencia"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-600 px-5 text-sm font-semibold text-white shadow-sm shadow-amber-600/25 transition-colors hover:bg-amber-700 sm:w-auto dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400 whitespace-nowrap shrink-0"
              >
                {lang === 'es' ? 'Explorar trayectoria' : 'Explore experience'}
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>

              <a
                href={CV_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white/80 px-4 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-900 hover:bg-white sm:w-auto dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-400 whitespace-nowrap shrink-0"
              >
                <span>{t.hero.ctaSecondary}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </motion.div>

          {/* Right column: Upgraded Interactive Engineering Lab */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <InteractiveLab lang={lang} isDark={isDark} />
          </motion.div>
        </div>

        {/* Full-width interactive metric strip below hero split */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-4"
        >
          {t.hero.metrics.map((metric, idx) => (
            <motion.div
              key={metric.label}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18 }}
              className="rounded-xl border border-zinc-200/90 bg-white/90 p-4 shadow-xs transition-colors hover:border-amber-500/50 sm:p-5 dark:border-zinc-800 dark:bg-[#11151d]/90 dark:hover:border-amber-500/40"
            >
              <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
                0{idx + 1}
              </span>
              <div className="mt-1 font-mono text-xl font-semibold tracking-tight text-zinc-900 tabular-nums sm:text-2xl dark:text-zinc-50">
                {metric.value}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {metric.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
