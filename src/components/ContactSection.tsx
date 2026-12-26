import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownToLine, ArrowUpRight, Check, Copy, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { CV_PDF_PATH, PERSONAL, REFERENCES, UI_COPY, type Language } from '../data/portfolio';

interface ContactSectionProps {
  lang: Language;
}

const TOPICS: Record<Language, Array<{ id: string; label: string; subject: string }>> = {
  es: [
    { id: 'job', label: 'Oportunidad laboral', subject: 'Oportunidad laboral en Electrónica / Operaciones' },
    { id: 'cctv', label: 'Redes y CCTV', subject: 'Consulta sobre instalación o soporte CCTV / Redes' },
    { id: 'repair', label: 'Tarjetas y equipos', subject: 'Soporte técnico / Reparación de tarjetas electrónicas' },
    { id: 'general', label: 'Consulta general', subject: 'Contacto profesional desde tu portafolio' },
  ],
  en: [
    { id: 'job', label: 'Job opportunity', subject: 'Role opportunity in Electronics / Operations' },
    { id: 'cctv', label: 'Networks & CCTV', subject: 'Inquiry about CCTV / Networking support' },
    { id: 'repair', label: 'Boards & hardware', subject: 'Technical support / Electronic board repair' },
    { id: 'general', label: 'General inquiry', subject: 'Professional inquiry from your portfolio' },
  ],
};

export function ContactSection({ lang }: ContactSectionProps) {
  const t = UI_COPY[lang].contact;
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [activeTopic, setActiveTopic] = useState<string>('job');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(TOPICS[lang][0].subject);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSelectTopic = (topicId: string, topicSubject: string) => {
    setActiveTopic(topicId);
    setSubject(topicSubject);
  };

  const handleCopy = async (field: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Clipboard API fallback skipped safely
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSending) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (
      trimmedName.length < 2 ||
      !emailValid ||
      trimmedMessage.length < 10
    ) {
      setError(t.validationError);
      return;
    }

    setError('');
    setIsSending(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: subject.trim(),
          message: trimmedMessage,
          website,
        }),
      });

      if (response.ok) {
        setSent(true);
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (payload?.error === 'rate_limited') {
        setError(t.rateLimitError);
      } else if (payload?.error === 'not_configured') {
        setError(t.notConfiguredError);
      } else if (payload?.error === 'invalid_api_key') {
        setError(t.invalidApiKeyError);
      } else if (payload?.error === 'invalid_from') {
        setError(t.invalidFromError);
      } else if (payload?.error === 'domain_restricted') {
        setError(t.domainRestrictedError);
      } else if (payload?.error === 'validation_error') {
        setError(t.validationError);
      } else {
        setError(t.sendError);
      }
    } catch {
      setError(t.sendError);
    } finally {
      setIsSending(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setWebsite('');
    setError('');
    setSent(false);
  };

  return (
    <section
      id="contacto"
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

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column */}
          <div className="space-y-8 lg:col-span-5">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.directTitle}
              </h3>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-amber-500/50 dark:border-zinc-800 dark:bg-[#141923]">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <Mail className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      {t.emailLabel}
                    </p>
                    <a
                      href={`mailto:${PERSONAL.email}`}
                      className="mt-1 block truncate text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                    >
                      {PERSONAL.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', PERSONAL.email)}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors sm:h-8 sm:px-2.5 ${
                      copiedField === 'email'
                        ? 'border-amber-500 bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {copiedField === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.copy}
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-amber-500/50 dark:border-zinc-800 dark:bg-[#141923]">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <Phone className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      {t.phoneLabel}
                    </p>
                    <a
                      href={PERSONAL.phoneHref}
                      className="mt-1 block font-mono text-sm font-medium text-zinc-900 tabular-nums hover:underline dark:text-zinc-100"
                    >
                      {PERSONAL.phoneDisplay}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', PERSONAL.phoneDisplay)}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors sm:h-8 sm:px-2.5 ${
                      copiedField === 'phone'
                        ? 'border-amber-500 bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.copy}
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#141923]">
                  <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    {t.locationLabel}
                  </p>
                  <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {PERSONAL.location}
                  </p>
                </div>
              </div>
            </div>

            {/* Download CV Card */}
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-5 dark:border-amber-500/25 dark:bg-amber-500/[0.07]">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.cvCardTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                {t.cvCardText}
              </p>
              <a
                href={CV_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                download={PERSONAL.cvFileName}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 px-4 text-xs font-medium text-white transition-colors hover:bg-amber-600 sm:h-10 sm:w-auto dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
                {t.cvCardAction}
              </a>
            </div>

            {/* References */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.referencesTitle}
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {REFERENCES.map((ref) => (
                  <div
                    key={ref.name}
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#141923]"
                  >
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {ref.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {ref.note[lang]}
                    </p>
                    <a
                      href={ref.telHref}
                      className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-amber-700 tabular-nums hover:underline dark:text-amber-400"
                    >
                      {ref.phone}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Interactive form with quick topic selector */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-[#141923] lg:col-span-7"
          >
            <h3 className="font-display text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.formTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.formSubtitle}
            </p>

            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-8 rounded-xl border border-amber-500/40 bg-amber-500/[0.06] p-6"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{t.sentTitle}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {t.sentText}
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-5 inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-4 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
                  >
                    {t.sendAnother}
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-5"
                >
                  {/* Hidden honeypot field against automated spam */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  {/* Interactive topic buttons */}
                  <div>
                    <p className="mb-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {lang === 'es' ? 'Motivo rápido' : 'Quick topic'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS[lang].map((topic) => {
                        const isSelected = activeTopic === topic.id;
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => handleSelectTopic(topic.id, topic.subject)}
                            aria-pressed={isSelected}
                            className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors sm:py-1.5 ${
                              isSelected
                                ? 'border-amber-500 bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-amber-500/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                            }`}
                          >
                            {topic.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        {t.fieldName}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.fieldNamePlaceholder}
                        className="h-11 w-full rounded-md border border-zinc-200 bg-[#fafafa] px-3.5 text-base text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-amber-500 focus:outline-none sm:text-sm dark:border-zinc-800 dark:bg-[#0b0d12] dark:text-zinc-100"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        {t.fieldEmail}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.fieldEmailPlaceholder}
                        className="h-11 w-full rounded-md border border-zinc-200 bg-[#fafafa] px-3.5 text-base text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-amber-500 focus:outline-none sm:text-sm dark:border-zinc-800 dark:bg-[#0b0d12] dark:text-zinc-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      {t.fieldSubject}
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t.fieldSubjectPlaceholder}
                      className="h-11 w-full rounded-md border border-zinc-200 bg-[#fafafa] px-3.5 text-base text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-amber-500 focus:outline-none sm:text-sm dark:border-zinc-800 dark:bg-[#0b0d12] dark:text-zinc-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      {t.fieldMessage}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t.fieldMessagePlaceholder}
                      className="w-full resize-y rounded-md border border-zinc-200 bg-[#fafafa] px-3.5 py-3 text-base leading-relaxed text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-amber-500 focus:outline-none sm:text-sm dark:border-zinc-800 dark:bg-[#0b0d12] dark:text-zinc-100"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}

                  <div className="pt-1">
                    <motion.button
                      type="submit"
                      disabled={isSending}
                      whileHover={isSending ? undefined : { y: -1 }}
                      whileTap={isSending ? undefined : { scale: 0.98 }}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-amber-600 px-6 text-sm font-semibold text-white shadow-sm shadow-amber-600/20 transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-70 sm:h-11 sm:w-auto dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
                    >
                      {isSending ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          {t.sending}
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.submit}
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
