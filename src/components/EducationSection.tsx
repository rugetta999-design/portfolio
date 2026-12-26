import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, GraduationCap } from 'lucide-react';
import { COURSES, EDUCATION, UI_COPY, type CourseItem, type Language } from '../data/portfolio';
import { SpotlightCard } from './SpotlightCard';

interface EducationSectionProps {
  lang: Language;
}

type CourseFilter = 'all' | CourseItem['area'];

export function EducationSection({ lang }: EducationSectionProps) {
  const [filter, setFilter] = useState<CourseFilter>('all');
  const t = UI_COPY[lang].education;

  const filteredCourses =
    filter === 'all' ? COURSES : COURSES.filter((course) => course.area === filter);

  return (
    <section
      id="formacion"
      className="border-t border-zinc-200/80 py-14 dark:border-zinc-800/80 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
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

          <div className="flex items-center gap-6 text-xs text-zinc-600 dark:text-zinc-400">
            <div>
              <span className="block font-mono text-xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                264h
              </span>
              <span>{lang === 'es' ? 'Horas certificadas' : 'Certified hours'}</span>
            </div>
            <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />
            <div>
              <span className="block font-mono text-xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                14m
              </span>
              <span>{lang === 'es' ? 'Programas por meses' : 'Multi-month programs'}</span>
            </div>
          </div>
        </div>

        {/* Academic Degrees */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {EDUCATION.map((edu, idx) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.32, delay: idx * 0.06 }}
            >
              <SpotlightCard className="h-full rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs transition-colors hover:border-amber-500/50 dark:border-zinc-800 dark:bg-[#11151d]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono font-medium text-amber-700 tabular-nums dark:text-amber-400">
                      {edu.period[lang]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{edu.location}</span>
                  </div>
                  <GraduationCap
                    className="h-5 w-5 shrink-0 text-amber-600/80 dark:text-amber-400/80"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {edu.degree[lang]}
                </h3>
                <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {edu.institution}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {edu.details[lang]}
                </p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        {/* Courses filter & interactive grid */}
        <div className="mt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              {t.coursesLabel}
            </h3>

            <div
              role="tablist"
              aria-label={t.coursesLabel}
              className="flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg bg-zinc-100 p-1 sm:flex-wrap dark:bg-zinc-900"
            >
              {t.courseFilters.map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item.id as CourseFilter)}
                    className={`relative rounded-md px-3 py-2 text-xs font-medium transition-colors sm:py-1.5 whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-zinc-900 dark:text-zinc-50'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="courses-filter-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-white shadow-xs dark:bg-zinc-800"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            layout
            className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <AnimatePresence mode="popLayout">
              {filteredCourses.map((course) => (
                <motion.div
                  key={course.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-zinc-200/90 bg-white p-5 transition-colors hover:border-amber-500/50 dark:border-zinc-800 dark:bg-[#11151d] dark:hover:border-amber-500/40"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium text-amber-700 dark:text-amber-400">
                        {course.areaLabel[lang]}
                      </span>
                      {course.duration[lang] && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{course.duration[lang]}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{course.date[lang]}</span>
                    </div>
                    <h4 className="mt-2 text-[15px] font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
                      {course.title[lang]}
                    </h4>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{course.institution}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
