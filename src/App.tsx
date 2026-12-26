import { useEffect, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { CommandPalette } from './components/CommandPalette';
import { ContactSection } from './components/ContactSection';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { InteractiveBackdrop } from './components/InteractiveBackdrop';
import { InteractiveCursor } from './components/InteractiveCursor';
import { InteractiveMarquee } from './components/InteractiveMarquee';
import { NameBanner } from './components/NameBanner';
import { Navbar } from './components/Navbar';
import { SEO_COPY, type Language } from './data/portfolio';

function getInitialTheme(): boolean {
  if (typeof window === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'es';
  try {
    const saved = localStorage.getItem('ar-lang');
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'es';
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [commandOpen, setCommandOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  // Keyboard shortcut Ctrl+K / Cmd+K for quick jump palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ar-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = SEO_COPY[lang].title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', SEO_COPY[lang].description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', SEO_COPY[lang].title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', SEO_COPY[lang].description);
    }
    try {
      localStorage.setItem('ar-lang', lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang]);

  const handleToggleLang = () => setLang((prev) => (prev === 'es' ? 'en' : 'es'));
  const handleToggleTheme = () => setIsDark((prev) => !prev);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#fafafa] text-zinc-900 transition-colors duration-200 dark:bg-[#0b0d12] dark:text-zinc-100">
        {/* Global pointer-reactive backdrop */}
        <InteractiveBackdrop isDark={isDark} />

        {/* Contrast-inverting custom pointer */}
        <InteractiveCursor />

        {/* Amber scroll progress hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-amber-600 dark:bg-amber-400"
        />

        <div className="relative z-10">
          <Navbar
            lang={lang}
            isDark={isDark}
            onToggleLang={handleToggleLang}
            onToggleTheme={handleToggleTheme}
          />

          <main>
            <NameBanner lang={lang} isDark={isDark} />
            <Hero
              lang={lang}
              isDark={isDark}
              onToggleLang={handleToggleLang}
              onToggleTheme={handleToggleTheme}
              onOpenCommand={() => setCommandOpen(true)}
            />
            <InteractiveMarquee lang={lang} />
            <ExperienceSection lang={lang} />
            <EducationSection lang={lang} />
            <ContactSection lang={lang} />
          </main>

          <Footer
            lang={lang}
            isDark={isDark}
            onToggleLang={handleToggleLang}
            onToggleTheme={handleToggleTheme}
          />
        </div>

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          lang={lang}
          isDark={isDark}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
        />
      </div>
    </MotionConfig>
  );
}
