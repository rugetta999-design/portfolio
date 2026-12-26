import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Eye,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import type { Language } from '../data/portfolio';
import { LabScene3D, type LabTab, type Waveform } from './LabScene3D';

interface InteractiveLabProps {
  lang: Language;
  isDark: boolean;
}

const PCB_STAGES: Record<
  Language,
  Array<{ short: string; label: string; desc: string; nominalV: string; ohms: string }>
> = {
  es: [
    {
      short: 'IN',
      label: 'Etapa de entrada',
      desc: 'Alimentación principal, fusible y protección contra sobretensión.',
      nominalV: '24.0 V DC',
      ohms: '0.2 Ω',
    },
    {
      short: 'REG',
      label: 'Regulación de voltaje',
      desc: 'Filtrado capacitivo y conversión regulada hacia el bus lógico.',
      nominalV: '5.0 V DC',
      ohms: '0.4 Ω',
    },
    {
      short: 'CTRL',
      label: 'Control MCU-01',
      desc: 'Lógica de procesamiento, supervisión de señal y disparo de salidas.',
      nominalV: '3.3 V DC',
      ohms: '0.8 Ω',
    },
    {
      short: 'OUT',
      label: 'Etapa de salida',
      desc: 'Acondicionamiento y entrega de señal hacia actuadores o campo.',
      nominalV: '12.0 V DC',
      ohms: '0.3 Ω',
    },
  ],
  en: [
    {
      short: 'IN',
      label: 'Input stage',
      desc: 'Primary power feed, fusing, and surge protection entry.',
      nominalV: '24.0 V DC',
      ohms: '0.2 Ω',
    },
    {
      short: 'REG',
      label: 'Voltage regulation',
      desc: 'Capacitive filtering and regulated step-down rail.',
      nominalV: '5.0 V DC',
      ohms: '0.4 Ω',
    },
    {
      short: 'CTRL',
      label: 'Control MCU-01',
      desc: 'Core logic, signal supervision, and output gate drive.',
      nominalV: '3.3 V DC',
      ohms: '0.8 Ω',
    },
    {
      short: 'OUT',
      label: 'Output stage',
      desc: 'Driver conditioning and field signal delivery.',
      nominalV: '12.0 V DC',
      ohms: '0.3 Ω',
    },
  ],
};

const CCTV_NODES: Record<Language, Array<{ code: string; name: string; detail: string }>> = {
  es: [
    { code: 'CAM 01', name: 'Acceso principal', detail: 'Control visual de ingreso y registro en tiempo real.' },
    { code: 'CAM 02', name: 'Perímetro sur', detail: 'Enlace estructurado hacia grabador central NVR.' },
    { code: 'CAM 03', name: 'Área operativa', detail: 'Cobertura panorámica de zona de trabajo y pasillos.' },
    { code: 'CAM 04', name: 'Sala técnica', detail: 'Supervisión de rack, equipos de red y respaldo.' },
  ],
  en: [
    { code: 'CAM 01', name: 'Main entrance', detail: 'Continuous visual access monitoring and recording.' },
    { code: 'CAM 02', name: 'South perimeter', detail: 'Structured link routed back to the central NVR.' },
    { code: 'CAM 03', name: 'Operations bay', detail: 'Wide coverage across work floor and walkways.' },
    { code: 'CAM 04', name: 'Technical room', detail: 'Supervision of rack, switches, and backup gear.' },
  ],
};

