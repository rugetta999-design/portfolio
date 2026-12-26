import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { PERSONAL, type Language } from '../data/portfolio';
import { CharacterAvatar2D } from './CharacterAvatar2D';

interface NameBannerProps {
  lang: Language;
  isDark: boolean;
}

export function NameBanner({ lang, isDark }: NameBannerProps) {

  return (
    <section
      aria-label={PERSONAL.fullName}
      className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col justify-center overflow-hidden border-b border-zinc-200/90 bg-white/90 dark:border-zinc-800/90 dark:bg-[#0d1118]/90"
    >
      <div className="flex w-full flex-1 flex-row items-center justify-between gap-3 px-4 py-7 sm:gap-8 sm:px-8 md:gap-10 md:px-12 lg:gap-12 lg:px-16 xl:px-24">
        {/* Left: Full-viewport display name, role & interactive actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="flex min-w-0 max-w-3xl flex-1 flex-col items-start text-left"
        >
          <p className="text-[11px] font-semibold text-amber-700 sm:text-sm dark:text-amber-400">
            {lang === 'es' ? 'Portafolio personal' : 'Personal portfolio'}
            <span aria-hidden="true" className="mx-1.5 text-zinc-400 sm:mx-2">
              ·
            </span>
            <span className="font-normal text-zinc-600 dark:text-zinc-400">
              {PERSONAL.location}
            </span>
          </p>

          <h1 className="mt-2.5 font-display text-[clamp(1.45rem,5vw,5.25rem)] font-bold leading-[1.0] tracking-[-0.036em] text-zinc-900 text-balance sm:mt-4 dark:text-zinc-50">
            Ángel Eduardo
            <br />
            <span className="text-amber-600 dark:text-amber-400">Rodríguez</span>{' '}
            Valecillos
          </h1>

          <p className="mt-3 max-w-[52ch] text-xs leading-relaxed text-zinc-600 sm:mt-6 sm:text-base lg:text-lg dark:text-zinc-300/90">
            {lang === 'es'
              ? 'Técnico Superior Universitario en Electrónica, Operador de Generación III y Coordinador de Soporte Técnico e Infraestructura.'
              : 'Higher University Technician in Electronics, Generation III Operator, and Technical Support & Infrastructure Coordinator.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-9 sm:gap-3">
            <a
              href="#inicio"
              className="inline-flex h-11 items-center gap-1.5 rounded-md border border-zinc-300 px-4 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-900 whitespace-nowrap shrink-0 sm:px-5 sm:text-sm dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-400"
            >
              <span>{lang === 'es' ? 'Ver portafolio' : 'Explore portfolio'}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        {/* Right: Stylized animated 2D character showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="flex shrink-0 flex-col items-center gap-2 sm:gap-3.5"
        >
          <div className="relative h-[108px] w-[108px] overflow-hidden rounded-full border-2 border-amber-500/80 bg-zinc-100 shadow-2xl shadow-amber-500/15 min-[420px]:h-[126px] min-[420px]:w-[126px] sm:h-[200px] sm:w-[200px] md:h-[260px] md:w-[260px] lg:h-[360px] lg:w-[360px] xl:h-[420px] xl:w-[420px] dark:border-amber-400/80 dark:bg-[#141821] dark:shadow-black/45">
            <CharacterAvatar2D outfit="jacket" isDark={isDark} />
          </div>
          <p className="hidden text-center font-mono text-[10px] text-zinc-500 sm:block sm:text-[11px] dark:text-zinc-400">
            {lang === 'es' ? 'Sigue tu cursor' : 'Follows your cursor'}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
