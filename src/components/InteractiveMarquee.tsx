import type { Language } from '../data/portfolio';

interface InteractiveMarqueeProps {
  lang: Language;
}

const ITEMS: Record<Language, string[]> = {
  es: [
    'Operación de Turbina III',
    'Reparación de Tarjetas Electrónicas',
    'Electricidad Industrial y Residencial',
    'Circuito Cerrado de Televisión (CCTV)',
    'Redes y Telecomunicaciones',
    'Diseño y Análisis de Circuitos',
    'Soporte Técnico Especializado',
    'Liderazgo Ignaciano AUSJAL',
  ],
  en: [
    'Turbine III Operations',
    'Electronic Board Repair',
    'Industrial & Residential Electricity',
    'Closed-Circuit Television (CCTV)',
    'Networks & Telecommunications',
    'Circuit Design & Analysis',
    'Specialized Technical Support',
    'AUSJAL Ignatian Leadership',
  ],
};

export function InteractiveMarquee({ lang }: InteractiveMarqueeProps) {
  const list = ITEMS[lang];

  return (
    <div
      aria-label={lang === 'es' ? 'Especialidades técnicas' : 'Technical specialties'}
      className="marquee-container relative overflow-hidden border-y border-zinc-200/90 bg-zinc-900 py-4 text-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/90"
    >
      {/* Subtle edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-zinc-900 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-zinc-900 to-transparent"
      />

      <div className="marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} aria-hidden={dup === 1} className="flex items-center gap-8 pr-8">
            {list.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="inline-flex items-center gap-8 font-display text-sm font-medium tracking-tight text-zinc-200 sm:text-base whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-amber-500" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
