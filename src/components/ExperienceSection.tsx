import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { EXPERIENCES, SKILL_GROUPS, UI_COPY, type Language } from '../data/portfolio';

interface ExperienceSectionProps {
  lang: Language;
}

const SKILL_MATCH_COMPANIES: Record<string, string[]> = {
  // Spanish + English mapping keywords
  circuit: ['PEQUIVEN', 'CORPOELEC'],
  circuito: ['PEQUIVEN', 'CORPOELEC'],
  tarjeta: ['PEQUIVEN'],
  board: ['PEQUIVEN'],
  electric: ['CORPOELEC', 'PEQUIVEN'],
  turbina: ['CORPOELEC'],
  turbine: ['CORPOELEC'],
  cctv: ['SISTELCA C.A.', 'Tecno Computer C.A.'],
  redes: ['Banca Integral Elimer', 'SISTELCA C.A.', 'Tecno Computer C.A.'],
  network: ['Banca Integral Elimer', 'SISTELCA C.A.', 'Tecno Computer C.A.'],
  computador: ['Banca Integral Elimer', 'SISTELCA C.A.', 'Tecno Computer C.A.'],
  laptop: ['Banca Integral Elimer', 'SISTELCA C.A.', 'Tecno Computer C.A.'],
  teléfono: ['Tecno Computer C.A.', 'SISTELCA C.A.'],
  phone: ['Tecno Computer C.A.', 'SISTELCA C.A.'],
  crítico: ['CORPOELEC', 'PEQUIVEN'],
  critical: ['CORPOELEC', 'PEQUIVEN'],
  presión: ['Banca Integral Elimer', 'CORPOELEC', 'Tecno Computer C.A.'],
  pressure: ['Banca Integral Elimer', 'CORPOELEC', 'Tecno Computer C.A.'],
  liderazgo: ['Banca Integral Elimer', 'CORPOELEC', 'Tecno Computer C.A.'],
  leadership: ['Banca Integral Elimer', 'CORPOELEC', 'Tecno Computer C.A.'],
  responsabilidad: ['Banca Integral Elimer', 'CORPOELEC', 'PEQUIVEN', 'SISTELCA C.A.', 'Tecno Computer C.A.'],
  accountability: ['Banca Integral Elimer', 'CORPOELEC', 'PEQUIVEN', 'SISTELCA C.A.', 'Tecno Computer C.A.'],
};

function getMatchingCompanies(skill: string): string[] {
  const lower = skill.toLowerCase();
  const hits = new Set<string>();
  for (const [key, list] of Object.entries(SKILL_MATCH_COMPANIES)) {
    if (lower.includes(key)) {
      list.forEach((c) => hits.add(c));
    }
  }
  return Array.from(hits);
}

export function ExperienceSection({ lang }: ExperienceSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(EXPERIENCES[0].id);
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const t = UI_COPY[lang].experience;

  const highlightedCompanies = activeSkill ? getMatchingCompanies(activeSkill) : [];

  return (
    <section
      id="experiencia"
      className="border-t border-zinc-200/80 bg-zinc-50/45 py-14 dark:border-zinc-800/80 dark:bg-[#0d1016]/55 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
            {t.eyebrow}
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            {t.title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.description}
          </p>
        </div>

        {/* Collapsible Experience Cards (Accordion) */}
        <div className="mt-8 sm:mt-12">
          <div className="flex flex-col gap-3">
            {EXPERIENCES.map((exp) => {
              const isOpen = exp.id === expandedId;
              const isSkillMatch = highlightedCompanies.includes(exp.company);
              const panelId = `exp-panel-${exp.id}`;

              return (
                <article
                  key={exp.id}
                  className={`overflow-hidden rounded-2xl border transition-colors duration-150 ${
                    isOpen
                      ? 'border-amber-500/70 bg-white shadow-sm dark:border-amber-500/60 dark:bg-[#141923]'
                      : isSkillMatch
                        ? 'border-amber-400/60 bg-amber-500/[0.06] dark:bg-amber-500/[0.08]'
                        : 'border-zinc-200/80 bg-white/75 hover:border-zinc-300 hover:bg-white dark:border-zinc-800/80 dark:bg-[#11151d]/75 dark:hover:border-zinc-700 dark:hover:bg-[#141923]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setExpandedId((prev) => (prev === exp.id ? null : exp.id))}
                    className="flex w-full items-start justify-between gap-4 p-4 text-left sm:items-center sm:p-6"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <p className="font-mono text-xs font-medium text-amber-700 tabular-nums dark:text-amber-400">
                          {exp.period[lang]}
                        </p>
                        <span aria-hidden="true" className="text-xs text-zinc-400">
                          ·
                        </span>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {exp.location}
                        </p>
                        {isSkillMatch && (
                          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                            · {lang === 'es' ? 'Coincide con habilidad' : 'Matches skill'}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-3">
                        <h3 className="font-display text-lg font-semibold text-zinc-900 sm:text-xl dark:text-zinc-50">
                          {exp.company}
                        </h3>
                        <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                          {exp.role[lang]}
                          {exp.subtitle ? ` — ${exp.subtitle[lang]}` : ''}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors sm:mt-0 ${
                        isOpen
                          ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:border-amber-400/50 dark:bg-amber-400/10 dark:text-amber-400'
                          : 'border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400'
                      }`}
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-zinc-200/80 px-4 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5 dark:border-zinc-800/80">
                          <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300/90">
                            {exp.summary[lang]}
                          </p>

                          <ul className="mt-5 space-y-2.5">
                            {exp.highlights[lang].map((line) => (
                              <li
                                key={line}
                                className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                              >
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                                  aria-hidden="true"
                                />
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-5 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
                            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                              {exp.tags.join(' · ')}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              );
            })}
          </div>
        </div>

        {/* Interactive Skills Explorer + About */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-zinc-200/80 pt-12 lg:grid-cols-12 dark:border-zinc-800/80">
          <div className="lg:col-span-4">
            <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              {t.aboutTitle}
            </h3>
            <p className="mt-3 text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400">
              {t.aboutText}
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {t.skillsTitle}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {activeSkill
                  ? `${lang === 'es' ? 'Mostrando dónde se aplicó' : 'Highlighting roles using'} “${activeSkill}”`
                  : lang === 'es'
                    ? 'Haz clic en una habilidad para resaltarla en la línea de tiempo'
                    : 'Click any skill to highlight matching roles above'}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {SKILL_GROUPS.map((group) => (
                <div key={group.id} className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {group.title[lang]}
                  </h4>
                  <div className="flex flex-col gap-1.5">
                    {group.items[lang].map((skill) => {
                      const selected = activeSkill === skill;
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => setActiveSkill(selected ? null : skill)}
                          aria-pressed={selected}
                          className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors sm:px-3 sm:py-2 ${
                            selected
                              ? 'border-amber-500 bg-amber-600 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-zinc-950'
                              : 'border-zinc-200/80 bg-white text-zinc-800 hover:border-amber-500/50 dark:border-zinc-800 dark:bg-[#141923] dark:text-zinc-200 dark:hover:border-amber-500/40'
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
