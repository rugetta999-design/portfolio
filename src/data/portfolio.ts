export type Language = 'es' | 'en';

export type ProjectCategory = 'all' | 'power' | 'electronics' | 'networks' | 'support';

export type SchematicId = 'turbine' | 'pcb' | 'cctv' | 'electrical' | 'circuits' | 'workstation';

export interface ProjectItem {
  id: string;
  index: string;
  category: Exclude<ProjectCategory, 'all'>;
  schematic: SchematicId;
  year: Record<Language, string>;
  organization: string;
  featured?: boolean;
  title: Record<Language, string>;
  categoryLabel: Record<Language, string>;
  role: Record<Language, string>;
  summary: Record<Language, string>;
  context: Record<Language, string>;
  deliverables: Record<Language, string[]>;
  disciplines: string[];
}

export interface ExperienceItem {
  id: string;
  period: Record<Language, string>;
  company: string;
  location: string;
  role: Record<Language, string>;
  subtitle?: Record<Language, string>;
  summary: Record<Language, string>;
  highlights: Record<Language, string[]>;
  tags: string[];
}

export interface EducationItem {
  id: string;
  period: Record<Language, string>;
  institution: string;
  location: string;
  degree: Record<Language, string>;
  details: Record<Language, string>;
}

export interface CourseItem {
  id: string;
  title: Record<Language, string>;
  institution: string;
  duration: Record<Language, string>;
  date: Record<Language, string>;
  area: 'electricity' | 'electronics' | 'leadership' | 'languages';
  areaLabel: Record<Language, string>;
}

export interface SkillGroup {
  id: string;
  title: Record<Language, string>;
  items: Record<Language, string[]>;
}

export interface ReferenceItem {
  name: string;
  phone: string;
  telHref: string;
  note: Record<Language, string>;
}

export const CV_PDF_PATH =
  '/assets/aistudio/Curr_culum_Marketing_Manager_Moderno_Amarillo_f88944c4.pdf';

export const PERSONAL = {
  shortName: 'Ángel Rodríguez',
  fullName: 'Ángel Eduardo Rodríguez Valecillos',
  email: 'rugetta999@gmail.com',
  phoneDisplay: '+58 414-142-2382',
  phoneHref: 'tel:+584141422382',
  location: 'San Francisco, Zulia · Venezuela',
  locationShort: 'San Francisco, VE',
  birthYear: '2003',
  cvFileName: 'CV_Angel_Eduardo_Rodriguez_Valecillos.pdf',
};

export const SEO_COPY: Record<
  Language,
  { title: string; description: string }
> = {
  es: {
    title: 'Ángel Rodríguez — Electrónica y Operaciones Industriales',
    description:
      'Portafolio de Ángel Eduardo Rodríguez Valecillos: TSU en Electrónica, Operador de Turbina III en CORPOELEC, redes, CCTV y mantenimiento de tarjetas electrónicas.',
  },
  en: {
    title: 'Ángel Rodríguez — Electronics & Industrial Operations',
    description:
      'Portfolio of Ángel Eduardo Rodríguez Valecillos: Electronics Technician, Turbine III Operator at CORPOELEC, networks, CCTV systems, and electronic board repair.',
  },
};