export function InteractiveLab({ lang, isDark }: InteractiveLabProps) {
  const [activeTab, setActiveTab] = useState<LabTab>('turbine');
  const [expanded, setExpanded] = useState(false);

  // 1. Turbine state
  const [turbineRunning, setTurbineRunning] = useState(true);
  const [turbineSpeed, setTurbineSpeed] = useState(62);

  // 2. PCB state
  const [pcbStage, setPcbStage] = useState(2);
  const [pcbFaultStage, setPcbFaultStage] = useState<number | null>(null);

  // 3. CCTV state
  const [activeCamera, setActiveCamera] = useState(0);
  const [offlineCameras, setOfflineCameras] = useState<number[]>([]);
  const [irMode, setIrMode] = useState(false);
  const [autoPatrol, setAutoPatrol] = useState(false);

  // 4. Oscilloscope state
  const [waveform, setWaveform] = useState<Waveform>('sine');
  const [frequency, setFrequency] = useState(36);
  const [vpp, setVpp] = useState(12);
  const [scopeRunning, setScopeRunning] = useState(true);

  // CCTV auto-patrol
  useEffect(() => {
    if (!autoPatrol || activeTab !== 'cctv') return;
    const id = window.setInterval(() => {
      setActiveCamera((prev) => (prev + 1) % 4);
    }, 2200);
    return () => window.clearInterval(id);
  }, [autoPatrol, activeTab]);

  // Close expanded lab modal with Escape
  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expanded]);

  const tabs: Array<{ id: LabTab; label: Record<Language, string> }> = [
    { id: 'turbine', label: { es: 'Turbina III', en: 'Turbine III' } },
    { id: 'pcb', label: { es: 'Tarjetas', en: 'PCB Bench' } },
    { id: 'cctv', label: { es: 'Red CCTV', en: 'CCTV Net' } },
    { id: 'scope', label: { es: 'Osciloscopio', en: 'Scope' } },
  ];

  // Derived illustrative readouts
  const rpm = turbineRunning ? Math.round(1200 + (turbineSpeed / 100) * 2400) : 0;
  const outputLoad = turbineRunning ? turbineSpeed : 0;
  const thermalLevel = turbineRunning ? Math.round(28 + (turbineSpeed / 100) * 58) : 14;

  const periodMs = (1000 / frequency).toFixed(1);
  const vPeak = (vpp / 2).toFixed(1);
  const vRms = (
    waveform === 'sine'
      ? vpp / (2 * Math.SQRT2)
      : waveform === 'square'
        ? vpp / 2
        : vpp / (2 * Math.sqrt(3))
  ).toFixed(2);

  const activePcbInfo = PCB_STAGES[lang][pcbStage];
  const isPcbStageFaulted = pcbFaultStage === pcbStage;
  const isActiveCamOffline = offlineCameras.includes(activeCamera);

  const sceneState = {
    activeTab,
    isDark,
    turbineRunning,
    turbineSpeed,
    pcbStage,
    pcbFaultStage,
    activeCamera,
    offlineCameras,
    irMode,
    waveform,
    frequency,
    vpp,
    scopeRunning,
  };

  const renderLabBody = (isModal: boolean) => (
    <div className="flex h-full flex-col">
      {/* Top tab & action bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {lang === 'es' ? 'Laboratorio 3D' : '3D Lab'}
          </span>
        </div>

        <div className="flex w-full min-w-0 items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
          <div
            role="tablist"
            aria-label={lang === 'es' ? 'Módulos del laboratorio 3D' : '3D lab modules'}
            className="inline-flex max-w-full min-w-0 items-center gap-0.5 overflow-x-auto rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-900"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-md px-2.5 py-2 text-xs font-medium transition-colors sm:px-2 sm:py-1 sm:text-[11px] whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-zinc-900 dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={isModal ? 'modal-lab-tab-3d' : 'hero-lab-tab-3d'}
                      transition={{ type: 'spring', stiffness: 460, damping: 35 }}
                      className="absolute inset-0 rounded-md bg-white shadow-xs dark:bg-zinc-800"
                    />
                  )}
                  <span className="relative z-10">{tab.label[lang]}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={
              isModal
                ? lang === 'es'
                  ? 'Cerrar vista ampliada'
                  : 'Close expanded view'
                : lang === 'es'
                  ? 'Ampliar laboratorio 3D'
                  : 'Expand 3D lab'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-amber-500/60 hover:text-zinc-900 sm:h-7 sm:w-7 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 shrink-0"
          >
            {isModal ? <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" /> : <Maximize2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
          </button>
        </div>
      </div>

      {/* Dedicated WebGL 3D Canvas Container (no backdrop-blur over WebGL!) */}
      <div
        className={`relative flex-1 overflow-hidden rounded-xl border border-zinc-200/90 dark:border-zinc-800 ${
          isModal ? 'h-[260px] sm:h-[420px]' : 'h-[240px] sm:h-[300px]'
        }`}
      >
        <LabScene3D
          state={sceneState}
          onSelectPcbStage={setPcbStage}
          onSelectCamera={(idx) => {
            setActiveCamera(idx);
            setAutoPatrol(false);
          }}
        />
        <span className="pointer-events-none absolute bottom-2 right-2.5 rounded bg-zinc-900/75 px-2 py-0.5 font-mono text-[10px] text-zinc-200">
          <span className="sm:hidden">
            {lang === 'es' ? 'Desliza · Pellizca zoom' : 'Swipe · Pinch zoom'}
          </span>
          <span className="hidden sm:inline">
            {lang === 'es' ? 'Arrastra para rotar · Rueda para zoom' : 'Drag to orbit · Scroll to zoom'}
          </span>
        </span>
      </div>

      {/* Compact Control Dock below the 3D viewport (zero occlusion!) */}
      <div className="mt-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 dark:border-zinc-800/80 dark:bg-zinc-900">
        {activeTab === 'turbine' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTurbineRunning((prev) => !prev)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                    turbineRunning
                      ? 'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950'
                      : 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-500 dark:text-zinc-950'
                  }`}
                >
                  {turbineRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {turbineRunning
                    ? lang === 'es'
                      ? 'Detener'
                      : 'Stop'
                    : lang === 'es'
                      ? 'Arrancar'
                      : 'Start'}
                </button>

                <div className="flex items-center gap-1">
                  {[
                    { label: lang === 'es' ? 'Mín' : 'Low', val: 25 },
                    { label: 'Nom', val: 62 },
                    { label: lang === 'es' ? 'Pico' : 'Peak', val: 95 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setTurbineRunning(true);
                        setTurbineSpeed(preset.val);
                      }}
                      className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                        turbineRunning && turbineSpeed === preset.val
                          ? 'bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950'
                          : 'bg-white text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <span className="font-mono text-xs font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                {rpm.toLocaleString()} RPM
              </span>
            </div>

            <input
              type="range"
              min={15}
              max={100}
              value={turbineSpeed}
              onChange={(e) => {
                if (!turbineRunning) setTurbineRunning(true);
                setTurbineSpeed(Number(e.target.value));
              }}
              aria-label={lang === 'es' ? 'Ajustar carga del rotor' : 'Adjust rotor load'}
              className="lab-slider w-full"
            />

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div>
                <div className="mb-1 flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>{lang === 'es' ? 'Carga ilustrativa' : 'Illustrative load'}</span>
                  <span className="font-mono tabular-nums">{outputLoad}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <motion.div
                    className="h-full bg-amber-600 dark:bg-amber-400"
                    animate={{ width: `${outputLoad}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 28 }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>{lang === 'es' ? 'Índice térmico' : 'Thermal index'}</span>
                  <span className="font-mono tabular-nums">{thermalLevel}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <motion.div
                    className="h-full bg-zinc-700 dark:bg-zinc-300"
                    animate={{ width: `${thermalLevel}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 28 }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pcb' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {PCB_STAGES[lang].map((stage, idx) => {
                  const isFault = pcbFaultStage === idx;
                  const isSelected = pcbStage === idx;
                  return (
                    <button
                      key={stage.short}
                      type="button"
                      onClick={() => setPcbStage(idx)}
                      className={`rounded px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                        isFault
                          ? 'bg-red-600 text-white'
                          : isSelected
                            ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-zinc-950'
                            : 'bg-white text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {stage.short}
                      {isFault ? ' !' : ''}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setPcbFaultStage((prev) => (prev !== null ? null : pcbStage))}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                  pcbFaultStage !== null
                    ? 'bg-teal-600 text-white hover:bg-teal-700 dark:bg-teal-500 dark:text-zinc-950'
                    : 'border border-zinc-300 bg-white text-zinc-700 hover:border-red-400 hover:text-red-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                }`}
              >
                {pcbFaultStage !== null ? (
                  <>
                    <Wrench className="h-3 w-3" />
                    {lang === 'es' ? 'Reparar etapa' : 'Repair stage'}
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3 w-3" />
                    {lang === 'es' ? 'Simular falla' : 'Simulate fault'}
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-zinc-200/80 pt-2.5 text-xs dark:border-zinc-800/80">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {activePcbInfo.label}{' '}
                  <span
                    className={`font-mono text-[10px] ${
                      isPcbStageFaulted
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-teal-700 dark:text-teal-400'
                    }`}
                  >
                    ({isPcbStageFaulted ? (lang === 'es' ? 'FALLA' : 'FAULT') : 'OK'})
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                  {activePcbInfo.desc}
                </p>
              </div>
              <div className="flex gap-3 font-mono text-[11px] tabular-nums shrink-0">
                <span className={isPcbStageFaulted ? 'text-red-600 dark:text-red-400' : 'text-zinc-800 dark:text-zinc-200'}>
                  {isPcbStageFaulted ? '0.0 V' : activePcbInfo.nominalV}
                </span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  {isPcbStageFaulted ? 'OL' : activePcbInfo.ohms}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cctv' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {CCTV_NODES[lang].map((cam, idx) => {
                  const offline = offlineCameras.includes(idx);
                  const active = activeCamera === idx;
                  return (
                    <button
                      key={cam.code}
                      type="button"
                      onClick={() => {
                        setActiveCamera(idx);
                        setAutoPatrol(false);
                      }}
                      className={`rounded px-2 py-1 font-mono text-[10px] font-medium transition-colors ${
                        offline
                          ? 'bg-red-600/90 text-white'
                          : active
                            ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-zinc-950'
                            : 'bg-white text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {cam.code}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoPatrol((prev) => !prev)}
                  className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium transition-colors ${
                    autoPatrol
                      ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-zinc-950'
                      : 'border border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                  }`}
                >
                  {autoPatrol ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {lang === 'es' ? 'Tour' : 'Patrol'}
                </button>
                <button
                  type="button"
                  onClick={() => setIrMode((prev) => !prev)}
                  aria-pressed={irMode}
                  className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium transition-colors ${
                    irMode
                      ? 'bg-emerald-600 text-white'
                      : 'border border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  IR
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setOfflineCameras((prev) =>
                      prev.includes(activeCamera)
                        ? prev.filter((id) => id !== activeCamera)
                        : [...prev, activeCamera],
                    )
                  }
                  aria-label={
                    isActiveCamOffline
                      ? lang === 'es'
                        ? 'Reconectar enlace'
                        : 'Reconnect link'
                      : lang === 'es'
                        ? 'Simular corte de enlace'
                        : 'Simulate link drop'
                  }
                  className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium transition-colors ${
                    isActiveCamOffline
                      ? 'bg-red-600 text-white'
                      : 'border border-zinc-300 bg-white text-zinc-700 hover:border-red-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                  }`}
                >
                  {isActiveCamOffline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-zinc-200/80 pt-2.5 text-[11px] dark:border-zinc-800/80">
              <p className="text-zinc-600 dark:text-zinc-400">
                <strong className="text-zinc-900 dark:text-zinc-100">
                  {CCTV_NODES[lang][activeCamera].name}:
                </strong>{' '}
                {isActiveCamOffline
                  ? lang === 'es'
                    ? 'Enlace interrumpido hacia el NVR.'
                    : 'Link dropped to NVR.'
                  : CCTV_NODES[lang][activeCamera].detail}
              </p>
              <span
                className={`font-mono font-semibold shrink-0 ${
                  isActiveCamOffline
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-blue-700 dark:text-blue-400'
                }`}
              >
                {isActiveCamOffline
                  ? lang === 'es'
                    ? 'SIN SEÑAL'
                    : 'NO SIGNAL'
                  : lang === 'es'
                    ? 'ENLACE OK'
                    : 'LINK OK'}
              </span>
            </div>
          </div>
        )}

        {activeTab === 'scope' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(['sine', 'square', 'triangle'] as Waveform[]).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWaveform(w)}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      waveform === w
                        ? 'bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950'
                        : 'bg-white text-zinc-600 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {w === 'sine'
                      ? lang === 'es'
                        ? 'Senoidal'
                        : 'Sine'
                      : w === 'square'
                        ? lang === 'es'
                          ? 'Cuadrada'
                          : 'Square'
                        : lang === 'es'
                          ? 'Triangular'
                          : 'Triangle'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setScopeRunning((prev) => !prev)}
                  className="inline-flex h-7 items-center gap-1 rounded border border-zinc-300 bg-white px-2.5 text-[11px] font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  {scopeRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {scopeRunning ? (lang === 'es' ? 'Congelar' : 'Hold') : 'Run'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWaveform('sine');
                    setFrequency(36);
                    setVpp(12);
                    setScopeRunning(true);
                  }}
                  aria-label={lang === 'es' ? 'Restablecer osciloscopio' : 'Reset oscilloscope'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
                  <span>{lang === 'es' ? 'Frecuencia' : 'Frequency'}</span>
                  <span className="font-mono tabular-nums">{frequency} Hz</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={96}
                  value={frequency}
                  onChange={(e) => setFrequency(Number(e.target.value))}
                  aria-label={lang === 'es' ? 'Ajustar frecuencia' : 'Adjust frequency'}
                  className="lab-slider w-full"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
                  <span>{lang === 'es' ? 'Amplitud' : 'Amplitude'}</span>
                  <span className="font-mono tabular-nums">{vpp.toFixed(1)} Vpp</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={20}
                  step={0.5}
                  value={vpp}
                  onChange={(e) => setVpp(Number(e.target.value))}
                  aria-label={lang === 'es' ? 'Ajustar amplitud' : 'Adjust amplitude'}
                  className="lab-slider w-full"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 pt-2 font-mono text-[11px] text-zinc-700 tabular-nums dark:border-zinc-800/80 dark:text-zinc-300">
              <span>T = {periodMs} ms</span>
              <span>Vp = {vPeak} V</span>
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                Vrms = {vRms} V
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="mt-2.5 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
        {lang === 'es'
          ? 'Escena 3D interactiva (Three.js) · Haz clic en componentes de la PCB o cámaras CCTV.'
          : 'Interactive 3D scene (Three.js) · Click PCB components or CCTV cameras directly.'}
      </p>
    </div>
  );

  return (
    <>
      <div className="flex h-full flex-col rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xl shadow-zinc-900/[0.05] dark:border-zinc-800 dark:bg-[#11151d] dark:shadow-black/40">
        {!expanded ? renderLabBody(false) : (
          <div className="flex h-[420px] items-center justify-center rounded-xl border border-dashed border-zinc-300 text-xs text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            {lang === 'es' ? 'Laboratorio abierto en vista ampliada' : 'Lab open in expanded view'}
          </div>
        )}
      </div>

      {/* Expandable Full-Focus 3D Lab Modal */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'es' ? 'Laboratorio 3D ampliado' : 'Expanded 3D lab'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setExpanded(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-[#11151d]"
            >
              {renderLabBody(true)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