export const UI_COPY = {
  es: {
    nav: {
      projects: 'Proyectos',
      experience: 'Experiencia',
      education: 'Formación',
      contact: 'Contacto',
      downloadCv: 'Descargar CV',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
    },
    controls: {
      lightMode: 'Cambiar a modo claro',
      darkMode: 'Cambiar a modo oscuro',
      switchLang: 'Cambiar idioma a inglés',
    },
    hero: {
      headline: 'Electrónica aplicada, operación industrial y soluciones técnicas precisas.',
      lead:
        'Técnico Superior Universitario en Electrónica, Operador de Generación III y Coordinador de Soporte Técnico e Infraestructura. Enfocado en la continuidad operativa y soluciones confiables en diagnóstico de tarjetas electrónicas, instalaciones eléctricas, redes y videovigilancia (CCTV).',
      ctaPrimary: 'Explorar proyectos',
      ctaSecondary: 'Ver currículum original (PDF)',
      panelCaption: 'Áreas de desempeño',
      panelNote: 'Basado en experiencia verificada y formación técnica',
      metrics: [
        { value: '2017–2026', label: 'Trayectoria técnica continua' },
        { value: 'TSU 2024', label: 'Electrónica · IUSF Fe y Alegría' },
        { value: '5', label: 'Empresas y plantas industriales' },
        { value: '9', label: 'Cursos y diplomado certificado' },
      ],
    },
    projects: {
      eyebrow: 'Proyectos y áreas de intervención',
      title: 'Casos técnicos derivados de experiencia en campo y planta',
      description:
        'Cada ficha resume labores reales ejecutadas en operación de generación eléctrica, talleres de electrónica industrial, telecomunicaciones e infraestructura TI.',
      filters: [
        { id: 'all' as ProjectCategory, label: 'Todos' },
        { id: 'power' as ProjectCategory, label: 'Energía y electricidad' },
        { id: 'electronics' as ProjectCategory, label: 'Electrónica' },
        { id: 'networks' as ProjectCategory, label: 'Redes y CCTV' },
        { id: 'support' as ProjectCategory, label: 'Soporte IT' },
      ],
      viewDetail: 'Ver detalles',
      modalClose: 'Cerrar ventana',
      modalRole: 'Rol desempeñado',
      modalOrg: 'Organización / Entorno',
      modalYear: 'Período',
      modalContext: 'Contexto técnico',
      modalDeliverables: 'Actividades y alcance',
      modalDisciplines: 'Especialidades aplicadas',
      empty: 'No hay proyectos registrados en esta categoría.',
    },
    experience: {
      eyebrow: 'Trayectoria profesional',
      title: 'Experiencia laboral y perfil técnico',
      description:
        'Recorrido progresivo desde soporte técnico en computación y telecomunicaciones hasta operación de turbina en planta termoeléctrica.',
      expand: 'Ver actividades',
      collapse: 'Ocultar actividades',
      aboutTitle: 'Sobre mí',
      aboutText:
        'Innovador, responsable, empático y perfeccionista. Capaz de trabajar tanto en equipo como de manera individual, manteniendo la calma bajo presión y en constante actualización técnica para ofrecer soluciones ágiles y confiables.',
      skillsTitle: 'Habilidades y destrezas',
    },
    education: {
      eyebrow: 'Formación continua',
      title: 'Educación académica y certificaciones',
      description:
        'Título universitario en Electrónica complementado con cursos especializados de Fundación Empresas Polar, AUSJAL, INCES e Instituto las Américas.',
      academicLabel: 'Formación académica',
      coursesLabel: 'Cursos y diplomados realizados',
      courseFilters: [
        { id: 'all', label: 'Todos' },
        { id: 'electricity', label: 'Electricidad' },
        { id: 'electronics', label: 'Electrónica y TI' },
        { id: 'leadership', label: 'Liderazgo' },
        { id: 'languages', label: 'Idiomas' },
      ],
    },
    contact: {
      eyebrow: 'Contacto',
      title: 'Disponible para oportunidades técnicas y colaboración',
      description:
        'Si requieres soporte en electrónica, operaciones industriales, redes, CCTV o mantenimiento técnico, escríbeme directamente o descarga mi currículum completo.',
      directTitle: 'Canales directos',
      emailLabel: 'Correo electrónico',
      phoneLabel: 'Teléfono',
      locationLabel: 'Ubicación',
      copy: 'Copiar',
      copied: 'Copiado',
      cvCardTitle: 'Currículum Vitae original',
      cvCardText: 'Documento PDF completo con historial detallado, certificaciones y datos personales.',
      cvCardAction: 'Abrir / Descargar PDF',
      referencesTitle: 'Referencias personales',
      formTitle: 'Enviar mensaje',
      formSubtitle: 'Envía tu mensaje directamente desde el formulario y te responderé a tu correo.',
      fieldName: 'Nombre completo',
      fieldNamePlaceholder: 'Ej. María González',
      fieldEmail: 'Correo de contacto',
      fieldEmailPlaceholder: 'correo@empresa.com',
      fieldSubject: 'Asunto',
      fieldSubjectPlaceholder: 'Oportunidad laboral o consulta técnica',
      fieldMessage: 'Mensaje',
      fieldMessagePlaceholder: 'Cuéntame brevemente sobre el proyecto, cargo o necesidad técnica...',
      submit: 'Enviar mensaje',
      sending: 'Enviando...',
      validationError: 'Completa tu nombre (mínimo 2 caracteres), un correo válido y un mensaje (mínimo 10 caracteres).',
      rateLimitError: 'Has enviado varios mensajes seguidos. Espera unos minutos antes de volver a intentar.',
      notConfiguredError: 'El servicio de envío aún no está configurado en el servidor. Agrega RESEND_API_KEY en Ajustes → Secrets para enviar correos directo desde la aplicación.',
      invalidApiKeyError: 'La clave RESEND_API_KEY no es válida o fue rechazada por Resend. Revísala y vuelve a desplegar.',
      invalidFromError: 'La dirección RESEND_FROM_EMAIL no es válida o su dominio aún no está verificado en Resend.',
      domainRestrictedError: 'Resend está en modo de prueba y solo permite enviar correos al titular de la cuenta de Resend. Usa ese correo en CONTACT_TO_EMAIL o verifica un dominio propio con RESEND_FROM_EMAIL.',
      sendError: 'No se pudo enviar el mensaje en este momento. Intenta de nuevo o escribe a rugetta999@gmail.com.',
      sentTitle: 'Mensaje enviado correctamente',
      sentText:
        'Tu mensaje fue enviado directamente a rugetta999@gmail.com. Responderé a tu correo lo antes posible.',
      sendAnother: 'Enviar otro mensaje',
    },
    footer: {
      rights: 'Todos los derechos reservados.',
      backToTop: 'Volver arriba',
    },
  },
  en: {
    nav: {
      projects: 'Projects',
      experience: 'Experience',
      education: 'Education',
      contact: 'Contact',
      downloadCv: 'Resume PDF',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    controls: {
      lightMode: 'Switch to light mode',
      darkMode: 'Switch to dark mode',
      switchLang: 'Switch language to Spanish',
    },
    hero: {
      headline: 'Applied electronics, industrial operations, and reliable technical solutions.',
      lead:
        'Higher University Technician in Electronics, Generation III Operator, and Technical Support & Infrastructure Coordinator. Focused on operational continuity and reliable solutions in electronic board diagnostics, electrical installations, networking, and video surveillance (CCTV).',
      ctaPrimary: 'Explore projects',
      ctaSecondary: 'View original resume (PDF)',
      panelCaption: 'Core technical domains',
      panelNote: 'Grounded in verified field experience and academic training',
      metrics: [
        { value: '2017–2026', label: 'Continuous technical track record' },
        { value: 'TSU 2024', label: 'Electronics · IUSF Fe y Alegría' },
        { value: '5', label: 'Companies & industrial plants' },
        { value: '9', label: 'Certified courses & diploma' },
      ],
    },
    projects: {
      eyebrow: 'Projects & technical work',
      title: 'Case studies drawn from real plant and field operations',
      description:
        'Each brief summarizes hands-on responsibilities across power generation operations, industrial electronics workshops, telecommunications, and IT infrastructure.',
      filters: [
        { id: 'all' as ProjectCategory, label: 'All' },
        { id: 'power' as ProjectCategory, label: 'Power & Electrical' },
        { id: 'electronics' as ProjectCategory, label: 'Electronics' },
        { id: 'networks' as ProjectCategory, label: 'Networks & CCTV' },
        { id: 'support' as ProjectCategory, label: 'IT Support' },
      ],
      viewDetail: 'View details',
      modalClose: 'Close dialog',
      modalRole: 'Role',
      modalOrg: 'Organization / Setting',
      modalYear: 'Period',
      modalContext: 'Technical context',
      modalDeliverables: 'Scope & activities',
      modalDisciplines: 'Applied disciplines',
      empty: 'No projects found in this category.',
    },
    experience: {
      eyebrow: 'Career history',
      title: 'Work experience and technical profile',
      description:
        'Steady progression from computer and telecommunications service technician to turbine operations inside a major thermoelectric facility.',
      expand: 'Show details',
      collapse: 'Hide details',
      aboutTitle: 'About me',
      aboutText:
        'Innovative, responsible, empathetic, and detail-oriented. Comfortable working both independently and within multidisciplinary teams, staying calm under pressure while continuously updating technical skills to deliver fast, dependable solutions.',
      skillsTitle: 'Skills & strengths',
    },
    education: {
      eyebrow: 'Continuous learning',
      title: 'Academic background and certifications',
      description:
        'University degree in Electronics reinforced with specialized programs from Fundación Empresas Polar, AUSJAL, INCES, and Instituto las Américas.',
      academicLabel: 'Academic degree',
      coursesLabel: 'Courses & diploma completed',
      courseFilters: [
        { id: 'all', label: 'All' },
        { id: 'electricity', label: 'Electricity' },
        { id: 'electronics', label: 'Electronics & IT' },
        { id: 'leadership', label: 'Leadership' },
        { id: 'languages', label: 'Languages' },
      ],
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Available for technical roles and collaboration',
      description:
        'If you need support in electronics, industrial operations, networking, CCTV, or hardware maintenance, reach out directly or download my full resume.',
      directTitle: 'Direct channels',
      emailLabel: 'Email',
      phoneLabel: 'Phone',
      locationLabel: 'Location',
      copy: 'Copy',
      copied: 'Copied',
      cvCardTitle: 'Original Curriculum Vitae',
      cvCardText: 'Complete PDF document with full employment history, certifications, and personal details.',
      cvCardAction: 'Open / Download PDF',
      referencesTitle: 'Personal references',
      formTitle: 'Send a message',
      formSubtitle: 'Send your message directly through this form and I will reply to your email.',
      fieldName: 'Full name',
      fieldNamePlaceholder: 'e.g. Alex Morgan',
      fieldEmail: 'Contact email',
      fieldEmailPlaceholder: 'you@company.com',
      fieldSubject: 'Subject',
      fieldSubjectPlaceholder: 'Role opportunity or technical inquiry',
      fieldMessage: 'Message',
      fieldMessagePlaceholder: 'Share a brief overview of the role, project, or technical need...',
      submit: 'Send message',
      sending: 'Sending...',
      validationError: 'Please enter your name (at least 2 characters), a valid email, and a message (at least 10 characters).',
      rateLimitError: 'Too many messages sent recently. Please wait a few minutes before trying again.',
      notConfiguredError: 'Email delivery is not configured on the server yet. Add RESEND_API_KEY in Settings → Secrets to send emails directly from the app.',
      invalidApiKeyError: 'The configured RESEND_API_KEY was rejected by Resend. Please verify it and redeploy.',
      invalidFromError: 'The RESEND_FROM_EMAIL address is invalid or its domain is not verified in Resend yet.',
      domainRestrictedError: 'Resend is in testing mode and only delivers to your Resend account email. Set CONTACT_TO_EMAIL to that address or verify a custom domain with RESEND_FROM_EMAIL.',
      sendError: 'Could not send your message right now. Please try again or email rugetta999@gmail.com.',
      sentTitle: 'Message sent successfully',
      sentText:
        'Your message has been delivered to rugetta999@gmail.com. I will reply to your email as soon as possible.',
      sendAnother: 'Send another message',
    },
    footer: {
      rights: 'All rights reserved.',
      backToTop: 'Back to top',
    },
  },
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'termozulia-turbine',
    index: '01',
    category: 'power',
    schematic: 'turbine',
    year: { es: '2025 – Actualidad', en: '2025 – Present' },
    organization: 'CORPOELEC · Planta Termozulia',
    featured: true,
    title: {
      es: 'Operación de Turbina III en generación termoeléctrica',
      en: 'Turbine III Operations in Thermoelectric Generation',
    },
    categoryLabel: {
      es: 'Energía y operaciones',
      en: 'Power & operations',
    },
    role: {
      es: 'Operador de Turbina III',
      en: 'Turbine III Operator',
    },
    summary: {
      es: 'Ejecución de rutinas operativas, verificación de parámetros y respuesta bajo presión en unidad de generación eléctrica de Planta Termozulia.',
      en: 'Execution of operational routines, parameter checks, and disciplined response under pressure for power generation unit III at Termozulia Plant.',
    },
    context: {
      es: 'Desempeño activo en la Corporación Eléctrica Nacional (CORPOELEC), aplicando criterios de responsabilidad operativa, análisis crítico y trabajo en equipo en entornos críticos de generación.',
      en: 'Active role at the National Electric Corporation (CORPOELEC), applying operational accountability, critical analysis, and teamwork inside critical power generation infrastructure.',
    },
    deliverables: {
      es: [
        'Seguimiento disciplinado de rutinas de operación y seguridad industrial en Turbina III.',
        'Coordinación efectiva con el equipo de turno para garantizar continuidad operativa.',
        'Toma de decisiones serena y análisis rápido ante incidencias técnicas en planta.',
      ],
      en: [
        'Disciplined execution of operational and industrial safety routines for Turbine III.',
        'Effective coordination with shift personnel to maintain operational continuity.',
        'Calm decision-making and rapid technical assessment during plant contingencies.',
      ],
    },
    disciplines: ['Turbina III', 'Electricidad Industrial', 'Seguridad Operativa', 'Trabajo bajo presión'],
  },
  {
    id: 'pequiven-pcb',
    index: '02',
    category: 'electronics',
    schematic: 'pcb',
    year: { es: '2024', en: '2024' },
    organization: 'PEQUIVEN · Taller Central Electrónica',
    featured: true,
    title: {
      es: 'Diagnóstico y reparación de tarjetas electrónicas',
      en: 'Industrial Electronic Board Diagnostics & Repair',
    },
    categoryLabel: {
      es: 'Electrónica industrial',
      en: 'Industrial electronics',
    },
    role: {
      es: 'Pasante Profesional de Electrónica',
      en: 'Electronics Intern',
    },
    summary: {
      es: 'Prácticas profesionales en el Taller Central de Electrónica de PEQUIVEN enfocadas en inspección, diagnóstico y mantenimiento de tarjetas electrónicas.',
      en: 'Professional internship at PEQUIVEN Central Electronics Workshop focused on inspecting, troubleshooting, and maintaining electronic boards.',
    },
    context: {
      es: 'Estancia técnica entre abril y mayo de 2024 orientada a consolidar competencias de banco electrónico, lectura de planos y análisis de fallas en un entorno petroquímico.',
      en: 'Technical internship completed between April and May 2024, reinforcing bench diagnostics, schematic reading, and fault analysis inside a petrochemical facility.',
    },
    deliverables: {
      es: [
        'Evaluación y diagnóstico sistemático de componentes y etapas en tarjetas electrónicas.',
        'Apoyo técnico en labores de reparación y verificación funcional en taller central.',
        'Aplicación de normas técnicas de seguridad y orden en laboratorio electrónico.',
      ],
      en: [
        'Systematic inspection and fault isolation across electronic board stages and components.',
        'Technical support for board repair and functional bench verification in the central workshop.',
        'Application of strict laboratory safety, documentation, and technical standards.',
      ],
    },
    disciplines: ['Tarjetas electrónicas', 'Análisis de fallas', 'Banco electrónico', 'Entorno industrial'],
  },
  {
    id: 'cctv-networks',
    index: '03',
    category: 'networks',
    schematic: 'cctv',
    year: { es: '2017 – 2024', en: '2017 – 2024' },
    organization: 'SISTELCA C.A. · Tecno Computer C.A.',
    title: {
      es: 'Infraestructura de redes y videovigilancia CCTV',
      en: 'Networking & CCTV Surveillance Systems',
    },
    categoryLabel: {
      es: 'Redes y CCTV',
      en: 'Networks & CCTV',
    },
    role: {
      es: 'Técnico de Redes y Soporte CCTV',
      en: 'Network & CCTV Technician',
    },
    summary: {
      es: 'Instalación, diagnóstico y mantenimiento de sistemas de redes locales y circuitos cerrados de televisión (CCTV) para clientes residenciales y comerciales.',
      en: 'Deployment, troubleshooting, and maintenance of local network setups and closed-circuit television (CCTV) systems for commercial and residential clients.',
    },
    context: {
      es: 'Labor continua desarrollada primero en SISTELCA C.A. (2017–2022) y posteriormente ampliada en Tecno Computer C.A. (2023–2024) integrando atención técnica y asesoría de ventas.',
      en: 'Continuous field work started at SISTELCA C.A. (2017–2022) and later expanded at Tecno Computer C.A. (2023–2024), pairing technical execution with customer advisory.',
    },
    deliverables: {
      es: [
        'Puesta en marcha y resolución de fallas en sistemas de cámaras CCTV y cableado estructurado.',
        'Soporte correctivo y preventivo en equipos de red y enlaces de telecomunicaciones.',
        'Asesoría técnica clara para selección de equipamiento acorde a las necesidades del cliente.',
      ],
      en: [
        'Commissioning and fault resolution for CCTV camera systems and structured cabling.',
        'Preventive and corrective support for networking equipment and telecom links.',
        'Clear technical guidance to help clients select suitable hardware solutions.',
      ],
    },
    disciplines: ['CCTV', 'Redes', 'Telecomunicaciones', 'Atención al cliente'],
  },
  {
    id: 'electrical-systems',
    index: '04',
    category: 'power',
    schematic: 'electrical',
    year: { es: '2023 – 2024', en: '2023 – 2024' },
    organization: 'IUSF · Fundación Empresas Polar',
    title: {
      es: 'Instalaciones eléctricas industriales y residenciales',
      en: 'Industrial & Residential Electrical Systems',
    },
    categoryLabel: {
      es: 'Electricidad aplicada',
      en: 'Applied electricity',
    },
    role: {
      es: 'Especialista certificado en formación técnica',
      en: 'Certified Technical Specialist',
    },
    summary: {
      es: 'Formación práctica intensiva de 96 horas totales en criterios de canalización, protecciones, distribución y seguridad para redes eléctricas residenciales e industriales.',
      en: 'Intensive 96-hour combined hands-on training covering wiring practices, protection devices, distribution, and safety standards for residential and industrial installations.',
    },
    context: {
      es: 'Dos cursos certificados de 48 horas cada uno impartidos conjuntamente por el Instituto Universitario San Francisco (IUSF) y Fundación Empresas Polar.',
      en: 'Two certified 48-hour programs jointly delivered by Instituto Universitario San Francisco (IUSF) and Fundación Empresas Polar.',
    },
    deliverables: {
      es: [
        'Instalaciones eléctricas residenciales: criterios de carga, cableado y protección.',
        'Electricidad industrial: principios de control, distribución y seguridad eléctrica.',
        'Base técnica complementaria para diagnóstico electromecánico en campo.',
      ],
      en: [
        'Residential electrical installations: load fundamentals, wiring, and circuit protection.',
        'Industrial electricity: control principles, distribution, and electrical safety.',
        'Complementary foundation for electromechanical diagnostics in the field.',
      ],
    },
    disciplines: ['Electricidad Industrial', 'Instalaciones Residenciales', 'Normas de seguridad'],
  },
  {
    id: 'circuit-design',
    index: '05',
    category: 'electronics',
    schematic: 'circuits',
    year: { es: '2024', en: '2024' },
    organization: 'IUSF Fe y Alegría',
    title: {
      es: 'Diseño y análisis de circuitos electrónicos',
      en: 'Electronic Circuit Design & Analysis',
    },
    categoryLabel: {
      es: 'Diseño electrónico',
      en: 'Circuit design',
    },
    role: {
      es: 'Técnico Superior Universitario en Electrónica',
      en: 'Electronics Technician Graduate (TSU)',
    },
    summary: {
      es: 'Competencia central adquirida en la carrera de TSU en Electrónica: interpretación de esquemáticos, cálculo, medición y validación analítica de circuitos.',
      en: 'Core competency developed throughout the Electronics TSU degree: schematic interpretation, calculations, instrumentation measurement, and analytical circuit validation.',
    },
    context: {
      es: 'Egresado en 2024 del Instituto Universitario San Francisco de Fe y Alegría, combinando rigor analítico con orientación práctica a la resolución rápida de fallas.',
      en: 'Graduated in 2024 from Instituto Universitario San Francisco de Fe y Alegría, combining analytical rigor with pragmatic troubleshooting.',
    },
    deliverables: {
      es: [
        'Lectura e interpretación de diagramas electrónicos analógicos y digitales.',
        'Análisis crítico de etapas de potencia, control y acondicionamiento de señal.',
        'Verificación experimental con criterio metódico y perfeccionista.',
      ],
      en: [
        'Reading and interpreting analog and digital electronic schematics.',
        'Critical analysis of power, control, and signal conditioning stages.',
        'Methodical, detail-oriented experimental verification.',
      ],
    },
    disciplines: ['Diseño de circuitos', 'Análisis crítico', 'Instrumentación', 'TSU Electrónica'],
  },
  {
    id: 'workstation-mobile-support',
    index: '06',
    category: 'support',
    schematic: 'workstation',
    year: { es: '2015 – 2024', en: '2015 – 2024' },
    organization: 'SISTELCA · Tecno Computer · IUSF · INCES',
    title: {
      es: 'Mantenimiento de computadoras, laptops y telefonía móvil',
      en: 'Computer, Laptop & Mobile Device Maintenance',
    },
    categoryLabel: {
      es: 'Soporte técnico',
      en: 'Technical support',
    },
    role: {
      es: 'Analista de Ventas y Soporte Técnico',
      en: 'Sales Analyst & Technical Support',
    },
    summary: {
      es: 'Más de siete años brindando soporte preventivo y correctivo en equipos de escritorio, portátiles y teléfonos móviles con formación avalada por INCES, IUSF e Instituto las Américas.',
      en: 'Over seven years delivering preventive and corrective service for desktops, laptops, and mobile phones backed by INCES, IUSF, and Instituto las Américas certifications.',
    },
    context: {
      es: 'Combina sólida base en hardware y software con experiencia comercial y trato empático hacia el usuario final en entornos de tienda y servicio técnico.',
      en: 'Blends strong hardware/software fundamentals with sales analysis and empathetic client communication across workshop and retail support settings.',
    },
    deliverables: {
      es: [
        'Diagnóstico integral, reparación y optimización de computadoras y laptops.',
        'Reparación y mantenimiento preventivo de teléfonos móviles.',
        'Asesoramiento técnico en ventas y seguimiento post-servicio.',
      ],
      en: [
        'End-to-end diagnostics, repair, and optimization for desktops and laptops.',
        'Repair and preventive maintenance for mobile phones.',
        'Technical sales consulting and post-service client follow-up.',
      ],
    },
    disciplines: ['Hardware & Software', 'Laptops y PC', 'Telefonía móvil', 'Soporte y ventas'],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'elimer',
    period: { es: 'Ene 2026 – Actualidad', en: 'Jan 2026 – Present' },
    company: 'Banca Integral Elimer',
    location: 'Zulia · Venezuela',
    role: {
      es: 'Coordinador de Soporte Técnico e Infraestructura',
      en: 'Technical Support & Infrastructure Coordinator',
    },
    summary: {
      es: 'Coordinación de soporte técnico e infraestructura tecnológica en Banca Integral Elimer, asegurando la continuidad operativa de equipos, conectividad y atención técnica.',
      en: 'Coordination of technical support and IT infrastructure operations at Banca Integral Elimer, ensuring reliable uptime for equipment, connectivity, and user support.',
    },
    highlights: {
      es: [
        'Coordinación de la atención y resolución de requerimientos de soporte técnico.',
        'Supervisión y mantenimiento de la infraestructura tecnológica y operativa.',
        'Seguimiento preventivo y correctivo para garantizar continuidad en las operaciones.',
      ],
      en: [
        'Coordinating technical support requests and incident resolution.',
        'Overseeing and maintaining technological and operational infrastructure.',
        'Preventive and corrective follow-up to ensure operational continuity.',
      ],
    },
    tags: ['Soporte técnico', 'Infraestructura TI', 'Coordinación'],
  },
  {
    id: 'corpoelec',
    period: { es: '31 Ene 2025 – Actualidad', en: 'Jan 31, 2025 – Present' },
    company: 'CORPOELEC',
    location: 'Planta Termozulia · Zulia',
    role: {
      es: 'Operador de Turbina III',
      en: 'Turbine III Operator',
    },
    subtitle: {
      es: 'Corporación Eléctrica Nacional',
      en: 'National Electric Corporation',
    },
    summary: {
      es: 'Operación responsable de la unidad Turbina III en Planta Termozulia, priorizando la estabilidad operativa y la respuesta serena bajo presión.',
      en: 'Responsible operation of Turbine III unit at Termozulia Power Plant, prioritizing operational stability and calm execution under pressure.',
    },
    highlights: {
      es: [
        'Monitoreo y seguimiento continuo de rutinas operativas en Planta Termozulia.',
        'Aplicación estricta de protocolos de seguridad industrial y trabajo coordinado en equipo.',
        'Evaluación analítica ante variaciones operativas para apoyar soluciones rápidas.',
      ],
      en: [
        'Continuous monitoring and execution of operational routines at Termozulia Plant.',
        'Strict adherence to industrial safety protocols and coordinated shift teamwork.',
        'Analytical evaluation of operational changes to support rapid responses.',
      ],
    },
    tags: ['Turbina III', 'Operación industrial', 'Electricidad'],
  },
  {
    id: 'tecnocomputer',
    period: { es: '2023 – Dic 2024', en: '2023 – Dec 2024' },
    company: 'Tecno Computer C.A.',
    location: 'San Francisco, Zulia',
    role: {
      es: 'Analista de Ventas y Soporte Técnico',
      en: 'Sales Analyst & Technical Support',
    },
    summary: {
      es: 'Gestión dual combinando asesoría comercial de tecnología con servicio técnico especializado en computación, redes y CCTV.',
      en: 'Dual role combining technology sales advisory with specialized technical service for computing, networking, and CCTV.',
    },
    highlights: {
      es: [
        'Servicio técnico integral a computadoras de escritorio y laptops.',
        'Implementación y mantenimiento de sistemas de redes y videovigilancia CCTV.',
        'Asesoría de ventas enfocada en soluciones técnicas ajustadas al presupuesto del cliente.',
      ],
      en: [
        'Full technical servicing for desktop computers and laptops.',
        'Deployment and maintenance of networking and CCTV surveillance systems.',
        'Technical sales consulting tailored to each client’s needs and budget.',
      ],
    },
    tags: ['Soporte técnico', 'Redes', 'CCTV', 'Ventas'],
  },
  {
    id: 'pequiven',
    period: { es: '01 Abr 2024 – 28 May 2024', en: 'Apr 1, 2024 – May 28, 2024' },
    company: 'PEQUIVEN',
    location: 'Taller Central Electrónica',
    role: {
      es: 'Pasantías Profesionales',
      en: 'Professional Internship',
    },
    summary: {
      es: 'Formación práctica en el Taller Central de Electrónica de la industria petroquímica como requisito de egreso TSU.',
      en: 'Hands-on internship at the petrochemical industry Central Electronics Workshop completing the TSU degree requirement.',
    },
    highlights: {
      es: [
        'Inspección, diagnóstico y apoyo en reparación de tarjetas electrónicas industriales.',
        'Manejo de procedimientos técnicos y estándares de calidad de taller central.',
      ],
      en: [
        'Inspection, diagnostics, and repair support for industrial electronic boards.',
        'Execution of technical procedures and quality standards inside a central workshop.',
      ],
    },
    tags: ['Electrónica', 'Tarjetas', 'Prácticas'],
  },
  {
    id: 'sistelca',
    period: { es: '2017 – 2022', en: '2017 – 2022' },
    company: 'SISTELCA C.A.',
    location: 'San Francisco, Zulia',
    role: {
      es: 'Técnico en Computación, Redes y CCTV',
      en: 'Computing, Networks & CCTV Technician',
    },
    subtitle: {
      es: 'Servicios y sistemas en computación y telecomunicaciones',
      en: 'Computing & Telecommunications Systems and Services',
    },
    summary: {
      es: 'Cinco años ejecutando soporte técnico especializado en hardware, redes locales y sistemas de seguridad electrónica.',
      en: 'Five years providing specialized technical support across hardware, local networks, and electronic security systems.',
    },
    highlights: {
      es: [
        'Diagnóstico y reparación de computadoras de escritorio y laptops.',
        'Instalación y mantenimiento preventivo de redes y sistemas de vigilancia CCTV.',
      ],
      en: [
        'Diagnostics and repair of desktop computers and laptops.',
        'Installation and preventive maintenance of networks and CCTV surveillance systems.',
      ],
    },
    tags: ['Computación', 'Telecomunicaciones', 'CCTV'],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'iusf',
    period: { es: 'Egresado 2024', en: 'Graduated 2024' },
    institution: 'Instituto Universitario San Francisco de Fe y Alegría (IUSF)',
    location: 'San Francisco, Edo. Zulia',
    degree: {
      es: 'Técnico Superior Universitario en Electrónica',
      en: 'Higher University Technician (TSU) in Electronics',
    },
    details: {
      es: 'Formación universitaria integral en diseño y análisis de circuitos, electricidad, telecomunicaciones y reparación de equipos electrónicos.',
      en: 'Comprehensive university training in circuit design and analysis, electricity, telecommunications, and electronic equipment repair.',
    },
  },
  {
    id: 'highschool',
    period: { es: '2015 – 2020', en: '2015 – 2020' },
    institution: 'L.N. Evaristo Fernández Ocando',
    location: 'San Francisco, Edo. Zulia',
    degree: {
      es: 'Bachiller en Ciencias',
      en: 'High School Diploma in Sciences',
    },
    details: {
      es: 'Base científica sólida orientada a física, matemática y resolución analítica de problemas.',
      en: 'Strong scientific foundation focused on physics, mathematics, and analytical problem solving.',
    },
  },
];

export const COURSES: CourseItem[] = [
  {
    id: 'urbe-ccna',
    title: {
      es: 'CCNA: Introducción a Redes',
      en: 'CCNA: Introduction to Networks',
    },
    institution: 'URBE · Cisco',
    duration: { es: '', en: '' },
    date: { es: 'Septiembre 2026', en: 'September 2026' },
    area: 'electronics',
    areaLabel: { es: 'Electrónica y TI', en: 'Electronics & IT' },
  },
  {
    id: 'ind-elec',
    title: { es: 'Electricidad Industrial', en: 'Industrial Electricity' },
    institution: 'IUSF · Fundación Empresas Polar',
    duration: { es: '48 horas', en: '48 hours' },
    date: { es: 'Junio 2024', en: 'June 2024' },
    area: 'electricity',
    areaLabel: { es: 'Electricidad', en: 'Electricity' },
  },
  {
    id: 'ausjal',
    title: {
      es: 'Diplomado Programa de Liderazgo Ignaciano Universitario Latinoamericano (PLIUL)',
      en: 'Diploma in Ignatian Latin American University Leadership (PLIUL)',
    },
    institution: 'AUSJAL · IUSF',
    duration: { es: '8 meses', en: '8 months' },
    date: { es: 'Feb – Oct 2023', en: 'Feb – Oct 2023' },
    area: 'leadership',
    areaLabel: { es: 'Liderazgo', en: 'Leadership' },
  },
  {
    id: 'res-elec',
    title: {
      es: 'Instalaciones Eléctricas Residenciales',
      en: 'Residential Electrical Installations',
    },
    institution: 'IUSF · Fundación Empresas Polar',
    duration: { es: '48 horas', en: '48 hours' },
    date: { es: 'Septiembre 2023', en: 'September 2023' },
    area: 'electricity',
    areaLabel: { es: 'Electricidad', en: 'Electricity' },
  },
  {
    id: 'iusf-pc',
    title: {
      es: 'Reparación y Mantenimiento de Computadoras',
      en: 'Computer Repair & Maintenance',
    },
    institution: 'IUSF',
    duration: { es: '48 horas', en: '48 hours' },
    date: { es: 'Jul – Sep 2022', en: 'Jul – Sep 2022' },
    area: 'electronics',
    areaLabel: { es: 'Electrónica y TI', en: 'Electronics & IT' },
  },
  {
    id: 'iusf-phone',
    title: {
      es: 'Reparación y Mantenimiento de Teléfonos',
      en: 'Mobile Phone Repair & Maintenance',
    },
    institution: 'IUSF',
    duration: { es: '48 horas', en: '48 hours' },
    date: { es: 'Febrero 2022', en: 'February 2022' },
    area: 'electronics',
    areaLabel: { es: 'Electrónica y TI', en: 'Electronics & IT' },
  },
  {
    id: 'inces-pc',
    title: {
      es: 'Reparación y Mantenimiento de Computadoras',
      en: 'Computer Repair & Maintenance',
    },
    institution: 'I.N.C.E.S.',
    duration: { es: '72 horas', en: '72 hours' },
    date: { es: 'Sep – Nov 2015', en: 'Sep – Nov 2015' },
    area: 'electronics',
    areaLabel: { es: 'Electrónica y TI', en: 'Electronics & IT' },
  },
  {
    id: 'americas-pc',
    title: {
      es: 'Reparación y Mantenimiento de Computadoras',
      en: 'Computer Repair & Maintenance',
    },
    institution: 'Instituto las Américas',
    duration: { es: '3 meses', en: '3 months' },
    date: { es: 'Sep – Nov 2015', en: 'Sep – Nov 2015' },
    area: 'electronics',
    areaLabel: { es: 'Electrónica y TI', en: 'Electronics & IT' },
  },
  {
    id: 'americas-en',
    title: {
      es: 'Curso de Inglés Básico',
      en: 'Basic English Course',
    },
    institution: 'Instituto las Américas',
    duration: { es: '3 meses', en: '3 months' },
    date: { es: 'Ene – Mar 2015', en: 'Jan – Mar 2015' },
    area: 'languages',
    areaLabel: { es: 'Idiomas', en: 'Languages' },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'tech',
    title: {
      es: 'Electrónica y electricidad',
      en: 'Electronics & electrical',
    },
    items: {
      es: [
        'Diseño y análisis de circuitos',
        'Reparación de tarjetas electrónicas',
        'Electricidad industrial y residencial',
        'Operación de sistemas de turbina',
      ],
      en: [
        'Circuit design and analysis',
        'Electronic board repair',
        'Industrial & residential electricity',
        'Turbine system operations',
      ],
    },
  },
  {
    id: 'it',
    title: {
      es: 'Informática y telecomunicaciones',
      en: 'IT & telecommunications',
    },
    items: {
      es: [
        'Circuito Cerrado de Televisión (CCTV)',
        'Redes y telecomunicaciones',
        'Mantenimiento de computadoras y laptops',
        'Reparación de teléfonos móviles',
      ],
      en: [
        'Closed-circuit television (CCTV)',
        'Networking and telecommunications',
        'Computer and laptop maintenance',
        'Mobile phone repair',
      ],
    },
  },
  {
    id: 'soft',
    title: {
      es: 'Fortalezas profesionales',
      en: 'Professional strengths',
    },
    items: {
      es: [
        'Pensamiento y análisis crítico',
        'Calma bajo presión',
        'Liderazgo y adaptación',
        'Alto sentido de responsabilidad',
      ],
      en: [
        'Critical & analytical thinking',
        'Composure under pressure',
        'Leadership & adaptability',
        'Strong sense of accountability',
      ],
    },
  },
];

export const REFERENCES: ReferenceItem[] = [
  {
    name: 'Royer Correa',
    phone: '+58 424-6584931',
    telHref: 'tel:+584246584931',
    note: { es: 'Referencia personal', en: 'Personal reference' },
  },
  {
    name: 'Ing. Michelle Vazquez',
    phone: '+58 412-7671706',
    telHref: 'tel:+584127671706',
    note: { es: 'Referencia personal y técnica', en: 'Personal & technical reference' },
  },
];
